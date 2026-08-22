const { getAllAppointments } = require('../lib/store');
const { PUBLIC_STATUSES } = require('../lib/constants');

// Public endpoint the homepage tile fetches. Only publicly-safe statuses
// are included — see netlify/lib/constants.js.
exports.handler = async () => {
  const appointments = await getAllAppointments();

  const visible = appointments
    .filter((a) => PUBLIC_STATUSES.has(a.status))
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 4)
    .map((a) => ({
      job: a.job || a.item || 'Repair appointment',
      area: a.area || 'Metro Atlanta',
      status: a.status,
      updatedAt: a.updatedAt
    }));

  return {
    statusCode: 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
    body: JSON.stringify({ appointments: visible })
  };
};
