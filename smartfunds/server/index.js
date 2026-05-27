const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ── Middleware ──────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Request Logger (dev) ────────────────────────────
if (process.env.NODE_ENV !== 'production') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// ── API Routes ──────────────────────────────────────
app.use('/api/auth',          require('./routes/auth'));
app.use('/api/users',         require('./routes/users'));
app.use('/api/expenses',      require('./routes/expenses'));
app.use('/api/notifications', require('./routes/notifications'));

// ── Health Check ────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    message: '✅ SmartFunds API is running',
    env: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  });
});

// ── 404 Handler ─────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// ── Central Error Handler ───────────────────────────
app.use(errorHandler);

// ── Start Server ────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 SmartFunds Server running on http://localhost:${PORT}`);
  console.log(`📦 Environment : ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Client URL  : ${process.env.CLIENT_URL}`);
  console.log(`\nAPI Endpoints:`);
  console.log(`  POST   /api/auth/register`);
  console.log(`  POST   /api/auth/login`);
  console.log(`  GET    /api/auth/me`);
  console.log(`  GET    /api/users           (admin)`);
  console.log(`  POST   /api/users           (admin)`);
  console.log(`  PUT    /api/users/:id       (admin)`);
  console.log(`  DELETE /api/users/:id       (admin)`);
  console.log(`  GET    /api/expenses`);
  console.log(`  POST   /api/expenses        (admin)`);
  console.log(`  PATCH  /api/expenses/:id/progress`);
  console.log(`  DELETE /api/expenses/:id    (admin)`);
  console.log(`  GET    /api/notifications`);
  console.log(`  PATCH  /api/notifications/mark-all-read\n`);
});
