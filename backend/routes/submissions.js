const express = require('express');
const router = express.Router();
const db = require('../db/database');

function generateTicketId() {
  const year = new Date().getFullYear();
  const row = db.prepare('SELECT COUNT(*) as count FROM submissions').get();
  const seq = String(row.count + 1).padStart(5, '0');
  return `SS-${year}-${seq}`;
}

// POST /api/submit — Submit a problem/service request
router.post('/submit', (req, res) => {
  try {
    const {
      issue_type, category, subcategory, urgency,
      city, area, pincode,
      name, mobile, whatsapp, preferred_language,
      details
    } = req.body;

    // Validate required fields
    if (!issue_type || !name || !mobile) {
      return res.status(400).json({
        success: false,
        error: 'issue_type, name, and mobile are required.'
      });
    }

    // Basic mobile validation
    const mobileClean = String(mobile).replace(/\D/g, '');
    if (mobileClean.length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid 10-digit mobile number.'
      });
    }

    const ticket_id = generateTicketId();

    const stmt = db.prepare(`
      INSERT INTO submissions (
        ticket_id, issue_type, category, subcategory, urgency,
        city, area, pincode, name, mobile, whatsapp,
        preferred_language, details, status
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new'
      )
    `);

    const result = stmt.run(
      ticket_id, issue_type, category || null, subcategory || null, urgency || null,
      city || null, area || null, pincode || null,
      name, mobileClean, whatsapp || null,
      preferred_language || 'hindi', details || null
    );

    // Log the submission
    db.prepare(`INSERT INTO admin_log (action, target_id, target_type) VALUES (?, ?, ?)`)
      .run('new_submission', ticket_id, 'submission');

    res.json({
      success: true,
      ticket_id,
      message: `आपकी समस्या दर्ज हो गई! टिकट नंबर: ${ticket_id}`
    });

  } catch (err) {
    console.error('Submit error:', err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

// GET /api/status/:ticket_id — Check ticket status (public)
router.get('/status/:ticket_id', (req, res) => {
  try {
    const row = db.prepare(`
      SELECT ticket_id, issue_type, category, status, city, created_at
      FROM submissions WHERE ticket_id = ?
    `).get(req.params.ticket_id);

    if (!row) {
      return res.status(404).json({ success: false, error: 'Ticket not found.' });
    }
    res.json({ success: true, ticket: row });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Server error.' });
  }
});

module.exports = router;
