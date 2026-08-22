const crypto = require('crypto');
const { isAuthorized } = require('../lib/auth');
const { getAllAppointments, saveAllAppointments } = require('../lib/store');
const { STATUS_OPTIONS } = require('../lib/constants');

// Protected endpoint: GET lists every appointment for the admin table,
// POST adds a manually-entered customer.
exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  if (event.httpMethod === 'GET') {
    const appointments = await getAllAppointments();
    appointments.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointments })
    };
  }

  if (event.httpMethod === 'POST') {
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch (error) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
    }

    const name = String(body.name || '').trim();
    const phone = String(body.phone || '').trim();
    const job = String(body.job || '').trim();
    const area = String(body.area || '').trim();
    const details = String(body.details || '').trim();
    const notes = String(body.notes || '').trim();
    const status = STATUS_OPTIONS.includes(body.status) ? body.status : 'Scheduled';

    if (!name || !job) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Name and job are required.' }) };
    }

    const now = new Date().toISOString();
    const record = {
      id: crypto.randomUUID(),
      name,
      phone,
      item: job,
      area,
      details,
      job,
      status,
      source: 'manual',
      submittedAt: now,
      updatedAt: now,
      notes
    };

    const appointments = await getAllAppointments();
    appointments.push(record);
    await saveAllAppointments(appointments);

    return {
      statusCode: 201,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointment: record })
    };
  }

  return { statusCode: 405, body: 'Method Not Allowed' };
};
