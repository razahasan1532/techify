import { Router } from 'express';
import { runCodeSnippet, testCodeAgainstSamples } from '../controllers/executeController.js';

const router = Router();

router.post('/run', runCodeSnippet);
router.post('/test-samples', testCodeAgainstSamples);

export default router;
