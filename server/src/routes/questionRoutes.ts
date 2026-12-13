import { Router } from 'express';
import multer from 'multer';
import {
  createQuestion,
  uploadPdfQuestions,
  bulkImportQuestions,
  deleteQuestion,
  getSamplePdf
} from '../controllers/questionController.js';
import { authenticate, requireAdmin } from '../middleware/auth.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

const router = Router();

router.get('/sample-pdf', getSamplePdf);
router.post('/', authenticate, requireAdmin, createQuestion);
router.post('/upload-pdf', authenticate, requireAdmin, upload.single('pdf'), uploadPdfQuestions);
router.post('/bulk-import', authenticate, requireAdmin, bulkImportQuestions);
router.delete('/:id', authenticate, requireAdmin, deleteQuestion);

export default router;
