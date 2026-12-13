import { Request, Response } from 'express';
import { Question } from '../models/Question.js';
import { Test } from '../models/Test.js';
import { parsePdfQuestions } from '../services/pdfParser.js';
import { generateSamplePdfBuffer } from '../utils/samplePdf.js';

export const getSamplePdf = async (req: Request, res: Response): Promise<void> => {
  try {
    const pdfBuf = generateSamplePdfBuffer();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="sample-techify-exam.pdf"');
    res.send(pdfBuf);
  } catch (error: any) {
    res.status(500).json({ message: 'Failed to generate sample PDF' });
  }
};

export const createQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId, type, title, description, marks, negativeMarks, mcqData, codingData } = req.body;

    if (!title || !type) {
      res.status(400).json({ message: 'Question title and type are required' });
      return;
    }

    const question = await Question.create({
      testId,
      type,
      title,
      description: description || '',
      marks: marks ? Number(marks) : (type === 'coding' ? 10 : 1),
      negativeMarks: negativeMarks ? Number(negativeMarks) : 0,
      mcqData: type === 'mcq' ? mcqData : undefined,
      codingData: type === 'coding' ? codingData : undefined
    });

    if (testId) {
      await Test.findByIdAndUpdate(testId, { $push: { questions: question._id } });
    }

    res.status(201).json({ question });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to create question' });
  }
};

/**
 * Upload PDF and parse MCQs for admin preview before adding to test
 */
export const uploadPdfQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    if (!req.file) {
      res.status(400).json({ message: 'No PDF file uploaded' });
      return;
    }

    const parsedQuestions = await parsePdfQuestions(req.file.buffer);

    res.json({
      message: `Successfully extracted ${parsedQuestions.length} questions from PDF`,
      count: parsedQuestions.length,
      questions: parsedQuestions
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to parse PDF questions' });
  }
};

/**
 * Bulk import verified parsed MCQs into a test
 */
export const bulkImportQuestions = async (req: Request, res: Response): Promise<void> => {
  try {
    const { testId, questions } = req.body;

    if (!testId || !Array.isArray(questions) || questions.length === 0) {
      res.status(400).json({ message: 'testId and an array of questions are required' });
      return;
    }

    const test = await Test.findById(testId);
    if (!test) {
      res.status(404).json({ message: 'Test not found' });
      return;
    }

    const createdQuestions = [];

    for (const q of questions) {
      const newQuestion = await Question.create({
        testId,
        type: 'mcq',
        title: q.title,
        description: q.explanation || '',
        marks: q.marks ? Number(q.marks) : 1,
        negativeMarks: q.negativeMarks ? Number(q.negativeMarks) : 0,
        mcqData: {
          options: q.options || [],
          correctOptionIndex: q.correctOptionIndex !== undefined ? Number(q.correctOptionIndex) : 0,
          explanation: q.explanation || ''
        }
      });
      createdQuestions.push(newQuestion._id);
    }

    await Test.findByIdAndUpdate(testId, {
      $push: { questions: { $each: createdQuestions } }
    });

    res.status(201).json({
      message: `Imported ${createdQuestions.length} questions to test successfully`,
      importedCount: createdQuestions.length
    });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to bulk import questions' });
  }
};

export const deleteQuestion = async (req: Request, res: Response): Promise<void> => {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      res.status(404).json({ message: 'Question not found' });
      return;
    }

    if (question.testId) {
      await Test.findByIdAndUpdate(question.testId, {
        $pull: { questions: question._id }
      });
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to delete question' });
  }
};
