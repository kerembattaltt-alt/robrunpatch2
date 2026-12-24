// Winter Snow Canvas
(function initSnow() {
  const canvas = document.getElementById('snowCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w = (canvas.width = window.innerWidth);
  let h = (canvas.height = window.innerHeight);

  const flakes = Array.from({ length: 65 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1 + Math.random() * 2.4,
    vy: 0.5 + Math.random() * 1.1,
    vx: (Math.random() - 0.5) * 0.4
  }));

  window.addEventListener('resize', () => {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  });

  function draw() {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(220, 244, 255, 0.55)';
    ctx.beginPath();
    for (const f of flakes) {
      f.y += f.vy;
      f.x += f.vx;
      if (f.y > h) { f.y = -4; f.x = Math.random() * w; }
      if (f.x > w) f.x = 0;
      if (f.x < 0) f.x = w;
      ctx.moveTo(f.x, f.y);
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
    }
    ctx.fill();
    requestAnimationFrame(draw);
  }
  draw();
})();

// 1:1 App Replica Tab Switching
const replicaColors = {
  crosshair: '#67e8f9',
  colors: '#60a5fa',
  fps: '#facc15',
  potato: '#fb923c',
  res: '#34d399'
};

document.querySelectorAll('.app-nav-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.app-nav-btn').forEach((b) => {
      b.classList.remove('active');
      b.style.background = '';
      b.style.color = '';
      b.style.borderColor = '';
    });
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    const accent = replicaColors[tab] || '#67e8f9';
    btn.style.background = accent;
    btn.style.color = '#0a111e';
    btn.style.borderColor = accent;
    document.querySelector('.app-replica').style.borderColor = accent;

    document.querySelectorAll('.app-tab-panel').forEach((p) => p.classList.remove('active'));
    const target = document.getElementById('tab-' + tab);
    if (target) target.classList.add('active');
  });
});

// Crosshair Replica Controls
let chColor = '#00ff80';
let chSize = 14;
let chThick = 2;
let chGap = 4;
let chEnabled = true;

function updateCrosshairReplica() {
  const box = document.getElementById('crossPreview');
  if (!box) return;
  box.style.display = chEnabled ? 'block' : 'none';
  const outline = document.getElementById('repCrossOutline')?.checked;
  const shadow = outline ? '0 0 0 1px rgba(0,0,0,0.9)' : 'none';

  const top = box.querySelector('.ch-top');
  const bot = box.querySelector('.ch-bottom');
  const left = box.querySelector('.ch-left');
  const right = box.querySelector('.ch-right');
  const dot = box.querySelector('.ch-dot');

  [top, bot, left, right, dot].forEach((el) => {
    if (!el) return;
    el.style.background = chColor;
    el.style.boxShadow = shadow;
  });
  if (top) { top.style.width = chThick + 'px'; top.style.height = chSize + 'px'; top.style.transform = `translate(-50%, calc(-100% - ${chGap}px))`; }
  if (bot) { bot.style.width = chThick + 'px'; bot.style.height = chSize + 'px'; bot.style.transform = `translate(-50%, ${chGap}px)`; }
  if (left) { left.style.height = chThick + 'px'; left.style.width = chSize + 'px'; left.style.transform = `translate(calc(-100% - ${chGap}px), -50%)`; }
  if (right) { right.style.height = chThick + 'px'; right.style.width = chSize + 'px'; right.style.transform = `translate(${chGap}px, -50%)`; }
}

document.getElementById('repCrossEnabled')?.addEventListener('change', (e) => {
  chEnabled = e.target.checked;
  updateCrosshairReplica();
});
document.getElementById('repCrossOutline')?.addEventListener('change', updateCrosshairReplica);

document.querySelectorAll('.tile-item').forEach((tile) => {
  tile.addEventListener('click', () => {
    document.querySelectorAll('.tile-item').forEach((t) => t.classList.remove('active'));
    tile.classList.add('active');
    if (tile.dataset.style === 'none') {
      chEnabled = false;
      document.getElementById('repCrossEnabled').checked = false;
    } else {
      chEnabled = true;
      document.getElementById('repCrossEnabled').checked = true;
    }
    updateCrosshairReplica();
  });
});

