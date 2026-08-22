const SHARED_HEADER = `
<header>
  <div class="navbar">
    <a href="index.html" class="brand">
      <span class="brand-mark">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
      </span>
      <span>LC Repair<small>house-call repairs, metro Atlanta</small></span>
    </a>
    <nav class="links">
      <a href="index.html" data-nav="home">Home</a>
      <a href="services.html" data-nav="services">Services</a>
      <a href="about.html" data-nav="about">About</a>
      <a href="contact.html" data-nav="contact">Contact</a>
      <a href="index.html#faq">FAQ</a>
    </nav>
    <div class="nav-cta">
      <a href="tel:+17064619976" class="phone-pill">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        <span>(706) 461-9976</span>
      </a>
      <a href="contact.html" class="btn btn-coral">Request a Quote</a>
      <button class="burger" aria-label="menu">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 12h18M3 6h18M3 18h18"/></svg>
      </button>
    </div>
  </div>
</header>
`;

const SHARED_FOOTER = `
<footer>
  <div class="wrap">
    <nav class="foot-links" aria-label="Site pages">
      <a href="index.html">Home</a>
      <a href="services.html">Services</a>
      <a href="about.html">About</a>
      <a href="contact.html">Contact</a>
      <a href="index.html#faq">FAQ</a>
    </nav>
    <div class="foot-bottom">
      <span>© 2026 LC Repair - Atlanta, GA</span>
      <span class="placeholder-note">Template build - business name, contact info and copy are placeholders.</span>
    </div>
  </div>
</footer>
`;

function injectSharedLayout() {
  const headerMount = document.querySelector('[data-site-header]');
  if (headerMount) {
    headerMount.innerHTML = SHARED_HEADER;
  }

  const footerMount = document.querySelector('[data-site-footer]');
  if (footerMount) {
    footerMount.innerHTML = SHARED_FOOTER;
  }
}

function setActiveNav() {
  const currentPage = document.body.dataset.page;
  if (!currentPage) return;
  document.querySelector(`nav.links [data-nav="${currentPage}"]`)?.classList.add('is-active');
}

function initReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('in'));
  }
}

function initFaq() {
  document.querySelectorAll('.faq-item').forEach((item) => {
    item.querySelector('.faq-q')?.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach((i) => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });
}

const FALLBACK_RECENT_APPOINTMENTS = [
  { job: 'Dryer, no heat', area: 'Decatur', status: 'En route', updatedAt: '2026-08-20T18:15:00-04:00' },
  { job: "iMac won't power on", area: 'Midtown', status: 'Diagnosing', updatedAt: '2026-08-20T16:42:00-04:00' },
  { job: 'Recliner motor replacement', area: 'East Point', status: 'Completed', updatedAt: '2026-08-19T14:05:00-04:00' },
  { job: 'Wi-Fi dead zone', area: 'Buckhead', status: 'Completed', updatedAt: '2026-08-18T11:30:00-04:00' }
];

function statusClassFor(appointmentStatus) {
  const normalized = (appointmentStatus || '').toLowerCase();
  if (normalized.includes('en route') || normalized.includes('scheduled')) return 'st-fx';
  if (normalized.includes('diagnos') || normalized.includes('in progress')) return 'st-en';
  return 'st-ok';
}

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function sortByUpdatedAtDesc(appointments) {
  return [...appointments].sort((a, b) => {
    const dateA = Date.parse(a.updatedAt || '');
    const dateB = Date.parse(b.updatedAt || '');
    const validA = Number.isFinite(dateA);
    const validB = Number.isFinite(dateB);
    if (validA && validB) return dateB - dateA;
    if (validA) return -1;
    if (validB) return 1;
    return 0;
  });
}

async function fetchJsonList(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) return null;
  const payload = await response.json();
  const incoming = Array.isArray(payload) ? payload : payload.appointments;
  return Array.isArray(incoming) && incoming.length > 0 ? incoming : null;
}

