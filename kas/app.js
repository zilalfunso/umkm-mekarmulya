// ============================================================================
// KasKKN — Buku Kas Bendahara & Transparansi KKN
// Native ES6+ JS · Zero external CDN dependencies · Accessible & Offline-Ready
// ============================================================================

const DEFAULT_GAS_URL = 'https://script.google.com/macros/s/AKfycbzjr6j_4NJMWeBCeps3Uu2yL8851EDImvVd1ey0UO8_9hCJr894ZrqgYnAfZmER8sGa/exec';
const DEFAULT_BOT_USERNAME = '@KasKKN105Mekarmulya_bot';

const STORAGE_KEY = 'kaskkn_state_v1';
const THEME_KEY = 'kaskkn_theme_v1';

const CATEGORIES = [
  'Iuran Kas',
  'Konsumsi Posko',
  'Proker PW1-PW3',
  'Transport & BBM',
  'Perlengkapan & ATK',
  'Dana Lainnya',
];

const CATEGORY_COLORS_LIGHT = {
  'Konsumsi Posko': '#145A47',
  'Proker PW1-PW3': '#9A5B0B',
  'Transport & BBM': '#2D6A8E',
  'Perlengkapan & ATK': '#6A5B8E',
  'Dana Lainnya': '#A83225',
  'Iuran Kas': '#3A7D44',
};

const CATEGORY_COLORS_DARK = {
  'Konsumsi Posko': '#57CFA9',
  'Proker PW1-PW3': '#EEB255',
  'Transport & BBM': '#69B3DC',
  'Perlengkapan & ATK': '#B5A8E5',
  'Dana Lainnya': '#F28B80',
  'Iuran Kas': '#7AD689',
};

function buildSampleState() {
  const sampleMembers = [
    { id: 'm1', name: 'Anggota 01 (Contoh)', role: 'Ketua Kelompok', m1: true, m2: true, m3: false, m4: false },
    { id: 'm2', name: 'Anggota 02 (Contoh)', role: 'Bendahara', m1: true, m2: true, m3: true, m4: false },
    { id: 'm3', name: 'Anggota 03 (Contoh)', role: 'Sekretaris', m1: true, m2: false, m3: false, m4: false },
    { id: 'm4', name: 'Anggota 04 (Contoh)', role: 'Acara', m1: true, m2: true, m3: false, m4: false },
    { id: 'm5', name: 'Anggota 05 (Contoh)', role: 'Humas', m1: false, m2: false, m3: false, m4: false },
    { id: 'm6', name: 'Anggota 06 (Contoh)', role: 'PDD', m1: true, m2: true, m3: false, m4: false },
  ];

  const sampleTxs = [
    {
      id: 'tx_s1',
      date: '2027-01-11',
      type: 'in',
      amount: 500000,
      category: 'Iuran Kas',
      week: 1,
      description: '[Contoh] Setoran awal iuran kas posko Minggu 1',
      source: 'Web',
    },
    {
      id: 'tx_s2',
      date: '2027-01-12',
      type: 'out',
      amount: 145000,
      category: 'Perlengkapan & ATK',
      week: 1,
      description: '[Contoh] Cetak spanduk posko, buku tamu, dan spidol',
      source: 'Web',
    },
    {
      id: 'tx_s3',
      date: '2027-01-14',
      type: 'out',
      amount: 92000,
      category: 'Konsumsi Posko',
      week: 1,
      description: '[Contoh] Beli 2 galon air minum, beras, dan bumbu dapur',
      source: 'Telegram',
    },
    {
      id: 'tx_s4',
      date: '2027-01-18',
      type: 'in',
      amount: 420000,
      category: 'Iuran Kas',
      week: 2,
      description: '[Contoh] Iuran kas anggota Minggu 2',
      source: 'Telegram',
    },
    {
      id: 'tx_s5',
      date: '2027-01-19',
      type: 'out',
      amount: 185000,
      category: 'Proker PW1-PW3',
      week: 2,
      description: '[Contoh] Print kuesioner pemetaan UMKM desa (PW1)',
      source: 'Web',
    },
    {
      id: 'tx_s6',
      date: '2027-01-21',
      type: 'out',
      amount: 65000,
      category: 'Transport & BBM',
      week: 2,
      description: '[Contoh] BBM survei dusun dan koordinasi ke kantor kecamatan',
      source: 'Telegram',
    },
    {
      id: 'tx_s7',
      date: '2027-01-25',
      type: 'in',
      amount: 340000,
      category: 'Iuran Kas',
      week: 3,
      description: '[Contoh] Iuran kas anggota Minggu 3',
      source: 'Web',
    },
    {
      id: 'tx_s8',
      date: '2027-01-26',
      type: 'out',
      amount: 130000,
      category: 'Proker PW1-PW3',
      week: 3,
      description: '[Contoh] Konsumsi ringan FGD literasi perangkat desa (PW2)',
      source: 'Telegram',
    },
  ];

  return {
    isSample: false,
    updatedAt: new Date().toISOString(),
    settings: {
      groupName: 'KKN Kelompok 105',
      village: 'Desa Mekarmulya, Kertajati, Majalengka',
      treasurer: 'Bendahara Kelompok 105',
      weeklyDues: 20000,
      gasUrl: DEFAULT_GAS_URL,
      botUsername: DEFAULT_BOT_USERNAME,
    },
    transactions: [],
    members: [],
  };
}

function buildEmptyState(keepSettings = null) {
  return {
    isSample: false,
    updatedAt: new Date().toISOString(),
    settings: keepSettings || {
      groupName: 'Kelompok KKN UNSAP',
      village: 'Desa [Belum Diatur], Majalengka',
      treasurer: 'Bendahara Kelompok',
      weeklyDues: 20000,
      gasUrl: '',
      botUsername: '',
    },
    transactions: [],
    members: [],
  };
}

// App State & UI State
let state = loadState();
let currentView = 'ringkasan';
let readonlyMode = new URLSearchParams(window.location.search).get('mode') === 'anggota';
let sortField = 'date';
let sortDir = 'desc';
let pendingConfirmAction = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && Array.isArray(parsed.members)) {
        parsed.settings = parsed.settings || {};
        if (!parsed.settings.gasUrl) parsed.settings.gasUrl = DEFAULT_GAS_URL;
        if (!parsed.settings.botUsername) parsed.settings.botUsername = DEFAULT_BOT_USERNAME;
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Gagal membaca localStorage:', e);
  }
  return buildSampleState();
}

function saveState(touchTimestamp = true) {
  if (touchTimestamp) {
    state.updatedAt = new Date().toISOString();
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    showToast('Peringatan: ruang penyimpanan browser penuh.');
  }
}

// Formatting Helpers
function formatRp(amount) {
  const num = Math.round(Number(amount) || 0);
  const absFormatted = new Intl.NumberFormat('id-ID').format(Math.abs(num));
  return (num < 0 ? '-Rp ' : 'Rp ') + absFormatted;
}

function formatDateId(isoDate) {
  if (!isoDate) return '-';
  const parts = String(isoDate).slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const y = parseInt(parts[0], 10);
  const mi = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dt = new Date(y, mi, d);
  const dayName = Number.isNaN(dt.getTime()) ? '' : `${days[dt.getDay()]}, `;
  const m = months[mi] || parts[1];
  return `${dayName}${parts[2]} ${m} ${parts[0]}`;
}

function parseAmountInput(str) {
  const cleaned = String(str || '').toLowerCase().trim().replace(/\s+/g, '');
  if (!cleaned) return NaN;
  if (/^\d+([.,]\d+)?(rb|ribu|k)$/.test(cleaned)) {
    const num = parseFloat(cleaned.replace(',', '.').replace(/(rb|ribu|k)$/, ''));
    return Math.round(num * 1000);
  }
  if (/^\d+([.,]\d+)?(jt|juta|m)$/.test(cleaned)) {
    const num = parseFloat(cleaned.replace(',', '.').replace(/(jt|juta|m)$/, ''));
    return Math.round(num * 1000000);
  }
  const digits = cleaned.replace(/[^\d]/g, '');
  return digits ? parseInt(digits, 10) : NaN;
}

