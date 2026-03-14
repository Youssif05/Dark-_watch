/* ================================================================
   DarkWatch — app.js
   ================================================================

   فهرس الملف:
   1.  Data (البيانات)
   2.  Navigation System
   3.  Clock (الساعة)
   4.  Heatmap Builder
   5.  Alerts Page
   6.  Search / Leaked Data
   7.  Analytics Charts (Bar + Sparkline)
   8.  User Management Table
   9.  Live Feed (الـ Feed المتحرك)
   10. Stats Animation
   11. Init (تشغيل كل حاجة)
================================================================ */


/* ================================================================
   1. DATA — البيانات الثابتة
   ================================================================

   بدل ما نكتب الـ HTML يدوياً، بنخزن البيانات في arrays وobjects
   وبعدين JS يولد الـ HTML منها تلقائياً.

   الفايدة:
   - لو عايز تضيف alert جديدة → بتضيف object في الـ array بس
   - السيرفر ممكن يبعت الـ JSON ده وJS يعرضه بنفس الكود
================================================================ */

const ALERTS_DATA = [
  {
    sev: 'critical',
    title: 'Corporate email credentials dump (2,400 records)',
    tag: '#credential-leak',
    time: '4 min ago',
    source: 'RaidForums mirror'
  },
  {
    sev: 'critical',
    title: 'Customer DB on marketplace — 50K records',
    tag: '#data-breach',
    time: '12 min ago',
    source: 'DarkMarket'
  },
  {
    sev: 'critical',
    title: 'Internal VPN credentials exposed in paste',
    tag: '#credential-leak',
    time: '31 min ago',
    source: 'Pastebin.onion'
  },
  {
    sev: 'high',
    title: 'API key found in public paste dump',
    tag: '#api-exposure',
    time: '1h ago',
    source: 'Ghostbin'
  },
  {
    sev: 'high',
    title: 'Ransomware group claims attack on org',
    tag: '#ransomware',
    time: '2h ago',
    source: 'Leak Site'
  },
  {
    sev: 'high',
    title: 'Brand phishing kit distributed in forum',
    tag: '#phishing',
    time: '3h ago',
    source: 'XSS Forum'
  },
  {
    sev: 'medium',
    title: 'Employee PII in new Telegram channel',
    tag: '#pii-leak',
    time: '4h ago',
    source: 'Telegram'
  },
  {
    sev: 'medium',
    title: 'Subdomain enumeration in threat intel',
    tag: '#recon',
    time: '5h ago',
    source: 'IRC #darkops'
  },
  {
    sev: 'low',
    title: 'Competitor mention in underground forum',
    tag: '#intel',
    time: '6h ago',
    source: 'Dread Forum'
  },
  {
    sev: 'low',
    title: 'Old SSL cert data referenced in paste',
    tag: '#misc',
    time: '8h ago',
    source: 'Pastebin'
  },
];

/* mapping: severity → CSS classes + label
   بنفصل البيانات عن الـ presentation */
const SEV_MAP = {
  critical: { barClass: 'sev-critical', badgeClass: 'badge-red',   label: 'CRITICAL' },
  high:     { barClass: 'sev-high',     badgeClass: 'badge-amber',  label: 'HIGH' },
  medium:   { barClass: 'sev-medium',   badgeClass: 'badge-blue',   label: 'MED' },
  low:      { barClass: 'sev-low',      badgeClass: 'badge-green',  label: 'LOW' },
};

/* بيانات البحث في الـ Dark Web */
const SEARCH_DB = [
  {
    source: 'RaidForums',
    date: '2025-03-12',
    title: 'ACME Corp employee credentials dump',
    preview: 'Collection of 2,400 corporate email/password pairs from acme.com domain. Data includes hashed passwords and plaintext for 340 accounts.',
    tags: ['credentials', 'email', 'corporate'],
    filter: 'forum'
  },
  {
    source: 'Pastebin.onion',
    date: '2025-03-10',
    title: 'Mixed database leak including acme.com entries',
    preview: 'Multi-org breach. acme.com entries: 847 records. Fields: name, email, phone, hashed_password, last_login.',
    tags: ['database', 'pii', 'mixed-breach'],
    filter: 'paste'
  },
  {
    source: 'DarkMarket',
    date: '2025-03-08',
    title: 'Customer PII — ACME Corp (50K records)',
    preview: 'Seller listing: Full customer database. DOB, SSN partial, email, address. Sample provided in listing. Price: $800 BTC.',
    tags: ['pii', 'sale', 'customers'],
    filter: 'market'
  },
  {
    source: 'Telegram @leaks',
    date: '2025-03-05',
    title: 'API keys dump — various orgs',
    preview: 'Collection of exposed API keys. acme.com AWS key found: AKIA***REDACTED***. Rotated? Unknown status.',
    tags: ['api-keys', 'aws', 'credentials'],
    filter: 'telegram'
  },
];

