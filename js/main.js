// mobile menu
var nav = document.getElementById('nav');
var burger = document.getElementById('burger');
if (burger && nav) {
  burger.addEventListener('click', function () { nav.classList.toggle('open'); });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') {
      nav.classList.remove('open');
    }
  });
}

// storage helpers
function safeRead(storage, key, fallback) {
  try {
    var raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    return fallback;
  }
}

function safeWrite(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    // ignore storage errors in restricted contexts
  }
}

// ========== LOGIN MODAL (DEMO: ANY 6-DIGIT OTP OPENS DASHBOARD) ==========
var shade = document.getElementById('shade');
var msg = document.getElementById('msg');
var emailInput = document.getElementById('em');
var otpInput = document.getElementById('otp');
var step1 = document.getElementById('step1');
var step2 = document.getElementById('step2');

function openLogin() {
  shade.classList.add('open');
  step1.style.display = 'block';
  step2.style.display = 'none';
  msg.style.color = '';
  msg.textContent = '';
  otpInput.value = '';
  emailInput.focus();
}

function sendDemoOtp() {
  var mail = emailInput.value.trim();
  if (mail.indexOf('@') < 1 || mail.indexOf('.', mail.indexOf('@')) < 0) {
    msg.style.color = '#ff8787';
    msg.textContent = 'Enter a valid email address (e.g. demo@police.example).';
    emailInput.focus();
    return;
  }
  step1.style.display = 'none';
  step2.style.display = 'block';
  msg.style.color = '#f5cc66';
  msg.textContent = 'Demo mode: no email is sent. Enter any 6 digits (e.g. 123456).';
  otpInput.focus();
}

function verifyDemoOtp() {
  var code = otpInput.value.replace(/\D/g, '');
  if (!/^\d{6}$/.test(code)) {
    msg.style.color = '#ff8787';
    msg.textContent = 'The OTP must be exactly 6 digits.';
    otpInput.focus();
    return;
  }
  var mail = emailInput.value.trim() || 'demo@police.example';
  var now = new Date().toLocaleString('en-IN');

  safeWrite(sessionStorage, 'ct_demo_session', {
    email: mail,
    role: 'Inspector (Demo)',
    station: 'Anna Nagar Station (Sample)',
    loginTime: now
  });

  var logs = safeRead(localStorage, 'ct_demo_audit', []);
  logs.unshift({
    time: now,
    officer: mail,
    action: 'LOGIN (Demo OTP)',
    details: 'OTP step verified in demo mode',
    before: 'Logged out',
    after: 'Session active'
  });
  safeWrite(localStorage, 'ct_demo_audit', logs.slice(0, 50));

  msg.style.color = '#51cf66';
  msg.textContent = 'OTP accepted! Opening Officer Dashboard...';
  setTimeout(function () {
    window.location.href = 'dashboard.html';
  }, 420);
}

document.querySelectorAll('[data-login]').forEach(function (b) {
  b.addEventListener('click', openLogin);
});
document.getElementById('close').onclick = function () { shade.classList.remove('open'); };
shade.addEventListener('click', function (e) { if (e.target === shade) shade.classList.remove('open'); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') shade.classList.remove('open'); });

document.getElementById('sendOtp').onclick = sendDemoOtp;
document.getElementById('verify').onclick = verifyDemoOtp;

var backBtn = document.getElementById('backToEmail');
if (backBtn) {
  backBtn.addEventListener('click', function () {
    step1.style.display = 'block';
    step2.style.display = 'none';
    msg.textContent = '';
    emailInput.focus();
  });
}

otpInput.addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').slice(0, 6);
});
emailInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { e.preventDefault(); sendDemoOtp(); }
});
otpInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { e.preventDefault(); verifyDemoOtp(); }
});

if (window.location.hash === '#login') {
  openLogin();
}

// ========== HERO SEARCH BAR ==========
var navSearchBtn = document.getElementById('navSearchBtn');
var heroSearchInput = document.getElementById('heroSearchInput');
var heroSearchForm = document.getElementById('heroSearchForm');
var searchFeedback = document.getElementById('searchFeedback');

if (navSearchBtn && heroSearchInput) {
  navSearchBtn.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(function () { heroSearchInput.focus(); }, 250);
  });
}

