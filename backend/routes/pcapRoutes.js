// routes/pcapRoutes.js
import express from 'express';
import upload from '../middleware/upload.js';
import { handleUploadAndAnalyze } from '../controllers/pcapController.js';

const router = express.Router();

// This line is important: apply multer middleware!
router.post('/analyze', upload.single('file'), handleUploadAndAnalyze);

export default router;