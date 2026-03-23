const express = require('express');
const router = express.Router();
const db = require('../db/database');
const { requireAdmin } = require('../middleware/auth');

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'dev-token-change-in-production';

// POST /api/admin/verify-token
router.post('/verify-token', (req, res) => {
  const { token } = req.body;
  if (token === ADMIN_TOKEN) {
    res.json({ success: true, token });
  } else {
    res.status(401).json({ success: false, error: 'Invalid token.' });
  }
});

// ─── SUBMISSIONS ────────────────────────────────────────────

// GET /api/admin/submissions
router.get('/submissions', requireAdmin, (req, res) => {
  try {
    const { status, category, search, from_date, to_date, limit = 50, offset = 0 } = req.query;
    let where = [];
    let params = [];

    if (status) { where.push('status = ?'); params.push(status); }
    if (category) { where.push('category = ?'); params.push(category); }
    if (search) {
      where.push('(name LIKE ? OR mobile LIKE ? OR ticket_id LIKE ? OR city LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q, q);
    }
    if (from_date) { where.push('DATE(created_at) >= ?'); params.push(from_date); }
    if (to_date) { where.push('DATE(created_at) <= ?'); params.push(to_date); }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const countRow = db.prepare(`SELECT COUNT(*) as total FROM submissions ${whereStr}`).get(...params);
    const rows = db.prepare(`
      SELECT * FROM submissions ${whereStr}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), parseInt(offset));

    res.json({ success: true, submissions: rows, total: countRow.total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

// PATCH /api/admin/submissions/:id
router.patch('/submissions/:id', requireAdmin, (req, res) => {
  try {
    const { status, assigned_to, admin_note } = req.body;
    const updates = [];
    const params = [];

    if (status) { updates.push('status = ?'); params.push(status); }
    if (assigned_to !== undefined) { updates.push('assigned_to = ?'); params.push(assigned_to); }
    if (admin_note !== undefined) { updates.push('admin_note = ?'); params.push(admin_note); }
    updates.push('updated_at = CURRENT_TIMESTAMP');

    if (updates.length === 1) {
      return res.status(400).json({ success: false, error: 'No valid fields to update.' });
    }

    params.push(req.params.id);
    db.prepare(`UPDATE submissions SET ${updates.join(', ')} WHERE id = ?`).run(...params);

    db.prepare(`INSERT INTO admin_log (action, target_id, target_type, admin_note) VALUES (?, ?, ?, ?)`)
      .run(`updated_submission_${status || 'note'}`, req.params.id, 'submission', admin_note || null);

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

// ─── WORKERS ───────────────────────────────────────────────

// GET /api/admin/workers
router.get('/workers', requireAdmin, (req, res) => {
  try {
    const { verification_status, city, search, limit = 50, offset = 0 } = req.query;
    let where = [];
    let params = [];

    if (verification_status) { where.push('verification_status = ?'); params.push(verification_status); }
    if (city) { where.push('city LIKE ?'); params.push(`%${city}%`); }
    if (search) {
      where.push('(name LIKE ? OR mobile LIKE ? OR service_type LIKE ?)');
      const q = `%${search}%`;
      params.push(q, q, q);
    }

    const whereStr = where.length ? 'WHERE ' + where.join(' AND ') : '';
    const countRow = db.prepare(`SELECT COUNT(*) as total FROM workers ${whereStr}`).get(...params);
    const rows = db.prepare(`
      SELECT * FROM workers ${whereStr}
      ORDER BY created_at DESC LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), parseInt(offset));

    res.json({ success: true, workers: rows, total: countRow.total });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

// PATCH /api/admin/workers/:id/verify
router.patch('/workers/:id/verify', requireAdmin, (req, res) => {
  try {
    const { verification_status, admin_note } = req.body;
    if (!['verified', 'rejected', 'pending'].includes(verification_status)) {
      return res.status(400).json({ success: false, error: 'Invalid status.' });
    }

    db.prepare(`
      UPDATE workers SET verification_status = ?, admin_note = ? WHERE id = ?
    `).run(verification_status, admin_note || null, req.params.id);

    db.prepare(`INSERT INTO admin_log (action, target_id, target_type, admin_note) VALUES (?, ?, ?, ?)`)
      .run(`worker_${verification_status}`, req.params.id, 'worker', admin_note || null);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

// ─── STATS ─────────────────────────────────────────────────

// GET /api/admin/stats
router.get('/stats', requireAdmin, (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);

    const newToday = db.prepare(`SELECT COUNT(*) as c FROM submissions WHERE DATE(created_at) = ?`).get(today).c;
    const pendingVerifications = db.prepare(`SELECT COUNT(*) as c FROM workers WHERE verification_status = 'pending'`).get().c;
    const activeWorkers = db.prepare(`SELECT COUNT(*) as c FROM workers WHERE is_active = 1 AND verification_status = 'verified'`).get().c;
    const resolvedTotal = db.prepare(`SELECT COUNT(*) as c FROM submissions WHERE status = 'resolved'`).get().c;
    const totalSubmissions = db.prepare(`SELECT COUNT(*) as c FROM submissions`).get().c;
    const totalWorkers = db.prepare(`SELECT COUNT(*) as c FROM workers`).get().c;
    const byStatus = db.prepare(`SELECT status, COUNT(*) as count FROM submissions GROUP BY status`).all();

    res.json({
      success: true,
      stats: {
        newToday, pendingVerifications, activeWorkers,
        resolvedTotal, totalSubmissions, totalWorkers,
        byStatus
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

module.exports = router;
