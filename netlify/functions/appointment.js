const { isAuthorized } = require('../lib/auth');
const { getAllAppointments, saveAllAppointments } = require('../lib/store');
const { STATUS_OPTIONS } = require('../lib/constants');

// Protected endpoint for a single appointment, addressed by ?id=.
// PATCH updates fields (status changes are what drive the public tile),
// DELETE removes the record entirely.
exports.handler = async (event) => {
  if (!isAuthorized(event)) {
    return { statusCode: 401, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ error: 'Unauthorized' }) };
  }

  const id = event.queryStringParameters && event.queryStringParameters.id;
  if (!id) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Missing id' }) };
  }

  const appointments = await getAllAppointments();
  const index = appointments.findIndex((a) => a.id === id);
  if (index === -1) {
    return { statusCode: 404, body: JSON.stringify({ error: 'Not found' }) };
  }

  if (event.httpMethod === 'PATCH') {
    let body;
    try {
      body = JSON.parse(event.body || '{}');
    } catch (error) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid JSON' }) };
    }

    const updated = { ...appointments[index] };
    if (typeof body.status === 'string' && STATUS_OPTIONS.includes(body.status)) updated.status = body.status;
    if (typeof body.job === 'string') updated.job = body.job.trim();
    if (typeof body.area === 'string') updated.area = body.area.trim();
    if (typeof body.name === 'string') updated.name = body.name.trim();
    if (typeof body.phone === 'string') updated.phone = body.phone.trim();
    if (typeof body.details === 'string') updated.details = body.details.trim();
    if (typeof body.notes === 'string') updated.notes = body.notes.trim();
    updated.updatedAt = new Date().toISOString();

    appointments[index] = updated;
    await saveAllAppointments(appointments);

    return {
      statusCode: 200,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appointment: updated })
    };
  }

  if (event.httpMethod === 'DELETE') {
    appointments.splice(index, 1);
    await saveAllAppointments(appointments);
    return { statusCode: 200, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ok: true }) };
  }

  return { statusCode: 405, body: 'Method Not Allowed' };
};
