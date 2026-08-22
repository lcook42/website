const STATUS_OPTIONS = ['New', 'Scheduled', 'En route', 'Diagnosing', 'Completed', 'Cancelled'];
const TOKEN_KEY = 'lc_admin_token';

const loginView = document.getElementById('loginView');
const dashView = document.getElementById('dashView');
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const logoutBtn = document.getElementById('logoutBtn');
const addForm = document.getElementById('addForm');
const addMsg = document.getElementById('addMsg');
const addStatusSelect = document.getElementById('addStatus');
const appointmentsBody = document.getElementById('appointmentsBody');
const reviewsBody = document.getElementById('reviewsBody');

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function authedFetch(url, options = {}) {
  const headers = Object.assign({}, options.headers, { Authorization: `Bearer ${getToken()}` });
  const response = await fetch(url, Object.assign({}, options, { headers }));
  if (response.status === 401) {
    clearToken();
    showLogin('Your session expired. Please log in again.');
    throw new Error('Unauthorized');
  }
  return response;
}

function showLogin(errorText) {
  dashView.hidden = true;
  loginView.hidden = false;
  loginError.textContent = errorText || '';
  loginError.classList.toggle('show', Boolean(errorText));
}

function showDashboard() {
  loginView.hidden = true;
  dashView.hidden = false;
  loadAppointments();
  loadReviews();
}

