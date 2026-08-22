const { getStore } = require('@netlify/blobs');

function makeCollection(storeName, key) {
  function store() {
    return getStore(storeName);
  }

  return {
    async getAll() {
      const data = await store().get(key, { type: 'json' });
      return Array.isArray(data) ? data : [];
    },
    async saveAll(list) {
      await store().setJSON(key, list);
    }
  };
}

const appointments = makeCollection('lc-repair-appointments', 'appointments.json');
const reviews = makeCollection('lc-repair-reviews', 'reviews.json');

module.exports = {
  getAllAppointments: appointments.getAll,
  saveAllAppointments: appointments.saveAll,
  getAllReviews: reviews.getAll,
  saveAllReviews: reviews.saveAll
};