async function loadRecentAppointmentsData() {
  try {
    const live = await fetchJsonList('/api/recent-appointments');
    if (live) return { appointments: live, source: 'live' };
  } catch (error) {
    console.warn('Live appointments API unavailable, falling back to local file.', error);
  }

  try {
    const local = await fetchJsonList('recent-appointments.json');
    if (local) return { appointments: local, source: 'local' };
  } catch (error) {
    console.warn('Using demo appointments because recent-appointments.json could not be loaded.', error);
  }

  return { appointments: FALLBACK_RECENT_APPOINTMENTS, source: 'demo' };
}

function buildTicketRow(appt) {
  const row = document.createElement('div');
  row.className = 'ticket-row';

  const label = document.createElement('span');
  const job = document.createElement('span');
  job.className = 'job';
  job.textContent = appt.job || 'Repair appointment';
  const area = document.createElement('span');
  area.className = 'area';
  area.textContent = appt.area || 'Metro Atlanta';
  label.appendChild(job);
  label.appendChild(area);

  const status = document.createElement('span');
  status.className = `ticket-status ${statusClassFor(appt.status)}`;
  status.textContent = appt.status || 'Completed';

  row.appendChild(label);
  row.appendChild(status);
  return row;
}

async function initRecentAppointments() {
  const listMount = document.querySelector('[data-recent-appointments]');
  if (!listMount) return;

  const liveBadge = document.querySelector('[data-appointments-live]');
  const panelFoot = document.querySelector('[data-appointments-foot]');

  const { appointments, source } = await loadRecentAppointmentsData();
  const recent = sortByUpdatedAtDesc(appointments).slice(0, 4);

  listMount.replaceChildren();

  if (recent.length === 0) {
    const row = document.createElement('div');
    row.className = 'ticket-row';
    const label = document.createElement('span');
    const job = document.createElement('span');
    job.className = 'job';
    job.textContent = 'No recent appointments yet';
    const area = document.createElement('span');
    area.className = 'area';
    area.textContent = 'Add a customer in the admin panel';
    label.appendChild(job);
    label.appendChild(area);
    const status = document.createElement('span');
    status.className = 'ticket-status st-en';
    status.textContent = 'Pending';
    row.appendChild(label);
    row.appendChild(status);
    listMount.appendChild(row);

    if (liveBadge) liveBadge.textContent = 'WAITING';
    if (panelFoot) panelFoot.textContent = 'No appointment rows found yet.';
    return;
  }

  recent.forEach((appt) => listMount.appendChild(buildTicketRow(appt)));

  const badgeText = { live: 'LIVE', local: 'AUTO DATA', demo: 'DEMO DATA' }[source] || 'AUTO DATA';
  const footText = {
    live: 'Auto-updated from your admin panel. Newest records appear first.',
    local: 'To update this panel, edit recent-appointments.json. Newest records appear first.',
    demo: 'Showing placeholder data — connect the admin panel to go live.'
  }[source];

  if (liveBadge) liveBadge.textContent = badgeText;
  if (panelFoot) panelFoot.textContent = footText;
}

