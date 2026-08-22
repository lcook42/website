const { isAuthorized } = require('../lib/auth');
const { getAllReviews, saveAllReviews } = require('../lib/store');

// Protected endpoint for a single review, addressed by ?id=. Delete-only —
// there's nothing to edit on a review, just approve-by-rating (automatic)
// or remove it.
exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  if (event.httpMethod !== 'DELETE') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const id = event.queryStringParameters && event.queryStringParameters.id;
  if (!id) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing id' }) };
  }

  const reviews = await getAllReviews();
  const index = reviews.findIndex((r) => r.id === id);
  if (index === -1) {
    return { statusCode: 404, body: JSON.stringify({ error: 'Not found' }) };
  }

  reviews.splice(index, 1);
  await saveAllReviews(reviews);

  return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true }) };
};
