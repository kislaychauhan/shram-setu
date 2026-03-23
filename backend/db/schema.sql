-- ============================================================
-- श्रम सेतु (Shram Setu) — Database Schema
-- ============================================================

-- Problem / service request submissions
CREATE TABLE IF NOT EXISTS submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ticket_id TEXT UNIQUE NOT NULL,
  issue_type TEXT NOT NULL,
  category TEXT,
  subcategory TEXT,
  urgency TEXT,
  city TEXT,
  area TEXT,
  pincode TEXT,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  whatsapp TEXT,
  preferred_language TEXT DEFAULT 'hindi',
  details TEXT,
  file_path TEXT,
  status TEXT DEFAULT 'new',
  assigned_to TEXT,
  admin_note TEXT,
  whatsapp_sent INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Worker / labor registrations
CREATE TABLE IF NOT EXISTS workers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  whatsapp TEXT,
  city TEXT,
  area TEXT,
  service_type TEXT NOT NULL,
  experience_years INTEGER,
  available_timings TEXT,
  languages TEXT,
  expected_wage TEXT,
  id_proof_path TEXT,
  photo_path TEXT,
  verification_status TEXT DEFAULT 'pending',
  is_active INTEGER DEFAULT 1,
  admin_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Admin activity log
CREATE TABLE IF NOT EXISTS admin_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  action TEXT,
  target_id TEXT,
  target_type TEXT,
  admin_note TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
