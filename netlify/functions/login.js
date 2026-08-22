const { passwordMatches } = require('../lib/auth');

// Public endpoint used only to validate a password attempt from admin.html
// before storing it in localStorage. Every other admin function re-checks
// the password on each request, so this is a UX convenience, not the
// security boundary.
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (error) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
  }

  if (!process.env.ADMIN_PASSWORD) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'ADMIN_PASSWORD is not configured on the server.' })
    };
  }

  if (!passwordMatches(body.password)) {
    return { statusCode: 401, body: JSON.stringify({ error: 'Incorrect password.' }) };
  }

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true })
  };
};
