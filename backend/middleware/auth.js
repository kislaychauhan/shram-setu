const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'dev-token-change-in-production';

function requireAdmin(req, res, next) {
  const authHeader = req.headers['authorization'] || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token || token !== ADMIN_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized. Invalid or missing admin token.' });
  }
  next();
}

module.exports = { requireAdmin };