function getTodayIso() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

// Calculations
function computeTotals() {
  let totalIn = 0;
  let totalOut = 0;
  const weekly = {
    1: { in: 0, out: 0 },
    2: { in: 0, out: 0 },
    3: { in: 0, out: 0 },
    4: { in: 0, out: 0 },
  };
  const outByCat = {};

  for (const tx of state.transactions) {
    const amt = Number(tx.amount) || 0;
    const w = [1, 2, 3, 4].includes(Number(tx.week)) ? Number(tx.week) : 1;
    if (tx.type === 'in') {
      totalIn += amt;
      weekly[w].in += amt;
    } else {
      totalOut += amt;
      weekly[w].out += amt;
      outByCat[tx.category] = (outByCat[tx.category] || 0) + amt;
    }
  }

  return {
    totalIn,
    totalOut,
    balance: totalIn - totalOut,
    ratioLeft: totalIn > 0 ? Math.max(0, Math.round(((totalIn - totalOut) / totalIn) * 100)) : 0,
    weekly,
    outByCat,
  };
}

function getActiveWeek() {
  if (state.transactions.length === 0) return 1;
  return Math.max(1, ...state.transactions.map((t) => Number(t.week) || 1));
}

// Toast
let toastTimer = null;
function showToast(msg) {
  const region = document.getElementById('toast-region');
  region.textContent = '';
  const item = document.createElement('div');
  item.className = 'toast-item';
  item.textContent = msg;
  region.appendChild(item);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    region.textContent = '';
  }, 3600);
}

// Theme Handling
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(saved);
}

