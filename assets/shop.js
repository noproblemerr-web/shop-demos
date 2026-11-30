/* Builds a whole shop page from window.SHOP (set in each shop's index.html). */
(function () {
  const S = window.SHOP;
  if (!S) { document.body.textContent = 'Missing SHOP data'; return; }

  /* ---------- themes ---------- */
  const THEMES = {
    matcha:   { deep:'#22331B', accent:'#5E7D24', bg:'#F6F7F1', husk:'#6B4428', blob:'#CDE5EA', ink:'#1D2418', muted:'#5E6656', line:'#DCE0D2', soft:'#D8E8A8' },
    espresso: { deep:'#2B1D16', accent:'#8A5A2E', bg:'#F5F3F0', husk:'#6B4428', blob:'#E6D8C8', ink:'#211813', muted:'#6A5E55', line:'#E2DAD2', soft:'#E9C99A' },
    thaitea:  { deep:'#3A2312', accent:'#A85A16', bg:'#FBF7F1', husk:'#8A4B1F', blob:'#F6DDBF', ink:'#24160C', muted:'#6E5C4D', line:'#EADFD2', soft:'#F7C891' },
    ocean:    { deep:'#13304A', accent:'#26709F', bg:'#F3F7FA', husk:'#1E5A7A', blob:'#CFE4F2', ink:'#102233', muted:'#55687A', line:'#D6E2EC', soft:'#A9D3F0' },
    rose:     { deep:'#3D1A2A', accent:'#B03A6B', bg:'#FBF5F7', husk:'#7A2E4F', blob:'#F4D6E2', ink:'#26111B', muted:'#6E5763', line:'#EEDCE4', soft:'#F5B3CD' },
  };
  const theme = Object.assign({}, THEMES[S.theme] || THEMES.matcha, S.colors || {});
  const root = document.documentElement.style;
  for (const k in theme) root.setProperty('--' + k, theme[k]);

  /* ---------- fonts ---------- */
  const FONTS = {
    chonburi: { css: 'Chonburi', family: '"Chonburi", serif', weight: 400 },
    kanit:    { css: 'Kanit:wght@600', family: '"Kanit", sans-serif', weight: 600 },
    mitr:     { css: 'Mitr:wght@500', family: '"Mitr", sans-serif', weight: 500 },
    pridi:    { css: 'Pridi:wght@600', family: '"Pridi", serif', weight: 600 },
    sriracha: { css: 'Sriracha', family: '"Sriracha", cursive', weight: 400 },
  };
  const font = FONTS[S.headingFont] || FONTS.chonburi;
  root.setProperty('--display', font.family);
  root.setProperty('--display-weight', font.weight);
  const fl = document.createElement('link');
  fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=' + font.css + '&family=IBM+Plex+Sans+Thai+Looped:wght@400;500;600&display=swap';
  document.head.appendChild(fl);

  /* ---------- helpers ---------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
  // [[words]] = keep these words on one line (Thai breaks mid-word otherwise)
  const fmt = s => esc(s).replace(/\[\[(.+?)\]\]/g, '<span class="nw">$1</span>').replace(/\n/g, '<br>');
  const url = u => (/^(https?:|tel:|mailto:)/.test(String(u || '')) ? esc(u) : '#');
  const tel = p => 'tel:' + String(p || '').replace(/[^\d+]/g, '');
  const demo = S.demo !== false;

  const ICON = {
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    camera: '<rect x="2.5" y="6" width="19" height="14" rx="2.5"/><circle cx="12" cy="13" r="3.8"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/>',
  };
  const svg = (name, vb) => '<svg viewBox="' + (vb || '0 0 24 24') + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + '</svg>';

  const FACT_ICON = {
    parking: '<rect x="4" y="4" width="24" height="24" rx="5"/><path d="M12 23V9h5.5a4 4 0 0 1 0 8H12"/>',
    ice: '<path d="M16 4 L26 10 L22 26 L10 26 L6 10 Z"/>',
    sweet: '<path d="M6 16h20M6 9h20M6 23h12"/>',
    music: '<path d="M12 24V8l14-3v16"/><circle cx="9" cy="24" r="3"/><circle cx="23" cy="21" r="3"/>',
    wifi: '<path d="M4 12a17 17 0 0 1 24 0M8 17a11 11 0 0 1 16 0M12 22a5 5 0 0 1 8 0"/><circle cx="16" cy="26" r="1.5"/>',
    pet: '<circle cx="9" cy="12" r="2.5"/><circle cx="23" cy="12" r="2.5"/><circle cx="13" cy="7" r="2.5"/><circle cx="19" cy="7" r="2.5"/><path d="M10 23c0-4 3-7 6-7s6 3 6 7c0 2-2 3-6 3s-6-1-6-3z"/>',
    seat: '<path d="M8 4v12h16M8 16v12M24 16v12M8 22h16"/>',
    delivery: '<rect x="3" y="9" width="16" height="12" rx="2"/><path d="M19 13h5l4 4v4h-9"/><circle cx="9" cy="24" r="2.5"/><circle cx="23" cy="24" r="2.5"/>',
    booking: '<rect x="5" y="6" width="22" height="21" rx="3"/><path d="M5 12h22M11 3v6M21 3v6M11 19l3 3 6-6"/>',
    plug: '<path d="M12 4v7M20 4v7M8 11h16v4a8 8 0 0 1-16 0zM16 23v6"/>',
    clock: '<circle cx="16" cy="16" r="12"/><path d="M16 9v7l5 3"/>',
    leaf: '<path d="M6 26C6 12 14 6 27 5c-1 13-7 21-21 21z"/><path d="M6 26 18 14"/>',
    heart: '<path d="M16 27S4 19.5 4 11.5A6.5 6.5 0 0 1 16 8a6.5 6.5 0 0 1 12 3.5C28 19.5 16 27 16 27z"/>',
    star: '<path d="M16 4l3.7 7.6 8.3 1.2-6 5.9 1.4 8.3L16 23l-7.4 4 1.4-8.3-6-5.9 8.3-1.2z"/>',
  };

  /* ---------- hours + open status (Bangkok time) ---------- */
  const DAYS = ['sun','mon','tue','wed','thu','fri','sat'];
  const DAY_TH = { mon:'จันทร์', tue:'อังคาร', wed:'พุธ', thu:'พฤหัสบดี', fri:'ศุกร์', sat:'เสาร์', sun:'อาทิตย์' };
  const parseRange = r => {
    const m = /^(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})$/.exec(String(r || '').trim());
    if (!m) return null;
    return { open: +m[1] * 60 + +m[2], close: +m[3] * 60 + +m[4], text: (+m[1]) + ':' + m[2] + '–' + (+m[3]) + ':' + m[4] };
  };
  const hours = {};
  DAYS.forEach(d => { hours[d] = parseRange((S.hours || {})[d]); });
  const hm = n => Math.floor(n / 60) % 24 + ':' + String(n % 60).padStart(2, '0');

  const parts = new Intl.DateTimeFormat('en-GB', { timeZone:'Asia/Bangkok', weekday:'short', hour:'2-digit', minute:'2-digit', hour12:false }).formatToParts(new Date());
  const get = t => parts.find(p => p.type === t).value;
  const todayIdx = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(get('weekday'));
  const now = (+get('hour') % 24) * 60 + (+get('minute'));
  const today = DAYS[todayIdx], yesterday = DAYS[(todayIdx + 6) % 7];

  function status() {
    const t = hours[today], y = hours[yesterday];
    // still open from a shift that started yesterday and runs past midnight
    if (y && y.close <= y.open && now < y.close) return { open:true, text:'เปิดอยู่ ปิด ' + hm(y.close) };
    if (t) {
      const overnight = t.close <= t.open;
      if (now >= t.open && (overnight || now < t.close)) return { open:true, text:'เปิดอยู่ ปิด ' + hm(t.close) };
      if (now < t.open) return { open:false, text:'ปิดอยู่ เปิด ' + hm(t.open) };
    }
    for (let i = 1; i <= 7; i++) {
      const d = DAYS[(todayIdx + i) % 7];
      if (hours[d]) return { open:false, text:'ปิดแล้ว เปิด' + (i === 1 ? 'พรุ่งนี้ ' : 'วัน' + DAY_TH[d] + ' ') + hm(hours[d].open) };
    }
    return { open:false, text:'ดูเวลาเปิดด้านล่าง' };
  }
  const st = status();

  /* ---------- links ---------- */
  const m = S.map || {};
  const dest = (m.lat && m.lng) ? m.lat + ',' + m.lng : (m.query || S.name);
  const directions = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest);
  const mapEmbed = 'https://maps.google.com/maps?q=' + encodeURIComponent(m.query || dest) + '&z=16&output=embed';
  const L = S.links || {};

  /* ---------- hero art ---------- */
  function glassArt(h) {
    const layers = (h.layers || []).slice(0, 5);
    const top = 72, bottom = 330, n = Math.max(layers.length, 1), lh = (bottom - top) / n;
    let rects = '', notes = '';
    layers.forEach((ly, i) => {
      const y = top + lh * i;
      const delay = ((n - 1 - i) * 0.35).toFixed(2);
      rects = '<rect class="layer" style="animation-delay:' + delay + 's" x="0" y="' + y.toFixed(1) + '" width="260" height="' + (lh + 2).toFixed(1) + '" fill="' + esc(ly.color) + '"/>' + rects;
      if (ly.label) notes += '<span class="glass-note ' + (i % 2 ? 'l' : 'r') + '" style="top:' + (((y + lh / 2) / 340) * 100 - 4).toFixed(1) + '%">' + esc(ly.label) + '</span>';
    });
    const iceDelay = (n * 0.35 + 0.1).toFixed(2);
    const ice = h.ice === false ? '' :
      '<g class="cube" style="animation-delay:' + iceDelay + 's"><polygon points="70,92 104,78 124,104 98,128 66,118" fill="#E4F1F4" opacity=".8" stroke="#fff" stroke-width="2"/></g>' +
      '<g class="cube" style="animation-delay:' + (+iceDelay + .15) + 's"><polygon points="132,86 170,80 184,112 152,126" fill="#E4F1F4" opacity=".75" stroke="#fff" stroke-width="2"/></g>' +
      '<g class="cube" style="animation-delay:' + (+iceDelay + .3) + 's"><polygon points="104,128 140,120 150,152 118,166 98,150" fill="#EEF7F9" opacity=".7" stroke="#fff" stroke-width="2"/></g>';
    const cup = 'M40 40 L220 40 L200 318 Q199 330 186 330 L74 330 Q61 330 60 318 Z';
    return '<div class="art glass-art" aria-hidden="true"><svg class="glass" viewBox="0 0 260 340">' +
      '<defs><clipPath id="cup"><path d="' + cup + '"/></clipPath></defs>' +
      '<g clip-path="url(#cup)"><rect x="0" y="40" width="260" height="300" fill="#fff" opacity=".55"/>' + rects + ice + '</g>' +
      '<path d="' + cup + '" fill="none" stroke="' + esc(theme.deep) + '" stroke-width="3"/>' +
      (h.straw === false ? '' : '<line x1="150" y1="6" x2="128" y2="300" stroke="' + esc(h.strawColor || theme.husk) + '" stroke-width="9" stroke-linecap="round"/>') +
      '</svg>' + notes + (demo ? '<span class="ph-cap">ภาพประกอบตัวอย่าง รอใส่รูปจริง</span>' : '') + '</div>';
  }
  function photoArt(h) {
    if (h.photo) return '<div class="art photo-art"><img class="hero-photo" src="' + url(h.photo) + '" alt="' + esc(h.photoAlt || S.name) + '"></div>';
    return '<div class="art photo-art"><div class="ph">' + svg('camera') + '<b>' + esc(h.photoLabel || 'รูปเด่นของร้าน') + '</b>ภาพตัวอย่าง รอรูปจริงจากร้าน</div></div>';
  }

  /* ---------- sections ---------- */
  const H = S.hero || {};
  const stars = '★★★★★';
  const heroHTML =
    '<div class="hero"><div>' +
      '<h1>' + (H.headline ? fmt(H.headline) : esc(S.name)) + '</h1>' +
      (H.lede ? '<p class="lede">' + fmt(H.lede) + '</p>' : '') +
      (S.rating ? '<div class="rating"><b>' + esc(S.rating) + '</b><span class="stars" aria-hidden="true">' + stars + '</span><span>จาก ' + esc(S.reviewCount) + ' รีวิวบน Google</span></div>' : '') +
      '<div class="actions"><a class="btn primary" href="' + esc(directions) + '" target="_blank" rel="noopener">' + svg('pin') + 'นำทางไปร้าน</a>' +
      ((S.menu || []).length ? '<a class="btn ghost" href="#menu">ดูเมนู</a>' : '') + '</div>' +
    '</div>' + (H.type === 'photo' ? photoArt(H) : glassArt(H)) + '</div>';

  function menuHTML() {
    const groups = S.menu || [];
    if (!groups.length) return '';
    const cols = Math.min(groups.length, 3);
    return '<section id="menu"><h2>' + esc(S.menuTitle || 'เมนูแนะนำ') + '</h2>' +
      (S.menuNote ? '<p class="sub">' + esc(S.menuNote) + '</p>' : '<p class="sub"></p>') +
      '<div class="menu" style="--cols:' + cols + '">' +
      groups.map(g => '<div><h3>' + esc(g.name) + '</h3><ul>' + (g.items || []).map(it => {
        const chip = (it.colors && it.colors.length) ? '<span class="chip">' + it.colors.map(c => '<span style="background:' + esc(c) + '"></span>').join('') + '</span>' : '';
        return '<li class="' + (chip ? '' : 'nochip') + '">' + chip +
          '<div><div class="name">' + esc(it.name) + (it.tag ? '<span class="tag">' + esc(it.tag) + '</span>' : '') +
          (it.en ? '<span class="en">' + esc(it.en) + '</span>' : '') + '</div>' +
          (it.desc ? '<div class="desc">' + fmt(it.desc) + '</div>' : '') + '</div>' +
          '<span class="price">' + (it.price ? '฿' + esc(it.price) : '') + '</span></li>';
      }).join('') + '</ul></div>').join('') + '</div></section>';
  }

  function photosHTML() {
    const ph = S.photos || [];
    if (!ph.length) return '';
    return '<section id="photos"><h2>' + esc(S.photosTitle || 'บรรยากาศในร้าน') + '</h2>' +
      '<p class="sub">' + (ph.some(p => !p.src) ? 'พื้นที่นี้สำหรับรูปจริงของร้าน ตอนนี้เป็นกรอบตัวอย่าง' : '') + '</p>' +
      '<div class="gallery">' + ph.slice(0, 3).map((p, i) => p.src
        ? '<img src="' + url(p.src) + '" alt="' + esc(p.label || '') + '" loading="lazy">'
        : '<div class="ph">' + svg('camera') + '<b>' + esc(p.label || 'รูปร้าน') + '</b>' + (i === 0 ? 'ภาพตัวอย่าง รอรูปจริงจากร้าน' : 'ภาพตัวอย่าง') + '</div>'
      ).join('') + '</div></section>';
  }

  function factsHTML() {
    const f = S.facts || [];
    if (!f.length) return '';
    return '<section><h2>' + esc(S.factsTitle || 'ก่อนมา') + '</h2><p class="sub">เรื่องที่ลูกค้ามักถามก่อนแวะมาครั้งแรก</p><div class="facts">' +
      f.slice(0, 4).map(x => '<div class="fact"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (FACT_ICON[x.icon] || FACT_ICON.star) + '</svg><b>' + esc(x.title) + '</b><p>' + esc(x.text) + '</p></div>').join('') +
      '</div></section>';
  }

  function reviewsHTML() {
    const r = S.reviews || [];
    if (!r.length) return '';
    const cite = '<cite>' + esc(S.reviewSource || 'รีวิวบน Google') + '</cite>';
    return '<section><h2>ลูกค้าพูดถึงเรา</h2>' +
      (S.rating ? '<p class="sub">' + esc(S.rating) + ' ดาว จาก ' + esc(S.reviewCount) + ' รีวิวบน Google Maps</p>' : '<p class="sub"></p>') +
      '<div class="reviews' + (r.length === 1 ? ' single' : '') + '"><blockquote>“' + esc(r[0]) + '”' + cite + '</blockquote>' +
      (r.length > 1 ? '<div class="small-q">' + r.slice(1, 3).map(q => '<blockquote>“' + esc(q) + '”' + cite + '</blockquote>').join('') + '</div>' : '') +
      '</div></section>';
  }

  function visitHTML() {
    const order = ['mon','tue','wed','thu','fri','sat','sun'];
    const rows = order.map(d => '<tr class="' + (d === today ? 'today' : '') + '"><td>' + DAY_TH[d] + (d === today ? ' (วันนี้)' : '') + '</td>' +
      (hours[d] ? '<td>' + hours[d].text + '</td>' : '<td class="closed">ปิด</td>') + '</tr>').join('');
    const btns = '<a class="btn primary" href="' + esc(directions) + '" target="_blank" rel="noopener">นำทางไปร้าน</a>' +
      (S.phone ? '<a class="btn ghost" href="' + esc(tel(S.phone)) + '">โทรหาร้าน</a>' : '') +
      (L.line ? '<a class="btn ghost" href="' + url(L.line) + '" target="_blank" rel="noopener">แอด LINE</a>' : '') +
      (L.facebook ? '<a class="btn ghost" href="' + url(L.facebook) + '" target="_blank" rel="noopener">Facebook</a>' : '') +
      (L.instagram ? '<a class="btn ghost" href="' + url(L.instagram) + '" target="_blank" rel="noopener">Instagram</a>' : '');
    return '<section id="visit"><h2>มาที่ร้าน</h2>' + (S.locationNote ? '<p class="sub">' + esc(S.locationNote) + '</p>' : '<p class="sub"></p>') +
      '<div class="visit"><div><table class="hours"><tbody>' + rows + '</tbody></table>' +
      '<p class="addr">' + esc(S.address || '').replace(/\n/g, '<br>') + (S.phone ? '<br><a href="' + esc(tel(S.phone)) + '">' + esc(S.phone) + '</a>' : '') + '</p>' +
      '<div class="actions">' + btns + '</div></div>' +
      '<iframe class="map" title="แผนที่ร้าน ' + esc(S.name) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + esc(mapEmbed) + '"></iframe>' +
      '</div></section>';
  }

  const callbar = '<nav class="callbar" aria-label="ติดต่อร้าน">' +
    (S.phone ? '<a href="' + esc(tel(S.phone)) + '">' + svg('phone') + 'โทร</a>' : '') +
    (L.line ? '<a href="' + url(L.line) + '" target="_blank" rel="noopener">' + svg('chat') + 'LINE</a>' : '') +
    '<a href="' + esc(directions) + '" target="_blank" rel="noopener">' + svg('pin') + 'นำทาง</a></nav>';

  /* ---------- page ---------- */
  document.title = S.name + (S.area ? ' · ' + S.area : '');
  if (S.description) { const md = document.createElement('meta'); md.name = 'description'; md.content = S.description; document.head.appendChild(md); }
  if (demo && !document.querySelector('meta[name=robots]')) { const r = document.createElement('meta'); r.name = 'robots'; r.content = 'noindex, nofollow'; document.head.appendChild(r); }

  document.body.innerHTML =
    (demo ? '<div class="demo-strip"><b>เว็บไซต์ตัวอย่าง</b> ทำให้ร้านดูก่อน รูปภาพทั้งหมดเป็นภาพตัวอย่าง จะเปลี่ยนเป็นรูปจริงของร้าน</div>' : '') +
    '<div class="wrap"><header class="bar"><a class="brand" href="#top">' + esc(S.name) + (S.area ? '<small>' + esc(S.area) + '</small>' : '') + '</a>' +
    '<span class="status' + (st.open ? ' open' : '') + '"><i></i><span>' + esc(st.text) + '</span></span></header>' +
    '<main id="top">' + heroHTML + menuHTML() + photosHTML() + factsHTML() + reviewsHTML() + visitHTML() + '</main>' +
    '<footer>© ' + esc(S.name) + (S.area ? ' · ' + esc(S.area) : '') +
    (demo ? '<div class="demo">หน้านี้เป็นเว็บไซต์ตัวอย่างที่ทำให้ร้านดู ไม่ใช่เว็บไซต์ทางการของร้าน รูปภาพทั้งหมดเป็นภาพตัวอย่าง (placeholder) ข้อมูลรวบรวมจาก Google Maps และรีวิวลูกค้า ร้านเปลี่ยนรูป ราคา และเมนูจริงได้ทั้งหมด</div>' : '') +
    '</footer></div>' + callbar;
})();
