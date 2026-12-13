import { Request, Response } from 'express';
import { Question } from '../models/Question.js';

export const getAllDsaProblems = async (req: Request, res: Response): Promise<void> => {
  try {
    const { difficulty } = req.query;
    const filter: any = { isDsaBank: true };
    if (difficulty && difficulty !== 'all' && (difficulty === 'Easy' || difficulty === 'Medium' || difficulty === 'Hard')) {
      filter.difficulty = difficulty;
    }

    const problems = await Question.find(filter).sort({ customDurationMinutes: 1, title: 1 });
    res.json({ problems, count: problems.length });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch DSA problems' });
  }
};

export const getDsaProblemById = async (req: Request, res: Response): Promise<void> => {
  try {
    const problem = await Question.findOne({ _id: req.params.id, isDsaBank: true });
    if (!problem) {
      res.status(404).json({ message: 'DSA problem not found' });
      return;
    }
    res.json({ problem });
  } catch (error: any) {
    res.status(500).json({ message: error.message || 'Failed to fetch DSA problem' });
  }
};