function applyTheme(theme) {
  const target = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', target);
  localStorage.setItem(THEME_KEY, target);
  const btn = document.getElementById('btn-theme-toggle');
  if (btn) {
    btn.setAttribute('aria-pressed', String(target === 'dark'));
    btn.setAttribute('aria-label', target === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap');
  }
  if (currentView === 'ringkasan') {
    drawAllCharts();
  }
}

// Navigation & Routing
const VIEW_TITLES = {
  ringkasan: 'Ringkasan Kas KKN',
  transaksi: 'Daftar Mutasi Kas',
  iuran: 'Matriks Iuran Anggota',
  telegram: 'Bot Telegram & Sync Online',
  pengaturan: 'Pengaturan Kelompok',
};

function switchView(viewId) {
  if (!VIEW_TITLES[viewId]) viewId = 'ringkasan';
  currentView = viewId;

  document.querySelectorAll('.view-section').forEach((sec) => {
    sec.hidden = sec.id !== `view-${viewId}`;
  });

  document.querySelectorAll('.nav-link, .mnav-item').forEach((link) => {
    const isCurrent = link.dataset.view === viewId;
    if (isCurrent) {
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  document.getElementById('page-heading').textContent = VIEW_TITLES[viewId];
  document.title = `${VIEW_TITLES[viewId]} · KasKKN`;

  if (viewId === 'ringkasan') {
    requestAnimationFrame(drawAllCharts);
  }
}

// Role Mode (Bendahara vs Anggota Readonly)
function applyReadonlyState() {
  const roleBtn = document.getElementById('btn-role-toggle');
  const roleLbl = document.getElementById('role-toggle-label');
  roleBtn.setAttribute('aria-pressed', String(readonlyMode));
  roleLbl.textContent = readonlyMode ? 'Mode: Anggota (Lihat)' : 'Mode: Bendahara';

  const mutatingButtons = [
    'btn-open-tx-modal',
    'btn-tx-view-add',
    'btn-open-member-modal',
    'btn-empty-add-tx',
    'btn-empty-add-member',
    'btn-ask-reset-all',
    'btn-push-to-cloud',
  ];
  for (const id of mutatingButtons) {
    const el = document.getElementById(id);
    if (el) el.disabled = readonlyMode;
  }
}

// Render Master UI
function renderAll() {
  const totals = computeTotals();
  const activeWeek = getActiveWeek();
  const weekKey = `m${activeWeek}`;
  const paidCount = state.members.filter((m) => Boolean(m[weekKey])).length;

  // Header & Sidebar context
  const rawGroup = state.settings.groupName || '';
  const rawVillage = state.settings.village || '';
  const cleanGroup = (!rawGroup || rawGroup === 'Kelompok KKN UNSAP' || rawGroup.includes('Belum Diatur')) ? 'KKN Kelompok 105' : rawGroup;
  const cleanVillage = (!rawVillage || rawVillage.includes('Belum Diatur') || rawVillage.includes('Menunggu Lokasi')) ? 'Desa Mekarmulya, Kertajati, Majalengka' : rawVillage;

  document.getElementById('sidebar-group-label').textContent = cleanGroup;
  document.getElementById('group-meta-line').textContent =
    `${cleanGroup} · ${cleanVillage} · 27 Hari KKN`;
  document.getElementById('print-title').textContent =
    `LAPORAN KEUANGAN KAS KKN · ${cleanGroup.toUpperCase()}`;
  document.getElementById('print-subtitle').textContent =
    `${cleanVillage} · Bendahara: ${state.settings.treasurer}`;
  document.getElementById('print-generated').textContent =
    `Dicetak pada: ${new Date().toLocaleString('id-ID')}`;

  // Sample Banner
  document.getElementById('sample-banner').hidden = !state.isSample;
  document.getElementById('ledger-status-label').textContent = state.isSample
    ? 'Mode Simulasi Contoh'
    : 'Buku Kas Aktif';

  const upd = state.updatedAt ? new Date(state.updatedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '-';
  document.getElementById('last-updated-label').textContent =
    (state.settings.gasUrl ? 'Online & Lokal · ' : 'Lokal · ') + `Update ${upd}`;

  // Sync status box
  const dot = document.getElementById('sync-dot');
  const syncLabel = document.getElementById('sync-status-label');
  const syncMeta = document.getElementById('sync-meta-text');
  if (state.settings.gasUrl) {
    dot.classList.add('is-online');
    dot.classList.remove('is-error');
    syncLabel.textContent = 'Terhubung ke Cloud';
    syncMeta.textContent = 'Google Sheets & Bot Telegram aktif.';
  } else {
    dot.classList.remove('is-online');
    syncLabel.textContent = 'Penyimpanan Lokal';
    syncMeta.textContent = 'Isi URL Apps Script di menu Bot Telegram untuk online.';
  }

  // Hero stats
  document.getElementById('stat-saldo').textContent = formatRp(totals.balance);
  document.getElementById('stat-rasio').textContent = `${totals.ratioLeft}%`;
  document.getElementById('stat-iuran-progress').textContent =
    `${paidCount} / ${state.members.length} lunas (M${activeWeek})`;
  document.getElementById('stat-tx-count').textContent = `${state.transactions.length} catatan`;
  document.getElementById('stat-masuk').textContent = formatRp(totals.totalIn);
  document.getElementById('stat-keluar').textContent = formatRp(totals.totalOut);

  const hasTx = state.transactions.length > 0;
  document.getElementById('ringkasan-empty').hidden = hasTx;
  document.getElementById('charts-container').hidden = !hasTx;
  document.getElementById('recent-panel').hidden = !hasTx;

  renderRecentList();
  renderTransactionsTable();
  renderDuesTable();
  renderSettingsInputs();
  applyReadonlyState();

  if (hasTx && currentView === 'ringkasan') {
    requestAnimationFrame(drawAllCharts);
  }
}

function renderRecentList() {
  const ul = document.getElementById('recent-tx-list');
  ul.textContent = '';
  const recent = [...state.transactions]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 5);

  for (const tx of recent) {
    const li = document.createElement('li');
    li.className = 'recent-item';

    const main = document.createElement('div');
    main.className = 'recent-main';
    const desc = document.createElement('span');
    desc.className = 'recent-desc';
    desc.textContent = tx.description;
    const meta = document.createElement('span');
    meta.className = 'recent-meta';
    const picPart = tx.pic ? ` · Oleh: ${tx.pic}` : '';
    meta.textContent = `${formatDateId(tx.date)}${picPart} · ${tx.category} · Minggu ${tx.week} · via ${tx.source || 'Web'}`;
    main.append(desc, meta);

    const amt = document.createElement('span');
    amt.className = `recent-amt ${tx.type === 'in' ? 'amt-in' : 'amt-out'}`;
    amt.textContent = `${tx.type === 'in' ? '+' : '-'} ${formatRp(tx.amount)}`;

    li.append(main, amt);
    ul.appendChild(li);
  }
}

function getFilteredTransactions() {
  const q = (document.getElementById('filter-q').value || '').toLowerCase().trim();
  const type = document.getElementById('filter-type').value;
  const week = document.getElementById('filter-week').value;
  const cat = document.getElementById('filter-category').value;

  const list = state.transactions.filter((tx) => {
    if (type !== 'all' && tx.type !== type) return false;
    if (week !== 'all' && String(tx.week) !== week) return false;
    if (cat !== 'all' && tx.category !== cat) return false;
    if (q) {
      const hay = `${tx.pic || ''} ${tx.description} ${tx.category} ${tx.source || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list.sort((a, b) => {
    let cmp = 0;
    if (sortField === 'amount') {
      cmp = (Number(a.amount) || 0) - (Number(b.amount) || 0);
    } else {
      cmp = String(a.date || '').localeCompare(String(b.date || ''));
    }
    return sortDir === 'asc' ? cmp : -cmp;
  });
  return list;
}

function renderTransactionsTable() {
  const tbody = document.getElementById('tx-table-body');
  const wrapper = document.getElementById('tx-table-wrapper');
  const emptyEl = document.getElementById('tx-empty');

  const rows = getFilteredTransactions();
  tbody.textContent = '';

  if (rows.length === 0) {
    wrapper.hidden = true;
    emptyEl.hidden = false;
    document.getElementById('tx-empty-title').textContent =
      state.transactions.length === 0 ? 'Belum ada mutasi kas' : 'Tidak ada transaksi yang cocok';
    document.getElementById('tx-empty-desc').textContent =
      state.transactions.length === 0
        ? 'Tambahkan pemasukan atau pengeluaran pertama lewat tombol Tambah Mutasi atau Bot Telegram.'
        : 'Coba hapus kata kunci pencarian atau pilih "Semua" pada filter.';
    return;
  }

  wrapper.hidden = false;
  emptyEl.hidden = true;

  for (const tx of rows) {
    const tr = document.createElement('tr');

    const tdDate = document.createElement('td');
    tdDate.dataset.label = 'Tanggal';
    tdDate.textContent = formatDateId(tx.date);

    const tdPic = document.createElement('td');
    tdPic.dataset.label = 'Nama';
    tdPic.style.fontWeight = '700';
    tdPic.textContent = tx.pic || '-';

    const tdDesc = document.createElement('td');
    tdDesc.dataset.label = 'Keterangan';
    tdDesc.textContent = tx.description;

    const tdCat = document.createElement('td');
    tdCat.dataset.label = 'Kategori';
    tdCat.textContent = tx.category;

    const tdWeek = document.createElement('td');
    tdWeek.dataset.label = 'Minggu';
    tdWeek.textContent = `M${tx.week}`;

    const tdSource = document.createElement('td');
    tdSource.dataset.label = 'Sumber';
    const badge = document.createElement('span');
    badge.className = `type-badge ${tx.type === 'in' ? 'type-in' : 'type-out'}`;
    badge.textContent = `${tx.type === 'in' ? 'Masuk' : 'Keluar'} · ${tx.source || 'Web'}`;
    tdSource.appendChild(badge);

    const tdAmt = document.createElement('td');
    tdAmt.className = `num-col ${tx.type === 'in' ? 'amt-in' : 'amt-out'}`;
    tdAmt.dataset.label = 'Nominal';
    const strong = document.createElement('strong');
    strong.textContent = `${tx.type === 'in' ? '+' : '-'} ${formatRp(tx.amount)}`;
    tdAmt.appendChild(strong);

    const tdAct = document.createElement('td');
    tdAct.className = 'action-col';
    tdAct.dataset.label = 'Aksi';
    const actWrap = document.createElement('div');
    actWrap.className = 'row-actions';

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'btn btn-ghost btn-sm';
    editBtn.textContent = 'Edit';
    editBtn.disabled = readonlyMode;
    editBtn.setAttribute('aria-label', `Edit transaksi ${tx.description}`);
    editBtn.addEventListener('click', () => openTxDialog(tx));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-ghost btn-sm';
    delBtn.textContent = 'Hapus';
    delBtn.disabled = readonlyMode;
    delBtn.setAttribute('aria-label', `Hapus transaksi ${tx.description}`);
    delBtn.addEventListener('click', () => {
      openConfirmDialog(
        `Hapus catatan "${tx.description}" senilai ${formatRp(tx.amount)}? Saldo kas akan dihitung ulang.`,
        () => {
          state.transactions = state.transactions.filter((item) => item.id !== tx.id);
          saveState();
          renderAll();
          pushCloudMutation('delete_tx', { id: tx.id });
          showToast('Transaksi dihapus.');
        }
      );
    });

    actWrap.append(editBtn, delBtn);
    tdAct.appendChild(actWrap);
    tr.append(tdDate, tdPic, tdDesc, tdCat, tdWeek, tdSource, tdAmt, tdAct);
    tbody.appendChild(tr);
  }
}

function renderDuesTable() {
  const tbody = document.getElementById('dues-table-body');
  const wrapper = document.getElementById('dues-table-wrapper');
  const emptyEl = document.getElementById('members-empty');
  const duesAmt = Number(state.settings.weeklyDues) || 20000;

  document.getElementById('dues-summary-text').textContent =
    `Nominal iuran standar: ${formatRp(duesAmt)} per minggu. Klik tombol minggu pada anggota untuk menandai lunas atau batal.`;

  tbody.textContent = '';

  if (state.members.length === 0) {
    wrapper.hidden = true;
    emptyEl.hidden = false;
    return;
  }

  wrapper.hidden = false;
  emptyEl.hidden = true;

  state.members.forEach((member, idx) => {
    const tr = document.createElement('tr');

    const thName = document.createElement('th');
    thName.scope = 'row';
    const nameMain = document.createTextNode(`${idx + 1}. ${member.name}`);
    thName.appendChild(nameMain);
    if (member.role) {
      const sub = document.createElement('span');
      sub.className = 'member-role-sub';
      sub.textContent = member.role;
      thName.appendChild(sub);
    }
    tr.appendChild(thName);

    let paidWeeks = 0;
    for (const w of ['m1', 'm2', 'm3', 'm4']) {
      const td = document.createElement('td');
      const isPaid = Boolean(member[w]);
      if (isPaid) paidWeeks++;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dues-btn';
      btn.setAttribute('aria-pressed', String(isPaid));
      btn.setAttribute('aria-label', `Iuran ${w.toUpperCase()} untuk ${member.name}: ${isPaid ? 'Lunas' : 'Belum'}`);
      btn.textContent = isPaid ? 'Lunas' : 'Belum';
      btn.disabled = readonlyMode;
      btn.addEventListener('click', () => toggleMemberDues(member.id, w));

      td.appendChild(btn);
      tr.appendChild(td);
    }

    const tdTotal = document.createElement('td');
    tdTotal.className = 'num-col';
    tdTotal.textContent = formatRp(paidWeeks * duesAmt);
    tr.appendChild(tdTotal);

    const tdAct = document.createElement('td');
    tdAct.className = 'action-col';
    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn btn-ghost btn-sm';
    delBtn.textContent = 'Hapus';
    delBtn.disabled = readonlyMode;
    delBtn.setAttribute('aria-label', `Hapus anggota ${member.name}`);
    delBtn.addEventListener('click', () => {
      openConfirmDialog(`Hapus "${member.name}" dari daftar anggota iuran KKN?`, () => {
        state.members = state.members.filter((m) => m.id !== member.id);
        saveState();
        renderAll();
        pushCloudMutation('sync_all', state);
        showToast('Anggota dihapus dari daftar.');
      });
    });
    tdAct.appendChild(delBtn);
    tr.appendChild(tdAct);

    tbody.appendChild(tr);
  });
}

function toggleMemberDues(memberId, weekKey, viaSource = 'Web') {
  const member = state.members.find((m) => m.id === memberId);
  if (!member) return;
  const nextPaid = !Boolean(member[weekKey]);
  member[weekKey] = nextPaid;
  const weekNum = parseInt(weekKey.replace('m', ''), 10);
  const duesAmt = Number(state.settings.weeklyDues) || 20000;

  if (nextPaid) {
    state.isSample = false;
    state.transactions.push({
      id: `tx_dues_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: getTodayIso(),
      type: 'in',
      amount: duesAmt,
      category: 'Iuran Kas',
      week: weekNum,
      description: `Iuran kas ${weekKey.toUpperCase()} · ${member.name}`,
      source: viaSource,
    });
  }

  saveState();
  renderAll();
  pushCloudMutation('sync_all', state);
  showToast(
    nextPaid
      ? `${member.name} ditandai Lunas ${weekKey.toUpperCase()} (+${formatRp(duesAmt)}).`
      : `Status Lunas ${weekKey.toUpperCase()} ${member.name} dibatalkan.`
  );
  return nextPaid;
}

function renderSettingsInputs() {
  document.getElementById('set-group-name').value = state.settings.groupName || '';
  document.getElementById('set-village').value = state.settings.village || '';
  document.getElementById('set-treasurer').value = state.settings.treasurer || '';
  document.getElementById('set-weekly-dues').value = String(state.settings.weeklyDues || 20000);
  document.getElementById('cfg-gas-url').value = state.settings.gasUrl || '';
  document.getElementById('cfg-bot-username').value = state.settings.botUsername || '';

  const openBotLink = document.getElementById('btn-open-tg-bot');
  const uname = (state.settings.botUsername || '').replace(/^@/, '').trim();
  if (uname) {
    openBotLink.href = `https://t.me/${encodeURIComponent(uname)}`;
    openBotLink.hidden = false;
  } else {
    openBotLink.hidden = true;
  }
}

// ============================================================================
// Crisp HiDPI Canvas Charts (Zero CDN dependency, Theme-Aware, Accessible)
// ============================================================================
function getCssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function setupCanvas(canvas) {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(120, Math.floor(rect.width));
  const h = Math.max(120, Math.floor(rect.height));
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx, w, h };
}

function shortRp(val) {
  if (val >= 1000000) return `${(val / 1000000).toFixed(1).replace('.0', '')}jt`;
  if (val >= 1000) return `${Math.round(val / 1000)}rb`;
  return String(val);
}

function drawAllCharts() {
  if (state.transactions.length === 0) return;
  const totals = computeTotals();
  drawWeeklyBarChart(totals.weekly);
  drawCategoryDonutChart(totals.outByCat, totals.totalOut);
  drawTrendLineChart();
}

let cashflowChartMode = 'daily';

function formatShortDay(isoDate) {
  if (!isoDate || isoDate.length < 10) return isoDate || '-';
  const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const parts = isoDate.slice(0, 10).split('-');
  const y = parseInt(parts[0], 10);
  const mi = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dt = new Date(y, mi, d);
  const dayName = Number.isNaN(dt.getTime()) ? '' : `${days[dt.getDay()]} `;
  return `${dayName}${d}/${mi + 1}`;
}

function drawWeeklyBarChart(weekly) {
  const canvas = document.getElementById('chart-weekly');
  if (!canvas || !canvas.parentElement) return;
  const { ctx, w, h } = setupCanvas(canvas);

  const ink = getCssVar('--ink');
  const muted = getCssVar('--ink-muted');
  const border = getCssVar('--border');
  const colIn = getCssVar('--emerald');
  const colOut = getCssVar('--terracotta');

  const pad = { top: 28, right: 16, bottom: 36, left: 54 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  let entries = [];
  if (cashflowChartMode === 'daily') {
    const dayMap = new Map();
    state.transactions.forEach((tx) => {
      const key = (tx.date || '').slice(0, 10) || 'Tanpa Tgl';
      if (!dayMap.has(key)) dayMap.set(key, { in: 0, out: 0 });
      const bucket = dayMap.get(key);
      if (tx.type === 'in') bucket.in += Number(tx.amount || 0);
      else bucket.out += Number(tx.amount || 0);
    });
    const sortedKeys = Array.from(dayMap.keys()).sort().slice(-10);
    entries = sortedKeys.map((k) => ({
      label: formatShortDay(k),
      shortKey: formatShortDay(k),
      in: dayMap.get(k).in,
      out: dayMap.get(k).out,
    }));
  } else {
    entries = [1, 2, 3, 4].map((wk) => ({
      label: `Minggu ${wk}`,
      shortKey: `M${wk}`,
      in: weekly[wk].in,
      out: weekly[wk].out,
    }));
  }

  if (entries.length === 0) return;

  const maxVal = Math.max(100000, ...entries.flatMap((e) => [e.in, e.out]));

  ctx.font = '600 11.5px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';

  // Gridlines (4 ticks)
  for (let i = 0; i <= 4; i++) {
    const val = Math.round((maxVal / 4) * i);
    const y = pad.top + plotH - (plotH * i) / 4;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.textAlign = 'right';
    ctx.fillText(shortRp(val), pad.left - 8, y);
  }

  const groupW = plotW / entries.length;
  const barW = Math.min(34, Math.max(8, groupW * 0.28));
  const gap = Math.min(8, Math.max(2, barW * 0.28));

  const summaryParts = [];

  entries.forEach((entry, i) => {
    const cx = pad.left + groupW * i + groupW / 2;
    const inH = (entry.in / maxVal) * plotH;
    const outH = (entry.out / maxVal) * plotH;

    // Bar IN
    ctx.fillStyle = colIn;
    ctx.fillRect(cx - barW - gap / 2, pad.top + plotH - inH, barW, Math.max(2, inH));
    if (entry.in > 0 && entries.length <= 8) {
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.fillText(shortRp(entry.in), cx - barW / 2 - gap / 2, pad.top + plotH - inH - 10);
    }

    // Bar OUT
    ctx.fillStyle = colOut;
    ctx.fillRect(cx + gap / 2, pad.top + plotH - outH, barW, Math.max(2, outH));
    if (entry.out > 0 && entries.length <= 8) {
      ctx.fillStyle = ink;
      ctx.textAlign = 'center';
      ctx.fillText(shortRp(entry.out), cx + barW / 2 + gap / 2, pad.top + plotH - outH - 10);
    }

    ctx.fillStyle = ink;
    ctx.textAlign = 'center';
    ctx.fillText(entry.label, cx, h - 16);

    summaryParts.push(`${entry.shortKey}: Masuk ${formatRp(entry.in)}, Keluar ${formatRp(entry.out)}`);
  });

  document.getElementById('chart-weekly-summary').textContent = summaryParts.join(' · ');
}

function bindCashflowChartToggle() {
  const btnDaily = document.getElementById('btn-chart-daily');
  const btnWeekly = document.getElementById('btn-chart-weekly');
  const titleEl = document.getElementById('chart-cashflow-title');
  const capEl = document.getElementById('chart-cashflow-caption');
  if (!btnDaily || !btnWeekly) return;

  const setMode = (mode) => {
    cashflowChartMode = mode;
    const isDaily = mode === 'daily';
    btnDaily.style.background = isDaily ? 'var(--emerald)' : 'transparent';
    btnDaily.style.color = isDaily ? '#fff' : 'var(--ink-muted)';
    btnWeekly.style.background = !isDaily ? 'var(--emerald)' : 'transparent';
    btnWeekly.style.color = !isDaily ? '#fff' : 'var(--ink-muted)';
    if (titleEl) {
      titleEl.textContent = isDaily
        ? 'Berapa arus kas masuk dan keluar tiap hari KKN?'
        : 'Berapa arus kas masuk dan keluar tiap minggu KKN?';
    }
    if (capEl) {
      capEl.textContent = isDaily
        ? 'Perbandingan total pemasukan dan pengeluaran per hari (hingga 10 hari terakhir).'
        : 'Perbandingan total pemasukan dan pengeluaran per minggu (Minggu 1 sampai 4).';
    }
    renderCharts();
  };

  btnDaily.addEventListener('click', () => setMode('daily'));
  btnWeekly.addEventListener('click', () => setMode('weekly'));
}
document.addEventListener('DOMContentLoaded', bindCashflowChartToggle);

function drawCategoryDonutChart(outByCat, totalOut) {
  const canvas = document.getElementById('chart-category');
  const listEl = document.getElementById('category-breakdown-list');
  if (!canvas || !listEl) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const palette = isDark ? CATEGORY_COLORS_DARK : CATEGORY_COLORS_LIGHT;
  const border = getCssVar('--border');
  const ink = getCssVar('--ink');
  const muted = getCssVar('--ink-muted');

  const entries = Object.entries(outByCat)
    .filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);

  listEl.textContent = '';

  const { ctx, w, h } = setupCanvas(canvas);
  const cx = w / 2;
  const cy = h / 2;
  const radius = Math.min(w, h) / 2 - 12;
  const ringWidth = Math.max(14, Math.min(18, Math.round(radius * 0.22)));
  const ringR = radius - ringWidth / 2;

  if (entries.length === 0 || totalOut <= 0) {
    // Soft dashed circular track (never stiff or oval)
    ctx.save();
    ctx.strokeStyle = border;
    ctx.lineWidth = ringWidth * 0.65;
    ctx.setLineDash([7, 7]);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = ink;
    ctx.font = '800 18px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Rp 0', cx, cy - 8);

    ctx.fillStyle = muted;
    ctx.font = '600 11px "Plus Jakarta Sans", "Segoe UI", sans-serif';
    ctx.fillText('Belum ada keluar', cx, cy + 12);

    const li = document.createElement('li');
    li.className = 'cat-empty-box';
    const title = document.createElement('strong');
    title.textContent = 'Belum ada catatan pengeluaran';
    const desc = document.createElement('span');
    desc.textContent = 'Begitu ada belanja posko atau proker, grafik proporsi & persentase per kategori otomatis muncul di sini.';
    li.append(title, desc);
    listEl.appendChild(li);
    return;
  }

  // Subtle full background ring track
  ctx.save();
  ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(15, 36, 29, 0.06)';
  ctx.lineWidth = ringWidth;
  ctx.beginPath();
  ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  const hasMultiple = entries.length > 1;
  const gapRad = hasMultiple ? 0.08 : 0;
  let angle = -Math.PI / 2;

  for (const [cat, val] of entries) {
    const rawSlice = (val / totalOut) * Math.PI * 2;
    const drawSlice = Math.max(0.03, rawSlice - gapRad);
    const startA = angle + gapRad / 2;
    const endA = startA + drawSlice;
    const color = palette[cat] || '#6D7D76';

    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = ringWidth;
    ctx.lineCap = hasMultiple ? 'round' : 'butt';
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, startA, endA);
    ctx.stroke();
    ctx.restore();

    angle += rawSlice;

    const pct = Math.round((val / totalOut) * 100);
    const li = document.createElement('li');
    li.className = 'cat-row-bar';

    const topRow = document.createElement('div');
    topRow.className = 'cat-row-top';

    const wrap = document.createElement('span');
    wrap.className = 'cat-name-wrap';
    const dot = document.createElement('span');
    dot.className = 'cat-dot';
    dot.style.backgroundColor = color;
    const label = document.createElement('span');
    label.className = 'cat-label-text';
    label.textContent = cat;
    wrap.append(dot, label);

    const valGroup = document.createElement('span');
    valGroup.className = 'cat-val-group';
    const amtEl = document.createElement('span');
    amtEl.className = 'cat-val';
    amtEl.textContent = formatRp(val);
    const pctEl = document.createElement('span');
    pctEl.className = 'cat-pct-badge';
    pctEl.textContent = `${pct}%`;
    valGroup.append(amtEl, pctEl);

    topRow.append(wrap, valGroup);

    const track = document.createElement('div');
    track.className = 'cat-bar-track';
    const fill = document.createElement('div');
    fill.className = 'cat-bar-fill';
    fill.style.width = `${Math.max(4, pct)}%`;
    fill.style.backgroundColor = color;
    track.appendChild(fill);

    li.append(topRow, track);
    listEl.appendChild(li);
  }

  // Center KPI readout
  ctx.fillStyle = muted;
  ctx.font = '700 10.5px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TOTAL KELUAR', cx, cy - 11);

  ctx.fillStyle = ink;
  ctx.font = '800 17px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.fillText(shortRp(totalOut), cx, cy + 10);
}