function clearChildren(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function populateStatusSelect() {
  clearChildren(addStatusSelect);
  STATUS_OPTIONS.forEach((s) => {
    const option = document.createElement('option');
    option.value = s;
    option.textContent = s;
    addStatusSelect.appendChild(option);
  });
  addStatusSelect.value = 'Scheduled';
}

function formatUpdatedAt(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

function emptyRow(colspan, message) {
  const tr = document.createElement('tr');
  const td = document.createElement('td');
  td.colSpan = colspan;
  td.className = 'admin-empty';
  td.textContent = message;
  tr.appendChild(td);
  return tr;
}

function buildStatusSelect(currentStatus) {
  const select = document.createElement('select');
  select.className = 'status-select';
  select.dataset.field = 'status';
  STATUS_OPTIONS.forEach((s) => {
    const option = document.createElement('option');
    option.value = s;
    option.textContent = s;
    if (s === currentStatus) option.selected = true;
    select.appendChild(option);
  });
  return select;
}

function buildTextInput(className, field, value) {
  const input = document.createElement('input');
  input.type = 'text';
  input.className = className;
  input.dataset.field = field;
  input.value = value || '';
  return input;
}

function buildRow(appt) {
  const tr = document.createElement('tr');
  tr.dataset.id = appt.id;

  const statusTd = document.createElement('td');
  statusTd.appendChild(buildStatusSelect(appt.status));
  tr.appendChild(statusTd);

  const jobTd = document.createElement('td');
  jobTd.appendChild(buildTextInput('job-input', 'job', appt.job));
  tr.appendChild(jobTd);

  const nameTd = document.createElement('td');
  nameTd.textContent = appt.name || '—';
  tr.appendChild(nameTd);

  const phoneTd = document.createElement('td');
  phoneTd.textContent = appt.phone || '—';
  tr.appendChild(phoneTd);

  const areaTd = document.createElement('td');
  areaTd.appendChild(buildTextInput('area-input', 'area', appt.area));
  tr.appendChild(areaTd);

  const detailsTd = document.createElement('td');
  detailsTd.className = 'details-cell';
  detailsTd.title = appt.details || '';
  detailsTd.textContent = appt.details || '—';
  tr.appendChild(detailsTd);

  const sourceTd = document.createElement('td');
  const sourceBadge = document.createElement('span');
  const isManual = appt.source === 'manual';
  sourceBadge.className = isManual ? 'source-badge manual' : 'source-badge';
  sourceBadge.textContent = isManual ? 'Manual' : 'Contact form';
  sourceTd.appendChild(sourceBadge);
  tr.appendChild(sourceTd);

  const updatedTd = document.createElement('td');
  updatedTd.className = 'updated-cell';
  updatedTd.textContent = formatUpdatedAt(appt.updatedAt);
  tr.appendChild(updatedTd);

  const actionTd = document.createElement('td');
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.dataset.action = 'delete';
  deleteBtn.textContent = 'Delete';
  actionTd.appendChild(deleteBtn);
  tr.appendChild(actionTd);

  return tr;
}

function renderAppointments(appointments) {
  clearChildren(appointmentsBody);

  if (!appointments.length) {
    appointmentsBody.appendChild(
      emptyRow(9, 'No appointments yet. Add one above, or wait for a contact form submission.')
    );
    return;
  }

  appointments.forEach((appt) => appointmentsBody.appendChild(buildRow(appt)));
}

async function loadAppointments() {
  clearChildren(appointmentsBody);
  appointmentsBody.appendChild(emptyRow(9, 'Loading…'));
  try {
    const response = await authedFetch('/api/appointments');
    if (!response.ok) throw new Error('Failed to load appointments');
    const payload = await response.json();
    renderAppointments(Array.isArray(payload.appointments) ? payload.appointments : []);
  } catch (error) {
    if (error.message !== 'Unauthorized') {
      clearChildren(appointmentsBody);
      appointmentsBody.appendChild(emptyRow(9, 'Could not load appointments. Try refreshing.'));
    }
  }
}

async function updateAppointment(id, patch) {
  const response = await authedFetch(`/api/appointment?id=${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch)
  });
  if (!response.ok) throw new Error('Update failed');
}

async function deleteAppointment(id) {
  const response = await authedFetch(`/api/appointment?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Delete failed');
}

appointmentsBody.addEventListener('change', async (e) => {
  const field = e.target.dataset.field;
  if (!field) return;
  const row = e.target.closest('tr');
  const id = row?.dataset.id;
  if (!id) return;

  try {
    await updateAppointment(id, { [field]: e.target.value });
    const updatedCell = row.querySelector('.updated-cell');
    if (updatedCell) updatedCell.textContent = formatUpdatedAt(new Date().toISOString());
  } catch (error) {
    if (error.message !== 'Unauthorized') alert('Could not save that change. Please try again.');
    loadAppointments();
  }
});

appointmentsBody.addEventListener('click', async (e) => {
  if (e.target.dataset.action !== 'delete') return;
  const row = e.target.closest('tr');
  const id = row?.dataset.id;
  if (!id) return;
  if (!confirm('Delete this appointment? This cannot be undone.')) return;

  try {
    await deleteAppointment(id);
    row.remove();
    if (!appointmentsBody.querySelector('tr')) {
      renderAppointments([]);
    }
  } catch (error) {
    if (error.message !== 'Unauthorized') alert('Could not delete that appointment. Please try again.');
  }
});

function buildReviewRow(review) {
  const tr = document.createElement('tr');
  tr.dataset.id = review.id;

  const ratingTd = document.createElement('td');
  const ratingBadge = document.createElement('span');
  const isPublic = review.rating === 5;
  ratingBadge.className = isPublic ? 'source-badge' : 'source-badge manual';
  ratingBadge.textContent = `${review.rating}★${isPublic ? ' · Public' : ''}`;
  ratingTd.appendChild(ratingBadge);
  tr.appendChild(ratingTd);

  const nameTd = document.createElement('td');
  nameTd.textContent = review.name || '—';
  tr.appendChild(nameTd);

  const locTd = document.createElement('td');
  locTd.textContent = review.location || '—';
  tr.appendChild(locTd);

  const textTd = document.createElement('td');
  textTd.className = 'details-cell';
  textTd.title = review.text || '';
  textTd.textContent = review.text || '—';
  tr.appendChild(textTd);

  const submittedTd = document.createElement('td');
  submittedTd.className = 'updated-cell';
  submittedTd.textContent = formatUpdatedAt(review.submittedAt);
  tr.appendChild(submittedTd);

  const actionTd = document.createElement('td');
  const deleteBtn = document.createElement('button');
  deleteBtn.type = 'button';
  deleteBtn.className = 'delete-btn';
  deleteBtn.dataset.action = 'delete-review';
  deleteBtn.textContent = 'Delete';
  actionTd.appendChild(deleteBtn);
  tr.appendChild(actionTd);

  return tr;
}

function renderReviews(reviews) {
  clearChildren(reviewsBody);
  if (!reviews.length) {
    reviewsBody.appendChild(emptyRow(6, 'No reviews submitted yet.'));
    return;
  }
  reviews.forEach((review) => reviewsBody.appendChild(buildReviewRow(review)));
}

async function loadReviews() {
  if (!reviewsBody) return;
  clearChildren(reviewsBody);
  reviewsBody.appendChild(emptyRow(6, 'Loading…'));
  try {
    const response = await authedFetch('/api/reviews');
    if (!response.ok) throw new Error('Failed to load reviews');
    const payload = await response.json();
    renderReviews(Array.isArray(payload.reviews) ? payload.reviews : []);
  } catch (error) {
    if (error.message !== 'Unauthorized') {
      clearChildren(reviewsBody);
      reviewsBody.appendChild(emptyRow(6, 'Could not load reviews. Try refreshing.'));
    }
  }
}

async function deleteReview(id) {
  const response = await authedFetch(`/api/review?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!response.ok) throw new Error('Delete failed');
}

if (reviewsBody) {
  reviewsBody.addEventListener('click', async (e) => {
    if (e.target.dataset.action !== 'delete-review') return;
    const row = e.target.closest('tr');
    const id = row?.dataset.id;
    if (!id) return;
    if (!confirm('Delete this review? This cannot be undone.')) return;

    try {
      await deleteReview(id);
      row.remove();
      if (!reviewsBody.querySelector('tr')) {
        renderReviews([]);
      }
    } catch (error) {
      if (error.message !== 'Unauthorized') alert('Could not delete that review. Please try again.');
    }
  });
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const password = document.getElementById('loginPassword').value;
  const submitBtn = loginForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      showLogin(payload.error || 'Login failed.');
      return;
    }
    setToken(password);
    loginForm.reset();
    showDashboard();
  } catch (error) {
    showLogin('Could not reach the server. Please try again.');
  } finally {
    submitBtn.disabled = false;
  }
});

logoutBtn.addEventListener('click', () => {
  clearToken();
  showLogin();
});

addForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const submitBtn = addForm.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  addMsg.classList.remove('show', 'is-error');

  const payload = {
    name: document.getElementById('addName').value.trim(),
    phone: document.getElementById('addPhone').value.trim(),
    job: document.getElementById('addJob').value.trim(),
    area: document.getElementById('addArea').value.trim(),
    status: addStatusSelect.value,
    details: document.getElementById('addDetails').value.trim()
  };

  try {
    const response = await authedFetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(body.error || 'Could not add customer.');

    addForm.reset();
    populateStatusSelect();
    addMsg.textContent = 'Customer added.';
    addMsg.classList.add('show');
    loadAppointments();
  } catch (error) {
    if (error.message !== 'Unauthorized') {
      addMsg.textContent = error.message || 'Could not add customer.';
      addMsg.classList.add('show', 'is-error');
    }
  } finally {
    submitBtn.disabled = false;
  }
});

populateStatusSelect();

if (getToken()) {
  showDashboard();
} else {
  showLogin();
}
