import { Request, Response } from 'express';
import { Test } from '../models/Test.js';
import { Question } from '../models/Question.js';
import { AuthRequest } from '../middleware/auth.js';

// Generate 6-character clean access code (e.g. TC-4921)
function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'TC-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const createTest = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { title, description, category, durationMinutes, passingMarks, settings, questionIds } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Test title is required' });
      return;
    }

    let accessCode = generateAccessCode();
    // Ensure uniqueness
    let exists = await Test.findOne({ accessCode });
    while (exists) {
      accessCode = generateAccessCode();
      exists = await Test.findOne({ accessCode });
    }

    const test = await Test.create({
      title,
      description,
      category: category || 'General',
      durationMinutes: durationMinutes ? Number(durationMinutes) : 60,
      passingMarks: passingMarks ? Number(passingMarks) : 40,
      accessCode,
      settings: settings || {
        shuffleQuestions: false,
        enableFullscreen: true,
        maxTabSwitches: 3,
        showScoreImmediately: true
      },
      createdBy: req.user?.id,
      questions: Array.isArray(questionIds) ? questionIds : []
    });

    const populatedTest = await Test.findById(test._id).populate('questions');
    res.status(201).json({ test: populatedTest || test });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create test' });
  }
};

export const getAllTests = async (req: Request, res: Response): Promise<void> => {
  try {
    const tests = await Test.find().populate('questions').sort({ createdAt: -1 });
    res.json({ tests });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch tests' });
  }
};

export const getTestById = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await Test.findById(req.params.id).populate('questions');
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }
    res.json({ test });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch test' });
  }
};

/**
 * Endpoint for candidates starting a test via accessCode.
 * Strips correctOptionIndex and hidden test cases to prevent cheating!
 */
export const getTestForCandidate = async (req: Request, res: Response): Promise<void> => {
  try {
    const accessCode = req.params.accessCode.trim().toUpperCase();
    const test = await Test.findOne({ accessCode, isActive: true }).populate('questions');

    if (!test) {
      res.status(404).json({ message: 'Invalid or inactive test access code' });
      return;
    }

    // Sanitize questions: hide solutions and hidden test cases from candidates
    const sanitizedQuestions = test.questions.map((q: any) => {
      const qObj = q.toObject ? q.toObject() : { ...q };

      if (qObj.type === 'mcq' && qObj.mcqData) {
        delete qObj.mcqData.correctOptionIndex;
        delete qObj.mcqData.explanation;
      }

      if (qObj.type === 'coding' && qObj.codingData) {
        qObj.hiddenCasesCount = Array.isArray(qObj.codingData.hiddenCases) ? qObj.codingData.hiddenCases.length : 7;
        delete qObj.codingData.hiddenCases;
      }

      return qObj;
    });

    const candidateTestView = {
      _id: test._id,
      title: test.title,
      description: test.description,
      category: test.category,
      durationMinutes: test.durationMinutes,
      passingMarks: test.passingMarks,
      accessCode: test.accessCode,
      settings: test.settings,
      questions: sanitizedQuestions
    };

    res.json({ test: candidateTestView });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch test for candidate' });
  }
};

export const updateTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await Test.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }
    res.json({ test });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to update test' });
  }
};

export const deleteTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }
    // Also remove associated questions
    await Question.deleteMany({ testId: test._id });
    res.json({ message: 'Test and associated questions deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete test' });
  }
};