/* بيانات اليوزرز */
const USERS_DATA = [
  {
    initials: 'AH',
    color: '#ff4444',
    bgColor: 'rgba(255,68,68,0.15)',
    name: 'Ahmed Hassan',
    email: 'a.hassan@acme.com',
    role: 'admin',
    last: 'Just now',
    alerts: 142,
    status: 'online'
  },
  {
    initials: 'SM',
    color: '#00aaff',
    bgColor: 'rgba(0,170,255,0.12)',
    name: 'Sara Mohamed',
    email: 's.mohamed@acme.com',
    role: 'analyst',
    last: '5 min ago',
    alerts: 89,
    status: 'online'
  },
  {
    initials: 'KA',
    color: '#00aaff',
    bgColor: 'rgba(0,170,255,0.12)',
    name: 'Khaled Ali',
    email: 'k.ali@acme.com',
    role: 'analyst',
    last: '1h ago',
    alerts: 67,
    status: 'idle'
  },
  {
    initials: 'NF',
    color: '#7a9a7a',
    bgColor: 'rgba(100,130,100,0.12)',
    name: 'Nada Farouk',
    email: 'n.farouk@acme.com',
    role: 'viewer',
    last: '2h ago',
    alerts: 12,
    status: 'idle'
  },
  {
    initials: 'OI',
    color: '#7a9a7a',
    bgColor: 'rgba(100,130,100,0.12)',
    name: 'Omar Ibrahim',
    email: 'o.ibrahim@acme.com',
    role: 'viewer',
    last: '1 day ago',
    alerts: 5,
    status: 'offline'
  },
];

/* رسائل الـ live feed الجديدة اللي بتتضاف كل شوية */
const FEED_MESSAGES = [
  {
    cls: 'feed-danger',
    prefix: 'ALERT:',
    msg: ' New paste with keyword match detected on <span class="feed-highlight">darkpaste[.]onion</span>'
  },
  {
    cls: '',
    prefix: '',
    msg: 'Source <span class="feed-highlight">forum-7734</span> indexed 12 new threads'
  },
  {
    cls: 'feed-warn',
    prefix: 'HIGH:',
    msg: ' Credential stuffing tool targeting <span class="feed-highlight">acme.com</span> listed'
  },
  {
    cls: 'feed-danger',
    prefix: 'CRITICAL:',
    msg: ' Card data dump 8.2K records on marketplace'
  },
];


/* ================================================================
   2. NAVIGATION SYSTEM
   ================================================================

   SPA Pattern (Single Page Application):
   - كل الـ pages موجودة في الـ HTML بس مخفية
   - لما المستخدم يضغط، بنخفي الصفحة الحالية ونظهر المطلوبة

   querySelectorAll() = بتجيب كل العناصر اللي بتطابق الـ selector
   forEach() = بتمشي على كل عنصر
   classList.remove/add = بتشيل/تضيف CSS class

   event.currentTarget = العنصر اللي الـ event اتعمل عليه
   data-page = custom attribute في الـ HTML، بنقراه بـ dataset.page
================================================================ */

