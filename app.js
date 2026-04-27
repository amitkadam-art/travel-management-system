/* ══════════════════════════════════════
   VoyageX — Bus Travel Management System
   Application JavaScript
══════════════════════════════════════ */

'use strict';

// ═══════════════════ STATE ═══════════════════
const state = {
  currentPage: 'home',
  bookingStep: 1,
  selectedBus: null,
  selectedSeats: [],
  passengers: 1,
  from: '',
  to: '',
  date: '',
  payMethod: 'upi',
  promoApplied: false,
  itinerary: [],
  busViewMode: 'list',
  destFilter: 'all'
};

// ═══════════════════ DATA ═══════════════════
const DESTINATIONS = [
  { id:1, city:'Mumbai', region:'maharashtra', emoji:'🌆', price:250, time:'3h 30m', desc:'City of Dreams' },
  { id:2, city:'Pune', region:'maharashtra', emoji:'🏛️', price:320, time:'4h', desc:'Oxford of the East' },
  { id:3, city:'Nashik', region:'maharashtra', emoji:'🍇', price:280, time:'3h', desc:'Wine Capital of India' },
  { id:4, city:'Nagpur', region:'maharashtra', emoji:'🍊', price:680, time:'8h', desc:'Orange City' },
  { id:5, city:'Aurangabad', region:'maharashtra', emoji:'🏯', price:450, time:'6h', desc:'City of Gates' },
  { id:6, city:'Kolhapur', region:'maharashtra', emoji:'🎭', price:380, time:'5h', desc:'The Kolhapuri Capital' },
  { id:7, city:'Goa', region:'goa', emoji:'🏖️', price:780, time:'9h', desc:'Pearl of the Orient' },
  { id:8, city:'Bangalore', region:'south', emoji:'🌿', price:920, time:'11h', desc:'Garden City' },
  { id:9, city:'Chennai', region:'south', emoji:'🌊', price:1100, time:'14h', desc:'Gateway of the South' },
  { id:10, city:'Hyderabad', region:'south', emoji:'💎', price:850, time:'10h', desc:'City of Pearls' },
  { id:11, city:'Delhi', region:'north', emoji:'🕌', price:1500, time:'22h', desc:'Heart of India' },
  { id:12, city:'Jaipur', region:'north', emoji:'🏰', price:1350, time:'20h', desc:'Pink City' },
];

const BUSES = [
  { id:1, name:'Maharashtra Express', type:'ac', seats:36, available:22, price:350, departs:'06:00', arrives:'09:30', duration:'3h 30m', rating:4.8, amenities:['AC','WiFi','USB Charging','Water Bottle'] },
  { id:2, name:'Deccan Queen Travels', type:'ac', seats:40, available:8, price:280, departs:'08:30', arrives:'12:00', duration:'3h 30m', rating:4.5, amenities:['AC','Blanket','Reading Light'] },
  { id:3, name:'Sahyadri Sleeper', type:'sleeper', seats:30, available:15, price:520, departs:'22:00', arrives:'01:30', duration:'3h 30m', rating:4.7, amenities:['Sleeper','AC','WiFi','Curtain','USB'] },
  { id:4, name:'VoyageX Premium', type:'ac', seats:28, available:5, price:680, departs:'07:00', arrives:'10:30', duration:'3h 30m', rating:4.9, amenities:['AC','WiFi','Snacks','USB','Wide Seats'] },
  { id:5, name:'Budget Rider', type:'non-ac', seats:50, available:40, price:150, departs:'05:30', arrives:'09:00', duration:'3h 30m', rating:3.9, amenities:['Non-AC','Fan'] },
  { id:6, name:'Konkan Cruiser', type:'sleeper', seats:24, available:12, price:450, departs:'23:00', arrives:'02:30', duration:'3h 30m', rating:4.6, amenities:['Sleeper','AC','Charging Point'] },
];

// ═══════════════════ LOADER ═══════════════════
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('fade-out');
  }, 1800);
  initPage();
});

// ═══════════════════ INIT ═══════════════════
function initPage() {
  // Set default date
  const today = new Date();
  const formatted = today.toISOString().split('T')[0];
  const dateInput = document.getElementById('sfDate');
  if (dateInput) dateInput.value = formatted;

  // Dark mode toggle
  document.getElementById('darkToggle').addEventListener('click', toggleDark);

  // Navbar scroll
  window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
  });

  // Hamburger
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  // Search tabs
  document.querySelectorAll('.stab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.stab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // Swap button
  document.getElementById('swapBtn').addEventListener('click', swapCities);

  // Render destinations
  renderDestinations();
  renderBusList();
  renderSeatMap();
  updateBookingSummary();
}

