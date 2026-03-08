/* ================================================================
   BIX TECH — admin.js
   Admin panel: panel routing, file CRUD, users, fraud, charts.
   ================================================================ */
'use strict';

/* ── MOCK DATA ── */
let FILES = [
  { id:1, title:'Complete Forex Masterclass',  type:'video', price:1500, protected:true,  sales:6,  desc:'4-hour certified Forex strategy course.' },
  { id:2, title:'BEPC Maths Guide 2025',        type:'pdf',   price:500,  protected:true,  sales:4,  desc:'Full secondary school revision guide.' },
  { id:3, title:'Real Estate Investment Kit',   type:'doc',   price:1000, protected:true,  sales:2,  desc:'Investor templates and contracts.' },
  { id:4, title:'Digital Marketing Blueprint',  type:'pdf',   price:750,  protected:true,  sales:3,  desc:'Online growth guide.' },
  { id:5, title:'Premium Logo Pack Vol. 3',     type:'image', price:250,  protected:true,  sales:8,  desc:'50 high-res logo templates.' },
  { id:6, title:'Crypto Entry Signals 2025',    type:'doc',   price:2000, protected:true,  sales:1,  desc:'Signal history and entry strategies.' },
  { id:7, title:'French Grammar Crash Course',  type:'video', price:500,  protected:true,  sales:5,  desc:'Master French in 30 days.' },
  { id:8, title:'Photography Presets Bundle',   type:'image', price:250,  protected:false, sales:9,  desc:'100 Lightroom presets for African tones.' },
];

let USERS = [
  { id:'USR001', name:'Alain Mbakop',    email:'alain@ex.com',  purchases:5, spent:2750, attempts:0, status:'active'  },
  { id:'USR002', name:'Fatima Bello',    email:'fatima@ex.com', purchases:2, spent:750,  attempts:2, status:'flagged' },
  { id:'USR003', name:'Jean-Pierre N.',  email:'jp@ex.com',     purchases:8, spent:9500, attempts:0, status:'active'  },
  { id:'USR004', name:'Sophie Awa',      email:'sophie@ex.com', purchases:1, spent:250,  attempts:3, status:'frozen'  },
];

const TXNS = [
  { id:'BIX-10021', user:'Alain Mbakop',   content:'Complete Forex Masterclass', amount:1500, date:'2025-03-01' },
  { id:'BIX-10020', user:'Jean-Pierre N.', content:'Photography Presets Bundle',  amount:250,  date:'2025-03-01' },
  { id:'BIX-10019', user:'Sophie Awa',     content:'Premium Logo Pack Vol. 3',   amount:250,  date:'2025-02-28' },
  { id:'BIX-10018', user:'Fatima Bello',   content:'BEPC Maths Guide 2025',      amount:500,  date:'2025-02-27' },
  { id:'BIX-10017', user:'Jean-Pierre N.', content:'Crypto Entry Signals 2025',  amount:2000, date:'2025-02-26' },
  { id:'BIX-10016', user:'Alain Mbakop',   content:'Digital Marketing Blueprint',amount:750,  date:'2025-02-25' },
];

const WEEK  = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const WVALS = [2500, 4750, 1750, 6200, 3300, 5100, 2850];
const MONTH = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const MVALS = [12000,18500,48250,9000,22000,31000,14000,25000,40000,17000,29000,55000];

const T_ICON = { video:'🎬', pdf:'📄', doc:'📝', image:'🖼' };

let _editId   = null;
let _deleteId = null;

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  refreshStats();
  renderRecentTxns();
  renderAllTxns();
  renderFiles();
  renderUsers(USERS);
  renderFraud();
  drawChart('weekChart', WEEK, WVALS);
  drawChart('monthChart', MONTH.slice(0,6), MVALS.slice(0,6));
});

/* ── PANEL ROUTING ── */
function showPanel(name, btn) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.s-nav').forEach(b => b.classList.remove('active'));

  const panel = document.getElementById('panel-' + name);
  if (panel) panel.classList.add('active');

  /* Auto-find sidebar button if not passed */
  if (!btn) {
    document.querySelectorAll('.s-nav').forEach(b => {
      if (b.textContent.toLowerCase().includes(name)) btn = b;
    });
  }
  if (btn) btn.classList.add('active');

  const title = document.getElementById('topbarTitle');
  if (title) title.textContent = name.toUpperCase();

  closeSidebar();
}

/* ── STATS ── */
function refreshStats() {
  const revenue = TXNS.reduce((s,t) => s + t.amount, 0);
  const fraud   = USERS.filter(u => u.attempts >= 2 && u.status !== 'frozen').length;
  set('kpiRevenue', revenue.toLocaleString() + ' XAF');
  set('kpiUsers', USERS.length);
  set('kpiFiles', FILES.length);
  set('kpiFraud', fraud);
  set('fraudCount', fraud);
}