function drawTrendLineChart() {
  const canvas = document.getElementById('chart-trend');
  if (!canvas || !canvas.parentElement) return;
  const { ctx, w, h } = setupCanvas(canvas);

  const ink = getCssVar('--ink');
  const muted = getCssVar('--ink-muted');
  const border = getCssVar('--border');
  const lineCol = getCssVar('--emerald');
  const fillCol = getCssVar('--emerald-tint');

  const sorted = [...state.transactions].sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  let running = 0;
  const points = sorted.map((tx) => {
    running += tx.type === 'in' ? Number(tx.amount) || 0 : -(Number(tx.amount) || 0);
    return { date: tx.date, balance: running };
  });

  if (points.length === 0) return;

  const pad = { top: 22, right: 20, bottom: 32, left: 54 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const values = points.map((p) => p.balance);
  const minVal = Math.min(0, ...values);
  const maxVal = Math.max(100000, ...values);
  const span = Math.max(1, maxVal - minVal);

  ctx.font = '600 12px "Plus Jakarta Sans", "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';

  for (let i = 0; i <= 3; i++) {
    const val = Math.round(minVal + (span / 3) * i);
    const y = pad.top + plotH - (plotH * i) / 3;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.textAlign = 'right';
    ctx.fillText(shortRp(val), pad.left - 8, y);
  }

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? pad.left + plotW / 2 : pad.left + (plotW * idx) / (points.length - 1);
    const y = pad.top + plotH - ((p.balance - minVal) / span) * plotH;
    return { x, y, ...p };
  });

  // Area fill under line
  if (coords.length >= 2) {
    const zeroY = pad.top + plotH - ((0 - minVal) / span) * plotH;
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.moveTo(coords[0].x, zeroY);
    coords.forEach((pt) => ctx.lineTo(pt.x, pt.y));
    ctx.lineTo(coords[coords.length - 1].x, zeroY);
    ctx.closePath();
    ctx.fill();
  }

  // Line
  ctx.strokeStyle = lineCol;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  coords.forEach((pt, idx) => {
    if (idx === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();

  // Dots
  coords.forEach((pt) => {
    ctx.fillStyle = lineCol;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // First & last date labels
  ctx.fillStyle = ink;
  ctx.textAlign = 'left';
  ctx.fillText(formatDateId(points[0].date), pad.left, h - 14);
  if (points.length > 1) {
    ctx.textAlign = 'right';
    ctx.fillText(formatDateId(points[points.length - 1].date), w - pad.right, h - 14);
  }

  document.getElementById('chart-trend-summary').textContent =
    `Saldo awal tercatat ${formatRp(points[0].balance)}, posisi terakhir ${formatRp(points[points.length - 1].balance)}.`;
}

// ============================================================================
// Telegram Bot Command Processor & Simulator
// ============================================================================
function inferCategoryFromText(text) {
  const s = text.toLowerCase();
  if (/galon|beras|makan|minum|lauk|kopi|gula|sayur|masak|dapur|snack|konsumsi/.test(s)) return 'Konsumsi Posko';
  if (/spanduk|umkm|pirt|buku|leaflet|proker|pw1|pw2|pw3|fgd|desa|sosialisasi|kuesioner|cetak/.test(s)) return 'Proker PW1-PW3';
  if (/bensin|bbm|motor|parkir|transport|tol|angkot|ojek/.test(s)) return 'Transport & BBM';
  if (/atk|kertas|pulpen|spidol|lakban|sapu|pel|tisu|sabun|perlengkapan/.test(s)) return 'Perlengkapan & ATK';
  return 'Dana Lainnya';
}

function buildTextRecap() {
  const totals = computeTotals();
  const activeWeek = getActiveWeek();
  const weekKey = `m${activeWeek}`;
  const paid = state.members.filter((m) => Boolean(m[weekKey])).length;
  const recent = [...state.transactions].slice(-3).reverse();

  let msg = `REKAP KAS ${state.settings.groupName.toUpperCase()}\n`;
  msg += `${state.settings.village}\n`;
  msg += `--------------------------\n`;
  msg += `Total Pemasukan : ${formatRp(totals.totalIn)}\n`;
  msg += `Total Pengeluaran: ${formatRp(totals.totalOut)}\n`;
  msg += `Sisa Saldo Kas   : ${formatRp(totals.balance)}\n`;
  if (state.members.length > 0) {
    msg += `Iuran Minggu ${activeWeek}   : ${paid}/${state.members.length} anggota lunas\n`;
  }
  if (recent.length > 0) {
    msg += `\n3 Mutasi Terakhir:\n`;
    for (const r of recent) {
      msg += `- ${r.type === 'in' ? '+' : '-'}${formatRp(r.amount)} (${r.description})\n`;
    }
  }
  return msg.trim();
}

function processTelegramCommand(rawText) {
  const cmdText = rawText.trim();
  const lower = cmdText.toLowerCase();

  if (lower === '/saldo') {
    const t = computeTotals();
    return `Saldo Kas Saat Ini: ${formatRp(t.balance)}\nMasuk: ${formatRp(t.totalIn)} | Keluar: ${formatRp(t.totalOut)}\nTotal catatan: ${state.transactions.length} transaksi.`;
  }

  if (lower === '/rekap') {
    return buildTextRecap();
  }

  if (lower === '/help' || lower === '/start') {
    return [
      'Daftar Perintah Bot KasKKN:',
      '/saldo - Cek saldo kas terbaru',
      '/masuk <nominal> <ket> - Catat uang masuk',
      '/keluar <nominal> <ket> - Catat pengeluaran',
      '/lunas <nama> m<1-4> - Tandai iuran lunas',
      '/rekap - Buat ringkasan siap kirim ke grup',
    ].join('\n');
  }

  const txMatch = cmdText.match(/^\/(masuk|keluar)\s+(\S+)\s+(.+)$/i);
  if (txMatch) {
    if (readonlyMode) {
      return 'Gagal: Web sedang dalam Mode Anggota (Lihat Saja). Ubah ke Mode Bendahara untuk simulasi catat kas.';
    }
    const action = txMatch[1].toLowerCase();
    const amount = parseAmountInput(txMatch[2]);
    const desc = txMatch[3].trim();

    if (!Number.isFinite(amount) || amount <= 0) {
      return 'Nominal tidak dikenali. Contoh yang benar: /keluar 25000 Beli galon posko';
    }

    const type = action === 'masuk' ? 'in' : 'out';
    const category = type === 'in' ? 'Iuran Kas' : inferCategoryFromText(desc);
    const activeWeek = getActiveWeek();

    const newTx = {
      id: `tx_tg_${Date.now()}`,
      date: getTodayIso(),
      type,
      amount,
      category,
      week: activeWeek,
      description: desc,
      source: 'Telegram',
    };

    state.isSample = false;
    state.transactions.push(newTx);
    saveState();
    renderAll();
    pushCloudMutation('add_tx', newTx);

    const totals = computeTotals();
    return `Tercatat dari Telegram!\n${type === 'in' ? 'Pemasukan' : 'Pengeluaran'}: ${formatRp(amount)}\nKategori: ${category} (Minggu ${activeWeek})\nKet: ${desc}\nSisa Saldo Baru: ${formatRp(totals.balance)}`;
  }

  const duesMatch = cmdText.match(/^\/lunas\s+(.+?)\s+(m[1-4])$/i);
  if (duesMatch) {
    if (readonlyMode) {
      return 'Gagal: Ubah ke Mode Bendahara untuk menandai iuran.';
    }
    const query = duesMatch[1].toLowerCase().trim();
    const wk = duesMatch[2].toLowerCase();
    const found = state.members.find((m) => m.name.toLowerCase().includes(query));
    if (!found) {
      return `Anggota "${duesMatch[1]}" tidak ditemukan. Cek nama di tab Iuran Anggota.`;
    }
    if (found[wk]) {
      return `${found.name} sudah tercatat Lunas untuk ${wk.toUpperCase()}.`;
    }
    toggleMemberDues(found.id, wk, 'Telegram');
    return `Berhasil! ${found.name} ditandai Lunas ${wk.toUpperCase()} via Telegram dan otomatis menambah kas masuk.`;
  }

  return 'Perintah tidak dikenali. Ketik /help untuk melihat daftar perintah Bot KasKKN.';
}

function appendTgBubble(sender, text) {
  const log = document.getElementById('tg-chat-log');
  const div = document.createElement('div');
  div.className = `tg-bubble ${sender === 'user' ? 'tg-bubble-user' : 'tg-bubble-bot'}`;
  div.textContent = text;
  log.appendChild(div);
  log.scrollTop = log.scrollHeight;
}

// ============================================================================
// Google Apps Script (Opsi B Online Sync) Client
// ============================================================================
async function syncFromCloud(showSuccessToast = true) {
  const url = (state.settings.gasUrl || '').trim();
  if (!url) {
    if (showSuccessToast) {
      showToast('Belum ada URL Apps Script. Tambahkan di menu Bot Telegram.');
    }
    return;
  }

  const loadEl = document.getElementById('loading-banner');
  const errEl = document.getElementById('error-banner');
  errEl.hidden = true;
  loadEl.hidden = false;

  try {
    const sep = url.includes('?') ? '&' : '?';
    const resp = await fetch(`${url}${sep}action=state`, { method: 'GET', cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (!data || !Array.isArray(data.transactions)) {
      throw new Error('Format JSON dari Apps Script tidak sesuai.');
    }

    state = {
      isSample: false,
      updatedAt: data.updatedAt || new Date().toISOString(),
      settings: { ...state.settings, ...(data.settings || {}), gasUrl: url },
      transactions: data.transactions,
      members: Array.isArray(data.members) ? data.members : state.members,
    };
    saveState(false);
    renderAll();
    if (showSuccessToast) showToast('Data berhasil disinkronkan dari server online.');
  } catch (err) {
    document.getElementById('error-message').textContent =
      `Gagal mengambil data (${err.message}). Cek URL Web App Apps Script Anda.`;
    errEl.hidden = false;
    document.getElementById('sync-dot').classList.add('is-error');
  } finally {
    loadEl.hidden = true;
  }
}

async function pushCloudMutation(action, payload) {
  const url = (state.settings.gasUrl || '').trim();
  if (!url) return;
  try {
    await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, payload }),
    });
  } catch (err) {
    document.getElementById('error-message').textContent =
      `Data tersimpan di lokal, namun gagal mengirim ke server online (${err.message}).`;
    document.getElementById('error-banner').hidden = false;
  }
}

// ============================================================================
// Native Modals & Validation
// ============================================================================
function setupDialogOutsideClickFallback() {
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dialog of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = outside(e, dialog);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && outside(e, dialog)) dialog.close();
      });
    }
  }
}