function initNavigation() {

  /* نجيب كل الـ nav buttons */
  const navItems = document.querySelectorAll('.nav-item');

  navItems.forEach(function(button) {
    button.addEventListener('click', function() {

      /* إيه الصفحة المطلوبة؟ من الـ data-page attribute */
      const targetPage = this.dataset.page;

      /* --- نخفي كل الصفحات --- */
      document.querySelectorAll('.page').forEach(function(page) {
        page.classList.remove('active');
      });

      /* --- نشيل active من كل الـ nav buttons --- */
      navItems.forEach(function(nav) {
        nav.classList.remove('active');
      });

      /* --- نظهر الصفحة المطلوبة فقط --- */
      document.getElementById('page-' + targetPage).classList.add('active');

      /* --- نعمل الـ button الـ active --- */
      this.classList.add('active');

      /* --- نولد المحتوى لو محتاج --- */
      if (targetPage === 'analytics') buildAnalytics();
      if (targetPage === 'users')     buildUsersTable();
      if (targetPage === 'alerts')    buildAlertsList('all');

    });
  });

  /* نجيب الـ buttons اللي بتفتح صفحات (زي VIEW ALL) */
  document.querySelectorAll('[data-page]').forEach(function(el) {
    if (el.classList.contains('nav-item')) return;  /* ده اتعمل فوق */

    el.addEventListener('click', function() {
      const targetPage = this.dataset.page;

      /* نضغط على الـ nav button المناسب برامجياً */
      const navBtn = document.querySelector('.nav-item[data-page="' + targetPage + '"]');
      if (navBtn) navBtn.click();
    });
  });
}


/* ================================================================
   3. CLOCK
   ================================================================

   Date() = بتجيب الوقت الحالي
   padStart(2, '0') = لو الرقم رقم واحد يضيف 0 قبله (7 → 07)

   setInterval(function, milliseconds) = بتشغل function كل X مللي ثانية
   1000 ms = ثانية واحدة
================================================================ */

function initClock() {

  function updateClock() {
    const now  = new Date();
    const h    = String(now.getUTCHours()).padStart(2, '0');
    const m    = String(now.getUTCMinutes()).padStart(2, '0');
    const s    = String(now.getUTCSeconds()).padStart(2, '0');

    /* بنحط الوقت في الـ element اللي عنده id="clock" */
    document.getElementById('clock').textContent = h + ':' + m + ':' + s + ' UTC';
  }

  updateClock();                    /* نشغلها مباشرة أول مرة */
  setInterval(updateClock, 1000);   /* وبعدين كل ثانية */
}


/* ================================================================
   4. HEATMAP BUILDER
   ================================================================

   الـ heatmap بيعمل 120 خلية ملونة بشكل عشوائي.

   Math.random() = بترجع رقم عشوائي من 0 إلى 1 (مش 1)
   مثال: 0.73، 0.12، 0.95

   بنستخدم الرقم العشوائي عشان نختار لون من palette
   ألوان أحمر = خطر أكبر، أخضر = خطر أقل

   document.createElement('div') = بنعمل div جديد في الـ JavaScript
   appendChild() = بنضيف العنصر جوا عنصر تاني
================================================================ */

function buildHeatmap() {

  const grid   = document.getElementById('heatmap');
  const legend = document.getElementById('legend-bar');

  /* palette من أقل خطورة (أخضر) لأعلى خطورة (أحمر) */
  const colors = [
    '#1a2a1a',  /* أخضر جداً غامق = safe */
    '#1e3520',
    '#256630',
    '#2d9945',
    '#00cc55',  /* أخضر فاتح = low */
    '#ffaa00',  /* أصفر = medium */
    '#ff6633',  /* برتقالي = high */
    '#ff4444',  /* أحمر = critical */
  ];

  /* نعمل 120 خلية */
  for (let i = 0; i < 120; i++) {

    const cell  = document.createElement('div');
    cell.className = 'map-cell';

    /* نختار لون بناءً على رقم عشوائي
       معظم الخلايا هتكون safe (< 0.3)، وعدد قليل critical (> 0.95) */
    const rand = Math.random();
    let colorIndex;

    if      (rand < 0.30) colorIndex = 0;
    else if (rand < 0.50) colorIndex = 1;
    else if (rand < 0.65) colorIndex = 2;
    else if (rand < 0.75) colorIndex = 3;
    else if (rand < 0.83) colorIndex = 4;
    else if (rand < 0.90) colorIndex = 5;
    else if (rand < 0.95) colorIndex = 6;
    else                  colorIndex = 7;

    cell.style.background = colors[colorIndex];
    cell.style.opacity    = 0.7 + (Math.random() * 0.3);  /* تنويع خفيف */

    grid.appendChild(cell);
  }

  /* نبني أيقونة الـ legend */
  colors.forEach(function(color) {
    const cell      = document.createElement('div');
    cell.className  = 'legend-cell';
    cell.style.background = color;
    legend.appendChild(cell);
  });
}