function set(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ── CHARTS ── */
function drawChart(containerId, labels, values) {
  const el = document.getElementById(containerId);
  if (!el) return;
  const max = Math.max(...values);
  el.innerHTML = labels.map((lbl, i) => {
    const pct = Math.round((values[i] / max) * 100);
    return `<div class="c-bar-wrap">
      <span class="c-bar-val">${(values[i]/1000).toFixed(1)}k</span>
      <div class="c-bar" style="height:${pct}%"></div>
      <span class="c-bar-lbl">${lbl}</span>
    </div>`;
  }).join('');
}

/* ── TRANSACTIONS ── */
function renderRecentTxns() {
  const t = document.getElementById('recentTxnTable');
  if (!t) return;
  t.innerHTML = `
    <thead><tr><th>TXN ID</th><th>USER</th><th>CONTENT</th><th>AMOUNT</th><th>DATE</th><th>STATUS</th></tr></thead>
    <tbody>${TXNS.slice(0,4).map(txnRow).join('')}</tbody>`;
}

function renderAllTxns() {
  const t = document.getElementById('allTxnTable');
  if (!t) return;
  t.innerHTML = `
    <thead><tr><th>TXN ID</th><th>USER</th><th>CONTENT</th><th>AMOUNT</th><th>DATE</th><th>STATUS</th></tr></thead>
    <tbody>${TXNS.map(txnRow).join('')}</tbody>`;
}

function txnRow(t) {
  return `<tr>
    <td class="mono gold" style="font-size:.75rem">${t.id}</td>
    <td>${t.user}</td>
    <td style="color:var(--text2);font-size:.8rem">${t.content}</td>
    <td class="mono good">${t.amount.toLocaleString()} XAF</td>
    <td class="mono dim" style="font-size:.75rem">${t.date}</td>
    <td><span class="pill pill-ok">✅ Success</span></td>
  </tr>`;
}

/* ── UPLOAD ── */
function handleFileSelect(e) {
  if (e.target.files[0]) previewUpload(e.target.files[0]);
}
function handleDrop(e) {
  e.preventDefault();
  document.getElementById('uploadZone')?.classList.remove('dz-over');
  if (e.dataTransfer.files[0]) previewUpload(e.dataTransfer.files[0]);
}
function previewUpload(file) {
  const ico = file.type.startsWith('video') ? '🎬' : file.type === 'application/pdf' ? '📄' : file.type.startsWith('image') ? '🖼' : '📝';
  const iz  = document.getElementById('dzIcon');
  const it  = document.getElementById('dzText');
  const tit = document.getElementById('upTitle');
  if (iz)  iz.textContent = ico;
  if (it)  it.textContent = file.name;
  if (tit && !tit.value) tit.value = file.name.replace(/\.[^.]+$/, '').replace(/[_-]/g, ' ');
}
function toggleCustom() {
  const s = document.getElementById('upPrice');
  const g = document.getElementById('customGroup');
  if (g) g.style.display = s?.value === 'custom' ? 'block' : 'none';
}
function syncLabel(cb, lblId) {
  const lb = document.getElementById(lblId);
  if (!lb) return;
  lb.textContent = cb.checked ? 'ENABLED' : 'DISABLED';
  lb.className   = 't-lbl ' + (cb.checked ? 'good' : 'bad');
}
function doUpload() {
  const title = (document.getElementById('upTitle')?.value || '').trim();
  if (!title) { showToast('Please enter a title.', 'warn'); return; }

  const pSel  = document.getElementById('upPrice');
  const price = pSel?.value === 'custom'
    ? parseInt(document.getElementById('upCustom')?.value) || 250
    : parseInt(pSel?.value) || 250;

  const prot  = document.getElementById('upAnti')?.checked ?? true;

  const fi = document.getElementById('fileInput');
  let type = 'doc';
  if (fi?.files[0]) {
    const m = fi.files[0].type;
    if (m.startsWith('video')) type = 'video';
    else if (m === 'application/pdf') type = 'pdf';
    else if (m.startsWith('image')) type = 'image';
  }

  FILES.push({ id: Date.now(), title, type, price, protected: prot, sales: 0, desc: document.getElementById('upDesc')?.value || '' });
  refreshStats();
  showToast(`✅ "${title}" uploaded successfully!`, 'good');

  /* Reset form */
  ['upTitle','upDesc'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  const iz = document.getElementById('dzIcon'); if (iz) iz.textContent = '📁';
  const it = document.getElementById('dzText'); if (it) it.textContent = 'Drag & drop file here';

  showPanel('files', null);
  renderFiles();
}

/* ── FILES ── */
function renderFiles() {
  const grid = document.getElementById('filesGrid');
  const lbl  = document.getElementById('fileLbl');
  if (!grid) return;
  if (lbl) lbl.textContent = FILES.length + ' files';

  grid.innerHTML = FILES.map(f => `
    <div class="f-card">
      <div class="f-thumb">
        ${T_ICON[f.type] || '📦'}
        ${f.protected ? '<span class="f-drm-tag">🛡 DRM</span>' : '<span class="f-open-tag">⚠ OPEN</span>'}
      </div>
      <div class="f-body">
        <div class="f-title">${f.title}</div>
        <div class="f-meta">
          <span class="f-price">${f.price.toLocaleString()} XAF</span>
          <span>${f.sales} sale${f.sales !== 1 ? 's' : ''}</span>
        </div>
        <div class="f-actions">
          <button class="btn-ghost sm" style="flex:1" onclick="openEdit(${f.id})">✏ Edit</button>
          <button class="btn-danger sm" onclick="openDelete(${f.id})">🗑</button>
        </div>
      </div>
    </div>
  `).join('');
}

/* Edit */
function openEdit(id) {
  const f = FILES.find(x => x.id === id);
  if (!f) return;
  _editId = id;
  const et = document.getElementById('editTitle');
  const ep = document.getElementById('editPrice');
  const ec = document.getElementById('editProtect');
  if (et) et.value = f.title;
  if (ep) ep.value = ['250','500','1000','2000'].includes(String(f.price)) ? String(f.price) : '250';
  if (ec) { ec.checked = f.protected; syncLabel(ec, 'editProtLbl'); }
  openModal('editModal');
}
function saveEdit() {
  const f = FILES.find(x => x.id === _editId);
  if (!f) return;
  f.title     = document.getElementById('editTitle')?.value || f.title;
  f.price     = parseInt(document.getElementById('editPrice')?.value) || f.price;
  f.protected = document.getElementById('editProtect')?.checked ?? f.protected;
  renderFiles();
  closeModal('editModal');
  showToast('File updated.', 'good');
}

/* Delete */
function openDelete(id) {
  _deleteId = id;
  const f = FILES.find(x => x.id === id);
  const el = document.getElementById('deleteFileName');
  if (el && f) el.textContent = f.title;
  openModal('deleteModal');
}
function confirmDelete() {
  FILES = FILES.filter(x => x.id !== _deleteId);
  renderFiles();
  refreshStats();
  closeModal('deleteModal');
  showToast('File deleted.', 'warn');
}

/* ── USERS ── */
function renderUsers(list) {
  const tbody = document.getElementById('usersBody');
  if (!tbody) return;
  tbody.innerHTML = list.map(u => `
    <tr>
      <td>
        <strong>${u.name}</strong><br/>
        <span class="dim" style="font-size:.72rem">${u.email}</span>
      </td>
      <td style="text-align:center">${u.purchases}</td>
      <td class="gold mono">${u.spent.toLocaleString()}</td>
      <td style="text-align:center;color:${u.attempts>=3?'var(--bad)':u.attempts>=2?'var(--warn)':'var(--good)'}">${u.attempts}/3</td>
      <td>
        <span class="pill ${u.status==='active'?'pill-ok':u.status==='frozen'?'pill-bad':'pill-warn'}">
          ${u.status==='active'?'✅ Active':u.status==='frozen'?'🚫 Frozen':'⚠ Flagged'}
        </span>
      </td>
      <td>
        ${u.status!=='frozen'
          ?`<button class="btn-danger sm" onclick="setUserStatus('${u.id}','frozen')">Freeze</button>`
          :`<button class="btn-ghost sm" onclick="setUserStatus('${u.id}','active')">Unfreeze</button>`
        }
      </td>
    </tr>
  `).join('');
}

function filterUsers(q) {
  const lq = q.toLowerCase();
  renderUsers(USERS.filter(u => u.name.toLowerCase().includes(lq) || u.email.toLowerCase().includes(lq)));
}

function setUserStatus(id, status) {
  const u = USERS.find(x => x.id === id);
  if (!u) return;
  u.status = status;
  if (status === 'active') u.attempts = 0;
  renderUsers(USERS);
  renderFraud();
  refreshStats();
  showToast(`${u.name} ${status === 'frozen' ? 'frozen' : 'unfrozen'}.`, status === 'frozen' ? 'warn' : 'good');
}

function freezeFromBar(id) {
  setUserStatus(id, 'frozen');
  hideFraudBar();
}
function hideFraudBar() {
  document.getElementById('fraudBar')?.classList.add('hidden');
}

/* ── FRAUD ── */
function renderFraud() {
  const list = document.getElementById('fraudList');
  if (!list) return;
  const flagged = USERS.filter(u => u.attempts >= 2 && u.status !== 'frozen');
  if (!flagged.length) {
    list.innerHTML = '<div style="padding:24px;text-align:center;color:var(--text3)"><span style="font-size:2rem">✅</span><br/>No active fraud alerts.</div>';
    return;
  }
  list.innerHTML = flagged.map(u => `
    <div style="background:rgba(239,68,68,.07);border:1px solid rgba(239,68,68,.2);border-radius:12px;padding:18px;margin-bottom:12px;display:flex;align-items:center;gap:16px;flex-wrap:wrap">
      <span style="font-size:2rem">🚨</span>
      <div style="flex:1">
        <strong>${u.name}</strong> — <span style="color:var(--bad)">${u.attempts} screenshot attempt${u.attempts!==1?'s':''}</span>
        <div style="font-size:.72rem;color:var(--text3);margin-top:2px">${u.email} · Status: ${u.status}</div>
      </div>
      <button class="btn-danger sm" onclick="setUserStatus('${u.id}','frozen');renderFraud()">Freeze Account</button>
    </div>
  `).join('');
}
