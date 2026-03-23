require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ─────────────────────────────────────────────
app.use(cors({
  origin: process.env.BASE_URL || '*',
  methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, '../frontend')));
app.use('/admin', express.static(path.join(__dirname, '../admin')));

// Serve uploaded files (restrict access in production via nginx)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ─────────────────────────────────────────────────
const submissionsRouter = require('./routes/submissions');
const workersRouter = require('./routes/workers');
const adminRouter = require('./routes/admin');

app.use('/api', submissionsRouter);
app.use('/api', workersRouter);
app.use('/api/admin', adminRouter);

// ─── Health check ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'श्रम सेतु API', timestamp: new Date().toISOString() });
});

// ─── Catch-all: serve index.html for SPA-style navigation ──
app.get('/form', (req, res) => res.sendFile(path.join(__dirname, '../frontend/form.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, '../frontend/register.html')));
app.get('/thankyou', (req, res) => res.sendFile(path.join(__dirname, '../frontend/thankyou.html')));

// ─── Error handler ──────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ success: false, error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 श्रम सेतु Server running on http://localhost:${PORT}`);
  console.log(`   Admin dashboard: http://localhost:${PORT}/admin`);
  console.log(`   API health: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
