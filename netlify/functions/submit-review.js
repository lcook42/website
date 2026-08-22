const crypto = require('crypto');
const { getAllReviews, saveAllReviews } = require('../lib/store');

// Public endpoint: the homepage review form posts here. Every rating is
// stored so the owner can see all feedback in admin.html, but only
// 5-star reviews are ever surfaced publicly (see public-reviews.js).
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

  const name = String(body.name || '').trim().slice(0, 80);
  const location = String(body.location || '').trim().slice(0, 80);
  const text = String(body.text || '').trim().slice(0, 600);
  const rating = Number(body.rating);

  if (!name || !text) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Name and review text are required.' }) };
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Rating must be a whole number from 1 to 5.' }) };
  }

  const record = {
    id: crypto.randomUUID(),
    name,
    location,
    text,
    rating,
    submittedAt: new Date().toISOString()
  };

  const reviews = await getAllReviews();
  reviews.push(record);
  await saveAllReviews(reviews);

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true })
  };
};
