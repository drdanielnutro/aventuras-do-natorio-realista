(function () {
  'use strict';
  // Notório Natório — motor da versão em alta (estilo do livro). Coordenadas lógicas 480x270; desenho na resolução da tela.
  const W = 480, H = 270, S = 4, M = window.NAT_ASSETS || {};
  const cv = document.getElementById('c'), cx = cv.getContext('2d'), g = cx;
  const FONT = '"Patrick Hand","Comic Sans MS",cursive', TFONT = '"Grandstander","Patrick Hand",cursive', FS = 1.18;
  const INK = '#2b1f1a', PAPER = '#fbf6ec', GOLD = '#f2c45a', RUST = '#b8552f';
  const fnt = (size, bold, title) => (bold || title ? 700 : 400) + ' ' + (size * FS).toFixed(2) + 'px ' + (title ? TFONT : FONT);
  let K = 1;
  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 3), s = Math.min(innerWidth / W, innerHeight / H);
    cv.style.width = Math.floor(W * s) + 'px'; cv.style.height = Math.floor(H * s) + 'px';
    cv.style.left = Math.floor((innerWidth - W * s) / 2) + 'px'; cv.style.top = Math.floor((innerHeight - H * s) / 2) + 'px';
    cv.width = Math.max(1, Math.round(W * s * dpr)); cv.height = Math.max(1, Math.round(H * s * dpr)); K = cv.width / W; place();
  }

  // ---------- imagens ----------
  const imgs = {}, tints = {};
  const REMAP = { nat_jump: [1, 2] }; // quadros antigos -> quadros novos (subindo, caindo)
  function img(n) { let i = imgs[n]; if (!i) { i = imgs[n] = new Image(); i.decoding = 'async'; i.src = 'hd/assets/' + n + '.webp'; } return i; }
  const ok = i => i.complete && i.naturalWidth > 0;
  function preload(names) { return Promise.all(names.map(n => new Promise(r => { const i = img(n); if (ok(i)) r(); else { i.onload = r; i.onerror = r; } }))); }
  function tinted(n, col) {
    const k = n + col; if (tints[k]) return tints[k];
    const i = img(n), c = document.createElement('canvas'); c.width = i.width; c.height = i.height;
    const x = c.getContext('2d'); x.drawImage(i, 0, 0);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(i, 0, 0);
    return (tints[k] = c);
  }
  // desenha o quadro f com os pés em (x,y); sc = escala extra
  function spr(n, f, x, y, flip, alpha, tint, sc) {
    const m = M[n], i = img(n); if (!m || !ok(i)) return;
    const src = tint ? tinted(n, tint) : i, rm = REMAP[n];
    f = rm ? rm[(((f | 0) % rm.length) + rm.length) % rm.length] : (((f | 0) % m.n) + m.n) % m.n;
    const sw = m.fw * S, sh = m.fh * S, w = m.fw * (sc || 1), h = m.fh * (sc || 1);
    g.save(); if (alpha != null) g.globalAlpha *= alpha;
    if (flip) { g.translate(x, 0); g.scale(-1, 1); g.drawImage(src, f * sw, 0, sw, sh, -w / 2, y - h, w, h); }
    else g.drawImage(src, f * sw, 0, sw, sh, x - w / 2, y - h, w, h);
    g.restore();
  }
  // amplia tudo o que fn desenhar, com o ponto (x,y) parado (use os pés do personagem)
  function zoom(k, x, y, fn) { g.save(); g.translate(x, y); g.scale(k, k); g.translate(-x, -y); fn(); g.restore(); }
  function bg(n) { const i = img(n); if (ok(i)) g.drawImage(i, 0, 0, W, H); }
  function draw(n, x, y) { const i = img(n), m = M[n]; if (ok(i)) g.drawImage(i, x, y, m ? m.fw : i.width / S, m ? m.fh : i.height / S); }

  // ---------- texto e moldes ----------
  const texts = [];
  function txt(s, x, y, o) { texts.push(Object.assign({ s, x, y, size: 10, color: PAPER, align: 'left', outline: INK, bold: false }, o)); }
  function tw(s, size, bold) { cx.save(); cx.font = fnt(size, bold); const w = cx.measureText(s).width; cx.restore(); return w; }
  function wrap(s, size, maxW) {
    const out = []; let line = '';
    for (const w of s.split(' ')) { const t = line ? line + ' ' + w : w; if (line && tw(t, size) > maxW) { out.push(line); line = w; } else line = t; }
    if (line) out.push(line); return out;
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function panel(x, y, w, h, fill, stroke) {
    g.save(); rr(x, y, w, h, Math.min(5, h / 2));
    g.shadowColor = 'rgba(43,31,26,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 1;
    g.fillStyle = fill || PAPER; g.fill(); g.shadowColor = 'transparent';
    g.lineWidth = 1.1; g.strokeStyle = stroke || INK; g.stroke(); g.restore();
  }
  function bubble(s, x, y) {
    const size = 9, w = Math.ceil(tw(s, size)) + 12, h = 16;
    const bx = Math.max(4, Math.min(W - w - 4, x - w / 2)), by = y - h - 5;
    panel(bx, by, w, h);
    g.save(); g.beginPath(); g.moveTo(x - 4, by + h - .6); g.lineTo(x, by + h + 5); g.lineTo(x + 4, by + h - .6); g.fillStyle = PAPER; g.fill();
    g.beginPath(); g.moveTo(x - 4, by + h); g.lineTo(x, by + h + 5); g.lineTo(x + 4, by + h); g.lineWidth = 1.1; g.strokeStyle = INK; g.stroke(); g.restore();
    txt(s, bx + 6, by + 2.5, { size, color: INK, outline: null });
  }
  function hint(s) {
    const size = 10, w = Math.ceil(tw(s, size)) + 20, x = (W - w) / 2;
    g.save(); rr(x, 5, w, 19, 9.5); g.fillStyle = 'rgba(43,31,26,.82)'; g.fill(); g.restore();
    txt(s, W / 2, 8, { size, align: 'center', color: '#f7dfa3', outline: null });
  }
  function heart(x, y, s, fill) {
    g.save(); g.translate(x, y); g.scale(s, s); g.beginPath();
    g.moveTo(0, 3); g.bezierCurveTo(-1, 1.6, -5, -1, -5, -3.4); g.bezierCurveTo(-5, -5.8, -1.6, -6.6, 0, -4); g.bezierCurveTo(1.6, -6.6, 5, -5.8, 5, -3.4); g.bezierCurveTo(5, -1, 1, 1.6, 0, 3); g.closePath();
    g.fillStyle = fill; g.fill(); g.lineWidth = .8 / s * 1.2; g.strokeStyle = INK; g.stroke(); g.restore();
  }
  function hearts(n, max, x, y) { for (let k = 0; k < max; k++) heart(x + 7 + k * 17, y + 8, 1.45, k < n ? '#d8432f' : 'rgba(251,246,236,.35)'); }
  function arrow(x, y, col) {
    y += Math.sin(G.t * 6) * 3;
    g.save(); g.beginPath(); g.moveTo(x - 7, y - 11); g.lineTo(x + 7, y - 11); g.lineTo(x, y); g.closePath();
    g.fillStyle = col || GOLD; g.fill(); g.lineWidth = 1.3; g.lineJoin = 'round'; g.strokeStyle = INK; g.stroke(); g.restore();
  }

  // ---------- som ----------
  let ac = null, muted = false;
  function wake() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (ac && ac.state === 'suspended') ac.resume(); }
  function tone(f, d, type, v, t, slide) {
    if (muted || !ac) return;
    const o = ac.createOscillator(), gn = ac.createGain(), s = ac.currentTime + (t || 0);
    o.type = type || 'square'; o.frequency.setValueAtTime(f, s); if (slide) o.frequency.exponentialRampToValueAtTime(slide, s + d);
    gn.gain.setValueAtTime(v || .05, s); gn.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(gn).connect(ac.destination); o.start(s); o.stop(s + d + .02);
  }
  function noise(d, v) {
    if (muted || !ac) return;
    const n = ac.sampleRate * d | 0, b = ac.createBuffer(1, n, ac.sampleRate), da = b.getChannelData(0);
    for (let i = 0; i < n; i++) da[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ac.createBufferSource(), gn = ac.createGain(); gn.gain.value = v; s.buffer = b; s.connect(gn).connect(ac.destination); s.start();
  }
  const PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
  const sfx = {
    blip: () => tone(660, .05, 'triangle', .05),
    pick: () => { tone(523, .08, 'triangle', .07); tone(784, .14, 'triangle', .07, .08); },
    bad: () => tone(220, .4, 'sawtooth', .05, 0, 80),
    thud: () => tone(120, .12, 'triangle', .16, 0, 50),
    star: i => tone(523.25 * Math.pow(2, PENTA[i % 8] / 12), .4, 'triangle', .09),
    win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .18, 'triangle', .08, i * .12)),
    cluck: () => { tone(900, .05, 'square', .035, 0, 500); tone(760, .07, 'square', .035, .08, 420); },
    jump: () => tone(300, .3, 'triangle', .07, 0, 900),
    boom: () => { noise(.4, .25); tone(90, .3, 'triangle', .2, 0, 40); },
    salt: () => noise(.12, .1),
    puff: () => { noise(.2, .12); tone(700, .15, 'triangle', .05, 0, 200); },
    chomp: () => tone(160, .07, 'square', .05, 0, 100)
  };
  const SONGS = {
    dia: { step: .19, wave: 'triangle', v: .035, mel: [7, null, 7, 9, 10, 9, 7, null, 4, null, 4, 5, 7, 5, 4, null, 0, null, 0, 2, 4, 5, 7, null, 9, 7, 5, 4, 2, null, 0, null], bass: [0, 0, 0, 0, 5, 5, 7, 0] },
    noite: { step: .32, wave: 'triangle', v: .035, mel: [0, 7, 12, 7, 16, 12, 7, 12, -3, 4, 9, 4, 12, 9, 4, 9, 5, 12, 17, 12, 16, 12, 7, 12, 7, 14, 11, 7, 12, null, null, null] },
    varanda: { step: .26, wave: 'triangle', v: .035, mel: [12, null, 9, null, 7, null, 4, null, 5, null, 7, null, 9, null, null, null, 12, null, 14, null, 12, null, 9, null, 7, null, 5, null, 4, null, null, null], bass: [0, null, 5, null, 0, null, 7, null] },
    horta: { step: .15, wave: 'triangle', v: .035, mel: [9, null, 12, null, 16, null, 12, null, 9, null, 12, null, 17, 16, 14, 12, 7, null, 11, null, 14, null, 11, null, 7, null, 11, null, 16, 14, 12, 11], bass: [-3, -3, -3, -3, -5, -5, -5, -5] },
    rua: { step: .16, wave: 'triangle', v: .035, mel: [0, 4, 7, 4, 9, 7, 4, null, 2, 5, 9, 5, 7, 5, 2, null, 0, 4, 7, 12, 11, 9, 7, null, 5, 9, 7, 4, 2, null, 0, null], bass: [0, 5, 0, 7, 0, 5, 7, 0] }
  };
  let mus = null;
  function music(name) {
    if (mus && mus.name === name) return;
    if (mus) { clearInterval(mus.id); mus = null; }
    const s = SONGS[name]; if (!s) return; let i = 0;
    mus = { name, id: setInterval(() => {
      if (muted || document.hidden || !ac) return;
      const n = s.mel[i % s.mel.length]; if (n != null) tone(261.63 * Math.pow(2, n / 12), s.step * .9, s.wave, s.v);
      if (s.bass && i % 4 === 0) { const b = s.bass[(i / 4 | 0) % s.bass.length]; if (b != null) tone(130.81 * Math.pow(2, b / 12), s.step * 2, 'triangle', s.v * 2.4); }
      i++;
    }, s.step * 1000) };
  }

  // ---------- entrada ----------
  const key = { l: 0, r: 0 }, tb = { l: 0, r: 0, a: 0 }, ptr = {}, hk = {}, ph = {}; let pq = new Set(), PQ = new Set();
  const DEF = [{ id: 'l', x: 36, y: 236, r: 24 }, { id: 'r', x: 100, y: 236, r: 24 }, { id: 'a', x: 438, y: 232, r: 27, label: 'A' }];
  function padsNow() { return (cur && !anyTap() && !sw && cur.pads && cur.pads()) || DEF; } let aEdge = false, tapX = null, tapY = null, mHold = false, fsTried = false;
  const KM = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, AK = ['Space', 'KeyZ', 'KeyX', 'Enter', 'ArrowUp'];
  function anyTap() { return !!vid || !!dlg || !!(cur && cur.anyTap); }
  function pt(e) { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
  function full() {
    if (fsTried) return; fsTried = true; const d = document.documentElement, rq = d.requestFullscreen || d.webkitRequestFullscreen;
    if (!rq || document.fullscreenElement) return;
    try { const p = rq.call(d); if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }).catch(() => { }); } catch (e) { }
  }
  function bind() {
    addEventListener('keydown', e => {
      wake(); if (!e.repeat) pq.add(e.code); hk[e.code] = 1;
      if (KM[e.code]) { key[KM[e.code]] = 1; e.preventDefault(); }
      else if (AK.includes(e.code)) { if (!e.repeat) aEdge = true; e.preventDefault(); }
      else if (e.code === 'ArrowDown' || e.code === 'KeyS') e.preventDefault();
      else if (e.code === 'KeyM') muted = !muted;
      else if (/^(Digit|Numpad)[1-9]$/.test(e.code)) G.num = +e.code.slice(-1);
    });
    addEventListener('keyup', e => { if (KM[e.code]) key[KM[e.code]] = 0; delete hk[e.code]; });
    addEventListener('pointerup', e => { if (e.pointerType !== 'touch') mHold = false; });
    addEventListener('blur', () => { key.l = key.r = tb.l = tb.r = tb.a = 0; mHold = false; for (const k in ph) ph[k] = 0; for (const k in hk) delete hk[k]; });
    cv.addEventListener('pointerdown', e => {
      const had = document.hasFocus(); wake(); e.preventDefault(); window.focus(); const [x, y] = pt(e); if (!had && cur === G.scenes.titulo) return; tapX = x; tapY = y;
      if (x > 436 && y < 24) { muted = !muted; return; }
      if (e.pointerType !== 'touch') { aEdge = true; mHold = true; pq.add('pad:a'); return; }
      G.touch = true; full();
      if (anyTap()) { aEdge = true; return; }
      const P = padsNow(); let id = cur && cur.padAt ? cur.padAt(x, y) : null;
      const near = list => { let bd = 1e9, r = null; for (const p of list) { const d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; r = p; } } return r; };
      if (!id) { const p = near(P); if (p && Math.hypot(p.x - x, p.y - y) < p.r * 1.8) id = p.id; }
      if (!id && x < 180 && P.some(p => p.id === 'l')) id = x < 68 ? 'l' : 'r';
      if (!id && x >= 240) { const p = near(P.filter(q => q.x >= 240)); if (p) id = p.id; }
      if (!id) return;
      if (id === 'l' || id === 'r') { ptr[e.pointerId] = id; tb[id]++; try { cv.setPointerCapture(e.pointerId); } catch (er) { } }
      else { pq.add('pad:' + id); ph[id] = (ph[id] || 0) + 1; ptr[e.pointerId] = 'pad:' + id; if (id === 'a') aEdge = true; }
    });
    // deslizar o dedo entre ← e → troca a direção sem levantar
    cv.addEventListener('pointermove', e => {
      const b = ptr[e.pointerId]; if (b !== 'l' && b !== 'r') return;
      const nb = pt(e)[0] < 68 ? 'l' : 'r'; if (nb !== b) { tb[b] = Math.max(0, tb[b] - 1); tb[nb]++; ptr[e.pointerId] = nb; }
    });
    const up = e => { const b = ptr[e.pointerId]; if (!b) return; delete ptr[e.pointerId]; if (b.startsWith('pad:')) { const id = b.slice(4); ph[id] = Math.max(0, (ph[id] || 0) - 1); } else tb[b] = Math.max(0, tb[b] - 1); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('pointermove', () => { if (!document.hasFocus()) window.focus(); });
    addEventListener('resize', resize);
  }

  // ---------- diálogo ----------
  let dlg = null;
  function say(lines, done) { dlg = { lines, i: 0, t: 0, done, w: null }; }
  function updDlg(dt) {
    const d = dlg; d.t += dt;
    if (!G.A) return;
    if (d.t * 55 < d.lines[d.i][1].length) { d.t = 1e3; return; }
    d.i++; d.t = 0; d.w = null; sfx.blip();
    if (d.i >= d.lines.length) { dlg = null; if (d.done) d.done(); }
  }
  function drawDlg() {
    if (!dlg) return; const d = dlg, [who, text] = d.lines[d.i];
    if (!d.w) d.w = wrap(text, 11, 416);
    const h = 16 + d.w.length * 14, y = H - 8 - h;
    panel(14, y, W - 28, h);
    if (who) { const w = Math.ceil(tw(who, 9.5, true)) + 14; panel(24, y - 10, w, 15, RUST, INK); txt(who, 31, y - 8.5, { size: 9.5, bold: true, outline: null }); }
    let left = Math.floor(d.t * 55);
    d.w.forEach((ln, k) => { if (left <= 0) return; txt(ln.slice(0, left), 26, y + 8 + k * 14, { size: 11, color: INK, outline: null }); left -= ln.length + 1; });
    if (left > 0 && G.t % .8 < .5) { g.save(); g.beginPath(); g.moveTo(W - 32, y + h - 11); g.lineTo(W - 24, y + h - 11); g.lineTo(W - 28, y + h - 6); g.closePath(); g.fillStyle = RUST; g.fill(); g.restore(); }
  }

  // ---------- partículas, tremor, clarão ----------
  let parts = [], shakeT = 0, flashT = 0;
  function burst(x, y, n, colors, o) {
    o = o || {};
    for (let k = 0; k < n; k++) parts.push({ x, y, vx: (o.vx || 0) + (Math.random() - .5) * (o.spread || o.up || 60), vy: -(o.up == null ? 60 : o.up) * (.4 + Math.random() * .8), g: o.g == null ? 200 : o.g, life: (o.life || .7) * (.6 + Math.random() * .6), c: colors[k % colors.length], s: o.size || 2 });
  }

  // ---------- cenas e vídeos ----------
  let cur = null, sw = null;
  const VID = { abertura: 'v00_abertura', fase1: 'v01_fase1_entrada', varanda1: 'v02_fase1_final', fase2: 'v03_fase2_entrada', varanda2: 'v04_fase2_final', fase3: 'v05_fase3_entrada', varanda3: 'v06_fase3_final', fase4: 'v07_fase4_entrada', varanda4: 'v08_fase4_final', fase5: 'v09_fase5_entrada', varanda5: 'v10_fase5_final', fase6: 'v11_fase6_entrada', varanda6: 'v12_fase6_final', final: 'v13_final_do_jogo' };
  const AFTER = { abertura: 'titulo', final: 'titulo' };
  const V = document.createElement('video'), SKIP = document.createElement('div');
  V.playsInline = true; V.setAttribute('playsinline', ''); V.setAttribute('webkit-playsinline', ''); V.preload = 'auto';
  V.style.cssText = 'position:absolute;display:none;object-fit:cover;background:#000;pointer-events:none';
  SKIP.style.cssText = 'position:absolute;display:none;pointer-events:none;color:#fbf6ec;font:400 16px ' + FONT + ';background:rgba(26,18,14,.6);padding:4px 12px;border-radius:14px';
  document.body.appendChild(V); document.body.appendChild(SKIP);
  let vid = null;
  function place() { ['width', 'height', 'left', 'top'].forEach(k => { V.style[k] = cv.style[k]; }); SKIP.style.right = (parseFloat(cv.style.left) + 10) + 'px'; SKIP.style.bottom = (parseFloat(cv.style.top) + 10) + 'px'; }
  function endVid() { if (!vid) return; vid.s.vdone = true; vid = null; V.pause(); V.style.display = 'none'; SKIP.style.display = 'none'; }
  function playVid(s) {
    vid = { s, t: 0, fm: false }; music('none');
    V.src = (window.NAT_VIDEOS || '../videos/') + s.vid + '.mp4'; V.muted = muted; V.style.display = 'block';
    const p = V.play(); if (p && p.catch) p.catch(() => { if (!vid) return; vid.fm = true; V.muted = true; const q = V.play(); if (q && q.catch) q.catch(endVid); });
  }
  V.onended = endVid; V.onerror = endVid;
  function go(name) { const real = AFTER[name] || name, s = sw = { next: real, phase: 0, t: 0, ready: false, vid: VID[name] }; preload(G.scenes[real].assets || []).then(() => { if (sw === s) s.ready = true; }); }
  function fadeTo(fn) { sw = { fn, phase: 0, t: 0, ready: true }; }
  const SAVE = 'notorio-hd-realista-save';
  let save = { mem: [] };
  try { const s = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (s && Array.isArray(s.mem)) save = s; } catch (e) { }
  // lembranças nos nichos da estante (pés do objeto)
  const MEM = { 1: 'tesoura', 2: 'suco', 3: 'pao', 4: 'disco', 5: 'cesta', 6: 'sabao' }, NICHE = [[384, 100], [405, 99], [429, 97], [384, 130], [405, 129], [429, 127]];
  function addMem(id) { if (!save.mem.includes(id)) { save.mem.push(id); try { localStorage.setItem(SAVE, JSON.stringify(save)); } catch (e) { } } }
  function drawMems() { save.mem.forEach(id => { const p = NICHE[id - 1]; if (MEM[id] && p) spr(MEM[id], 0, p[0], p[1], false, null, null, .85); }); }

  function frame(ts) {
    const dt = Math.min(.05, (ts - (frame.last || ts)) / 1000); frame.last = ts;
    G.A = aEdge; G.tapX = aEdge ? tapX : null; G.tapY = aEdge ? tapY : null; aEdge = false; tapX = tapY = null; G.L = !!(key.l || tb.l); G.R = !!(key.r || tb.r); G.hold = !!(mHold || ph.a || AK.some(c => hk[c])); PQ = pq; pq = new Set(); G.t += dt;
    if (vid) {
      vid.t += dt; V.muted = muted || vid.fm;
      if (vid.t > 1 && SKIP.style.display === 'none') { SKIP.textContent = G.touch ? 'Toque para pular' : 'ESPAÇO ou clique para pular'; SKIP.style.display = 'block'; }
      if ((G.A && vid.t > .8) || (vid.t > 5 && V.currentTime === 0)) endVid();
      G.A = false; PQ = new Set(); G.tapX = G.tapY = null;
    }
    let fa = 0;
    if (sw) {
      sw.t += dt;
      if (sw.phase === 0) { fa = Math.min(1, sw.t / .3); if (sw.t >= .3 && sw.ready) { if (sw.vid && !sw.vdone) { if (!vid) playVid(sw); } else { if (sw.fn) sw.fn(); else { cur = G.scenes[sw.next]; dlg = null; parts = []; if (cur.enter) cur.enter(); } sw.phase = 1; sw.t = 0; } } }
      else { fa = 1 - sw.t / .3; if (sw.t >= .3) { sw = null; fa = 0; } }
    }
    if (cur && !(sw && sw.phase === 0)) { if (dlg) updDlg(dt); else if (cur.update) cur.update(dt); }
    for (const p of parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);

    texts.length = 0;
    cx.setTransform(K, 0, 0, K, 0, 0); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.globalAlpha = 1;
    g.fillStyle = '#1a120e'; g.fillRect(0, 0, W, H);
    g.save();
    if (shakeT > 0) { shakeT -= dt; g.translate((Math.random() - .5) * 5, (Math.random() - .5) * 5); }
    if (cur) cur.draw();
    else txt('Carregando...', W / 2, 128, { size: 12, align: 'center', outline: null });
    for (const p of parts) { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.s * .75, 0, 7); g.fill(); }
    g.restore();
    drawDlg();
    if (flashT > 0) { flashT -= dt; g.fillStyle = 'rgba(255,255,255,' + Math.max(0, Math.min(1, flashT * 1.6)) + ')'; g.fillRect(0, 0, W, H); }
    if (fa > 0) { g.fillStyle = 'rgba(26,18,14,' + fa + ')'; g.fillRect(0, 0, W, H); }

    cx.textBaseline = 'top'; cx.lineJoin = 'round';
    cx.globalAlpha = Math.max(0, 1 - fa * 1.5);
    for (const t of texts) {
      cx.font = fnt(t.size, t.bold, t.title); cx.textAlign = t.align;
      if (t.outline) { cx.lineWidth = Math.max(1.6, t.size * .28); cx.strokeStyle = t.outline; cx.strokeText(t.s, t.x, t.y); }
      cx.fillStyle = t.color; cx.fillText(t.s, t.x, t.y);
    }
    cx.globalAlpha = 1;
    // som + botões de toque
    cx.font = fnt(8); cx.textAlign = 'right'; cx.lineWidth = 2; cx.strokeStyle = 'rgba(43,31,26,.7)'; cx.strokeText(muted ? 'SEM SOM' : 'SOM', W - 7, 7); cx.fillStyle = 'rgba(251,246,236,.9)'; cx.fillText(muted ? 'SEM SOM' : 'SOM', W - 7, 7);
    if (G.touch && !anyTap()) {
      const btn = (x, y, r, on, col) => { cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = on ? 'rgba(242,196,90,.6)' : 'rgba(43,31,26,.38)'; cx.fill(); if (col) { cx.lineWidth = 4; cx.strokeStyle = col; cx.stroke(); } cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(251,246,236,.85)'; cx.stroke(); };
      const tri = (x, y, d) => { cx.beginPath(); cx.moveTo(x + d * 9, y); cx.lineTo(x - d * 6, y - 9); cx.lineTo(x - d * 6, y + 9); cx.closePath(); cx.fillStyle = PAPER; cx.fill(); };
      for (const p of padsNow()) {
        const on = p.id === 'l' || p.id === 'r' ? tb[p.id] : ph[p.id]; btn(p.x, p.y, p.r, on, p.col);
        if (p.id === 'l') tri(p.x, p.y, -1); else if (p.id === 'r') tri(p.x, p.y, 1);
        else if (p.label) { const fs = p.r * .75; cx.font = fnt(fs, true, true); cx.textAlign = 'center'; cx.fillStyle = PAPER; cx.fillText(p.label, p.x, p.y - fs * FS * .55); }
      }
    }
    if (!frame.manual) requestAnimationFrame(frame);
  }

  const G = window.G = {
    W, H, g, t: 0, A: false, L: false, R: false, touch: false, scenes: {}, save,
    TAM: 1.3, // tamanho padrão dos personagens ao ar livre; cenas de perto (sala, bica, escola, quarto) têm o seu na própria fase
    spr, zoom, bg, draw, txt, tw, panel, bubble, hint, hearts, arrow, say, go, fadeTo, music, tone, sfx, burst, addMem, drawMems, rr,
    scroll: dx => { for (const p of parts) p.x -= dx; }, shake: t => { shakeT = t; }, flash: t => { flashT = t; },
    get muted() { return muted; },
    aName: () => G.touch ? 'A' : 'ESPAÇO', bName: () => G.touch ? 'B' : 'SETA PARA CIMA',
    hit: (id, codes) => PQ.has('pad:' + id) || (codes || []).some(c => PQ.has(c)),
    down: (id, codes) => (ph[id] > 0) || (id === 'a' && mHold) || (codes || []).some(c => hk[c]),
    jump(n) { return preload(G.scenes[n].assets || []).then(() => { sw = null; cur = G.scenes[n]; dlg = null; parts = []; if (cur.enter) cur.enter(); }); },
    get cur() { return cur; }, tick(n) { frame.manual = true; let t = frame.last || 0; for (let i = 0; i < (n || 1); i++) frame(t += 33); frame.manual = false; }, endDlg() { while (dlg) { const d = dlg; dlg = null; if (d.done) d.done(); } },
    start(first) {
      resize(); bind(); try { window.focus(); } catch (err) { } requestAnimationFrame(frame);
      const f = document.fonts && document.fonts.load ? Promise.race([Promise.all([document.fonts.load('400 20px "Patrick Hand"'), document.fonts.load('700 20px "Grandstander"')]), new Promise(r => setTimeout(r, 2000))]) : Promise.resolve();
      f.then(() => go(first || 'inicio'), () => go(first || 'inicio'));
    }
  };

  // final de fase: cena do epílogo do capítulo, depois a estante da varanda
  function fim(id, o) {
    const dark = { align: 'center', color: INK, outline: null };
    return {
      assets: [o.bg, 'cena_varanda'].concat(Object.keys(MEM).map(k => MEM[k])), anyTap: true,
      enter() {
        this.t = 0; this.got = false; music('varanda');
        say(o.lines, () => fadeTo(() => { this.got = true; this.t = 0; addMem(id); sfx.win(); const p = NICHE[id - 1]; burst(p[0], p[1] - 10, 18, [GOLD, PAPER], { up: 30, g: 0, life: .9 }); }));
      },
      update(dt) { this.t += dt; if (this.got && this.t > 1 && G.A) go(o.next); },
      draw() {
        if (!this.got) { bg(o.bg); return; }
        bg('cena_varanda'); drawMems(); panel(90, 206, 300, 52);
        txt('Lembrança guardada: ' + o.mem, 240, 211, Object.assign({ size: 12, bold: true }, dark));
        txt(id + ' de 6 lembranças  ·  ' + o.after, 240, 227, { size: 9.5, align: 'center', color: '#7a3b22', outline: null });
        if (this.t > 1 && G.t % 1 < .62) txt(G.touch ? 'Toque para continuar' : 'Aperte ESPAÇO para continuar', 240, 241, Object.assign({ size: 9 }, dark));
      }
    };
  }
  G.fim = fim;

  const TITLE = 'Notório Natório', SUB = 'Aventuras na Rua Serra do Cristal';
  const FASES = [['fase1', 'Psiu, Josefa!', 196, 198], ['fase2', 'Guardião da Horta', 108, 214], ['fase3', 'O Elogio que Caminhou', 308, 150], ['fase4', 'O Tempo Parou', 132, 104], ['fase5', 'Segura e Não Solta', 68, 140], ['fase6', 'Operação Sabão de Coco', 392, 60]];
  function title(y, big) {
    txt(TITLE, 240, y, { size: big ? 34 : 24, title: true, align: 'center', color: PAPER, outline: INK });
    txt(SUB, 240, y + (big ? 40 : 28), { size: big ? 13 : 10.5, align: 'center', color: '#fde7b0', outline: INK });
  }
  // primeiro toque: libera o som, abre a tela cheia e o vídeo de abertura
  G.scenes.inicio = {
    assets: ['cena_titulo'], anyTap: true,
    update() { if (G.A) { sfx.pick(); go('abertura'); } },
    draw() {
      bg('cena_titulo');
      const gr = g.createLinearGradient(0, 0, 0, 110); gr.addColorStop(0, 'rgba(26,18,14,.45)'); gr.addColorStop(1, 'rgba(26,18,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 110);
      title(12, true);
      if (G.t % 1.2 < .8) { const s = G.touch ? 'Toque para começar' : 'Clique ou aperte ESPAÇO para começar', w = tw(s, 12) + 28; panel(240 - w / 2, 230, w, 22, PAPER); txt(s, 240, 233.5, { size: 12, align: 'center', color: INK, outline: null }); }
    }
  };
  // menu: o mapa da rua com as seis fases
  G.scenes.titulo = {
    assets: ['bg_mapa'], anyTap: true,
    enter() { music('dia'); let n = 0; while (n < FASES.length - 1 && save.mem.includes(n + 1)) n++; this.max = FASES.length - 1; this.sel = n; this.pl = this.pr = true; },
    pickAt(x, y) { let best = -1, bd = 22; FASES.forEach((f, i) => { const d = Math.hypot(f[2] - x, f[3] - y); if (d < bd) { bd = d; best = i; } }); return best; },
    update() {
      const l = G.L && !this.pl, r = G.R && !this.pr; this.pl = G.L; this.pr = G.R;
      let d = (r ? 1 : 0) - (l ? 1 : 0), start = false;
      if (G.num) { const s = G.num - 1; G.num = 0; if (s <= this.max && s !== this.sel) { this.sel = s; sfx.blip(); } }
      if (G.A) {
        if (G.tapX != null) {
          const p = this.pickAt(G.tapX, G.tapY);
          if (p >= 0) { if (p === this.sel) start = true; else { this.sel = p; sfx.blip(); } }
          else if (G.tapY > 222 && Math.abs(G.tapX - 240) < 110) start = true;
          else if (G.tapY > 222 && G.tapX < 130) d = -1; else if (G.tapY > 222 && G.tapX > 350) d = 1;
        } else start = true;
      }
      if (d) { const s = Math.max(0, Math.min(this.max, this.sel + d)); if (s !== this.sel) { this.sel = s; sfx.blip(); } }
      if (start) { sfx.pick(); go(FASES[this.sel][0]); }
    },
    draw() {
      bg('bg_mapa');
      const gr = g.createLinearGradient(0, 0, 0, 70); gr.addColorStop(0, 'rgba(26,18,14,.55)'); gr.addColorStop(1, 'rgba(26,18,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, 70);
      title(6, false);
      FASES.forEach((f, i) => {
        const on = i === this.sel, r = on ? 11 + Math.sin(G.t * 5) * 1.2 : 9, done = save.mem.includes(i + 1);
        g.save(); g.beginPath(); g.arc(f[2], f[3], r, 0, 7); g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 4; g.fillStyle = on ? GOLD : done ? '#9cc36b' : PAPER; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 1.4; g.strokeStyle = INK; g.stroke(); g.restore();
        txt(String(i + 1), f[2], f[3] - (on ? 8.5 : 7), { size: on ? 13 : 11, bold: true, title: true, align: 'center', color: INK, outline: null });
      });
      panel(130, 226, 220, 38);
      txt('Fase ' + (this.sel + 1) + ' · ' + FASES[this.sel][1], 240, 229, { size: 12, bold: true, align: 'center', color: INK, outline: null });
      if (G.t % 1.2 < .8) txt(G.touch ? 'Toque de novo no número para jogar' : 'ESPAÇO para jogar · setas ou 1 a 6 para trocar', 240, 245, { size: 9, align: 'center', color: '#7a3b22', outline: null });
      [[112, -1, this.sel > 0], [368, 1, this.sel < this.max]].forEach(([x, dd, en]) => { g.save(); g.globalAlpha = en ? 1 : .35; g.beginPath(); g.arc(x, 245, 12, 0, 7); g.fillStyle = PAPER; g.fill(); g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.beginPath(); g.moveTo(x + dd * 5, 245); g.lineTo(x - dd * 3, 239); g.lineTo(x - dd * 3, 251); g.closePath(); g.fillStyle = RUST; g.fill(); g.restore(); });
      txt('Lembranças: ' + save.mem.length + ' de 6', 472, 256, { size: 9, align: 'right', color: PAPER, outline: INK });
    }
  };
})();
