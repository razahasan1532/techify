import { Request, Response } from 'express';
import { executeCode, evaluateCodeAgainstTestCases, SupportedLanguage } from '../services/codeRunner.js';
import { Question } from '../models/Question.js';

export const runCodeSnippet = async (req: Request, res: Response): Promise<void> => {
  try {
    const { language, code, stdin } = req.body;

    if (!language || !code) {
      res.status(400).json({ message: 'language and code are required' });
      return;
    }

    const result = await executeCode({
      language: language as SupportedLanguage,
      code,
      stdin: stdin || ''
    });

    res.json({ result });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Execution error' });
  }
};

export const testCodeAgainstSamples = async (req: Request, res: Response): Promise<void> => {
  try {
    const { questionId, language, code } = req.body;

    if (!questionId || !language || !code) {
      res.status(400).json({ message: 'questionId, language, and code are required' });
      return;
    }

    const question = await Question.findById(questionId);
    if (!question || question.type !== 'coding' || !question.codingData) {
      res.status(404).json({ message: 'Coding question not found' });
      return;
    }

    const sampleCases = question.codingData.sampleCases || [];
    if (sampleCases.length === 0) {
      res.status(400).json({ message: 'No sample test cases defined for this question' });
      return;
    }

    const evaluation = await evaluateCodeAgainstTestCases(
      language as SupportedLanguage,
      code,
      sampleCases
    );

    res.json({ evaluation });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Evaluation error' });
  }
};
