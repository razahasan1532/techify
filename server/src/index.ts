import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import testRoutes from './routes/testRoutes.js';
import questionRoutes from './routes/questionRoutes.js';
import submissionRoutes from './routes/submissionRoutes.js';
import executeRoutes from './routes/executeRoutes.js';
import questionSetRoutes from './routes/questionSetRoutes.js';
import dsaRoutes from './routes/dsaRoutes.js';
import { seedDefaultQuestionSets } from './services/seedSets.js';
import { seedDsaProblems } from './services/seedDsaProblems.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB & Seed Sets & DSA Bank
connectDB().then(() => {
  seedDefaultQuestionSets();
  seedDsaProblems();
});

// Middlewares
app.use(cors({ origin: '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'Techify Assessment Engine',
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tests', testRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/execute', executeRoutes);
app.use('/api/sets', questionSetRoutes);
app.use('/api/dsa-problems', dsaRoutes);

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('[Techify Server Error]:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error'
  });
});

app.listen(PORT, () => {
  console.log(`[Techify Server] Running smoothly on port ${PORT}`);
});