/* ================================================================
   5. ALERTS PAGE
   ================================================================

   Template Literals (Template Strings):
   بدل: '<div class="' + className + '">' + text + '</div>'
   نكتب: `<div class="${className}">${text}</div>`

   أسهل قراءة وبيسمح بـ multiline strings.

   innerHTML = بنحط HTML string جوا عنصر مباشرة.
   أسهل من createElement لما الـ HTML يكون معقد.

   filter() = بترجع array جديدة فيها بس العناصر اللي راجعت true

   join('') = بتحول array من strings لـ string واحدة
================================================================ */

function buildAlertsList(filterValue) {

  const container = document.getElementById('alerts-list');

  /* نفلتر بناءً على الـ severity المختارة */
  const filtered = filterValue === 'all'
    ? ALERTS_DATA
    : ALERTS_DATA.filter(function(alert) {
        return alert.sev === filterValue;
      });

  /* نحول كل alert لـ HTML string */
  const html = filtered.map(function(alert) {
    const sevInfo = SEV_MAP[alert.sev];

    return `
      <div class="alert-item">
        <div class="alert-severity ${sevInfo.barClass}"></div>
        <div class="alert-content">
          <div class="alert-title">${alert.title}</div>
          <div class="alert-meta">
            <span class="alert-tag">${alert.tag}</span>
            <span class="alert-time">${alert.time}</span>
            <span style="color: var(--text2); font-size: 10px;">${alert.source}</span>
          </div>
        </div>
        <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 4px;">
          <span class="panel-badge ${sevInfo.badgeClass}">${sevInfo.label}</span>
          <button class="action-btn">REVIEW</button>
        </div>
      </div>
    `;
  }).join('');  /* نجمع كل الـ strings في string واحدة */

  container.innerHTML = html;
}

/* Filter chips في صفحة الـ alerts */
function initAlertsFilters() {
  document.querySelectorAll('#page-alerts .filter-chip').forEach(function(chip) {
    chip.addEventListener('click', function() {

      /* نشيل active من كل الـ chips */
      document.querySelectorAll('#page-alerts .filter-chip').forEach(function(c) {
        c.classList.remove('active');
      });

      /* نضيف active على اللي اتضغط */
      this.classList.add('active');

      /* نعمل rebuild للقائمة */
      buildAlertsList(this.dataset.filter);
    });
  });
}


/* ================================================================
   6. SEARCH / LEAKED DATA
   ================================================================

   Event: 'input' = بيتشغل مع كل حرف بيكتبه المستخدم (مش بس Enter)

   RegExp = Regular Expression، بنستخدمها عشان نعمل text highlighting.
   نستبدل الكلمة المبحوث عنها بنفسها لكن متغلفة بـ HTML.

   new RegExp(pattern, 'gi'):
   - g = global: تبحث في كل الـ text مش أول match بس
   - i = case-insensitive: مش فارق كابيتال مش كابيتال

   replace() مع function = بدل ما تحط string ثابتة، بتحسب الاستبدال
================================================================ */

function initSearch() {

  const input = document.getElementById('search-input');

  /* نسمع على كل تغيير في الـ input */
  input.addEventListener('input', function() {
    runSearch(this.value.trim());
  });

  /* Search filter chips */
  document.querySelectorAll('#page-search .filter-chip').forEach(function(chip) {
    chip.addEventListener('click', function() {
      document.querySelectorAll('#page-search .filter-chip').forEach(function(c) {
        c.classList.remove('active');
      });
      this.classList.add('active');

      /* إعادة البحث بالـ filter الجديد */
      runSearch(input.value.trim());
    });
  });
}

