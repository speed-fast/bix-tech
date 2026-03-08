/* ================================================================
   BIX TECH — app.js
   Shared frontend logic: anti-piracy engine, watermarks,
   catalog rendering, MoMo payment flow, modal system, auth.
   ================================================================ */
'use strict';

/* ── SESSION USER ── */
const BIX_USER = (() => {
  try {
    const s = sessionStorage.getItem('bixUser');
    return s ? JSON.parse(s) : null;
  } catch { return null; }
})();

/* ── CATALOG DATA ── */
const CATALOG = [
  { id:1, title:'Complete Forex Masterclass',  type:'video', price:1500, desc:'4-hour certified Forex strategy course. Entry/exit signals, risk management, live examples.',       protected:true  },
  { id:2, title:'BEPC Maths Guide 2025',        type:'pdf',   price:500,  desc:'Full secondary school revision guide with worked examples across all topics.',                     protected:true  },
  { id:3, title:'Real Estate Investment Kit',   type:'doc',   price:1000, desc:'Professional contracts, lease templates, and investment worksheets for property investors.',        protected:true  },
  { id:4, title:'Digital Marketing Blueprint',  type:'pdf',   price:750,  desc:'Step-by-step guide to building an audience and monetizing any brand online.',                     protected:true  },
  { id:5, title:'Premium Logo Pack Vol. 3',     type:'image', price:250,  desc:'50 high-resolution logo templates in vector and raster formats for African brands.',               protected:true  },
  { id:6, title:'Crypto Entry Signals 2025',    type:'doc',   price:2000, desc:'6-month live signal history and backtested entry strategies for BTC, ETH, SOL.',                  protected:true  },
  { id:7, title:'French Grammar Crash Course',  type:'video', price:500,  desc:'Master conversational and written French in 30 days. Fully narrated with exercises.',             protected:true  },
  { id:8, title:'Photography Presets Bundle',   type:'image', price:250,  desc:'100 Lightroom presets calibrated for African lighting conditions and skin tones.',                 protected:false },
];

const TYPE_ICON = { video:'🎬', pdf:'📄', doc:'📝', image:'🖼' };

/* ══════════════════════════════════
   ANTI-PIRACY ENGINE
══════════════════════════════════ */
let ssAttempts = 0;
const MAX_SS   = 3;

/* Focus-loss blur */
document.addEventListener('visibilitychange', () => {
  if (document.hidden) triggerSsAttempt();
});

/* PrintScreen */
document.addEventListener('keyup', e => {
  if (e.key === 'PrintScreen' || (e.ctrlKey && e.shiftKey && ['S','s','P','p'].includes(e.key))) {
    triggerSsAttempt();
    navigator.clipboard?.writeText('').catch(() => {});
  }
});

/* Right-click on protected areas */
document.addEventListener('contextmenu', e => {
  if (e.target.closest('.viewer-body, .c-thumb, .vault-thumb')) {
    e.preventDefault();
    showToast('Right-click disabled on protected content.', 'warn');
  }
});

/* Drag prevention */
document.addEventListener('dragstart', e => {
  if (e.target.closest('.viewer-body, .c-thumb')) e.preventDefault();
});

function triggerSsAttempt() {
  ssAttempts++;
  const pill = document.getElementById('attemptPill');
  if (pill) pill.textContent = `Attempt: ${ssAttempts} / ${MAX_SS}`;

  if (ssAttempts >= MAX_SS) {
    freezeUser();
    return;
  }
  const ov = document.getElementById('secOverlay');
  if (ov) {
    ov.classList.add('active');
    setTimeout(() => ov.classList.remove('active'), 3500);
  }
  showToast(`⚠ Screenshot attempt logged (${ssAttempts}/${MAX_SS}).`, 'warn');
}

function freezeUser() {
  const ov = document.getElementById('secOverlay');
  if (ov) {
    const h2 = ov.querySelector('h2'), p = ov.querySelector('p');
    if (h2) h2.textContent = 'ACCOUNT FROZEN';
    if (p)  p.innerHTML   = 'Maximum screenshot attempts exceeded.<br/>Your account has been suspended.';
    ov.classList.add('active');
  }
  showToast('🚨 Account frozen — too many screenshot attempts.', 'bad');
}

/* ── WATERMARKS ── */
function wmText() {
  const name = BIX_USER?.name || 'GUEST';
  const id   = BIX_USER?.id   || 'USR-00000';
  const ts   = new Date().toISOString().slice(0,16).replace('T',' ');
  return `${name} · ${id} · ${ts}`;
}

function applyWatermarks() {
  document.querySelectorAll('.viewer-wm, #viewerWm').forEach(el => {
    el.textContent = Array(6).fill(wmText()).join('   ');
  });
}
setInterval(applyWatermarks, 60000);

/* ══════════════════════════════════
   CATALOG RENDER
══════════════════════════════════ */
function renderCatalog(filter) {
  const grid = document.getElementById('contentGrid');
  if (!grid) return;

  const items = filter && filter !== 'all'
    ? CATALOG.filter(c => c.type === filter)
    : CATALOG;

  grid.innerHTML = items.map(item => `
    <article class="c-card" data-type="${item.type}" onclick="openBuy(${item.id})">
      <div class="c-thumb">
        <span aria-hidden="true">${TYPE_ICON[item.type] || '📦'}</span>
        ${item.protected
          ? '<span class="c-drm-tag">🛡 DRM</span>'
          : '<span class="c-open-tag">⚠ BASIC</span>'}
      </div>
      <div class="c-body">
        <div class="c-title">${item.title}</div>
        <div class="c-desc">${item.desc}</div>
        <div class="c-foot">
          <span class="c-price">${item.price.toLocaleString()} <small style="opacity:.6;font-size:.65em">XAF</small></span>
          <button class="btn-gold sm" onclick="event.stopPropagation();openBuy(${item.id})">⚡ Buy Now</button>
        </div>
      </div>
    </article>
  `).join('');
}

