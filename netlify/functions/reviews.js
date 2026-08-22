const { isAuthorized } = require('../lib/auth');
const { getAllReviews } = require('../lib/store');

// Protected endpoint: lists every submitted review (any rating) for the
// admin moderation table, so the owner can see everything — not just
// what's public — and spot spam or fake 5-star reviews to delete.
exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  if (event.httpMethod !== 'GET') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const reviews = await getAllReviews();
  reviews.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reviews })
  };
};