function clearTxErrors() {
  ['tx-amount', 'tx-date', 'tx-desc'].forEach((id) => {
    const inp = document.getElementById(id);
    const err = document.getElementById(`${id}-err`);
    inp.removeAttribute('aria-invalid');
    if (err) err.textContent = '';
  });
}

function validateTxField(id) {
  const inp = document.getElementById(id);
  const err = document.getElementById(`${id}-err`);
  let msg = '';

  if (id === 'tx-amount') {
    const val = parseAmountInput(inp.value);
    if (!Number.isFinite(val) || val <= 0) msg = 'Masukkan nominal angka lebih dari 0 (misal 50000).';
  } else if (id === 'tx-date') {
    if (!inp.value) msg = 'Pilih tanggal transaksi.';
  } else if (id === 'tx-desc') {
    if (!inp.value.trim()) msg = 'Isi keterangan transaksi.';
  }

  if (msg) {
    inp.setAttribute('aria-invalid', 'true');
    err.textContent = msg;
    return false;
  }
  inp.removeAttribute('aria-invalid');
  err.textContent = '';
  return true;
}

function openTxDialog(tx = null) {
  if (readonlyMode) return;
  clearTxErrors();
  const dialog = document.getElementById('tx-dialog');
  const titleEl = document.getElementById('tx-dialog-title');

  if (tx) {
    titleEl.textContent = 'Edit Transaksi Kas';
    document.getElementById('tx-id').value = tx.id;
    document.querySelector(`input[name="txType"][value="${tx.type}"]`).checked = true;
    document.getElementById('tx-amount').value = String(tx.amount);
    document.getElementById('tx-date').value = tx.date || getTodayIso();
    document.getElementById('tx-category').value = tx.category || 'Dana Lainnya';
    document.getElementById('tx-week').value = String(tx.week || 1);
    document.getElementById('tx-pic').value = tx.pic || '';
    document.getElementById('tx-desc').value = tx.description || '';
  } else {
    titleEl.textContent = 'Catat Transaksi Kas';
    document.getElementById('tx-id').value = '';
    document.querySelector('input[name="txType"][value="out"]').checked = true;
    document.getElementById('tx-amount').value = '';
    document.getElementById('tx-date').value = getTodayIso();
    document.getElementById('tx-category').value = 'Konsumsi Posko';
    document.getElementById('tx-week').value = String(getActiveWeek());
    document.getElementById('tx-pic').value = '';
    document.getElementById('tx-desc').value = '';
  }

  dialog.showModal();
  document.getElementById('tx-amount').focus();
}

