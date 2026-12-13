import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Submission } from '../models/Submission.js';
import { Test } from '../models/Test.js';
import { Question } from '../models/Question.js';
import { evaluateCodeAgainstTestCases, SupportedLanguage } from '../services/codeRunner.js';

export const startSubmission = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId, candidateName, candidateEmail } = req.body;

    if (!testId || !candidateName || !candidateEmail) {
      res.status(400).json({ message: 'testId, candidateName, and candidateEmail are required' });
      return;
    }

    const test = await Test.findById(testId).populate('questions');
    if (!test || !test.isActive) {
      res.status(404).json({ message: 'Test not found or is no longer active' });
      return;
    }

    // Check if candidate already has an in-progress submission
    let submission = await Submission.findOne({
      testId,
      candidateEmail: candidateEmail.trim().toLowerCase(),
      status: 'in-progress'
    });

    if (!submission) {
      // Calculate max possible score
      const maxScore = (test.questions as any[]).reduce((sum, q) => sum + (q.marks || 1), 0);

      submission = await Submission.create({
        testId,
        candidateName,
        candidateEmail: candidateEmail.trim().toLowerCase(),
        startTime: new Date(),
        status: 'in-progress',
        maxScore,
        answers: []
      });
    }

    res.status(201).json({ submission });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to start test submission' });
  }
};

export const saveAnswer = async (req: Request, res: Response): Promise<void> => {
  try {
    const { submissionId, questionId, type, selectedOption, code, language } = req.body;

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      res.status(404).json({ message: 'Submission not found' });
      return;
    }

    if (submission.status !== 'in-progress') {
      res.status(400).json({ message: 'Test has already been submitted' });
      return;
    }

    const existingIndex = submission.answers.findIndex(
      (a) => a.questionId.toString() === questionId
    );

    const answerData: any = {
      questionId: new mongoose.Types.ObjectId(questionId),
      type,
      selectedOption,
      code,
      language,
      marksAwarded: 0
    };

    if (existingIndex > -1) {
      submission.answers[existingIndex] = {
        ...submission.answers[existingIndex],
        ...answerData
      };
    } else {
      submission.answers.push(answerData);
    }

    await submission.save();
    res.json({ message: 'Answer autosaved', submissionId });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to save answer' });
  }
};

export const recordTabViolation = async (req: Request, res: Response): Promise<void> => {
  try {
    const { submissionId } = req.body;
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      res.status(404).json({ message: 'Submission not found' });
      return;
    }

    submission.tabSwitchViolations = (submission.tabSwitchViolations || 0) + 1;
    await submission.save();

    res.json({
      violations: submission.tabSwitchViolations,
      message: 'Violation recorded'
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to record violation' });
  }
};

/**
 * Final submit: runs automated evaluation of all MCQ and Coding answers
 */
export const finishSubmission = async (req: Request, res: Response): Promise<void> => {
  try {
    const { submissionId, answers } = req.body;

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      res.status(404).json({ message: 'Submission not found' });
      return;
    }

    const test = await Test.findById(submission.testId).populate('questions');
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }

    const questionsMap = new Map<string, any>();
    for (const q of test.questions as any[]) {
      questionsMap.set(q._id.toString(), q);
    }

    // Merge any latest answers passed with submit
    if (Array.isArray(answers)) {
      for (const a of answers) {
        const idx = submission.answers.findIndex((subAns) => subAns.questionId.toString() === a.questionId);
        if (idx > -1) {
          submission.answers[idx] = { ...submission.answers[idx], ...a };
        } else {
          submission.answers.push(a);
        }
      }
    }

    let calculatedScore = 0;
    let totalMaxMarks = 0;

    // Evaluate each question
    for (const q of test.questions as any[]) {
      const qId = q._id.toString();
      const userAns = submission.answers.find((a) => a.questionId.toString() === qId);
      totalMaxMarks += q.marks || 1;

      if (q.type === 'mcq') {
        const correctIndex = q.mcqData?.correctOptionIndex;
        if (userAns && userAns.selectedOption !== undefined && userAns.selectedOption !== null) {
          const isCorrect = userAns.selectedOption === correctIndex;
          userAns.isCorrect = isCorrect;
          if (isCorrect) {
            userAns.marksAwarded = q.marks || 1;
            calculatedScore += userAns.marksAwarded;
          } else {
            const neg = q.negativeMarks || 0;
            userAns.marksAwarded = -neg;
            calculatedScore -= neg;
          }
        }
      } else if (q.type === 'coding') {
        if (userAns && userAns.code && userAns.language) {
          // Combine sampleCases and hiddenCases for full grading
          const allTestCases = [
            ...(q.codingData?.sampleCases || []),
            ...(q.codingData?.hiddenCases || [])
          ];

          if (allTestCases.length > 0) {
            const evalResult = await evaluateCodeAgainstTestCases(
              userAns.language as SupportedLanguage,
              userAns.code,
              allTestCases
            );

            userAns.testCasesPassed = evalResult.passedCount;
            userAns.totalTestCases = evalResult.totalCount;
            userAns.isCorrect = evalResult.allPassed;

            const proportion = evalResult.passedCount / evalResult.totalCount;
            userAns.marksAwarded = Math.round(proportion * (q.marks || 10) * 10) / 10;
            calculatedScore += userAns.marksAwarded;
          }
        }
      }
    }

    submission.submittedAt = new Date();
    submission.status = 'submitted';
    submission.totalScore = Math.max(0, calculatedScore);
    submission.maxScore = totalMaxMarks;

    await submission.save();

    res.json({
      message: 'Assessment completed and evaluated successfully',
      submission
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to submit test' });
  }
};

export const getSubmissionResult = async (req: Request, res: Response): Promise<void> => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('testId')
      .populate('answers.questionId');

    if (!submission) {
      res.status(404).json({ message: 'Submission not found' });
      return;
    }

    res.json({ submission });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch submission' });
  }
};

export const getTestLeaderboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId } = req.params;
    const submissions = await Submission.find({ testId, status: 'submitted' })
      .sort({ totalScore: -1, submittedAt: 1 })
      .select('candidateName candidateEmail totalScore maxScore startTime submittedAt tabSwitchViolations');

    res.json({ submissions });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch leaderboard' });
  }
};

export const getCandidateSubmissions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email } = req.params;
    const submissions = await Submission.find({
      candidateEmail: email.trim().toLowerCase()
    })
      .populate('testId')
      .sort({ createdAt: -1 });

    res.json({ submissions });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch candidate submissions' });
  }
};