function runSearch(query) {

  const resultsContainer = document.getElementById('search-results');

  /* لو الـ query قصير جداً، نظهر الـ empty state */
  if (!query || query.length < 2) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        <span class="empty-prefix">_</span>
        Enter query to search indexed dark web data
        <span class="blink">█</span>
      </div>
    `;
    return;  /* نوقف تنفيذ الباقي */
  }

  /* نجيب الـ active filter */
  const activeFilter = document.querySelector('#page-search .filter-chip.active');
  const filterValue  = activeFilter ? activeFilter.dataset.filter : 'all';

  const queryLower = query.toLowerCase();

  /* نفلتر النتايج */
  const found = SEARCH_DB.filter(function(record) {

    /* أول: فلتر المصدر */
    if (filterValue !== 'all' && record.filter !== filterValue) {
      return false;
    }

    /* تاني: هل الـ query موجود في العنوان أو الـ preview أو الـ tags؟ */
    const inTitle   = record.title.toLowerCase().includes(queryLower);
    const inPreview = record.preview.toLowerCase().includes(queryLower);
    const inTags    = record.tags.some(function(tag) {
      return tag.includes(queryLower);
    });

    return inTitle || inPreview || inTags;
  });

  /* لو مفيش نتايج */
  if (found.length === 0) {
    resultsContainer.innerHTML = `
      <div class="empty-state">
        No matches found for "<span style="color: var(--green);">${query}</span>"
      </div>
    `;
    return;
  }

  /* نعمل highlight للكلمة المبحوث عنها في النص */
  function highlight(text, q) {
    /* نعمل RegExp من الـ query، مع escape للـ special characters */
    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex   = new RegExp('(' + escaped + ')', 'gi');

    /* بنستبدل كل match بنفس الكلمة لكن داخل span */
    return text.replace(regex, '<span class="result-highlight">$1</span>');
  }

  /* نحول النتايج لـ HTML */
  const html = `
    <div style="font-size: 10px; color: var(--text2); margin-bottom: 10px; letter-spacing: 1px;">
      ${found.length} RESULT${found.length > 1 ? 'S' : ''} FOUND
    </div>
    ${found.map(function(record) {
      return `
        <div class="result-item">
          <div class="result-header">
            <span class="result-source">${record.source}</span>
            <span class="result-date">${record.date}</span>
          </div>
          <div class="result-title">${highlight(record.title, query)}</div>
          <div class="result-preview">${highlight(record.preview, query)}</div>
          <div class="result-tags">
            ${record.tags.map(function(tag) {
              return '<span class="result-tag">' + tag + '</span>';
            }).join('')}
          </div>
        </div>
      `;
    }).join('')}
  `;

  resultsContainer.innerHTML = html;
}


/* ================================================================
   7. ANALYTICS CHARTS
   ================================================================

   Bar Chart:
   بنعمل divs بـ height مختلفة عشان تبدو زي أعمدة.
   نحسب الـ height نسبة للـ max value.

   Sparkline (Line Chart):
   بنستخدم SVG paths لرسم خط.
   SVG path بتاخد series من points:
   "M x1 y1 L x2 y2 L x3 y3..."
   M = Move to (ابدأ من هنا)
   L = Line to (ارسم خط لهنا)

   preserveAspectRatio="none" على الـ SVG = يمتد ليملا الـ container
   بدون ما يحافظ على الـ aspect ratio. ده بيعمل stretch حلو للـ chart.
================================================================ */

let analyticsBuilt = false;  /* عشان منبنيهاش أكتر من مرة */

function buildAnalytics() {

  if (analyticsBuilt) return;
  analyticsBuilt = true;

  buildBarChart();
  buildSparkline();
}

function buildBarChart() {

  const container = document.getElementById('bar-chart');

  const days   = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const values = [32, 45, 28, 67, 89, 41, 55];
  const max    = Math.max(...values);  /* ... (spread operator) يحول array لـ arguments */

  days.forEach(function(day, index) {

    /* نحسب الـ height كنسبة مئوية من الـ max */
    const heightPx = Math.round((values[index] / max) * 120);

    /* نحدد اللون حسب القيمة */
    let barColor;
    if (values[index] === max)      barColor = 'var(--red)';    /* أعلى قيمة = أحمر */
    else if (values[index] > 50)    barColor = 'var(--amber)';  /* فوق 50 = أصفر */
    else                            barColor = 'var(--green)';  /* أقل = أخضر */

    /* نعمل الـ group */
    const group = document.createElement('div');
    group.className = 'bar-group';

    /* نعمل العمود */
    const bar = document.createElement('div');
    bar.className        = 'bar';
    bar.style.height     = heightPx + 'px';
    bar.style.background = barColor;
    bar.style.opacity    = '0.85';

    /* نعمل الـ label تحت */
    const label = document.createElement('div');
    label.className   = 'bar-label';
    label.textContent = day;

    group.appendChild(bar);
    group.appendChild(label);
    container.appendChild(group);
  });
}

function buildSparkline() {

  const svg = document.getElementById('sparkline-svg');

  /* بيانات 30 يوم (ترند صاعد) */
  const data = [12, 18, 15, 22, 19, 28, 25, 35, 30, 42, 38, 45, 40, 55,
                50, 60, 56, 68, 62, 72, 65, 78, 70, 82, 76, 85, 80, 90, 88, 95];

  const W   = 600;   /* عرض الـ viewBox */
  const H   = 80;    /* ارتفاع الـ viewBox */
  const min = Math.min(...data);
  const max = Math.max(...data);

  /* نحول كل قيمة لـ نقطة SVG (x, y) */
  const points = data.map(function(value, index) {
    const x = (index / (data.length - 1)) * W;

    /* نعكس الـ y عشان الـ SVG محور y معكوس (0 فوق، H تحت)
       لو القيمة كبيرة → y صغير (فوق) */
    const y = H - 10 - ((value - min) / (max - min)) * (H - 20);

    return [x, y];
  });

  /* نبني الـ SVG path string */
  const pathD = 'M ' + points.map(function(p) {
    return p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  }).join(' L ');

  /* Area fill (المنطقة تحت الخط) — نكمل للأسفل ونرجع */
  const areaD = pathD + ` L ${W} ${H} L 0 ${H} Z`;

  /* نضيف الـ elements بـ innerHTML */
  svg.innerHTML += `<path d="${areaD}" fill="url(#spark-grad)" />`;
  svg.innerHTML += `<path d="${pathD}" fill="none" stroke="#00ff88" stroke-width="1.5" />`;

  /* نضيف نقاط صغيرة على كل data point */
  points.forEach(function(p) {
    svg.innerHTML += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2" fill="#00ff88" />`;
  });
}


