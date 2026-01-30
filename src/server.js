import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database.js';
import { errorHandler } from './middleware/errorHandler.js';
import { readOnlyMode } from './middleware/readOnlyMode.js';
import importsRouter from './routes/imports.js';
import leadsRouter from './routes/leads.js';
import statsRouter from './routes/stats.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(readOnlyMode);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    readOnly: process.env.READ_ONLY_MODE === 'true'
  });
});

// Routes
app.use('/api/imports', importsRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/stats', statsRouter);

// Error handler
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDatabase();
    
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 AI Sales Ops Copilot Server                         ║
║                                                           ║
║   📡 Server running on http://localhost:${PORT}             ║
║   🔧 Environment: ${process.env.NODE_ENV || 'development'}                            ║
║   ✏️  Read-Only Mode: ${process.env.READ_ONLY_MODE === 'true' ? 'ENABLED' : 'DISABLED'}                           ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
