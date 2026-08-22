const STATUS_OPTIONS = ['New', 'Scheduled', 'En route', 'Diagnosing', 'Completed', 'Cancelled'];

// Statuses that are safe to show to site visitors. "New" (unconfirmed leads)
// and "Cancelled" stay admin-only so spam submissions and cancellations never
// show up on the public Recent Appointments tile.
const PUBLIC_STATUSES = new Set(['Scheduled', 'En route', 'Diagnosing', 'Completed']);

module.exports = { STATUS_OPTIONS, PUBLIC_STATUSES };