/* ================================================================
   8. USER MANAGEMENT TABLE
================================================================ */

let usersBuilt = false;

function buildUsersTable() {

  if (usersBuilt) return;
  usersBuilt = true;

  const tbody = document.getElementById('user-tbody');

  /* لون الـ status dot */
  const statusColors = {
    online:  'var(--green)',
    idle:    'var(--amber)',
    offline: 'var(--text2)',
  };

  /* CSS class لكل role */
  const roleClasses = {
    admin:   'role-admin',
    analyst: 'role-analyst',
    viewer:  'role-viewer',
  };

  const html = USERS_DATA.map(function(user) {

    const dotGlow = user.status === 'online'
      ? `box-shadow: 0 0 4px ${statusColors[user.status]};`
      : '';

    return `
      <tr>
        <td>
          <div class="user-name-cell">
            <div class="user-avatar"
              style="color: ${user.color}; background: ${user.bgColor};">
              ${user.initials}
            </div>
            <div>
              <div class="user-name">${user.name}</div>
              <div class="user-email">${user.email}</div>
            </div>
          </div>
        </td>
        <td>
          <span class="role-badge ${roleClasses[user.role]}">${user.role}</span>
        </td>
        <td style="color: var(--text2); font-size: 11px;">${user.last}</td>
        <td style="color: var(--green); font-size: 12px;">${user.alerts}</td>
        <td>
          <div style="display: flex; align-items: center; gap: 6px;
                      font-size: 10px; letter-spacing: 1px; text-transform: uppercase;
                      color: ${statusColors[user.status]};">
            <div style="width: 6px; height: 6px; border-radius: 50%;
                        background: ${statusColors[user.status]}; ${dotGlow}">
            </div>
            ${user.status}
          </div>
        </td>
        <td>
          <div style="display: flex; gap: 6px;">
            <button class="action-btn">EDIT</button>
            <button class="action-btn">PERMS</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  tbody.innerHTML = html;
}


/* ================================================================
   9. LIVE FEED
   ================================================================

   setInterval() هنا بتضيف رسالة جديدة في الـ feed كل 7 ثواني.

   insertBefore(newElement, referenceElement):
   بتضيف عنصر قبل عنصر موجود.
   هنا بنضيف الرسالة الجديدة في الأول (قبل أول رسالة موجودة).

   firstChild = أول عنصر جوا الـ container.

   setTimeout() = بعد ثانيتين، نشيل الـ highlighting من الرسالة الجديدة.
   ده بيعمل effect إن الرسالة اتضافت وبعدين بقت normal.

   لو عدد الرسايل أكتر من 8، نشيل الأقدم (lastChild).
================================================================ */

let feedMessageIndex = 0;

function initLiveFeed() {

  setInterval(function() {

    const feed = document.getElementById('live-feed');
    if (!feed) return;

    /* نختار رسالة من القائمة بالتناوب */
    const message = FEED_MESSAGES[feedMessageIndex % FEED_MESSAGES.length];
    feedMessageIndex++;

    /* نعمل الـ item الجديد */
    const item = document.createElement('div');
    item.className = 'feed-item';

    /* نضيف highlighting مؤقت للرسالة الجديدة */
    item.style.borderTop  = '1px solid rgba(0,255,136,0.2)';
    item.style.background = 'rgba(0,255,136,0.04)';

    item.innerHTML = `
      <div class="feed-time">just now</div>
      <div class="feed-msg">
        <span class="${message.cls}">${message.prefix}</span>
        ${message.msg}
      </div>
    `;

    /* نضيفه في الأول */
    feed.insertBefore(item, feed.firstChild);

    /* بعد ثانيتين نشيل الـ highlighting */
    setTimeout(function() {
      item.style.background = '';
      item.style.borderTop  = '';
    }, 2000);

    /* نشيل الرسايل القديمة لو عدوا 8 */
    while (feed.children.length > 8) {
      feed.removeChild(feed.lastChild);
    }

  }, 7000);  /* كل 7 ثواني */
}


/* ================================================================
   10. STATS ANIMATION
   ================================================================

   بنعمل الرقم في الـ "Active Alerts" card يتحرك زي إنه live.

   parseInt() = بتحول string لـ number
   مثال: "47" → 47

   Math.random() < 0.4 = احتمال 40% إن الرقم يتغير كل مرة
   ده بيعمل تغيير متقطع وطبيعي مش منتظم
================================================================ */

function initStatsAnimation() {

  let direction = 1;  /* 1 = بيزيد، -1 = بيقل */

  setInterval(function() {

    const el = document.getElementById('stat-alerts');
    if (!el) return;

    let currentValue = parseInt(el.textContent);

    /* نغير الرقم بس 40% من الوقت */
    if (Math.random() < 0.4) {
      currentValue += direction;
    }

    /* لو وصل الـ max نرجع للخلف */
    if (currentValue >= 52) direction = -1;
    if (currentValue <= 44) direction = 1;

    el.textContent = currentValue;

  }, 3000);  /* كل 3 ثواني */
}


/* ================================================================
   11. INIT — نشغل كل حاجة
   ================================================================

   DOMContentLoaded = event بيتشغل لما الـ HTML يكون اتحمل كاملاً
   قبل الصور والـ CSS.

   لازم ننتظر الـ DOM يكون جاهز قبل ما نبدأ نلمس أي element.
   لو شغلنا الـ JS بدري، document.getElementById('clock')
   هيرجع null عشان الـ element لسه مش موجود.

   ملاحظة: لأننا حطينا <script> في آخر الـ HTML (قبل </body>)،
   الـ DOM بيكون جاهز في معظم الحالات. لكن DOMContentLoaded أأمن.
================================================================ */

document.addEventListener('DOMContentLoaded', function() {

  /* نبني الـ heatmap على طول (موجود في الـ overview) */
  buildHeatmap();

  /* نبني قائمة الـ alerts الأولية */
  buildAlertsList('all');

  /* نشغل الـ navigation */
  initNavigation();
  initAlertsFilters();

  /* نشغل الساعة */
  initClock();

  /* نشغل الـ search */
  initSearch();

  /* نشغل الـ live animations */
  initLiveFeed();
  initStatsAnimation();

  /* ملاحظة: analytics و users بنبنيهم بـ lazy loading
     يعني بس لما المستخدم يضغط على الصفحة دي */

  console.log('[DarkWatch] Dashboard initialized ✓');
});
