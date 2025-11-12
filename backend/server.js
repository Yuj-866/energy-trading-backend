import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import multer from 'multer';

dotenv.config();

import energyRoutes from './routes/energy.js';
import healthRoutes from './routes/health.js';
import matlabParser from './services/matlabParser.js';
import errorHandler from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// ============================================================
// 📁 MULTER CONFIGURATION FOR FILE UPLOADS
// ============================================================

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads/processed');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for CSV file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
    cb(null, true);
  } else {
    cb(new Error('Only CSV files are allowed'), false);
  }
};

const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

// ============================================================
// 🔧 MIDDLEWARE
// ============================================================
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  optionsSuccessStatus: 200
}));

app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.path}`);
  next();
});

// ============================================================
// 🛣️ ROUTES
// ============================================================
app.use('/api/health', healthRoutes);
app.use('/api/energy', energyRoutes);

app.get('/', (req, res) => {
  res.json({
    message: '⚡ Energy Trading Platform API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      energy: '/api/energy',
      docs: '/api/docs'
    }
  });
});

app.get('/api/docs', (req, res) => {
  res.json({
    title: 'Energy Trading Platform API',
    version: '1.0.0',
    baseUrl: 'http://localhost:3000/api',
    endpoints: {
      'POST /energy/submit-data': 'Submit energy data',
      'GET /energy/house/:id': 'Get house data',
      'POST /energy/mint': 'Mint tokens',
      'GET /energy/balance/:address': 'Get token balance',
      'GET /energy/price': 'Get current price',
      'GET /energy/base-price': 'Get base price',
      'POST /energy/buy': 'Buy energy tokens',
      'POST /energy/sell': 'Sell energy tokens',
      'GET /energy/network': 'Get network info',
      'GET /energy/tx-status/:txHash': 'Get transaction status',
      'POST /energy/upload-matlab-data': 'Upload MATLAB CSV file',
      'GET /energy/matlab-stats': 'Get MATLAB processing stats',
      'GET /energy/matlab-data/:fileName': 'Get MATLAB data by filename',
      'GET /api/health': 'Health check'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Endpoint not found',
    path: req.path,
    method: req.method
  });
});

app.use(errorHandler);

// ============================================================
// 👀 START MATLAB DIRECTORY WATCHER
// ============================================================

matlabParser.watchDirectory(process.env.MATLAB_DATA_PATH);

// ============================================================
// 🚀 START SERVER
// ============================================================
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

app.listen(PORT, () => {
  console.log('\n' + '='.repeat(60));
  console.log('⚡ Energy Trading Platform API');
  console.log('='.repeat(60));
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📋 Environment: ${NODE_ENV}`);
  console.log(`🌐 Network: ${process.env.BLOCKCHAIN_NETWORK}`);
  console.log(`⛓️  Chain ID: ${process.env.CHAIN_ID}`);
  console.log(`📁 Uploads Dir: ${uploadsDir}`);
  console.log('='.repeat(60));
  console.log(`📚 API Docs: http://localhost:${PORT}/api/docs`);
  console.log(`❤️  Health: http://localhost:${PORT}/api/health`);
  console.log('='.repeat(60) + '\n');
});

export default app;