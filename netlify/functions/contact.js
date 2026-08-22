const crypto = require('crypto');
const { getAllAppointments, saveAllAppointments } = require('../lib/store');

// Public endpoint: the site's contact form posts here. New leads start
// as status "New" and stay off the public appointments tile until an
// admin reviews them and sets a status in admin.html.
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

  const name = String(body.name || '').trim();
  const phone = String(body.phone || '').trim();
  const item = String(body.item || '').trim();
  const area = String(body.area || '').trim();
  const details = String(body.details || '').trim();

  if (!name || !phone) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Name and phone are required.' }) };
  }

  const now = new Date().toISOString();
  const record = {
    id: crypto.randomUUID(),
    name,
    phone,
    item,
    area,
    details,
    job: item || 'Repair request',
    status: 'New',
    source: 'contact_form',
    submittedAt: now,
    updatedAt: now,
    notes: ''
  };

  const appointments = await getAllAppointments();
  appointments.push(record);
  await saveAllAppointments(appointments);

  return {
    statusCode: 201,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ok: true })
  };
};