// ═══════════════════ NAVIGATION ═══════════════════
function navigate(page) {
  // Close mobile nav
  document.getElementById('navLinks').classList.remove('open');

  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show target
  const target = document.getElementById(page);
  if (target) { target.classList.add('active'); state.currentPage = page; }

  // Update nav links
  document.querySelectorAll('.nav-link').forEach(l => {
    l.classList.toggle('active', l.getAttribute('onclick') && l.getAttribute('onclick').includes(`'${page}'`));
  });

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ═══════════════════ DARK MODE ═══════════════════
function toggleDark() {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
  document.getElementById('darkToggle').innerHTML = isDark
    ? '<i class="fa-solid fa-moon"></i>'
    : '<i class="fa-solid fa-sun"></i>';
}

// ═══════════════════ TOAST ═══════════════════
function showToast(msg, type = 'success') {
  const icons = { success: 'fa-circle-check', error: 'fa-circle-exclamation', warning: 'fa-triangle-exclamation', info: 'fa-circle-info' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.success}"></i><span>${msg}</span>`;
  document.getElementById('toast-container').appendChild(toast);
  setTimeout(() => { toast.classList.add('out'); setTimeout(() => toast.remove(), 350); }, 3500);
}

// ═══════════════════ HOME: SEARCH ═══════════════════
function swapCities() {
  const from = document.getElementById('sfFrom');
  const to = document.getElementById('sfTo');
  [from.value, to.value] = [to.value, from.value];
}

function searchBuses() {
  const from = document.getElementById('sfFrom').value.trim();
  const to = document.getElementById('sfTo').value.trim();
  const date = document.getElementById('sfDate').value;

  if (!from || !to) { showToast('Please enter From and To cities', 'warning'); return; }
  if (from.toLowerCase() === to.toLowerCase()) { showToast('Origin and destination cannot be the same', 'error'); return; }

  state.from = from; state.to = to; state.date = date;
  state.passengers = parseInt(document.getElementById('sfPassengers').value);

  // Update bus search bar
  document.getElementById('bsb-from').textContent = from;
  document.getElementById('bsb-to').textContent = to;
  document.getElementById('bsb-date').textContent = date ? new Date(date).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short' }) : 'Today';
  document.getElementById('payAmount').textContent = '₹0';

  navigate('booking');
  goToStep(1);
  showToast(`Searching buses from ${from} to ${to}...`, 'info');
}

function quickBook(from, to) {
  document.getElementById('sfFrom').value = from;
  document.getElementById('sfTo').value = to;
  state.from = from; state.to = to;
  document.getElementById('bsb-from').textContent = from;
  document.getElementById('bsb-to').textContent = to;
  navigate('booking');
  goToStep(1);
}

// ═══════════════════ DESTINATIONS ═══════════════════
function renderDestinations() {
  const grid = document.getElementById('destGrid');
  if (!grid) return;
  const filtered = getFilteredDests();
  if (filtered.length === 0) {
    grid.innerHTML = '<p style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:40px">No destinations found</p>';
    return;
  }
  grid.innerHTML = filtered.map(d => `
    <div class="dest-card" data-region="${d.region}" onclick="quickBook('Mumbai','${d.city}')">
      <div class="dest-img" style="background:linear-gradient(135deg,${hashColor(d.city,1)},${hashColor(d.city,2)})">
        <span style="font-size:3.5rem">${d.emoji}</span>
        <div class="dest-region-tag">${capitalize(d.region)}</div>
      </div>
      <div class="dest-body">
        <div class="dest-city">${d.city}</div>
        <div class="dest-meta">
          <span>${d.desc}</span>
          <span class="dest-price">from ₹${d.price}</span>
        </div>
        <div class="dest-meta" style="margin-top:4px">
          <span>⏱ ${d.time}</span>
          <span>⭐ 4.${Math.floor(Math.random()*3)+6}</span>
        </div>
      </div>
      <button class="dest-card-btn">Book Now →</button>
    </div>
  `).join('');
}

function getFilteredDests() {
  const search = document.getElementById('destSearch')?.value.toLowerCase() || '';
  return DESTINATIONS.filter(d => {
    const matchRegion = state.destFilter === 'all' || d.region === state.destFilter;
    const matchSearch = d.city.toLowerCase().includes(search) || d.desc.toLowerCase().includes(search);
    return matchRegion && matchSearch;
  });
}

function filterDestinations() { renderDestinations(); }

function filterByRegion(region, btn) {
  state.destFilter = region;
  document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  renderDestinations();
}

function hashColor(str, offset) {
  let h = 0;
  for (let c of str) h = ((h << 5) - h) + c.charCodeAt(0) + offset * 37;
  const hue = Math.abs(h) % 360;
  return `hsl(${hue},55%,35%)`;
}

function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

// ═══════════════════ BOOKING ═══════════════════
function goToStep(step) {
  // Must select a bus before choosing a seat
  if (step === 2 && !state.selectedBus) {
    showToast('Please select a bus first', 'warning');
    return;
  }
  // Must select at least one seat before passenger info
  if (step === 3 && state.selectedSeats.length === 0) {
    showToast('Please select at least one seat', 'warning');
    return;
  }
  // Validate passenger form before going to payment
  if (step === 4 && !validatePassengerForm()) return;

  state.bookingStep = step;
  document.querySelectorAll('.booking-step-content').forEach((el, i) => {
    el.classList.toggle('hidden', i + 1 !== step);
  });
  document.querySelectorAll('.step[id^="step-indicator"]').forEach((el, i) => {
    el.classList.remove('active', 'done');
    if (i + 1 < step) el.classList.add('done');
    if (i + 1 === step) el.classList.add('active');
  });
  // Build passenger forms when entering step 3
  if (step === 3) {
    buildPassengerForms();
  }
  // Update payment summary when entering step 4
  if (step === 4) {
    updateBookingSummary();
  }
  window.scrollTo({ top: 70, behavior: 'smooth' });
}

// ── BUS LIST ──
function renderBusList() {
  const list = document.getElementById('busList');
  if (!list) return;
  list.innerHTML = BUSES.map(b => `
    <div class="bus-card ${state.selectedBus?.id === b.id ? 'selected' : ''}" id="bus-${b.id}" onclick="selectBus(${b.id})">
      <div class="bus-icon">🚌</div>
      <div class="bus-details">
        <div class="bus-name">${b.name} <span style="font-size:.75rem;font-weight:400;color:var(--text-muted)">★ ${b.rating}</span></div>
        <div class="bus-tags">
          <span class="bus-tag ${b.type === 'ac' || b.type === 'sleeper' ? 'ac' : ''}">${b.type.toUpperCase()}</span>
          ${b.amenities.includes('WiFi') ? '<span class="bus-tag wifi">WiFi</span>' : ''}
          ${b.amenities.includes('USB Charging') || b.amenities.includes('USB') ? '<span class="bus-tag">USB</span>' : ''}
          ${b.type === 'sleeper' ? '<span class="bus-tag">Sleeper</span>' : ''}
        </div>
        <div class="bus-timing">
          <span>🕐 ${b.departs} → ${b.arrives}</span>
          <span>⏱ ${b.duration}</span>
          <span>${b.amenities.join(' · ')}</span>
        </div>
      </div>
      <div class="bus-price-col">
        <div class="bus-price">₹${b.price}</div>
        <div class="bus-seats">${b.available} seats left</div>
        <button class="bus-book-btn" onclick="event.stopPropagation();selectBus(${b.id});goToStep(2)">Select →</button>
      </div>
    </div>
  `).join('');
}

function selectBus(id) {
  state.selectedBus = BUSES.find(b => b.id === id);
  state.selectedSeats = [];
  document.querySelectorAll('.bus-card').forEach(c => c.classList.remove('selected'));
  document.getElementById(`bus-${id}`)?.classList.add('selected');
  showToast(`${state.selectedBus.name} selected!`, 'success');
}

function toggleView(mode) {
  state.busViewMode = mode;
  const list = document.getElementById('busList');
  list.classList.toggle('grid-view', mode === 'grid');
  document.getElementById('listView').classList.toggle('active', mode === 'list');
  document.getElementById('gridView').classList.toggle('active', mode === 'grid');
}

function filterBuses(val, type) {
  // Simple client-side filter for demo
  const cards = document.querySelectorAll('.bus-card');
  cards.forEach(card => {
    const bus = BUSES.find(b => card.id === `bus-${b.id}`);
    if (!bus) return;
    let show = true;
    if (type === 'type' && val !== 'all') show = bus.type === val;
    card.style.display = show ? '' : 'none';
  });
}

// ── SEAT MAP ──
function renderSeatMap() {
  const grid = document.getElementById('seatGrid');
  if (!grid) return;
  const rows = 9;
  // Pre-booked seats
  const bookedSeats = ['1A','2B','3C','4D','5A','6C','7B','8D','1C'];
  let html = '';
  for (let r = 1; r <= rows; r++) {
    const rowSeats = ['A','B','','C','D'];
    html += '<div class="seat-row">';
    rowSeats.forEach(s => {
      if (!s) { html += '<div class="seat-aisle"></div>'; return; }
      const id = `${r}${s}`;
      const isBooked = bookedSeats.includes(id);
      html += `<div class="seat ${isBooked ? 'booked' : 'available'}" id="seat-${id}" data-seat="${id}" onclick="${isBooked ? '' : `toggleSeat('${id}')`}">${id}</div>`;
    });
    html += '</div>';
  }
  grid.innerHTML = html;
}

function toggleSeat(id) {
  const idx = state.selectedSeats.indexOf(id);
  const el = document.getElementById(`seat-${id}`);
  if (idx === -1) {
    if (state.selectedSeats.length >= (state.passengers || 1)) {
      showToast(`You can select up to ${state.passengers || 1} seat(s)`, 'warning');
      return;
    }
    state.selectedSeats.push(id);
    el.classList.add('selected');
    el.classList.remove('available');
  } else {
    state.selectedSeats.splice(idx, 1);
    el.classList.remove('selected');
    el.classList.add('available');
  }
  updateSeatSummary();
}

function updateSeatSummary() {
  const sum = document.getElementById('seatSummary');
  const btn = document.getElementById('proceedStep3');
  if (state.selectedSeats.length === 0) {
    sum.innerHTML = '<p>No seats selected</p>';
    btn.disabled = true;
  } else {
    const price = (state.selectedBus?.price || 350) * state.selectedSeats.length;
    sum.innerHTML = `<strong>Selected:</strong> ${state.selectedSeats.join(', ')} &nbsp;|&nbsp; <strong>Total:</strong> ₹${price}`;
    btn.disabled = false;
  }
}

// ── PASSENGER FORM ──
function buildPassengerForms() {
  const container = document.getElementById('passengerForms');
  const count = Math.max(state.selectedSeats.length, 1);
  container.innerHTML = Array.from({ length: count }, (_, i) => `
    <div class="passenger-block">
      <h4>Passenger ${i + 1} — Seat ${state.selectedSeats[i] || '—'}</h4>
      <div class="form-row">
        <div class="form-group">
          <label>First Name *</label>
          <input type="text" id="p${i}_fname" placeholder="First Name" required/>
        </div>
        <div class="form-group">
          <label>Last Name *</label>
          <input type="text" id="p${i}_lname" placeholder="Last Name" required/>
        </div>
        <div class="form-group">
          <label>Age *</label>
          <input type="number" id="p${i}_age" placeholder="Age" min="1" max="99" required/>
        </div>
        <div class="form-group">
          <label>Gender</label>
          <select id="p${i}_gender">
            <option>Male</option><option>Female</option><option>Other</option>
          </select>
        </div>
      </div>
      ${i === 0 ? `
      <div class="form-row">
        <div class="form-group">
          <label>Phone *</label>
             <input type="tel" id="p0_phone" placeholder="10-digit mobile (e.g., 9876543210)" maxlength="10" oninput="this.value=this.value.replace(/\D/g,'').slice(0,10)" />
        </div>
        <div class="form-group">
          <label>Email *</label>
          <input type="email" id="p0_email" placeholder="you@example.com"/>
        </div>
      </div>` : ''}
    </div>
  `).join('');
}

function validatePassengerForm() {
  const count = Math.max(state.selectedSeats.length, 1);
  // If forms haven't been built yet, build them first
  if (!document.getElementById('p0_fname')) {
    showToast('Please fill in passenger details', 'warning');
    return false;
  }
  for (let i = 0; i < count; i++) {
    const fn = document.getElementById(`p${i}_fname`)?.value.trim();
    const ln = document.getElementById(`p${i}_lname`)?.value.trim();
    const age = document.getElementById(`p${i}_age`)?.value;
    if (!fn || !ln || !age) {
      showToast(`Please fill all required fields for Passenger ${i + 1}`, 'warning');
      document.getElementById(`p${i}_fname`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
  }
  const phone = document.getElementById('p0_phone')?.value.trim();
  const email = document.getElementById('p0_email')?.value.trim();
    if (!/^\d{10}$/.test(phone)) { showToast('Please enter a valid 10-digit mobile number', 'warning'); return false; }
  if (!email || !email.includes('@')) { showToast('Please enter a valid email address', 'warning'); return false; }
  return true;
}

function applyPromo() {
  const code = document.getElementById('promoCode').value.trim().toUpperCase();
  if (code === 'VOYAGE20') {
    state.promoApplied = true;
    showToast('Promo code applied! 20% off ✓', 'success');
    updateBookingSummary();
  } else {
    showToast('Invalid promo code', 'error');
  }
}

// ── BOOKING SUMMARY ──
function updateBookingSummary() {
  const col = document.getElementById('bookingSummary');
  if (!col) return;
  const bus = state.selectedBus;
  const seats = state.selectedSeats;
  const basePrice = (bus?.price || 350) * Math.max(seats.length, 1);
  const convenience = Math.round(basePrice * 0.05);
  const gst = Math.round(basePrice * 0.12);
  let discount = 0;
  if (state.promoApplied) discount = Math.round(basePrice * 0.2);
  const total = basePrice + convenience + gst - discount;

  document.getElementById('payAmount').textContent = `₹${total}`;

  col.innerHTML = `
    <div class="summary-title">Booking Summary</div>
    <div class="summary-line"><span>🚌 ${bus?.name || 'Not selected'}</span></div>
    <div class="summary-line"><span>${state.from || 'Origin'} → ${state.to || 'Destination'}</span></div>
    <div class="summary-line"><span>Seats: ${seats.join(', ') || '—'}</span></div>
    <div class="summary-line"><span>Departure</span><span>${bus?.departs || '—'}</span></div>
    <div class="summary-line"><span>Base Fare</span><span>₹${basePrice}</span></div>
    <div class="summary-line"><span>Convenience Fee</span><span>₹${convenience}</span></div>
    <div class="summary-line"><span>GST (12%)</span><span>₹${gst}</span></div>
    ${discount ? `<div class="summary-line" style="color:var(--accent)"><span>Promo (VOYAGE20)</span><span>-₹${discount}</span></div>` : ''}
    <div class="summary-total"><span>Total</span><span style="color:var(--primary)">₹${total}</span></div>
  `;
  state.totalAmount = total;
}

// ═══════════════════ PAYMENT ═══════════════════
function selectPayMethod(el, method) {
  state.payMethod = method;
  document.querySelectorAll('.pm-option').forEach(e => e.classList.remove('active'));
  el.classList.add('active');
  document.querySelectorAll('.pay-fields').forEach(f => f.classList.add('hidden'));
  document.getElementById(`${method}Fields`).classList.remove('hidden');
}

function formatCard(input) {
  let v = input.value.replace(/\D/g, '').substring(0, 16);
  input.value = v.replace(/(.{4})/g, '$1 ').trim();
  document.getElementById('cardNumDisplay').textContent =
    (input.value + ' •••• •••• •••• ••••').substring(0, 19) || '•••• •••• •••• ••••';
}

function formatExpiry(input) {
  let v = input.value.replace(/\D/g, '');
  if (v.length >= 2) v = v.substring(0,2) + '/' + v.substring(2,4);
  input.value = v;
  document.getElementById('cardExpDisplay').textContent = v || 'MM/YY';
}

function updateCardDisplay() {
  const name = document.getElementById('cardHolder')?.value || 'YOUR NAME';
  document.getElementById('cardHolderDisplay').textContent = name.toUpperCase() || 'YOUR NAME';
}

function fillUpi(app) {
  const handles = { gpay: '@okicici', phonepe: '@ybl', paytm: '@paytm' };
  document.getElementById('upiId').value = 'user' + handles[app];
  showToast(`${capitalize(app)} selected`, 'info');
}

function selectWallet(el) {
  document.querySelectorAll('.wallet-opt').forEach(w => w.classList.remove('selected'));
  el.classList.add('selected');
}

function processPayment() {
  // Validate
  if (state.payMethod === 'upi') {
    const upi = document.getElementById('upiId').value.trim();
    if (!upi || !upi.includes('@')) { showToast('Please enter a valid UPI ID', 'warning'); return; }
  }
  if (state.payMethod === 'card') {
    const num = document.getElementById('cardNum').value.replace(/\s/g,'');
    const cvv = document.getElementById('cardCvv').value;
    if (num.length < 16) { showToast('Please enter a valid 16-digit card number', 'warning'); return; }
    if (cvv.length < 3) { showToast('Please enter a valid CVV', 'warning'); return; }
  }
  if (state.payMethod === 'netbanking') {
    if (!document.getElementById('bankSelect').value) { showToast('Please select a bank', 'warning'); return; }
  }

  // Simulate processing
  const btn = document.querySelector('.pay-btn');
  btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';
  btn.disabled = true;

  setTimeout(() => {
    btn.innerHTML = '<i class="fa-solid fa-lock"></i> Pay Securely ₹' + (state.totalAmount || 0);
    btn.disabled = false;
    showSuccessModal();
  }, 2200);
}

function showSuccessModal() {
  const bus = state.selectedBus;
  const pnr = 'VX' + Math.random().toString(36).substring(2,8).toUpperCase();

  // Store ticket metadata in state so download can access it
  state.lastTicket = {
    pnr,
    busName: bus?.name || 'VoyageX Express',
    from: state.from || 'Mumbai',
    to: state.to || 'Pune',
    departs: bus?.departs || '06:00 AM',
    seats: state.selectedSeats.slice(),
    amount: state.totalAmount || 0,
    date: state.date || new Date().toISOString().split('T')[0]
  };

  document.getElementById('ticketCard').innerHTML = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <div style="font-size:2rem">🎫</div>
      <div>
        <div style="font-family:var(--font-display);font-weight:800;font-size:1.1rem">${state.lastTicket.from} → ${state.lastTicket.to}</div>
        <div style="color:var(--text-muted);font-size:.85rem">PNR: ${state.lastTicket.pnr}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:.88rem">
      <div><strong>Bus</strong><br>${state.lastTicket.busName}</div>
      <div><strong>Departure</strong><br>${state.lastTicket.departs}</div>
      <div><strong>Seats</strong><br>${state.lastTicket.seats.join(', ') || 'A1'}</div>
      <div><strong>Amount Paid</strong><br>₹${state.lastTicket.amount}</div>
    </div>
  `;
  document.getElementById('successModal').classList.remove('hidden');

  // Automatically trigger a download of the confirmation ticket after booking
  setTimeout(() => { try { downloadTicket(); } catch (e) { console.error(e); } }, 800);
}

function closeModal() {
  document.getElementById('successModal').classList.add('hidden');
  // Reset booking
  state.selectedBus = null;
  state.selectedSeats = [];
  state.promoApplied = false;
  navigate('home');
  showToast('Thank you for booking with VoyageX! 🚌', 'success');
}

function downloadTicket() {
  const t = state.lastTicket;
  if (!t) { showToast('No ticket available to download', 'warning'); return; }

  const seats = (t.seats && t.seats.length) ? t.seats.join(', ') : '—';
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>VoyageX Ticket ${t.pnr}</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:Inter,Arial,Helvetica,sans-serif;color:#111;padding:24px;background:#f7f7f9} .card{max-width:720px;margin:0 auto;background:#fff;border-radius:8px;padding:20px;border:1px solid #e6e6e9} h2{margin:0 0 8px} .row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed #eee} .muted{color:#666;font-size:.9rem}</style></head><body><div class="card"><h2>VoyageX — Booking Confirmation</h2><p class="muted">This is your e-ticket. Please keep it for boarding.</p><div class="row"><div><strong>PNR</strong></div><div>${t.pnr}</div></div><div class="row"><div><strong>Route</strong></div><div>${t.from} → ${t.to}</div></div><div class="row"><div><strong>Bus</strong></div><div>${t.busName}</div></div><div class="row"><div><strong>Departure</strong></div><div>${t.departs} • ${new Date(t.date).toLocaleDateString()}</div></div><div class="row"><div><strong>Seats</strong></div><div>${seats}</div></div><div class="row"><div><strong>Amount Paid</strong></div><div>₹${t.amount}</div></div><p style="margin-top:14px;font-size:.9rem;color:#444">Thank you for choosing VoyageX. Safe travels! 🚌</p></div></body></html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `voyagex-ticket-${t.pnr}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  showToast('Ticket downloaded to your device!', 'success');
}

// ═══════════════════ ITINERARY ═══════════════════
function addItinStop() {
  const city = document.getElementById('itinCity').value.trim();
  const date = document.getElementById('itinDate').value;
  const nights = parseInt(document.getElementById('itinNights').value) || 1;
  const notes = document.getElementById('itinNotes').value.trim();

  if (!city) { showToast('Please enter a city name', 'warning'); return; }

  state.itinerary.push({ city, date, nights, notes });
  renderItinerary();

  // Clear form
  document.getElementById('itinCity').value = '';
  document.getElementById('itinNotes').value = '';
  document.getElementById('itinNights').value = 1;

  showToast(`${city} added to itinerary!`, 'success');
}

function renderItinerary() {
  const tl = document.getElementById('itinTimeline');
  const sumEl = document.getElementById('itinSummary');

  if (state.itinerary.length === 0) {
    tl.innerHTML = `<div class="itin-empty"><div class="itin-empty-icon">🗺️</div><p>Add stops to build your itinerary</p></div>`;
    sumEl.innerHTML = '';
    return;
  }

  tl.innerHTML = state.itinerary.map((stop, i) => `
    <div class="itin-stop">
      <div class="itin-dot">${i + 1}</div>
      <div class="itin-content">
        <div class="itin-city">📍 ${stop.city}</div>
        <div class="itin-meta">
          ${stop.date ? `📅 ${new Date(stop.date).toLocaleDateString('en-IN', { weekday:'short', day:'numeric', month:'short', year:'numeric' })} &nbsp;·&nbsp;` : ''}
          🌙 ${stop.nights} night${stop.nights !== 1 ? 's' : ''}
        </div>
        ${stop.notes ? `<div class="itin-notes">📝 ${stop.notes}</div>` : ''}
      </div>
      <button class="itin-remove" onclick="removeStop(${i})"><i class="fa-solid fa-trash"></i></button>
    </div>
  `).join('');

  const totalNights = state.itinerary.reduce((s, x) => s + x.nights, 0);
  const cities = state.itinerary.length;
  sumEl.innerHTML = `
    <span>🏙️ ${cities} city${cities !== 1 ? 's' : ''}</span>
    <span>🌙 ${totalNights} nights total</span>
    <span>🚌 ${Math.max(0, cities - 1)} bus journey${cities !== 2 ? 's' : ''}</span>
  `;
}

function removeStop(index) {
  const city = state.itinerary[index].city;
  state.itinerary.splice(index, 1);
  renderItinerary();
  showToast(`${city} removed from itinerary`, 'info');
}

function clearItinerary() {
  if (state.itinerary.length === 0) return;
  state.itinerary = [];
  renderItinerary();
  showToast('Itinerary cleared', 'info');
}

function exportItinerary() {
  if (state.itinerary.length === 0) { showToast('Add some stops first!', 'warning'); return; }
  const text = '🚌 VoyageX Itinerary\n' + '='.repeat(30) + '\n\n' +
    state.itinerary.map((s, i) => `Stop ${i+1}: ${s.city}\n  Date: ${s.date || 'TBD'}\n  Nights: ${s.nights}\n  Notes: ${s.notes || '—'}`).join('\n\n');
  const blob = new Blob([text], { type: 'text/plain' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'voyagex-itinerary.txt';
  a.click();
  showToast('Itinerary exported!', 'success');
}

// ═══════════════════ CONTACT ═══════════════════
function submitContact() {
  const name = document.getElementById('cName').value.trim();
  const email = document.getElementById('cEmail').value.trim();
  const msg = document.getElementById('cMessage').value.trim();

  if (!name || !email || !msg) { showToast('Please fill all required fields', 'warning'); return; }
  if (!email.includes('@')) { showToast('Please enter a valid email', 'warning'); return; }

  showToast(`Message sent! We'll reply to ${email} within 24 hours.`, 'success');
  document.getElementById('cName').value = '';
  document.getElementById('cEmail').value = '';
  document.getElementById('cMessage').value = '';
}
