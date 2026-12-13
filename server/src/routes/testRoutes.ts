import { Router } from 'express';
import {
  createTest,
  getAllTests,
  getTestById,
  getTestForCandidate,
  updateTest,
  deleteTest
} from '../controllers/testController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Candidate route to join test by code
router.get('/code/:accessCode', getTestForCandidate);

// General & Admin routes
router.get('/', getAllTests);
router.get('/:id', getTestById);
router.post('/', authenticate, requireAdmin, createTest);
router.put('/:id', authenticate, requireAdmin, updateTest);
router.delete('/:id', authenticate, requireAdmin, deleteTest);

export default router;
