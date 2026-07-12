const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const compression = require('compression');
const morgan = require('morgan');
const config = require('./config/env');
const { apiLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const chatRoutes = require('./routes/chatRoutes');

const app = express();

// ── Security ────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.isDev ? '*' : 'http://localhost:5173',
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

// ── Performance ─────────────────────────────────
app.use(compression());

// ── Logging ─────────────────────────────────────
if (config.isDev) {
  app.use(morgan('dev'));
}

// ── Body Parsing ────────────────────────────────
app.use(express.json({ limit: '10kb' }));

// ── Rate Limiting ───────────────────────────────
app.use('/api', apiLimiter);

// ── Routes ──────────────────────────────────────
app.use('/api', chatRoutes);

// ── Health Check ────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Server is running.' });
});

// ── 404 Handler ─────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found.',
  });
});

// ── Global Error Handler ────────────────────────
app.use(errorHandler);

module.exports = app;