document.querySelectorAll('.swatch').forEach((sw) => {
  sw.addEventListener('click', () => {
    document.querySelectorAll('.swatch').forEach((s) => s.classList.remove('active'));
    sw.classList.add('active');
    chColor = sw.dataset.color;
    updateCrosshairReplica();
  });
});

document.getElementById('demoSize')?.addEventListener('input', (e) => {
  chSize = Number(e.target.value);
  document.getElementById('sizeVal').textContent = chSize + ' px';
  updateCrosshairReplica();
});
document.getElementById('demoThick')?.addEventListener('input', (e) => {
  chThick = Number(e.target.value);
  document.getElementById('thickVal').textContent = chThick + ' px';
  updateCrosshairReplica();
});
document.getElementById('demoGap')?.addEventListener('input', (e) => {
  chGap = Number(e.target.value);
  document.getElementById('gapVal').textContent = chGap + ' px';
  updateCrosshairReplica();
});

// Color Replica Controls
function updateColorStage() {
  const sat = Number(document.getElementById('demoSat')?.value || 155);
  const con = Number(document.getElementById('demoCon')?.value || 108);
  const bri = Number(document.getElementById('demoBri')?.value || 1);
  document.getElementById('satVal').textContent = sat + '%';
  document.getElementById('conVal').textContent = con + '%';
  document.getElementById('briVal').textContent = (bri >= 0 ? '+' : '') + bri + '%';
  const stage = document.getElementById('colorStage');
  if (stage) {
    stage.style.filter = `saturate(${sat / 100}) contrast(${con / 100}) brightness(${1 + bri / 100})`;
  }
}

document.querySelectorAll('.preset-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.preset-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    document.getElementById('demoSat').value = b.dataset.sat;
    document.getElementById('demoCon').value = b.dataset.con;
    document.getElementById('demoBri').value = b.dataset.bri;
    updateColorStage();
  });
});
['demoSat', 'demoCon', 'demoBri'].forEach((id) => {
  document.getElementById(id)?.addEventListener('input', updateColorStage);
});

// FPS & Potato & Resolution Replica Controls
document.getElementById('demoBoostBtn')?.addEventListener('click', () => {
  document.getElementById('gaugePct').textContent = '100%';
  document.getElementById('gaugeSub').textContent = '6 / 6 ayar aktif';
  document.querySelectorAll('.fps-item').forEach((i) => {
    i.classList.add('on');
    i.textContent = '✓ ' + i.textContent.replace(/^[✓○]\s*/, '');
  });
});
document.getElementById('demoRevertBtn')?.addEventListener('click', () => {
  document.getElementById('gaugePct').textContent = '17%';
  document.getElementById('gaugeSub').textContent = '1 / 6 ayar aktif';
});
document.getElementById('demoRamBtn')?.addEventListener('click', () => {
  document.getElementById('gaugeSub').textContent = '✓ RAM temizlendi!';
});

const potatoLabels = [
  'NORMAL GÖRÜNÜM (Tüm Windows Efektleri Açık)',
  'HAFİF MOD (LOD +2.0 • Hafif Yumuşatma)',
  'POTATO MODU (LOD +6.0 • Düz/Bulanık Dokular)',
  'ULTRA POTATO (LOD +15.0 • 1-Piksel Modu!)'
];
document.querySelectorAll('.potato-btn').forEach((b) => {
  b.addEventListener('click', () => {
    document.querySelectorAll('.potato-btn').forEach((x) => x.classList.remove('active'));
    b.classList.add('active');
    const lvl = Number(b.dataset.lvl);
    document.getElementById('potatoStageLabel').textContent = potatoLabels[lvl];
    document.getElementById('potatoStage').style.filter = `blur(${lvl * 1.2}px)`;
  });
});

