import { Router } from 'express';
import multer from 'multer';
import {
  getAllSets,
  getSetById,
  createSetFromPdf,
  createTestFromSet,
  importSetQuestionsToTest
} from '../controllers/questionSetController.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const router = Router();

router.get('/', getAllSets);
router.get('/:id', getSetById);
router.post('/upload-pdf', upload.single('pdf'), createSetFromPdf);
router.post('/create-test', createTestFromSet);
router.post('/import-to-test', importSetQuestionsToTest);

export default router;
