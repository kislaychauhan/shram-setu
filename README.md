# श्रम सेतु (Shram Setu) — Labor Bridge Platform

A Hindi-first, mobile-optimized full-stack platform connecting blue-collar workers with people and companies who need them, while providing structured legal awareness and issue-resolution support.

---

## 🚀 Quick Start

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env — set ADMIN_TOKEN to a strong secret
```

### 3. Start the server

```bash
node server.js
# or for dev with auto-reload:
npm run dev
```

The server will:
- Create the SQLite database automatically
- Serve frontend files from `/frontend`
- Serve admin dashboard at `/admin`

### 4. Open in browser

```
http://localhost:3000          → Public website
http://localhost:3000/admin/   → Admin dashboard
http://localhost:3000/api/health → API health check
```

---

## 📁 Project Structure

```
shram-setu/
├── backend/
│   ├── server.js              ← Express entry point
│   ├── routes/
│   │   ├── submissions.js     ← POST /api/submit
│   │   ├── workers.js         ← POST /api/register
│   │   └── admin.js           ← Admin API (protected)
│   ├── db/
│   │   ├── schema.sql         ← Database schema
│   │   └── database.js        ← SQLite connection
│   ├── middleware/auth.js     ← Admin token check
│   ├── uploads/               ← File uploads stored here
│   └── .env.example
│
├── frontend/
│   ├── index.html             ← Home page
│   ├── form.html              ← 8-step problem submission form
│   ├── register.html          ← Worker registration
│   ├── thankyou.html          ← Post-submission confirmation
│   ├── css/
│   │   ├── base.css           ← Reset + CSS variables
│   │   ├── components.css     ← Buttons, cards, forms, badges
│   │   └── layout.css         ← Navbar, hero, sections, footer
│   └── js/
│       ├── lang.js            ← Hindi/English toggle
│       ├── form.js            ← Multi-step form logic
│       └── register.js        ← Worker registration logic
│
└── admin/
    └── index.html             ← Single-file admin dashboard
```

---

## 🔑 Environment Variables

| Variable | Description | Required |
|---|---|---|
| `PORT` | Server port (default: 3000) | No |
| `ADMIN_TOKEN` | Secret token for admin access | **Yes** |
| `DB_PATH` | SQLite database path | No |
| `UPLOADS_DIR` | File upload directory | No |
| `ADMIN_WHATSAPP` | Admin WhatsApp number (91XXXXXXXXXX) | Recommended |
| `BASE_URL` | Your production domain | Production |
| `TWILIO_SID` | Twilio Account SID for WA notifications | Optional |
| `TWILIO_AUTH` | Twilio Auth Token | Optional |

---

## 🌐 API Endpoints

### Public
| Method | URL | Description |
|---|---|---|
| `POST` | `/api/submit` | Submit problem/service request |
| `GET` | `/api/status/:ticket_id` | Check ticket status |
| `POST` | `/api/register` | Worker registration |
| `GET` | `/api/health` | Health check |

### Admin (requires `Authorization: Bearer <token>`)
| Method | URL | Description |
|---|---|---|
| `POST` | `/api/admin/verify-token` | Validate admin token |
| `GET` | `/api/admin/stats` | Dashboard statistics |
| `GET` | `/api/admin/submissions` | List submissions (filterable) |
| `PATCH` | `/api/admin/submissions/:id` | Update submission status |
| `GET` | `/api/admin/workers` | List workers (filterable) |
| `PATCH` | `/api/admin/workers/:id/verify` | Verify or reject a worker |

---

## 📱 Features

### Public Website
- **Hindi-first** UI with English toggle (stored in localStorage)
- **8-step guided form** — saves progress automatically; never loses data on reload
- **Worker registration** with file upload (ID proof, photo)
- **WhatsApp float button** on every page
- Mobile-optimized (360px first), fast loading

### Admin Dashboard
- **Password-protected** with token (no user accounts needed)
- **Overview stats** — new today, pending verifications, active workers, resolved
- **Submissions table** — filter by status, category, date, search
- **Detail panel** — update status, assign, add notes
- **Workers table** — verify/reject workers
- **Direct WhatsApp** links per submission/worker row

---

## 🔧 Customization

### WhatsApp Number
Replace all `91XXXXXXXXXX` in frontend HTML files with your actual WhatsApp number.

### Admin Token
Set a strong random secret in `.env`:
```
ADMIN_TOKEN=your-very-long-random-secret-here-64chars
```

### Colors
Edit CSS variables in `frontend/css/base.css`:
```css
:root {
  --color-primary: #1A73E8;  /* Change to your brand color */
  --color-accent:  #34A853;  /* CTA / success color */
}
```

---

## 🚢 Deployment

### Free Tier Option
- **Backend + Frontend**: [Railway.app](https://railway.app) or [Render.com](https://render.com)
- **Database**: SQLite file persists on same server (backup regularly)

### Production Checklist
- [ ] Set strong `ADMIN_TOKEN` in environment
- [ ] Replace all `91XXXXXXXXXX` with real WhatsApp numbers
- [ ] Enable HTTPS (handled by Railway/Render automatically)
- [ ] Set `BASE_URL` in `.env`
- [ ] Schedule regular SQLite backups
- [ ] Test form on slow 3G connection

---

## 📖 Ticket ID Format

Submissions get ticket IDs like: `SS-2026-00042`
- `SS` = Shram Setu prefix
- `2026` = Year
- `00042` = Sequential number (5 digits, zero-padded)

---

*Built for India's blue-collar workforce 🇮🇳 — Hindi-first, 2G-friendly, no login required.*
