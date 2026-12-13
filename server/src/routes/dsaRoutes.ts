import { Router } from 'express';
import { getAllDsaProblems, getDsaProblemById } from '../controllers/dsaController.js';

const router = Router();

router.get('/', getAllDsaProblems);
router.get('/:id', getDsaProblemById);

export default router;
