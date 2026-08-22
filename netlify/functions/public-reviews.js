const { getAllReviews } = require('../lib/store');

// Public endpoint feeding the homepage Client Feedback section.
// Only 5-star reviews are included — see submit-review.js for why.
exports.handler = async () => {
  const reviews = await getAllReviews();

  const visible = reviews
    .filter((r) => r.rating === 5)
    .sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt))
    .map((r) => ({
      name: r.name,
      location: r.location,
      text: r.text
    }));

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({ reviews: visible })
  };
};
