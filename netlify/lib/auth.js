const crypto = require('crypto');

function passwordMatches(provided) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !provided) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function isAuthorized(event) {
  const header = event.headers.authorization || event.headers.Authorization || '';
  const provided = header.replace(/^Bearer\s+/i, '').trim();
  return passwordMatches(provided);
}

module.exports = { isAuthorized, passwordMatches };
