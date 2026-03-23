const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../db/database');

// Multer storage config
const UPLOADS_DIR = process.env.UPLOADS_DIR || './uploads';
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.pdf', '.webp'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only JPG, PNG, PDF, WEBP allowed.'));
  }
});

// POST /api/register — Worker registration
router.post('/register', upload.fields([
  { name: 'id_proof', maxCount: 1 },
  { name: 'photo', maxCount: 1 }
]), (req, res) => {
  try {
    const {
      name, mobile, whatsapp, city, area,
      service_type, experience_years,
      available_timings, languages, expected_wage
    } = req.body;

    if (!name || !mobile || !service_type) {
      return res.status(400).json({
        success: false,
        error: 'name, mobile, and service_type are required.'
      });
    }

    const mobileClean = String(mobile).replace(/\D/g, '');
    if (mobileClean.length < 10) {
      return res.status(400).json({
        success: false,
        error: 'Please provide a valid 10-digit mobile number.'
      });
    }

    // Check duplicate mobile
    const existing = db.prepare('SELECT id FROM workers WHERE mobile = ?').get(mobileClean);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'इस मोबाइल नंबर से पहले से रजिस्ट्रेशन हो चुका है।'
      });
    }

    const id_proof_path = req.files?.id_proof?.[0]?.filename || null;
    const photo_path = req.files?.photo?.[0]?.filename || null;

    const serviceArr = Array.isArray(service_type) ? service_type.join(',') : service_type;

    const stmt = db.prepare(`
      INSERT INTO workers (
        name, mobile, whatsapp, city, area,
        service_type, experience_years, available_timings,
        languages, expected_wage, id_proof_path, photo_path,
        verification_status, is_active
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 1)
    `);

    const result = stmt.run(
      name, mobileClean, whatsapp || null, city || null, area || null,
      serviceArr, parseInt(experience_years) || 0, available_timings || null,
      languages || null, expected_wage || null,
      id_proof_path, photo_path
    );

    db.prepare(`INSERT INTO admin_log (action, target_id, target_type) VALUES (?, ?, ?)`)
      .run('new_worker', String(result.lastInsertRowid), 'worker');

    res.json({
      success: true,
      worker_id: result.lastInsertRowid,
      message: 'आपका रजिस्ट्रेशन हो गया! सत्यापन के बाद आपको जानकारी मिलेगी।'
    });

  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ success: false, error: 'Server error. Please try again.' });
  }
});

module.exports = router;