/* Filter buttons */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.filter').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderCatalog(btn.dataset.filter);
    });
  });
  renderCatalog('all');
  applyWatermarks();
});

/* ══════════════════════════════════
   PAYMENT FLOW
══════════════════════════════════ */
let _payItem = null;

function openBuy(id) {
  const item = CATALOG.find(c => c.id === id);
  if (!item) return;
  _payItem = item;
  const n = document.getElementById('payName');
  const p = document.getElementById('payPrice');
  if (n) n.textContent = item.title;
  if (p) p.textContent = item.price.toLocaleString() + ' XAF';
  const ph = document.getElementById('momoNum');
  if (ph) ph.value = BIX_USER?.phone || '';
  openModal('payModal');
}

function processPay() {
  const phone = (document.getElementById('momoNum')?.value || '').trim();
  if (!phone || !/^6\d{8}$/.test(phone)) {
    showToast('Enter a valid 9-digit MoMo number starting with 6.', 'warn');
    return;
  }
  const btn = document.getElementById('payBtn');
  if (btn) { btn.textContent = '⏳ Processing…'; btn.disabled = true; }

  setTimeout(() => {
    if (btn) { btn.textContent = '⚡ Confirm Payment'; btn.disabled = false; }
    closeModal('payModal');
    const txnId = 'BIX-' + Math.floor(Math.random() * 90000 + 10000);
    const el = document.getElementById('txnId');
    if (el) el.textContent = txnId;
    openModal('successModal');
  }, 2200);
}

/* ══════════════════════════════════
   AUTH
══════════════════════════════════ */
function doLogin() {
  const id = (document.getElementById('loginId')?.value || '').trim();
  const pw = (document.getElementById('loginPw')?.value || '');
  const err = document.getElementById('loginErr');

  /* Admin shortcut */
  if (id === 'admin@bixtech.cm' && pw === 'bixadmin2025') {
    window.location.href = 'admin.html';
    return;
  }
  if (!id || pw.length < 4) {
    if (err) err.textContent = 'Please enter valid credentials.';
    return;
  }
  const user = { id: 'USR-' + Math.floor(Math.random() * 90000 + 10000), name: id.split('@')[0], email: id, phone: '' };
  sessionStorage.setItem('bixUser', JSON.stringify(user));
  window.location.href = 'dashboard.html';
}

function doSignup() {
  const name  = (document.getElementById('signupName')?.value  || '').trim();
  const email = (document.getElementById('signupEmail')?.value || '').trim();
  const phone = (document.getElementById('signupPhone')?.value || '').trim();
  const pw    = (document.getElementById('signupPw')?.value    || '');

  if (!name || !email || !phone || pw.length < 6) {
    showToast('Please fill in all fields (password ≥ 6 chars).', 'warn');
    return;
  }
  const user = { id: 'USR-' + Math.floor(Math.random() * 90000 + 10000), name, email, phone };
  sessionStorage.setItem('bixUser', JSON.stringify(user));
  window.location.href = 'dashboard.html';
}

/* ══════════════════════════════════
   MODAL SYSTEM
══════════════════════════════════ */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  el.style.display = 'flex';
  el.style.opacity = '0';
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.style.transition = 'opacity .25s';
    el.style.opacity = '1';
  }));
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.style.opacity = '0';
  setTimeout(() => {
    el.style.display = 'none';
    el.classList.remove('open');
    if (!document.querySelector('.modal-overlay.open'))
      document.body.style.overflow = '';
  }, 250);
}

function closeModalOutside(e, id) {
  if (e.target.id === id) closeModal(id);
}

function switchModal(from, to) {
  closeModal(from);
  setTimeout(() => openModal(to), 200);
}

/* ══════════════════════════════════
   TOAST
══════════════════════════════════ */
function showToast(msg, type) {
  const ids = ['toast', 'adminToast', 'dashToast'];
  let el = null;
  for (const id of ids) { el = document.getElementById(id); if (el) break; }
  if (!el) return;
  el.textContent = msg;
  el.className = 'toast show' + (type === 'good' ? ' t-good' : type === 'warn' ? ' t-warn' : type === 'bad' ? ' t-bad' : '');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 4000);
}

/* Alias used by admin.js */
function showAdminToast(msg, type) { showToast(msg, type); }

/* ══════════════════════════════════
   NAV HELPERS
══════════════════════════════════ */
function toggleNav() {
  const m = document.getElementById('mobileNav');
  const h = document.getElementById('hamburger');
  if (!m) return;
  const open = m.classList.toggle('open');
  if (h) h.setAttribute('aria-expanded', open);
}

function toggleSidebar() {
  const sb = document.getElementById('sidebar');
  const ov = document.getElementById('sidebarOverlay');
  if (sb) sb.classList.toggle('open');
  if (ov) ov.classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarOverlay')?.classList.remove('open');
}
