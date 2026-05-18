import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';
import { setupDatabase } from './utils/setupDb.js';
import authRouter from './routes/auth.js';
import paymentsRouter from './routes/payments.js';
import paylinksRouter from './routes/paylinks.js';
import invoicesRouter from './routes/invoices.js';
import bitcoinRouter from './routes/bitcoin.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// ── Database ──
setupDatabase();

// ── Security ──
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.FRONTEND_URL?.split(',') || '*',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ── Rate Limiting ──
app.use('/api/', rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
}));

// ── Health Check ──
app.get('/health', (req, res) => {
  res.json({
    status: 'OK ⚡',
    platform: 'SatFlow Bitcoin Platform',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// ── API Routes ──
app.use('/api/auth', authRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/paylinks', paylinksRouter);
app.use('/api/invoices', invoicesRouter);
app.use('/api/bitcoin', bitcoinRouter);

// ── Serve Frontend (if running locally) ──
const publicPath = path.join(__dirname, '..', '..', 'public');
app.use(express.static(publicPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

// ── Error Handler ──
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ error: 'Server error', message: err.message });
});

// ── Start ──
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║  ⚡ SatFlow Backend Running              ║
║  Port:   ${PORT}                              ║
║  Health: http://localhost:${PORT}/health     ║
║  API:    http://localhost:${PORT}/api         ║
╚══════════════════════════════════════════╝
  `);
});
