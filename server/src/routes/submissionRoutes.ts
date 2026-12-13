import { Router } from 'express';
import {
  startSubmission,
  saveAnswer,
  recordTabViolation,
  finishSubmission,
  getSubmissionResult,
  getTestLeaderboard,
  getCandidateSubmissions
} from '../controllers/submissionController.js';

const router = Router();

router.post('/start', startSubmission);
router.post('/save-answer', saveAnswer);
router.post('/violation', recordTabViolation);
router.post('/finish', finishSubmission);
router.get('/candidate/:email', getCandidateSubmissions);
router.get('/:id', getSubmissionResult);
router.get('/leaderboard/:testId', getTestLeaderboard);

export default router;