function initServiceMap() {
  const mapEl = document.getElementById('service-map');
  if (!mapEl || typeof window.L === 'undefined') return;

  const serviceCenter = [33.79, -84.39];
  const serviceRadius = 18000;
  const serviceHistoryPoints = [];
  const areaLabels = [
    { name: 'Midtown', lat: 33.7852, lng: -84.3835 },
    { name: 'Buckhead', lat: 33.8444, lng: -84.3750 },
    { name: 'Old Fourth Ward', lat: 33.7715, lng: -84.3680 },
    { name: 'Inman Park', lat: 33.7622, lng: -84.3622 },
    { name: 'Decatur', lat: 33.7748, lng: -84.2963 },
    { name: 'East Atlanta', lat: 33.7405, lng: -84.3451 },
    { name: 'Sandy Springs', lat: 33.9304, lng: -84.3733 },
    { name: 'Brookhaven', lat: 33.8601, lng: -84.3397 },
    { name: 'Grant Park', lat: 33.7360, lng: -84.3680 },
    { name: 'West End', lat: 33.7415, lng: -84.4160 },
    { name: 'East Point', lat: 33.6802, lng: -84.4394 },
    { name: 'Smyrna', lat: 33.8839, lng: -84.5144 }
  ];

  const map = window.L.map('service-map', {
    zoomControl: false,
    scrollWheelZoom: false,
    dragging: true,
    attributionControl: true,
    doubleClickZoom: false,
    boxZoom: false,
    keyboard: false,
    tap: false,
    zoomSnap: 0.5,
    zoomDelta: 0.5
  }).setView(serviceCenter, 10.6);

  let baseLayerAdded = false;

  // Primary style path: render a full style.json basemap for a noticeably different look.
  if (window.MaplibreGLLeaflet?.maplibreGL && window.maplibregl) {
    try {
      window.MaplibreGLLeaflet.maplibreGL({
        style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
      }).addTo(map);
      baseLayerAdded = true;
    } catch (error) {
      console.warn('MapLibre layer failed, falling back to provider tiles.', error);
    }
  }

  if (!baseLayerAdded && window.L.tileLayer?.provider) {
    try {
      window.L.tileLayer.provider('CartoDB.DarkMatterNoLabels').addTo(map);
      baseLayerAdded = true;
    } catch (error) {
      console.warn('Leaflet provider layer failed, falling back to OSM.', error);
    }
  }

  if (!baseLayerAdded) {
    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
  }

  window.L.circle(serviceCenter, {
    radius: serviceRadius,
    color: '#c9922e',
    fillColor: '#c9922e',
    fillOpacity: 0.06,
    weight: 2
  }).addTo(map);

  areaLabels.forEach((label) => {
    const labelIcon = window.L.divIcon({
      className: 'area-map-label',
      html: `<span>${label.name}</span>`,
      iconSize: null
    });

    window.L.marker([label.lat, label.lng], {
      icon: labelIcon,
      keyboard: false,
      interactive: false
    }).addTo(map);
  });

  // Marker clustering is wired for future service-history dots, currently left empty by request.
  if (window.L.markerClusterGroup && serviceHistoryPoints.length > 0) {
    const clusters = window.L.markerClusterGroup({
      showCoverageOnHover: false,
      spiderfyOnMaxZoom: false,
      zoomToBoundsOnClick: true,
      maxClusterRadius: 34,
      iconCreateFunction(cluster) {
        return window.L.divIcon({
          html: `<span>${cluster.getChildCount()}</span>`,
          className: 'service-cluster',
          iconSize: [30, 30]
        });
      }
    });

    serviceHistoryPoints.forEach(([lat, lng]) => {
      clusters.addLayer(window.L.marker([lat, lng]));
    });

    map.addLayer(clusters);
  }
}

function initMobileNav() {
  const burger = document.querySelector('.burger');
  const links = document.querySelector('nav.links');
  burger?.addEventListener('click', () => {
    const isOpen = links?.style.display === 'flex';
    if (!links) return;
    links.style.cssText = isOpen
      ? ''
      : 'display:flex; position:absolute; top:100%; left:0; right:0; flex-direction:column; background:#faf6ee; padding:20px 28px; border-bottom:1px solid rgba(28,36,48,0.12); gap:18px;';
  });
}

