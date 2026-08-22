const { getStore } = require('@netlify/blobs');

const STORE_NAME = 'lc-repair-appointments';
const KEY = 'appointments.json';

function store() {
  return getStore(STORE_NAME);
}

async function getAllAppointments() {
  const data = await store().get(KEY, { type: 'json' });
  return Array.isArray(data) ? data : [];
}

async function saveAllAppointments(list) {
  await store().setJSON(KEY, list);
}

module.exports = { getAllAppointments, saveAllAppointments };
