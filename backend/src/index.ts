import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import dashboardRoutes from './routes/dashboard.js';
import aiRoutes from './routes/ai.js';
import weatherRoutes from './routes/weather.js';
import financeRoutes from './routes/finance.js';
import communityRoutes from './routes/community.js';
import noteRoutes from './routes/notes.js';
import marketRoutes from './routes/market.js';
import messageRoutes from './routes/messages.js';
import { startMarketWorker } from './services/marketWorker.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/weather', weatherRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/messages', messageRoutes);

// Basic Route
app.get('/', (req, res) => {
  res.json({ 
    message: 'AgriLink AI API is running',
    version: '1.0.0',
    status: 'healthy'
  });
});

// Database Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/agrilink';

// Note: In a production environment, you should use environment variables for sensitive info
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Connected to MongoDB');
    app.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`🚀 Server is running on http://0.0.0.0:${PORT}`);
      startMarketWorker();
    });
  })
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    // For development convenience, we'll still start the server even if DB fails
    // but in production, you might want to exit the process.
    console.log('Starting server anyway for development...');
    app.listen(Number(PORT), '0.0.0.0', () => {
      console.log(`🚀 Server is running on http://0.0.0.0:${PORT} (Database disconnected)`);
      startMarketWorker();
    });
  });