function initBookingForm() {
  const bookingForm = document.getElementById('bookingForm');
  if (!bookingForm) return;

  bookingForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const submitBtn = bookingForm.querySelector('button[type="submit"]');
    const formMsg = document.getElementById('formMsg');
    const payload = {
      name: document.getElementById('fname')?.value.trim() || '',
      phone: document.getElementById('fphone')?.value.trim() || '',
      item: document.getElementById('fitem')?.value || '',
      area: document.getElementById('fneigh')?.value.trim() || '',
      details: document.getElementById('fdetails')?.value.trim() || ''
    };

    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Request failed');

      if (formMsg) {
        formMsg.textContent = "Request received. I'll follow up with a quote and the next available time.";
        formMsg.classList.add('show');
      }
      bookingForm.reset();
    } catch (error) {
      console.error('Contact form submission failed.', error);
      if (formMsg) {
        formMsg.textContent = 'Something went wrong sending your request — please call or text (706) 461-9976 instead.';
        formMsg.classList.add('show');
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function buildReviewCard(review) {
  const card = document.createElement('div');
  card.className = 'testi-card reveal in';

  const stars = document.createElement('div');
  stars.className = 'stars';
  for (let i = 0; i < 5; i += 1) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'currentColor');
    const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
    polygon.setAttribute('points', '12 2 15 9 22 9.5 17 14.5 18.5 22 12 18 5.5 22 7 14.5 2 9.5 9 9');
    svg.appendChild(polygon);
    stars.appendChild(svg);
  }

  const quote = document.createElement('p');
  quote.textContent = `"${review.text}"`;

  const who = document.createElement('div');
  who.className = 'testi-who';
  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = (review.name || '?').trim().charAt(0).toUpperCase() || '?';
  const nameWrap = document.createElement('div');
  const name = document.createElement('div');
  name.className = 'name';
  name.textContent = review.name || 'Anonymous';
  nameWrap.appendChild(name);
  if (review.location) {
    const loc = document.createElement('div');
    loc.className = 'loc';
    loc.textContent = review.location;
    nameWrap.appendChild(loc);
  }
  who.appendChild(avatar);
  who.appendChild(nameWrap);

  card.appendChild(stars);
  card.appendChild(quote);
  card.appendChild(who);
  return card;
}

async function initReviews() {
  const listMount = document.querySelector('[data-reviews-list]');
  if (!listMount) return;

  async function loadReviews() {
    listMount.replaceChildren();
    let reviews = [];
    try {
      const response = await fetch('/api/public-reviews', { cache: 'no-store' });
      if (response.ok) {
        const payload = await response.json();
        if (Array.isArray(payload.reviews)) reviews = payload.reviews;
      }
    } catch (error) {
      console.warn('Reviews API unavailable.', error);
    }

    if (reviews.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'testi-empty';
      empty.textContent = 'No reviews yet — want to be the first?';
      listMount.appendChild(empty);
      return;
    }

    reviews.forEach((review) => listMount.appendChild(buildReviewCard(review)));
  }

  loadReviews();

  const openBtn = document.getElementById('openReviewForm');
  const formWrap = document.getElementById('reviewFormWrap');
  const form = document.getElementById('reviewForm');
  const starPicker = document.getElementById('starPicker');
  const reviewMsg = document.getElementById('reviewMsg');
  if (!openBtn || !formWrap || !form || !starPicker) return;

  let selectedRating = 0;
  const starButtons = Array.from(starPicker.querySelectorAll('.star-btn'));

  function paintStars(value) {
    starButtons.forEach((btn) => {
      btn.classList.toggle('is-active', Number(btn.dataset.value) <= value);
    });
  }

  starPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('.star-btn');
    if (!btn) return;
    selectedRating = Number(btn.dataset.value);
    paintStars(selectedRating);
  });

  openBtn.addEventListener('click', () => {
    formWrap.hidden = !formWrap.hidden;
    if (!formWrap.hidden) formWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!reviewMsg) return;
    reviewMsg.classList.remove('show');

    if (selectedRating < 1) {
      reviewMsg.textContent = 'Please select a star rating.';
      reviewMsg.classList.add('show');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    const payload = {
      name: document.getElementById('revName')?.value.trim() || '',
      location: document.getElementById('revLoc')?.value.trim() || '',
      rating: selectedRating,
      text: document.getElementById('revText')?.value.trim() || ''
    };

    try {
      const response = await fetch('/api/submit-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error('Request failed');

      form.reset();
      selectedRating = 0;
      paintStars(0);
      reviewMsg.textContent = 'Thanks for the feedback! 5-star reviews appear on this page shortly.';
      reviewMsg.classList.add('show');
      loadReviews();
    } catch (error) {
      console.error('Review submission failed.', error);
      reviewMsg.textContent = 'Something went wrong submitting your review — please try again in a moment.';
      reviewMsg.classList.add('show');
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  injectSharedLayout();
  setActiveNav();
  initReveal();
  initFaq();
  initRecentAppointments();
  initReviews();
  initServiceMap();
  initMobileNav();
  initBookingForm();
});