if (heroSearchForm) {
  heroSearchForm.addEventListener('submit', function (e) {
    e.preventDefault();
    var q = heroSearchInput.value.trim().toLowerCase();
    if (!q) {
      searchFeedback.textContent = 'Try searching "login", "FIR", "stations", "news", or "audit".';
      return;
    }
    if (/login|otp|officer|dashboard|suspect/.test(q)) {
      searchFeedback.textContent = 'Opening Officer Demo Login...';
      openLogin();
    } else if (/station|map|zone|patrol/.test(q)) {
      searchFeedback.textContent = 'Jumping to Station Network Map.';
      document.getElementById('network').scrollIntoView({ behavior: 'smooth' });
    } else if (/fir|report|complain|theft|fraud|crime/.test(q)) {
      searchFeedback.textContent = 'Jumping to File a Report form.';
      document.getElementById('report').scrollIntoView({ behavior: 'smooth' });
    } else if (/news|update|headline/.test(q)) {
      searchFeedback.textContent = 'Jumping to News & Latest Updates.';
      document.getElementById('news').scrollIntoView({ behavior: 'smooth' });
    } else if (/audit|data|stat|public|info/.test(q)) {
      searchFeedback.textContent = 'Jumping to Public Information & Crime Data.';
      document.getElementById('transparency').scrollIntoView({ behavior: 'smooth' });
    } else {
      searchFeedback.textContent = 'Showing Police Services section for "' + heroSearchInput.value.trim() + '".';
      document.getElementById('services').scrollIntoView({ behavior: 'smooth' });
    }
  });
}

// ========== INTERACTIVE STATION MAP ==========
var stations = [
  { zone: 'Zone 3 \u2022 HQ', name: 'Anna Nagar Police Station', addr: '2nd Avenue, Anna Nagar (Sample Address)', firs: 48, units: 12 },
  { zone: 'Zone 1 \u2022 Central', name: 'T. Nagar Police Station', addr: 'Pondy Bazaar Main Rd (Sample Address)', firs: 61, units: 15 },
  { zone: 'Zone 4 \u2022 South', name: 'Tambaram Police Station', addr: 'GST Road, Tambaram (Sample Address)', firs: 52, units: 11 },
  { zone: 'Zone 2 \u2022 Transit', name: 'Koyambedu Police Station', addr: 'CMBT Complex Road (Sample Address)', firs: 39, units: 10 },
  { zone: 'Zone 5 \u2022 East', name: 'Velachery Police Station', addr: '100 Feet Bypass Rd (Sample Address)', firs: 34, units: 9 },
  { zone: 'Zone 6 \u2022 Coastal', name: 'Adyar Police Station', addr: 'LB Road, Adyar (Sample Address)', firs: 29, units: 8 }
];

var activeStation = 0;
var pins = document.querySelectorAll('.map-pin');

function selectStation(idx) {
  var st = stations[idx];
  if (!st) return;
  activeStation = idx;
  pins.forEach(function (p, i) { p.classList.toggle('active', i === idx); });
  document.getElementById('stZone').textContent = st.zone;
  document.getElementById('stName').textContent = st.name;
  document.getElementById('stAddr').textContent = st.addr;
  document.getElementById('stFirs').textContent = st.firs;
  document.getElementById('stUnits').textContent = st.units;
}

pins.forEach(function (pin) {
  pin.addEventListener('click', function () {
    selectStation(+this.getAttribute('data-station'));
  });
});

var cycleBtn = document.getElementById('cycleStationBtn');
if (cycleBtn) {
  cycleBtn.addEventListener('click', function () {
    selectStation((activeStation + 1) % stations.length);
  });
}

// ========== DEMO REPORT FORM ==========
document.getElementById('firForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var ref = 'DEMO-' + Math.floor(100000 + Math.random() * 900000);
  var report = {
    ref: ref,
    name: document.getElementById('f1').value.trim(),
    phone: document.getElementById('f2').value.trim(),
    type: document.getElementById('f3').value,
    area: document.getElementById('f4').value.trim(),
    details: document.getElementById('f5').value.trim(),
    date: new Date().toLocaleDateString('en-IN'),
    status: 'Pending Review'
  };
  var reports = safeRead(localStorage, 'ct_demo_reports', []);
  reports.unshift(report);
  safeWrite(localStorage, 'ct_demo_reports', reports.slice(0, 30));

  var box = document.getElementById('sent');
  box.style.display = 'block';
  box.textContent = 'Report saved. Reference ID: ' + ref + '. Log in with any 6-digit OTP to view it inside the Officer Dashboard.';
  this.reset();
});

// ========== COUNT-UP NUMBERS ==========
var seen = false;
function countUp() {
  document.querySelectorAll('[data-n]').forEach(function (el) {
    var end = +el.dataset.n, cur = 0, step = Math.max(1, Math.round(end / 45));
    var t = setInterval(function () {
      cur += step;
      if (cur >= end) { cur = end; clearInterval(t); }
      el.textContent = cur.toLocaleString('en-IN') + (end >= 500 ? '+' : '');
    }, 24);
  });
}
var statsEl = document.getElementById('stats');
if (statsEl) {
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (items, obs) {
      if (items[0].isIntersecting && !seen) { seen = true; countUp(); obs.disconnect(); }
    }).observe(statsEl);
  } else {
    countUp();
  }
}