function setDemoRes(text) {
  const lbl = document.getElementById('repResLabel');
  if (lbl) lbl.textContent = 'Aktif Ekran: ' + text;
}

// FAQ Accordion
document.querySelectorAll('.faq-q').forEach((q) => {
  q.addEventListener('click', () => {
    const item = q.parentElement;
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach((i) => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// ================= ANNOUNCEMENTS & ADMIN MODAL =================
const API_BASE = window.location.protocol === 'file:' ? 'http://127.0.0.1:8090' : '';
let adminToken = localStorage.getItem('robrun_admin_token') || '';

function openModal(id) { document.getElementById(id)?.classList.add('open'); }
function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }

async function openAdminModal() {
  openModal('adminModal');
  document.getElementById('adminError').textContent = '';
  let valid = false;
  if (adminToken) {
    try {
      const r = await fetch(API_BASE + '/api/admin/check', { headers: { Authorization: 'Bearer ' + adminToken } });
      const d = await r.json();
      valid = !!d.ok;
    } catch {}
  }
  document.getElementById('adminLoginBox').style.display = valid ? 'none' : 'block';
  document.getElementById('adminManageBox').style.display = valid ? 'block' : 'none';
  if (valid) await loadAnnouncements();
}

async function submitAdminLogin(e) {
  e.preventDefault();
  const errEl = document.getElementById('adminError');
  errEl.textContent = '';
  const password = document.getElementById('adminPassInput').value;
  try {
    const res = await fetch(API_BASE + '/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password })
    });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || 'Giriş başarısız.';
      return;
    }
    adminToken = data.token;
    localStorage.setItem('robrun_admin_token', adminToken);
    document.getElementById('adminPassInput').value = '';
    document.getElementById('adminLoginBox').style.display = 'none';
    document.getElementById('adminManageBox').style.display = 'block';
    await loadAnnouncements();
  } catch {
    errEl.textContent = 'Sunucuya bağlanılamadı.';
  }
}

async function loadAnnouncements() {
  try {
    const res = await fetch(API_BASE + '/api/announcements');
    const data = await res.json();
    const list = data.announcements || [];
    const bar = document.getElementById('announcementList');
    if (list.length === 0) {
      bar.innerHTML = '<span class="ann-badge">📢 DUYURU</span><span class="ann-text">Henüz duyuru yok.</span>';
    } else {
      const latest = list[0];
      bar.innerHTML = `<span class="ann-badge">📢 DUYURU</span><span class="ann-text"><strong>${latest.title}</strong> ${latest.body}</span>`;
    }

    const adminList = document.getElementById('adminAnnList');
    if (adminList) {
      adminList.innerHTML = list.map((a) => `
        <div class="admin-ann-item">
          <span><strong>${a.title}</strong> — ${a.body}</span>
          <button class="del-ann-btn" onclick="deleteAnnouncement(${a.id})">Sil</button>
        </div>
      `).join('');
    }
  } catch {}
}

async function submitAnnouncement(e) {
  e.preventDefault();
  const title = document.getElementById('annTitle').value.trim();
  const body = document.getElementById('annBody').value.trim();
  const res = await fetch(API_BASE + '/api/admin/announcements', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + adminToken },
    body: JSON.stringify({ title, body })
  });
  if (res.ok) {
    document.getElementById('annTitle').value = '';
    document.getElementById('annBody').value = '';
    await loadAnnouncements();
  }
}

async function deleteAnnouncement(id) {
  const res = await fetch(API_BASE + '/api/admin/announcements/' + id, {
    method: 'DELETE',
    headers: { Authorization: 'Bearer ' + adminToken }
  });
  if (res.ok) await loadAnnouncements();
}

function handleBuyClick() {
  window.open('https://discord.gg/97CGKPVahX', '_blank', 'noopener,noreferrer');
}

loadAnnouncements();
updateCrosshairReplica();
updateColorStage();
