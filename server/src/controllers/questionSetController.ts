import { Request, Response } from 'express';
import { QuestionSet } from '../models/QuestionSet.js';
import { Question } from '../models/Question.js';
import { Test } from '../models/Test.js';
import { parsePdfQuestions } from '../services/pdfParser.js';

function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'TC-';
  for (let i = 0; i < 4; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export const getAllSets = async (req: Request, res: Response): Promise<void> => {
  try {
    const { category } = req.query;
    const filter: any = {};
    if (category && (category === 'aptitude' || category === 'coding' || category === 'mixed')) {
      filter.category = category;
    }

    const sets = await QuestionSet.find(filter).populate('questions').sort({ createdAt: 1 });
    res.json({ sets, count: sets.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch question sets' });
  }
};

export const getSetById = async (req: Request, res: Response): Promise<void> => {
  try {
    const set = await QuestionSet.findById(req.params.id).populate('questions');
    if (!set) {
      res.status(404).json({ message: 'Question set not found' });
      return;
    }
    res.json({ set });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch question set' });
  }
};

/**
 * Admin creates a new Question Set by uploading a PDF and specifying its category
 */
export const createSetFromPdf = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'PDF file is required' });
      return;
    }

    const { title, description, category, difficulty, durationMinutes } = req.body;

    if (!title) {
      res.status(400).json({ message: 'Set title is required' });
      return;
    }

    const parsedQuestions = await parsePdfQuestions(req.file.buffer);
    if (parsedQuestions.length === 0) {
      res.status(400).json({ message: 'No questions could be extracted from this PDF.' });
      return;
    }

    const questionIds = [];
    let totalMarks = 0;

    for (const q of parsedQuestions) {
      const marks = 1;
      totalMarks += marks;

      const createdQ = await Question.create({
        type: 'mcq',
        title: q.title,
        description: q.explanation || '',
        marks,
        negativeMarks: 0,
        mcqData: {
          options: q.options,
          correctOptionIndex: q.correctOptionIndex,
          explanation: q.explanation
        }
      });
      questionIds.push(createdQ._id);
    }

    const newSet = await QuestionSet.create({
      title,
      description: description || `Uploaded from PDF containing ${parsedQuestions.length} MCQs`,
      category: category === 'aptitude' || category === 'coding' ? category : 'mixed',
      difficulty: difficulty || 'Medium',
      durationMinutes: durationMinutes ? Number(durationMinutes) : 45,
      questions: questionIds,
      totalMarks
    });

    const populated = await QuestionSet.findById(newSet._id).populate('questions');
    res.status(201).json({
      message: `Created Set "${newSet.title}" with ${questionIds.length} questions from PDF`,
      set: populated
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create set from PDF' });
  }
};

/**
 * 1-Click: Create an active test directly from an existing Question Set
 */
export const createTestFromSet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { setId } = req.body;
    const set = await QuestionSet.findById(setId).populate('questions');

    if (!set) {
      res.status(404).json({ message: 'Question set not found' });
      return;
    }

    let accessCode = generateAccessCode();
    let exists = await Test.findOne({ accessCode });
    while (exists) {
      accessCode = generateAccessCode();
      exists = await Test.findOne({ accessCode });
    }

    const newTest = await Test.create({
      title: `${set.title} (Assessment)`,
      description: set.description,
      category: set.category === 'aptitude' ? 'Aptitude' : set.category === 'coding' ? 'Technical Coding' : 'Mixed Assessment',
      durationMinutes: set.durationMinutes || 45,
      passingMarks: 40,
      accessCode,
      questions: set.questions.map((q: any) => q._id),
      settings: {
        shuffleQuestions: false,
        enableFullscreen: true,
        maxTabSwitches: 3,
        showScoreImmediately: true
      },
      isActive: true
    });

    const populatedTest = await Test.findById(newTest._id).populate('questions');

    res.status(201).json({
      message: `Test created successfully from ${set.title}! Join Code: ${accessCode}`,
      test: populatedTest
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create test from set' });
  }
};

/**
 * Import questions from a Question Set into an existing test
 */
export const importSetQuestionsToTest = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId, setId, questionIds } = req.body;
    if (!testId) {
      res.status(400).json({ message: 'testId is required' });
      return;
    }

    const test = await Test.findById(testId);
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }

    let toAdd: any[] = [];
    if (questionIds && Array.isArray(questionIds) && questionIds.length > 0) {
      toAdd = questionIds;
    } else if (setId) {
      const set = await QuestionSet.findById(setId);
      if (!set) {
        res.status(404).json({ message: 'Question set not found' });
        return;
      }
      toAdd = set.questions;
    } else {
      res.status(400).json({ message: 'Either setId or questionIds must be provided' });
      return;
    }

    const existingSet = new Set(test.questions.map((q: any) => q.toString()));
    let addedCount = 0;

    for (const qId of toAdd) {
      const strId = qId.toString();
      if (!existingSet.has(strId)) {
        test.questions.push(qId);
        existingSet.add(strId);
        addedCount++;
      }
    }

    await test.save();
    const populatedTest = await Test.findById(testId).populate('questions');

    res.json({
      message: `Successfully imported ${addedCount} questions into test!`,
      addedCount,
      test: populatedTest
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to import questions' });
  }
};