function openMemberDialog() {
  if (readonlyMode) return;
  document.getElementById('member-name').value = '';
  document.getElementById('member-role').value = '';
  document.getElementById('member-name').removeAttribute('aria-invalid');
  document.getElementById('member-name-err').textContent = '';
  document.getElementById('member-dialog').showModal();
  document.getElementById('member-name').focus();
}

function openConfirmDialog(message, onConfirm) {
  const dlg = document.getElementById('confirm-dialog');
  document.getElementById('confirm-dialog-message').textContent = message;
  pendingConfirmAction = onConfirm;
  dlg.showModal();
}

// Export CSV & JSON Backup
function exportTransactionsCsv() {
  if (state.transactions.length === 0) {
    showToast('Belum ada transaksi untuk diekspor.');
    return;
  }
  const header = ['Hari & Tanggal', 'Jenis', 'Minggu', 'Kategori', 'Pemakai / Penyetor', 'Nominal', 'Sumber', 'Keterangan'];
  const lines = [header.join(';')];
  for (const t of state.transactions) {
    const descClean = `"${String(t.description || '').replace(/"/g, '""')}"`;
    const picClean = `"${String(t.pic || '-').replace(/"/g, '""')}"`;
    lines.push([
      `"${formatDateId(t.date)}"`,
      t.type === 'in' ? 'Pemasukan' : 'Pengeluaran',
      `Minggu ${t.week}`,
      t.category,
      picClean,
      t.amount,
      t.source || 'Web',
      descClean,
    ].join(';'));
  }
  const totals = computeTotals();
  lines.push('');
  lines.push(['TOTAL PEMASUKAN', '', '', '', '', totals.totalIn, '', ''].join(';'));
  lines.push(['TOTAL PENGELUARAN', '', '', '', '', totals.totalOut, '', ''].join(';'));
  lines.push(['SISA SALDO', '', '', '', '', totals.balance, '', ''].join(';'));

  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `KasKKN_105_Mekarmulya_${getTodayIso()}.csv`);
  showToast('File CSV siap dibuka di Excel.');
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ============================================================================
// Wire Up Events & Initialization
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  setupDialogOutsideClickFallback();

  // Navigation links
  document.querySelectorAll('.nav-link, .mnav-item, .nav-jump').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const view = link.dataset.view;
      window.history.replaceState(null, '', `#${view}`);
      switchView(view);
    });
  });

  const initialHash = window.location.hash.replace('#', '');
  if (VIEW_TITLES[initialHash]) switchView(initialHash);

  // Theme & Role toggles
  document.getElementById('btn-theme-toggle').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  document.getElementById('btn-role-toggle').addEventListener('click', () => {
    readonlyMode = !readonlyMode;
    renderAll();
    showToast(readonlyMode ? 'Mode Anggota (Lihat Saja) aktif.' : 'Mode Bendahara (Edit Penuh) aktif.');
  });

  // Sync triggers
  document.getElementById('btn-sync-now').addEventListener('click', () => syncFromCloud(true));
  document.getElementById('btn-retry-sync').addEventListener('click', () => syncFromCloud(true));
  document.getElementById('btn-dismiss-error').addEventListener('click', () => {
    document.getElementById('error-banner').hidden = true;
  });

  // Sample Clear / Reload
  document.getElementById('btn-clear-sample').addEventListener('click', () => {
    openConfirmDialog('Kosongkan semua data simulasi agar siap diisi data asli KKN?', () => {
      state = buildEmptyState(state.settings);
      saveState();
      renderAll();
      showToast('Buku kas dikosongkan. Siap digunakan!');
    });
  });

  document.getElementById('btn-empty-load-sample').addEventListener('click', () => {
    state = buildSampleState();
    saveState();
    renderAll();
    showToast('Data simulasi contoh dimuat.');
  });

  document.getElementById('btn-reload-sample').addEventListener('click', () => {
    state = buildSampleState();
    saveState();
    renderAll();
    showToast('Data simulasi contoh dimuat ulang.');
  });

  // Open Modals
  document.getElementById('btn-open-tx-modal').addEventListener('click', () => openTxDialog(null));
  document.getElementById('btn-tx-view-add').addEventListener('click', () => openTxDialog(null));
  document.getElementById('btn-empty-add-tx').addEventListener('click', () => openTxDialog(null));
  document.getElementById('btn-open-member-modal').addEventListener('click', openMemberDialog);
  document.getElementById('btn-empty-add-member').addEventListener('click', openMemberDialog);

  document.getElementById('btn-close-tx-dialog').addEventListener('click', () => document.getElementById('tx-dialog').close());
  document.getElementById('btn-cancel-tx').addEventListener('click', () => document.getElementById('tx-dialog').close());
  document.getElementById('btn-close-member-dialog').addEventListener('click', () => document.getElementById('member-dialog').close());
  document.getElementById('btn-cancel-member').addEventListener('click', () => document.getElementById('member-dialog').close());

  // Confirm Dialog Handler
  const confirmDlg = document.getElementById('confirm-dialog');
  confirmDlg.addEventListener('close', () => {
    const val = confirmDlg.returnValue;
    confirmDlg.returnValue = '';
    if (val === 'confirm' && typeof pendingConfirmAction === 'function') {
      pendingConfirmAction();
    }
    pendingConfirmAction = null;
  });

  // Transaction Form Validation (blur + clear on input + submit)
  ['tx-amount', 'tx-date', 'tx-desc'].forEach((id) => {
    const el = document.getElementById(id);
    let touched = false;
    el.addEventListener('input', () => {
      touched = true;
      if (el.getAttribute('aria-invalid') === 'true') validateTxField(id);
    });
    el.addEventListener('blur', () => {
      if (touched) validateTxField(id);
    });
  });

  document.getElementById('tx-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const okAmount = validateTxField('tx-amount');
    const okDate = validateTxField('tx-date');
    const okDesc = validateTxField('tx-desc');
    if (!okAmount || !okDate || !okDesc) {
      const firstInvalid = document.querySelector('#tx-form [aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const editId = document.getElementById('tx-id').value;
    const type = document.querySelector('input[name="txType"]:checked').value;
    const amount = parseAmountInput(document.getElementById('tx-amount').value);
    const date = document.getElementById('tx-date').value;
    const category = document.getElementById('tx-category').value;
    const week = parseInt(document.getElementById('tx-week').value, 10) || 1;
    const pic = (document.getElementById('tx-pic')?.value || '').trim();
    const description = document.getElementById('tx-desc').value.trim();

    state.isSample = false;

    if (editId) {
      const idx = state.transactions.findIndex((t) => t.id === editId);
      if (idx !== -1) {
        state.transactions[idx] = { ...state.transactions[idx], type, amount, date, category, week, pic, description };
        pushCloudMutation('update_tx', state.transactions[idx]);
      }
      showToast('Transaksi diperbarui.');
    } else {
      const newTx = {
        id: `tx_${Date.now()}`,
        date,
        type,
        amount,
        category,
        week,
        pic,
        description,
        source: 'Web',
      };
      state.transactions.push(newTx);
      pushCloudMutation('add_tx', newTx);
      showToast('Transaksi baru tersimpan.');
    }

    saveState();
    renderAll();
    document.getElementById('tx-dialog').close();
  });

  // Member Form
  document.getElementById('member-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nameEl = document.getElementById('member-name');
    const errEl = document.getElementById('member-name-err');
    const name = nameEl.value.trim();
    if (!name) {
      nameEl.setAttribute('aria-invalid', 'true');
      errEl.textContent = 'Isi nama anggota terlebih dahulu.';
      nameEl.focus();
      return;
    }
    nameEl.removeAttribute('aria-invalid');
    errEl.textContent = '';

    state.isSample = false;
    state.members.push({
      id: `m_${Date.now()}`,
      name,
      role: document.getElementById('member-role').value.trim(),
      m1: false,
      m2: false,
      m3: false,
      m4: false,
    });
    saveState();
    renderAll();
    pushCloudMutation('sync_all', state);
    document.getElementById('member-dialog').close();
    showToast(`${name} ditambahkan ke daftar iuran.`);
  });

  // Filters & Sorting
  ['filter-q', 'filter-type', 'filter-week', 'filter-category'].forEach((id) => {
    document.getElementById(id).addEventListener('input', renderTransactionsTable);
    document.getElementById(id).addEventListener('change', renderTransactionsTable);
  });

  document.getElementById('btn-reset-filters').addEventListener('click', () => {
    document.getElementById('filter-q').value = '';
    document.getElementById('filter-type').value = 'all';
    document.getElementById('filter-week').value = 'all';
    document.getElementById('filter-category').value = 'all';
    renderTransactionsTable();
  });

  document.querySelectorAll('.sort-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.sort;
      if (sortField === f) {
        sortDir = sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        sortField = f;
        sortDir = 'desc';
      }
      renderTransactionsTable();
    });
  });

  // Quick Share / Print / Export
  document.getElementById('btn-copy-wa').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(buildTextRecap());
      showToast('Rekap kas tersalin! Siap ditempel ke WhatsApp atau Telegram.');
    } catch {
      showToast('Gagal menyalin otomatis. Cek izin clipboard browser.');
    }
  });

  document.getElementById('btn-copy-unpaid').addEventListener('click', async () => {
    const activeWeek = getActiveWeek();
    const wk = `m${activeWeek}`;
    const unpaid = state.members.filter((m) => !m[wk]);
    const text =
      unpaid.length === 0
        ? `Semua anggota (${state.members.length} orang) sudah LUNAS iuran Minggu ${activeWeek}!`
        : `Pengingat Iuran Kas Minggu ${activeWeek} (${formatRp(state.settings.weeklyDues)}):\n` +
          unpaid.map((m, i) => `${i + 1}. ${m.name}`).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Daftar iuran Minggu ${activeWeek} tersalin.`);
    } catch {
      showToast('Gagal menyalin daftar iuran.');
    }
  });

  document.getElementById('btn-print-lpj').addEventListener('click', () => window.print());
  document.getElementById('btn-export-csv').addEventListener('click', exportTransactionsCsv);
  const btnCsvHome = document.getElementById('btn-export-csv-home');
  if (btnCsvHome) btnCsvHome.addEventListener('click', exportTransactionsCsv);

  // Telegram Simulator Welcome + Submit
  appendTgBubble(
    'bot',
    'Halo Bendahara! Saya Bot KasKKN. Ketik /saldo, /masuk 50000 Iuran, /keluar 25000 Galon, atau klik contoh perintah di atas.'
  );

  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => {
      const inp = document.getElementById('tg-sim-input');
      inp.value = chip.dataset.cmd;
      inp.focus();
    });
  });

  const tgInput = document.getElementById('tg-sim-input');
  document.getElementById('tg-sim-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const val = tgInput.value.trim();
    if (!val) return;
    appendTgBubble('user', val);
    const reply = processTelegramCommand(val);
    appendTgBubble('bot', reply);
    tgInput.value = '';
  });

  tgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.isComposing) e.preventDefault();
  });

  // Sync Config Form
  document.getElementById('sync-config-form').addEventListener('submit', (e) => {
    e.preventDefault();
    state.settings.gasUrl = document.getElementById('cfg-gas-url').value.trim();
    state.settings.botUsername = document.getElementById('cfg-bot-username').value.trim();
    saveState();
    renderAll();
    if (state.settings.gasUrl) {
      syncFromCloud(true);
    } else {
      showToast('Konfigurasi disimpan (mode lokal).');
    }
  });

  document.getElementById('btn-push-to-cloud').addEventListener('click', async () => {
    if (!state.settings.gasUrl) {
      showToast('Tempel URL Web App Google Apps Script terlebih dahulu.');
      return;
    }
    await pushCloudMutation('sync_all', state);
    showToast('Seluruh data web dikirim ke Google Sheets.');
  });

  document.getElementById('btn-copy-gas-code').addEventListener('click', async () => {
    try {
      const res = await fetch('telegram_gas_backend/Code.gs');
      if (!res.ok) throw new Error('File Code.gs belum terbaca via HTTP.');
      const code = await res.text();
      await navigator.clipboard.writeText(code);
      showToast('Kode telegram_gas_backend/Code.gs berhasil disalin!');
    } catch {
      showToast('Buka file telegram_gas_backend/Code.gs di folder proyek lalu salin isinya.');
    }
  });

  // Group Settings Form
  document.getElementById('group-settings-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const gName = document.getElementById('set-group-name').value.trim() || 'Kelompok KKN UNSAP';
    const village = document.getElementById('set-village').value.trim() || 'Desa [Menunggu Lokasi]';
    const treasurer = document.getElementById('set-treasurer').value.trim() || 'Bendahara';
    const dues = parseAmountInput(document.getElementById('set-weekly-dues').value) || 20000;

    state.settings.groupName = gName;
    state.settings.village = village;
    state.settings.treasurer = treasurer;
    state.settings.weeklyDues = dues;
    saveState();
    renderAll();
    pushCloudMutation('sync_all', state);
    showToast('Identitas kelompok berhasil diperbarui.');
  });

  // Backup / Restore / Full Reset
  document.getElementById('btn-backup-json').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `KasKKN_Backup_${getTodayIso()}.json`);
    showToast('File backup JSON berhasil diunduh.');
  });

  document.getElementById('input-restore-json').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!Array.isArray(parsed.transactions)) throw new Error('Invalid');
        state = parsed;
        saveState();
        renderAll();
        showToast('Data backup berhasil dipulihkan!');
      } catch {
        showToast('File JSON tidak valid.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  document.getElementById('btn-ask-reset-all').addEventListener('click', () => {
    openConfirmDialog('Yakin hapus SEMUA transaksi dan daftar anggota? Tindakan ini tidak bisa dibatalkan.', () => {
      state = buildEmptyState(state.settings);
      saveState();
      renderAll();
      pushCloudMutation('sync_all', state);
      showToast('Semua data kas telah dikosongkan.');
    });
  });

  // Resize observer to redraw charts crisply
  const chartsContainer = document.getElementById('charts-container');
  if ('ResizeObserver' in window && chartsContainer) {
    const ro = new ResizeObserver(() => {
      if (currentView === 'ringkasan' && state.transactions.length > 0) {
        drawAllCharts();
      }
    });
    ro.observe(chartsContainer);
  }

  renderAll();
  if (state.settings.gasUrl) {
    syncFromCloud(false);
  }
});
