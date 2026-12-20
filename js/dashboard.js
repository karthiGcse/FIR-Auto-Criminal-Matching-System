(function () {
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
      // ignore storage errors
    }
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // check demo session; bounce to homepage login modal if missing
  var session = safeRead(sessionStorage, 'ct_demo_session', null);
  if (!session) {
    window.location.href = 'index.html#login';
    return;
  }

  // populate officer profile & greeting
  var email = session.email || 'demo@police.example';
  var handle = email.split('@')[0].replace(/[._-]+/g, ' ').trim();
  var initials = handle.split(' ').slice(0, 2).map(function (p) { return p.charAt(0).toUpperCase(); }).join('') || 'ID';
  document.getElementById('officerInitials').textContent = initials;
  document.getElementById('officerName').textContent = session.role || 'Inspector (Demo)';
  document.getElementById('officerChip').textContent = email;
  document.getElementById('welcomeTitle').textContent = 'Welcome back, ' + (handle.charAt(0).toUpperCase() + handle.slice(1));
  document.getElementById('sessionMeta').textContent =
    (session.station || 'Anna Nagar Station (Sample)') + ' \u2022 Session started ' + (session.loginTime || 'just now') + ' \u2022 Sample data only.';

  // fictional sample seed data
  var defaultFirs = [
    { id: 'FIR-2025-1042', type: 'Vehicle theft', area: 'Anna Nagar', date: '14 Mar 2025', method: 'Master key', vehicle: 'Two-wheeler', status: 'Under Investigation', notes: 'Parked two-wheeler taken near 2nd Avenue late night.' },
    { id: 'FIR-2025-1039', type: 'Burglary', area: 'T. Nagar', date: '11 Mar 2025', method: 'Window latch', vehicle: 'None', status: 'Open', notes: 'Rear window forced open while residents were away.' },
    { id: 'FIR-2025-1035', type: 'Robbery', area: 'Tambaram', date: '08 Mar 2025', method: 'Night intercept', vehicle: 'Motorbike', status: 'Under Investigation', notes: 'Bag snatched near bus stand around 10:30 PM.' },
    { id: 'FIR-2025-1028', type: 'Fraud', area: 'Adyar', date: '05 Mar 2025', method: 'Phone phishing', vehicle: 'None', status: 'Open', notes: 'Caller posed as bank support and requested OTP.' },
    { id: 'FIR-2025-1021', type: 'Vehicle theft', area: 'Velachery', date: '01 Mar 2025', method: 'Duplicate key', vehicle: 'Scooter', status: 'Closed', notes: 'Vehicle recovered near railway parking lot.' },
    { id: 'FIR-2025-1017', type: 'Theft', area: 'Koyambedu', date: '26 Feb 2025', method: 'Distraction', vehicle: 'None', status: 'Closed', notes: 'Phone recovered from luggage check at bus terminus.' }
  ];

  var sampleCriminals = [
    { id: 'CR-0114', name: 'Sample Profile A', alias: 'Keymaster (Fictional)', primaryCrime: 'Vehicle theft', areas: ['Anna Nagar', 'Velachery', 'Ambattur'], methods: ['Master key', 'Duplicate key', 'Two-wheeler'], priorCases: 4, status: 'Active Watch' },
    { id: 'CR-0208', name: 'Sample Profile B', alias: 'Night Rider (Fictional)', primaryCrime: 'Robbery', areas: ['Tambaram', 'Chromepet', 'Guindy'], methods: ['Night intercept', 'Motorbike'], priorCases: 3, status: 'Active Watch' },
    { id: 'CR-0319', name: 'Sample Profile C', alias: 'Latch (Fictional)', primaryCrime: 'Burglary', areas: ['T. Nagar', 'Kodambakkam', 'Anna Nagar'], methods: ['Window latch', 'Night break-in'], priorCases: 5, status: 'Released on Bail' },
    { id: 'CR-0422', name: 'Sample Profile D', alias: 'Caller X (Fictional)', primaryCrime: 'Fraud', areas: ['Adyar', 'Mylapore', 'Velachery'], methods: ['Phone phishing', 'OTP scam'], priorCases: 2, status: 'Under Inquiry' },
    { id: 'CR-0507', name: 'Sample Profile E', alias: 'Crowd Pick (Fictional)', primaryCrime: 'Theft', areas: ['Koyambedu', 'Central', 'Anna Nagar'], methods: ['Distraction', 'Pickpocket'], priorCases: 6, status: 'Active Watch' },
    { id: 'CR-0612', name: 'Sample Profile F', alias: 'Spanner (Fictional)', primaryCrime: 'Vehicle theft', areas: ['Koyambedu', 'Anna Nagar', 'Mogappair'], methods: ['Master key', 'Scooter', 'Lock break'], priorCases: 3, status: 'Closed Record' }
  ];

  var defaultAudit = [
    { time: '14 Mar 2025, 09:42 AM', officer: 'inspector.demo@police.example', action: 'FIR CREATED', details: 'FIR-2025-1042 filed for Vehicle theft', before: 'None', after: 'Under Investigation' },
    { time: '12 Mar 2025, 04:15 PM', officer: 'si.sample@police.example', action: 'STATUS UPDATED', details: 'FIR-2025-1021 updated after recovery', before: 'Under Investigation', after: 'Closed' }
  ];

  var firs = safeRead(localStorage, 'ct_demo_firs', null);
  if (!firs || !firs.length) {
    firs = defaultFirs.slice();
    safeWrite(localStorage, 'ct_demo_firs', firs);
  }
  var reports = safeRead(localStorage, 'ct_demo_reports', []);
  var auditLogs = safeRead(localStorage, 'ct_demo_audit', []);

  var tabMeta = {
    overview: { title: 'Overview & Analytics', sub: 'Real-time summary of sample FIRs, leads, and officer activity' },
    firs: { title: 'FIR Records', sub: 'Search, filter, and edit case statuses directly inline' },
    leads: { title: 'Suspect Leads', sub: 'Compare an FIR against fictional profiles by crime, area, and MO' },
    criminals: { title: 'Criminal Database', sub: 'Sample reference records and known modus operandi' },
    reports: { title: 'Citizen Reports', sub: 'Inbox synced from the public homepage reporting form' },
    audit: { title: 'Audit Trail', sub: 'Chronological log with before and after change tracking' }
  };

  function addAudit(action, details, before, after) {
    auditLogs.unshift({
      time: new Date().toLocaleString('en-IN'),
      officer: email,
      action: action,
      details: details,
      before: before,
      after: after
    });
    auditLogs = auditLogs.slice(0, 50);
    safeWrite(localStorage, 'ct_demo_audit', auditLogs);
    renderAudit();
    renderActivityFeed();
  }

  var toastTimer;
  function showToast(text) {
    var el = document.getElementById('toast');
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2800);
  }

  function statusPill(status) {
    if (status === 'Closed' || status === 'Converted to FIR' || status === 'Closed Record') {
      return '<span class="pill pill-closed">' + esc(status) + '</span>';
    }
    if (status === 'Under Investigation' || status === 'Released on Bail' || status === 'Under Inquiry') {
      return '<span class="pill pill-inv">' + esc(status) + '</span>';
    }
    if (status === 'Pending Review') {
      return '<span class="pill pill-pending">' + esc(status) + '</span>';
    }
    return '<span class="pill pill-open">' + esc(status) + '</span>';
  }

  function statusClass(status) {
    if (status === 'Closed') return 'st-closed';
    if (status === 'Under Investigation') return 'st-inv';
    return 'st-open';
  }

  function updateKpis() {
    var openCount = firs.filter(function (f) { return f.status !== 'Closed'; }).length;
    var pendingReports = reports.filter(function (r) { return r.status === 'Pending Review'; }).length;
    document.getElementById('kpiFirs').textContent = firs.length;
    document.getElementById('kpiOpen').textContent = openCount;
    document.getElementById('kpiProfiles').textContent = sampleCriminals.length;
    document.getElementById('kpiReports').textContent = pendingReports;
    document.getElementById('reportsCount').textContent = pendingReports;
    document.getElementById('sidebarFirCount').textContent = firs.length;
  }

  // ---------- Analytics Charts ----------
  function renderCharts() {
    // 1) Category Breakdown Bars
    var counts = {};
    firs.forEach(function (f) { counts[f.type] = (counts[f.type] || 0) + 1; });
    var entries = Object.keys(counts).map(function (k) { return { label: k, count: counts[k] }; })
      .sort(function (a, b) { return b.count - a.count; });
    var max = entries.length ? entries[0].count : 1;

    document.getElementById('categoryBars').innerHTML = entries.map(function (item, idx) {
      var pct = Math.round((item.count / max) * 100);
      return '<div class="bar-row">' +
        '<div class="bar-row-head"><span>' + esc(item.label) + '</span><span>' + item.count + ' case' + (item.count === 1 ? '' : 's') + '</span></div>' +
        '<div class="bar-track"><div class="bar-fill ' + (idx % 2 === 1 ? 'dark' : '') + '" style="width:' + pct + '%"></div></div>' +
      '</div>';
    }).join('');

    // 2) Status Donut Chart (SVG)
    var openN = firs.filter(function (f) { return f.status === 'Open'; }).length;
    var invN = firs.filter(function (f) { return f.status === 'Under Investigation'; }).length;
    var closedN = firs.filter(function (f) { return f.status === 'Closed'; }).length;
    var total = firs.length || 1;
    var resRate = Math.round((closedN / total) * 100);

    var r = 60, circ = 2 * Math.PI * r;
    var segClosed = (closedN / total) * circ;
    var segInv = (invN / total) * circ;
    var segOpen = (openN / total) * circ;

    document.getElementById('statusDonut').innerHTML =
      '<svg viewBox="0 0 164 164" width="164" height="164">' +
        '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="#f0ece3" stroke-width="18"/>' +
        '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="#1e7f48" stroke-width="18" stroke-dasharray="' + segClosed + ' ' + circ + '" transform="rotate(-90 82 82)"/>' +
        '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="#d89d2b" stroke-width="18" stroke-dasharray="' + segInv + ' ' + circ + '" stroke-dashoffset="-' + segClosed + '" transform="rotate(-90 82 82)"/>' +
        '<circle cx="82" cy="82" r="' + r + '" fill="none" stroke="#c92a2a" stroke-width="18" stroke-dasharray="' + segOpen + ' ' + circ + '" stroke-dashoffset="-' + (segClosed + segInv) + '" transform="rotate(-90 82 82)"/>' +
      '</svg>' +
      '<div class="donut-center"><strong>' + resRate + '%</strong><span>Closed rate</span></div>';

    document.getElementById('statusLegend').innerHTML =
      '<div class="legend-item"><span class="legend-label"><i class="legend-dot" style="background:#c92a2a"></i>Open</span><strong>' + openN + '</strong></div>' +
      '<div class="legend-item"><span class="legend-label"><i class="legend-dot" style="background:#d89d2b"></i>Investigating</span><strong>' + invN + '</strong></div>' +
      '<div class="legend-item"><span class="legend-label"><i class="legend-dot" style="background:#1e7f48"></i>Closed</span><strong>' + closedN + '</strong></div>';
  }

  // ---------- Overview Recent FIRs & Activity ----------
  function renderRecentFirs() {
    var body = document.getElementById('recentFirBody');
    var slice = firs.slice(0, 4);
    body.innerHTML = slice.map(function (f) {
      return '<tr>' +
        '<td><span class="code-id">' + esc(f.id) + '</span></td>' +
        '<td>' + esc(f.type) + '</td>' +
        '<td>' + esc(f.area) + '</td>' +
        '<td>' + statusPill(f.status) + '</td>' +
        '<td><button type="button" class="btn-sm" data-view-leads="' + esc(f.id) + '">Leads</button></td>' +
      '</tr>';
    }).join('');
    bindLeadButtons(body);
  }

  function renderActivityFeed() {
    var list = auditLogs.concat(defaultAudit).slice(0, 4);
    document.getElementById('activityFeed').innerHTML = list.map(function (a) {
      return '<div class="activity-item">' +
        '<span class="act-dot"></span>' +
        '<div><strong>' + esc(a.action) + '</strong><p>' + esc(a.details) + '</p><small>' + esc(a.time) + '</small></div>' +
      '</div>';
    }).join('');
  }

  function bindLeadButtons(container) {
    container.querySelectorAll('[data-view-leads]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = this.getAttribute('data-view-leads');
        document.getElementById('leadFirSelect').value = id;
        switchTab('leads');
        renderLeads();
      });
    });
  }

  // ---------- All FIRs Table (with inline status editor) ----------
  function renderFirs() {
    var q = document.getElementById('firSearch').value.trim().toLowerCase();
    var sf = document.getElementById('firStatusFilter').value;
    var body = document.getElementById('firTableBody');

    var filtered = firs.filter(function (f) {
      var matchStatus = !sf || f.status === sf;
      var hay = (f.id + ' ' + f.type + ' ' + f.area + ' ' + f.method + ' ' + f.status).toLowerCase();
      return matchStatus && (!q || hay.indexOf(q) !== -1);
    });

    if (!filtered.length) {
      body.innerHTML = '<tr class="empty-row"><td colspan="7">No matching FIR records found.</td></tr>';
      return;
    }

    body.innerHTML = filtered.map(function (f) {
      return '<tr>' +
        '<td><span class="code-id">' + esc(f.id) + '</span></td>' +
        '<td>' + esc(f.type) + '</td>' +
        '<td>' + esc(f.area) + '</td>' +
        '<td>' + esc(f.date) + '</td>' +
        '<td>' + esc(f.method) + '</td>' +
        '<td>' +
          '<select class="status-select ' + statusClass(f.status) + '" data-status-id="' + esc(f.id) + '" aria-label="Change status for ' + esc(f.id) + '">' +
            '<option value="Open"' + (f.status === 'Open' ? ' selected' : '') + '>Open</option>' +
            '<option value="Under Investigation"' + (f.status === 'Under Investigation' ? ' selected' : '') + '>Under Investigation</option>' +
            '<option value="Closed"' + (f.status === 'Closed' ? ' selected' : '') + '>Closed</option>' +
          '</select>' +
        '</td>' +
        '<td><button type="button" class="btn-sm" data-view-leads="' + esc(f.id) + '">View leads</button></td>' +
      '</tr>';
    }).join('');

    bindLeadButtons(body);

    body.querySelectorAll('[data-status-id]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var id = this.getAttribute('data-status-id');
        var next = this.value;
        var fir = firs.find(function (item) { return item.id === id; });
        if (!fir || fir.status === next) return;
        var prev = fir.status;
        fir.status = next;
        safeWrite(localStorage, 'ct_demo_firs', firs);
        this.className = 'status-select ' + statusClass(next);
        addAudit('STATUS UPDATED', id + ' status changed', prev, next);
        updateKpis();
        renderCharts();
        renderRecentFirs();
        renderLeads();
        showToast(id + ' updated to ' + next);
      });
    });
  }

  // ---------- Suspect Leads (with circular SVG gauges) ----------
  function populateLeadSelect() {
    var sel = document.getElementById('leadFirSelect');
    var prev = sel.value;
    sel.innerHTML = firs.map(function (f) {
      return '<option value="' + esc(f.id) + '">' + esc(f.id) + ' \u2013 ' + esc(f.type) + ' (' + esc(f.area) + ')</option>';
    }).join('');
    if (prev && firs.some(function (f) { return f.id === prev; })) {
      sel.value = prev;
    }
  }

  function computeLeads(fir) {
    return sampleCriminals.map(function (c) {
      var score = 20;
      var reasons = [];
      if (c.primaryCrime.toLowerCase() === fir.type.toLowerCase()) {
        score += 38;
        reasons.push('Matches primary crime type: ' + c.primaryCrime);
      }
      var areaHit = c.areas.some(function (a) {
        return a.toLowerCase().indexOf(fir.area.toLowerCase()) !== -1 ||
               fir.area.toLowerCase().indexOf(a.toLowerCase()) !== -1;
      });
      if (areaHit) {
        score += 24;
        reasons.push('Previously linked to area: ' + fir.area);
      }
      var methodText = (fir.method + ' ' + (fir.vehicle || '')).toLowerCase();
      var methodHit = c.methods.filter(function (m) {
        return methodText.indexOf(m.toLowerCase()) !== -1;
      });
      if (methodHit.length) {
        score += 14;
        reasons.push('Similar method/tool: ' + methodHit.join(', '));
      }
      if (!reasons.length) {
        reasons.push('Baseline watchlist comparison (low overlap)');
      }
      return { profile: c, score: Math.min(96, score), reasons: reasons };
    }).sort(function (a, b) { return b.score - a.score; }).slice(0, 4);
  }

  function renderLeads() {
    var id = document.getElementById('leadFirSelect').value;
    var fir = firs.find(function (f) { return f.id === id; }) || firs[0];
    if (!fir) return;

    document.getElementById('selectedFirSummary').innerHTML =
      '<div>' +
        '<h3>' + esc(fir.id) + ' &mdash; ' + esc(fir.type) + '</h3>' +
        '<p>' + esc(fir.area) + ' &bull; ' + esc(fir.date) + ' &bull; Method: ' + esc(fir.method) + '</p>' +
        '<p style="margin-top:6px">' + esc(fir.notes) + '</p>' +
      '</div>' +
      '<div>' + statusPill(fir.status) + '</div>';

    var r = 30, circ = 2 * Math.PI * r;
    document.getElementById('leadsList').innerHTML = computeLeads(fir).map(function (item) {
      var c = item.profile;
      var offset = circ - (item.score / 100) * circ;
      var color = item.score >= 70 ? '#d89d2b' : (item.score >= 45 ? '#e69500' : '#7c828f');
      var li = item.reasons.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
      return '<div class="lead-card">' +
        '<div class="match-gauge">' +
          '<svg viewBox="0 0 74 74" width="74" height="74">' +
            '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="#efeae0" stroke-width="7"/>' +
            '<circle cx="37" cy="37" r="' + r + '" fill="none" stroke="' + color + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + circ + '" stroke-dashoffset="' + offset + '" transform="rotate(-90 37 37)"/>' +
          '</svg>' +
          '<span>' + item.score + '%</span>' +
        '</div>' +
        '<div class="lead-body">' +
          '<h3>' + esc(c.name) + '</h3>' +
          '<div class="lead-sub">' + esc(c.id) + ' &bull; ' + esc(c.alias) + ' &bull; ' + esc(c.status) + '</div>' +
          '<strong style="font-size:11px;text-transform:uppercase;letter-spacing:.04em;color:#12151c">Match reasons</strong>' +
          '<ul class="reason-list">' + li + '</ul>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  // ---------- Criminal Database ----------
  function renderCriminals() {
    var q = document.getElementById('criminalSearch').value.trim().toLowerCase();
    var grid = document.getElementById('profilesGrid');
    var list = sampleCriminals.filter(function (c) {
      var hay = (c.id + ' ' + c.name + ' ' + c.alias + ' ' + c.primaryCrime + ' ' + c.areas.join(' ') + ' ' + c.methods.join(' ')).toLowerCase();
      return !q || hay.indexOf(q) !== -1;
    });
    if (!list.length) {
      grid.innerHTML = '<div class="profile-card"><p style="margin:0;color:var(--cmd-muted)">No sample profiles match your search.</p></div>';
      return;
    }
    grid.innerHTML = list.map(function (c) {
      var letter = c.name.slice(-1);
      var chips = c.methods.map(function (m) { return '<span class="mo-chip">' + esc(m) + '</span>'; }).join('');
      return '<div class="profile-card">' +
        '<div class="profile-head">' +
          '<div class="profile-avatar">' + esc(letter) + '</div>' +
          '<div><h3>' + esc(c.name) + '</h3><div class="profile-alias">' + esc(c.id) + ' &bull; ' + esc(c.alias) + '</div></div>' +
        '</div>' +
        '<div class="profile-meta">' +
          '<div><strong>Primary crime:</strong> ' + esc(c.primaryCrime) + '</div>' +
          '<div><strong>Linked areas:</strong> ' + esc(c.areas.join(', ')) + '</div>' +
          '<div><strong>Prior cases:</strong> ' + esc(c.priorCases) + ' &nbsp;' + statusPill(c.status) + '</div>' +
        '</div>' +
        '<div class="tag-row">' + chips + '</div>' +
      '</div>';
    }).join('');
  }

  // ---------- Citizen Reports ----------
  function renderReports() {
    var body = document.getElementById('reportsTableBody');
    if (!reports.length) {
      body.innerHTML = '<tr class="empty-row"><td colspan="8">No citizen reports submitted yet. Submit one from the homepage &ldquo;File a Report&rdquo; form to see it appear here.</td></tr>';
      return;
    }
    body.innerHTML = reports.map(function (r, idx) {
      var actionBtn = r.status === 'Pending Review'
        ? '<button type="button" class="btn-sm" data-convert="' + idx + '">Convert to FIR</button>'
        : '<span style="font-size:12px;color:var(--cmd-muted)">Converted</span>';
      return '<tr>' +
        '<td><span class="code-id">' + esc(r.ref) + '</span></td>' +
        '<td>' + esc(r.name) + '</td>' +
        '<td>' + esc(r.phone) + '</td>' +
        '<td>' + esc(r.type) + '</td>' +
        '<td>' + esc(r.area) + '</td>' +
        '<td>' + esc(r.date) + '</td>' +
        '<td>' + statusPill(r.status) + '</td>' +
        '<td>' + actionBtn + '</td>' +
      '</tr>';
    }).join('');

    body.querySelectorAll('[data-convert]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = +this.getAttribute('data-convert');
        var rep = reports[idx];
        if (!rep) return;
        var newId = 'FIR-2025-' + Math.floor(1100 + Math.random() * 8900);
        firs.unshift({
          id: newId,
          type: rep.type,
          area: rep.area,
          date: rep.date,
          method: 'Citizen report',
          vehicle: 'Unspecified',
          status: 'Open',
          notes: rep.details
        });
        rep.status = 'Converted to FIR';
        safeWrite(localStorage, 'ct_demo_firs', firs);
        safeWrite(localStorage, 'ct_demo_reports', reports);
        addAudit('REPORT CONVERTED', rep.ref + ' converted to ' + newId, 'Pending Review', newId);
        updateKpis();
        renderCharts();
        renderRecentFirs();
        renderFirs();
        populateLeadSelect();
        renderReports();
        showToast('Converted ' + rep.ref + ' into ' + newId);
      });
    });
  }

  // ---------- Audit Trail ----------
  function renderAudit() {
    var list = auditLogs.concat(defaultAudit);
    document.getElementById('auditCountTag').textContent = list.length + ' events';
    document.getElementById('auditTableBody').innerHTML = list.map(function (entry) {
      var cls = entry.action.indexOf('LOGIN') !== -1 ? 'pill-login'
        : entry.action.indexOf('CONVERTED') !== -1 || entry.action.indexOf('CLOSED') !== -1 ? 'pill-closed'
        : 'pill-inv';
      return '<tr>' +
        '<td>' + esc(entry.time) + '</td>' +
        '<td>' + esc(entry.officer) + '</td>' +
        '<td><span class="pill ' + cls + '">' + esc(entry.action) + '</span></td>' +
        '<td>' + esc(entry.details) + '</td>' +
        '<td><span class="change-arrow">' + esc(entry.before) + '</span></td>' +
        '<td><strong>' + esc(entry.after) + '</strong></td>' +
      '</tr>';
    }).join('');
  }

  // ---------- Navigation & Mobile Drawer ----------
  var sidebar = document.getElementById('sidebar');
  var backdrop = document.getElementById('sidebarBackdrop');
  function closeSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
  }

  function switchTab(tabName) {
    document.querySelectorAll('.nav-item').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach(function (p) {
      p.classList.toggle('active', p.id === 'tab-' + tabName);
    });
    if (tabMeta[tabName]) {
      document.getElementById('pageTitle').textContent = tabMeta[tabName].title;
      document.getElementById('pageSub').textContent = tabMeta[tabName].sub;
    }
    closeSidebar();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.nav-item').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTab(this.getAttribute('data-tab')); });
  });
  document.querySelectorAll('[data-jump]').forEach(function (btn) {
    btn.addEventListener('click', function () { switchTab(this.getAttribute('data-jump')); });
  });
  document.getElementById('mobileMenuBtn').addEventListener('click', function () {
    sidebar.classList.add('open');
    backdrop.classList.add('show');
  });
  document.getElementById('sidebarClose').addEventListener('click', closeSidebar);
  backdrop.addEventListener('click', closeSidebar);

  // ---------- Search & Filters ----------
  document.getElementById('firSearch').addEventListener('input', renderFirs);
  document.getElementById('firStatusFilter').addEventListener('change', renderFirs);
  document.getElementById('leadFirSelect').addEventListener('change', renderLeads);
  document.getElementById('criminalSearch').addEventListener('input', renderCriminals);

  var globalSearch = document.getElementById('globalSearch');
  globalSearch.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      document.getElementById('firSearch').value = this.value;
      switchTab('firs');
      renderFirs();
    }
  });

  // ---------- New FIR Modal ----------
  var firModal = document.getElementById('firModalShade');
  function openFirModal() {
    firModal.classList.add('open');
    document.getElementById('nfArea').focus();
  }
  document.getElementById('openNewFir').addEventListener('click', openFirModal);
  document.getElementById('heroNewFir').addEventListener('click', openFirModal);
  document.getElementById('closeFirModal').addEventListener('click', function () { firModal.classList.remove('open'); });
  firModal.addEventListener('click', function (e) { if (e.target === firModal) firModal.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') firModal.classList.remove('open'); });

  document.getElementById('newFirForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var newId = 'FIR-2025-' + Math.floor(1100 + Math.random() * 8900);
    var fir = {
      id: newId,
      type: document.getElementById('nfType').value,
      area: document.getElementById('nfArea').value.trim(),
      date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
      method: document.getElementById('nfMethod').value.trim(),
      vehicle: document.getElementById('nfVehicle').value.trim() || 'None',
      status: 'Open',
      notes: document.getElementById('nfNotes').value.trim()
    };
    firs.unshift(fir);
    safeWrite(localStorage, 'ct_demo_firs', firs);
    addAudit('FIR CREATED', newId + ' filed (' + fir.type + ', ' + fir.area + ')', 'None', 'Status: Open');
    this.reset();
    firModal.classList.remove('open');
    updateKpis();
    renderCharts();
    renderRecentFirs();
    renderFirs();
    populateLeadSelect();
    renderLeads();
    switchTab('overview');
    showToast('Saved demo ' + newId);
  });

  // ---------- Logout ----------
  document.getElementById('logoutBtn').addEventListener('click', function () {
    addAudit('LOGOUT (Demo)', 'Officer logged out of command center', 'Session active', 'Logged out');
    try { sessionStorage.removeItem('ct_demo_session'); } catch (err) {}
    window.location.href = 'index.html';
  });

  // initial render
  updateKpis();
  renderCharts();
  renderRecentFirs();
  renderActivityFeed();
  renderFirs();
  populateLeadSelect();
  renderLeads();
  renderCriminals();
  renderReports();
  renderAudit();
})();
