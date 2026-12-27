(function () {
  'use strict';
  const G = window.G, g = G.g, GY = 236, FY = 250, VX = 253, VY = 147, WX = 372, BEAT = .64, LEAD = 4 * BEAT, SPEED = 150, HX = 86, LEN = 32;
  const INK = '#2b1f1a', PAPER = '#fbf6ec', GOLD = '#f2c45a';
  let KS = 1;
  const S = (n, fr, x, y, fl, a, t, sc) => G.spr(n, fr, x, y, fl, a, t, (sc || 1) * KS);
  const hz = n => 261.63 * Math.pow(2, n / 12);
  const ROOTS = [0, -3, -7, -5];
  // fileiras: 0 = de cima (↑), 1 = do meio (ESPAÇO), 2 = de baixo (↓). [batida, nota, fileira]
  const CHART = [
    [[0, 4, 1], [2, 7, 1], [4, 9, 1], [6, 7, 1], [8, 4, 1], [10, 2, 1], [12, 0, 1], [16, 5, 1], [18, 9, 0], [20, 12, 0], [22, 9, 1], [24, 7, 0], [26, 4, 1], [28, 2, 1]],
    [[0, 12, 1], [1, 14, 0], [2, 16, 0], [3, 14, 1], [4, 12, 1], [6, 9, 0], [8, 11, 1], [9, 12, 0], [10, 14, 0], [11, 12, 1], [12, 11, 1], [14, 7, 0],
     [16, 9, 2], [17, 11, 1], [18, 12, 0], [19, 14, 1], [20, 16, 2], [22, 17, 0], [24, 16, 1], [24, 9, 2], [25, 14, 0], [26, 12, 1], [27, 11, 2], [28, 12, 1], [28, 5, 0]]];
  const LY = [40, 64, 88], LCOL = [GOLD, PAPER, '#c9a8ef'], LKEY = ['SETA PARA CIMA', 'ESPAÇO', 'SETA PARA BAIXO'];
  const KEYS = [['ArrowUp', 'KeyW'], ['Space', 'Enter', 'KeyZ', 'KeyX'], ['ArrowDown', 'KeyS']];
  const AK = ['Space', 'KeyZ', 'KeyX', 'Enter'], BK = ['ArrowUp', 'KeyW'];
  const LADO = ['Lado A', 'Lado B'], AVISO = ['Lado A: cante junto!', 'Lado B: duas fileiras desde o começo. É o último!'];
  const ON = ['colocar o disco', 'baixar a agulha', 'girar o volume até o talo'];
  const cloud = (x, y, s) => {
    const c = (a, b, r) => { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); };
    const P = [[-16, 2, 15], [0, -6, 19], [17, 2, 15], [0, 8, 17]];
    g.save(); g.fillStyle = INK; P.forEach(p => { c(p[0], p[1], p[2] + 1.4); g.fill(); }); g.fillStyle = PAPER; P.forEach(p => { c(p[0], p[1], p[2]); g.fill(); }); g.restore();
  };

  G.scenes.fase4 = {
    assets: ['bg_f4_muro', 'bg_f4_sala', 'cena_f4_olho', 'cena_f4_toro', 'nat_idle', 'nat_walk', 'nat_jump', 'nat_dance', 'nat_crouch', 'nat_cry', 'nat_punch', 'nat_kick', 'nat_poder', 'nat_hurt', 'toro', 'pai', 'pai_walk', 'acougueiro', 'acougueiro_luta', 'josefa_idle', 'josefa_walk', 'vitrola', 'relogio', 'fx_impacto', 'fx_poder', 'fx_poeira'],
    enter() {
      this.step = 'card'; this.t = 0; this.scene = 'muro'; this.msg = null; this.fb = null;
      this.boy = { x: 250, dir: -1, moving: false, anim: 0, sit: false, jy: 0 };
      this.toro = { x: 150, dir: 1, run: 0 }; this.F = null; this.men = false; this.pai = null; this.pet = 0; this.on = 0;
      this.side = 0; this.magic = .6; this.notes = []; this.lanes = new Set(); this.st = 0; this.nb = 0; this.pulse = 0; this.tk = 0; this.newL = null;
      this.jos = { x: 410, dir: -1, show: true };
      G.music('dia');
      // gravação opcional colocada pelo autor: audio/musica_fase4.mp3, ao lado do index.html
      if (!this.aud) {
        const tryLoad = paths => {
          if (!paths.length) return; const a = new Audio(paths[0]); a.loop = true; a.volume = .7; a.preload = 'auto';
          a.addEventListener('canplaythrough', () => { this.aud = a; this.audOk = true; }, { once: true });
          a.addEventListener('error', () => tryLoad(paths.slice(1)), { once: true });
        };
        this.aud = null; this.audOk = false; tryLoad(['audio/musica_fase4.mp3']);
      } else this.aud.pause();
    },
    // botões na tela do celular, por momento da fase
    pads() {
      if (this.step === 'luta' && this.F && this.F.ph !== 'ko') return [{ id: 'l', x: 36, y: 236, r: 24 }, { id: 'r', x: 100, y: 236, r: 24 }, { id: 'b', x: 376, y: 242, r: 21, label: 'B' }, { id: 'a', x: 440, y: 220, r: 27, label: 'A' }];
      if (this.step === 'canta') { const L = [...this.lanes].sort(), n = L.length, h = 232 / n; return L.map((l, i) => ({ id: 'lane' + l, x: 448, y: 30 + h * i + h / 2, r: Math.min(24, h / 2 - 4), col: LCOL[l] })); }
      return null;
    },
    padAt(x, y) {
      if (this.step !== 'canta') return null;
      const L = [...this.lanes].sort(); return 'lane' + L[Math.max(0, Math.min(L.length - 1, Math.floor((y - 30) / (232 / L.length))))];
    },
    move(dt, a, z) {
      const b = this.boy, d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
      if (d) { b.dir = d; b.x = Math.max(a, Math.min(z, b.x + d * 100 * dt)); b.anim += dt; }
    },
    startSide(s) {
      this.side = s; this.st = 0; this.nb = 0; this.step = 'canta'; this.fb = null; this.streak = 3; this.boy.moving = false;
      this.notes = CHART[s].map(n => ({ t: LEAD + n[0] * BEAT, p: n[1], l: n[2], s: 0 }));
      this.lanes = new Set(this.notes.filter(n => n.t < LEAD + 2 * BEAT).map(n => n.l));
      this.msg = { s: AVISO[s], t: 2.6 }; G.music('none');
      if (this.audOk) { if (s === 0) this.aud.currentTime = 0; this.aud.play().catch(() => { }); }
    },
    sing(dt) {
      this.st += dt; const st = this.st;
      if (this.newL && (this.newL.t -= dt) <= 0) this.newL = null;
      for (const n of this.notes) if (!this.lanes.has(n.l) && n.t - st < (470 - HX) / SPEED) {
        this.lanes.add(n.l); this.newL = { l: n.l, t: 1.6 }; G.sfx.pick();
        this.msg = { s: 'Nova fileira! ' + (G.touch ? 'Agora tem mais um botão' : 'Use também a tecla ' + LKEY[n.l]), t: 2.6 };
      }
      while (this.nb * BEAT <= st) {
        const k = this.nb - 4; this.nb++;
        if (this.audOk) { this.pulse = .12; continue; }
        if (k >= LEN || !this.streak) continue;   // errou: a música para até o próximo acerto
        const r = ROOTS[k < 0 ? 3 : (k >> 2) % 4], tri = [r, r + (r === -3 ? 3 : 4), r + 7]; this.pulse = .12;
        if ((k & 1) === 0) G.tone(130.81 * Math.pow(2, r / 12), BEAT * 1.8, 'triangle', .09);
        if (this.streak >= 3) for (let i = 0; i < 3; i++) G.tone(hz(tri[i]), BEAT / 3, 'triangle', .04, i * BEAT / 3);
        if (this.streak >= 6 && (k & 3) === 0) { G.tone(hz(r + 12), BEAT * 3.8, 'sine', .03); G.tone(hz(tri[1] + 12), BEAT * 3.8, 'sine', .022); }
      }
      for (const L of this.lanes) {
        if (!(G.hit('lane' + L, KEYS[L]) || (L === 1 && !G.touch && G.hit('a')))) continue;
        let best = null, bd = .17;
        for (const n of this.notes) if (!n.s && n.l === L) { const d = Math.abs(n.t - st); if (d < bd) { bd = d; best = n; } }
        if (best) {
          const perf = bd < .07; best.s = 1; this.streak++; this.magic = Math.min(1, this.magic + (perf ? .07 : .045));
          if (this.audOk) G.tone(1500, .04, 'square', .03); else { G.tone(hz(best.p), .45, 'triangle', .11); G.tone(hz(best.p + 12), .25, 'square', .015); }
          this.fb = { s: perf ? 'Perfeito!' : 'Boa!', t: .5, c: perf ? GOLD : PAPER };
          G.burst(HX, LY[L], perf ? 8 : 5, [LCOL[L], '#a586d1', PAPER], { up: 50, spread: 70, g: 40, life: .6 });
          G.burst(VX - 10, VY - 36, 4, [GOLD, '#a586d1'], { up: 60, spread: 60, g: 30, life: .8 });
        } else { this.magic -= .02; G.tone(170, .07, 'square', .03); }
      }
      for (const n of this.notes) if (!n.s && st - n.t > .17) { n.s = 2; this.magic -= .09; if (this.streak && !this.audOk) G.tone(170, .35, 'sawtooth', .05, 0, 45); this.streak = 0; this.fb = { s: 'A música parou!', t: .9, c: '#f0a8a8' }; }
      if (this.magic <= 0) {
        G.sfx.bad(); G.shake(.3); this.magic = .5; this.startSide(this.side);
        this.msg = { s: 'A mágica falhou e o tempo voltou a correr! Cante esse lado de novo', t: 3 };
      } else if (st > LEAD + LEN * BEAT + .4) {
        if (this.side < 1) { this.step = 'virar'; this.tk = 0; if (this.aud) this.aud.pause(); G.tone(90, .5, 'sawtooth', .05, 0, 40); }
        else this.finale();
      }
    },
    finale() {
      if (this.aud) this.aud.pause();
      const j = this.jos; this.step = 'talk'; j.show = true; j.x = 420; j.dir = -1; this.boy.moving = false; G.music('varanda');
      G.say([['', 'O sol já estava baixo quando Josefa voltou.'], ['Josefa', 'Pronto. Consegui. Ele fugiu pro mato. Ninguém vai achar ele nunca mais.'], ['', 'O menino sentiu o ar voltar para os pulmões.'], ['Josefa', 'Mas escuta. Seu pai tá aperreado. Melhor não falar nada. Finge que não sabe de nada. E nunca conta pra ninguém que eu ajudei você.'], ['Natório', 'Tá bom.']],
        () => G.fadeTo(() => {
          this.scene = 'toro'; G.sfx.win();
          G.say([['', 'O menino Natório nunca mais viu o porquinho Toró. Às vezes ia até o fundo do quintal e ficava olhando o chiqueiro vazio, imaginando o amigo correndo livre pelo mato. Feliz.'], ['', 'Ele acreditou nessa história a vida inteira.']], () => G.go('varanda4'));
        }));
    },

    // ---------- luta imaginária ----------
    startFight() {
      this.step = 'luta'; this.boy.hide = false; G.music('horta');
      this.F = { ph: 'intro', t: 0, en: 0, ch: 0, sup: 0, balls: [], fx: [], sparks: [],
        b: { x: 110, y: 0, vx: 0, vy: 0, hp: 100, st: 'idle', t: 0, dir: 1, combo: 0, inv: 0, anim: 0, hit: false, moving: false },
        e: { x: 370, y: 0, vy: 0, hp: 100, st: 'idle', t: 0, cd: 1.6, flash: 0, dir: -1, anim: 0 } };
    },
    hurtBoy(d, kb) {
      const F = this.F, b = F.b; if (b.inv > 0 || b.st === 'down') return;
      if (b.st === 'charge') { F.en = .5; F.ch = 0; F.fx.push({ s: 'Perdeu a carga!', x: b.x, y: GY - 124, t: .9, c: '#8fb8e6' }); }
      b.hp = Math.max(8, b.hp - d); b.st = 'hurt'; b.inv = .9; b.vx = -b.dir * kb; b.vy = -130; b.y = -1;
      G.shake(.2); G.tone(110, .18, 'sawtooth', .08, 0, 55); F.fx.push({ s: 'PAF!', x: b.x, y: GY - 100, t: .5, c: '#f0a8a8' });
    },
    hurtFoe(d, kb, word, noEn) {
      const F = this.F, e = F.e; if (F.ph !== 'fight') return;
      e.hp = Math.max(5, e.hp - d); e.flash = .18; e.x -= e.dir * kb; if (!noEn) F.en = Math.min(1, F.en + d * .045);
      G.sfx.thud(); F.fx.push({ s: word, x: e.x, y: GY - 140, t: .45, c: GOLD });
      F.sparks.push({ x: e.x + e.dir * 24, y: GY - 70 + e.y, t: .22 });
    },
    boyPhys(dt) {
      const b = this.F.b;
      if (b.y < 0 || b.vy < 0) {
        b.vy += 820 * dt; b.y += b.vy * dt; b.x += b.vx * dt;
        if (b.y >= 0) { b.y = 0; b.vy = 0; b.vx = 0; if (b.st === 'fly' || b.st === 'hurt' || b.st === 'air') b.st = 'idle'; this.F.sparks.push({ x: b.x, y: GY, t: .25, dust: true }); }
      }
      b.x = Math.max(24, Math.min(456, b.x));
    },
    fight(dt) {
      const F = this.F, b = F.b, e = F.e; F.t += dt;
      for (const x of F.fx) x.t -= dt; F.fx = F.fx.filter(x => x.t > 0);
      for (const x of F.sparks) x.t -= dt; F.sparks = F.sparks.filter(x => x.t > 0);
      e.flash = Math.max(0, e.flash - dt); b.inv = Math.max(0, b.inv - dt); e.anim += dt;
      if (F.ph === 'intro') { if (F.t > 2.4) { F.ph = 'fight'; F.t = 0; } return; }
      if (F.ph === 'ko') {
        this.boyPhys(dt);
        if (F.t > 1.5 && !F.oink) { F.oink = true; G.tone(320, .12, 'square', .05, 0, 210); G.tone(320, .12, 'square', .05, .3, 210); }
        if (F.t > 3.2 && !F.done) {
          F.done = true; G.flash(.6);
          G.fadeTo(() => { const bb = this.boy; this.F = null; this.men = false; bb.sit = true; bb.x = 214; bb.dir = -1; this.toro.x = 120; this.toro.dir = 1; this.step = 'sentado'; this.t = 0; G.music('noite'); });
        }
        return;
      }
      if (F.sup > 0) { F.sup -= dt; if (F.sup <= 0) { F.balls.push({ x: b.x + b.dir * 40, vx: b.dir * 240 }); G.sfx.boom(); G.shake(.25); b.st = 'release'; b.t = .4; } return; }
      b.t -= dt;
      const hitA = G.hit('a', AK), hitB = G.hit('b', BK), dist = Math.abs(e.x - b.x);
      if (b.st === 'idle') {
        b.dir = e.x >= b.x ? 1 : -1;
        const d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
        if (d) { b.x += d * 115 * dt; b.anim += dt; }
        if (hitB) { b.st = 'air'; b.y = -1; b.vy = -390; b.vx = d * 130; b.hit = false; G.sfx.jump(); }
        else if (hitA) {
          if (F.en >= 1) { b.st = 'charge'; F.ch = 0; b.moving = false; G.tone(160, .9, 'sawtooth', .05, 0, 900); }
          else if (dist < 80) { const k = b.combo++ % 3 === 2; b.st = k ? 'kick' : 'punch'; b.t = k ? .32 : .22; this.hurtFoe(k ? 7 : 4, k ? 12 : 4, k ? 'POF!' : 'PAF!'); }
          else { b.st = 'fly'; b.y = -1; b.vy = -300; b.vx = b.dir * Math.min(260, Math.max(150, dist * 1.3)); b.hit = false; G.sfx.jump(); }
        }
      } else if (b.st === 'charge') {
        if (G.down('a', AK)) { F.ch += dt; if (F.ch >= .9) { F.en = 0; F.ch = 0; b.st = 'ball'; b.t = 1; F.sup = .35; G.flash(.15); } }
        else { b.st = 'idle'; F.ch = 0; }
      } else if (b.st === 'air' && hitA) { b.st = 'fly'; b.vx = b.dir * 170; }
      if (b.st === 'fly' && !b.hit && Math.abs(e.x - b.x) < 48 && b.y > -100 && e.y > -40) { b.hit = true; b.vx = -b.dir * 90; b.vy = -160; this.hurtFoe(9, 14, 'POW!'); }
      else if ((b.st === 'punch' || b.st === 'kick' || b.st === 'release' || b.st === 'ball') && b.t <= 0) b.st = 'idle';
      this.boyPhys(dt);
      for (const o of F.balls) {
        o.x += o.vx * dt;
        if (Math.abs(o.x - e.x) < 42 && e.y > -38) { o.dead = true; this.hurtFoe(16, 34, 'SPLASH!', true); G.shake(.3); G.burst(o.x, GY - 30, 30, ['#8fb8e6', PAPER, GOLD], { up: 90, spread: 120, life: .6 }); }
      }
      F.balls = F.balls.filter(o => !o.dead && o.x > -30 && o.x < 510);
      e.t -= dt;
      if (e.y < 0 || e.vy < 0) { e.vy += 900 * dt; e.y += e.vy * dt; if (e.y >= 0) { e.y = 0; e.vy = 0; if (e.st === 'hop') { e.st = 'idle'; e.cd = .5; } G.shake(.15); F.sparks.push({ x: e.x, y: GY, t: .3, dust: true }); } }
      const ed = Math.abs(b.x - e.x);
      if (e.st === 'idle' || e.st === 'wind' || e.st === 'windc') e.dir = b.x >= e.x ? 1 : -1;
      // mais esperto no fim: às vezes pula por cima do Toró
      if (F.ph === 'fight' && e.st === 'idle' && e.y === 0) for (const o of F.balls) if (!o.seen && Math.sign(e.x - o.x) === Math.sign(o.vx) && Math.abs(e.x - o.x) < 120) {
        o.seen = true; if (e.hp < 60 && Math.random() < .5) { e.st = 'hop'; e.vy = -500; e.y = -1; G.tone(150, .2, 'square', .05, 0, 400); F.fx.push({ s: 'HOP!', x: e.x, y: GY - 150, t: .5, c: PAPER }); }
      }
      if (F.ph === 'fight' && e.hp <= 14 && e.st === 'idle') { F.ph = 'final'; e.st = 'rage'; e.t = 1.6; G.sfx.bad(); G.shake(.4); }
      switch (e.st) {
        case 'idle':
          if (ed > 80) e.x += e.dir * (e.hp < 50 ? 50 : 36) * dt;
          if ((e.cd -= dt) <= 0) { if (ed < 104) { e.st = 'wind'; e.t = .5; } else { e.st = 'windc'; e.t = .8; } }
          break;
        case 'wind':
          if (e.t <= 0) { e.st = 'slap'; e.t = .28; e.x += e.dir * 14; G.tone(200, .08, 'square', .05); if (Math.abs(b.x - e.x) < 84 && b.y > -46) this.hurtBoy(11, 150); }
          break;
        case 'slap': if (e.t <= 0) { e.st = 'idle'; e.cd = 1.2 + Math.random() * .8; } break;
        case 'windc': if (e.t <= 0) { e.st = 'charge'; e.t = .7; G.tone(90, .5, 'sawtooth', .06, 0, 200); } break;
        case 'charge':
          e.x += e.dir * 300 * dt; if (Math.abs(b.x - e.x) < 48 && b.y > -50) this.hurtBoy(15, 220);
          if (e.t <= 0 || e.x < 50 || e.x > 440) { e.st = 'idle'; e.cd = 1.4 + Math.random() * .8; }
          break;
        case 'rage': if (e.t <= 0) { e.st = 'super'; e.dir = b.x >= e.x ? 1 : -1; G.tone(70, .8, 'sawtooth', .08, 0, 300); } break;
        case 'super':
          e.x += e.dir * 420 * dt;
          if (Math.abs(b.x - e.x) < 50) {
            b.inv = 0; b.hp = 0; b.st = 'down'; b.dir = -e.dir; b.vx = e.dir * 200; b.vy = -280; b.y = -1; F.ph = 'ko'; F.t = 0; e.st = 'win';
            G.sfx.boom(); G.shake(.6); G.flash(.3); G.music('none'); F.fx.push({ s: 'CATAPLOF!', x: b.x, y: GY - 110, t: .9, c: '#f0a8a8' });
          } else if (e.x < 54 || e.x > 436) e.dir *= -1;
          break;
      }
      e.x = Math.max(50, Math.min(440, e.x));
    },
    drawFight() {
      const F = this.F, b = F.b, e = F.e, A = G.aName(), B = G.bName();
      g.fillStyle = 'rgba(165,134,209,.22)'; g.fillRect(0, 0, 480, 270);
      if (F.sup > 0) { g.fillStyle = 'rgba(43,31,26,.45)'; g.fillRect(0, 0, 480, 270); }
      const FR = { idle: (e.anim * 2.5 | 0) % 2, wind: 2, slap: 3, windc: 0, charge: 4, rage: 2, super: 4, win: 1, hop: 0 };
      const rage = e.st === 'rage' || e.st === 'super', wob = e.st === 'wind' ? -e.dir * 4 : (e.st === 'windc' || e.st === 'rage') ? ((G.t * 30 | 0) % 2 ? 2 : -2) : 0;
      S('acougueiro_luta', e.flash > 0 ? 5 : FR[e.st], e.x + wob, GY + e.y, e.dir < 0, null, e.flash > 0 ? '#ffb0a0' : rage ? '#ff9a8a' : null);
      if (e.st === 'wind' || e.st === 'windc') G.txt(e.st === 'wind' ? '!' : '!!', e.x, GY - 162 + e.y, { size: 18, bold: true, align: 'center', color: '#d8432f' });
      if (e.st === 'rage') G.bubble('Chega de brincadeira!', e.x, GY - 136);
      const fl = b.dir < 0, by = GY + b.y;
      if (!(b.inv > 0 && b.st !== 'down' && (G.t * 20 | 0) % 2)) {
        if (b.st === 'down' || b.st === 'hurt') S('nat_hurt', 0, b.x, by + (b.y >= 0 && b.st === 'down' ? 10 : 0), fl, null, null, .8);
        else if (b.st === 'punch') S('nat_punch', b.t > .12 ? 1 : 2, b.x, by, fl);
        else if (b.st === 'kick' || b.st === 'fly') S('nat_kick', 0, b.x, by - (b.st === 'kick' ? 8 : 0), fl);
        else if (b.st === 'charge') S('nat_poder', F.ch < .45 ? 0 : 1, b.x, by, fl);
        else if (b.st === 'ball' || b.st === 'release') S('nat_poder', 2, b.x, by, fl);
        else if (b.y < 0) S('nat_jump', b.vy < 0 ? 1 : 2, b.x, by, fl);
        else if (b.moving) S('nat_walk', b.anim * 10, b.x, by, fl);
        else S('nat_punch', 0, b.x, by - Math.abs(Math.sin(G.t * 4)) * 1.2, fl);
      }
      if (b.st === 'charge') {
        const p = F.ch / .9;
        g.save(); g.lineWidth = 3; g.strokeStyle = 'rgba(43,31,26,.5)'; g.beginPath(); g.arc(b.x, GY - 46, 40, 0, 7); g.stroke();
        g.strokeStyle = GOLD; g.beginPath(); g.arc(b.x, GY - 46, 40, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke(); g.restore();
        S('fx_poder', 0, b.x + b.dir * 26, GY - 16, fl, .5 + p * .5, null, .4 + p * .6);
      }
      if (F.sup > 0) {
        S('fx_poder', 0, b.x + b.dir * 30, GY - 13, fl, null, null, 1.3);
        G.txt('TORÓÓÓ!', 240, 84, { size: 36, bold: true, title: true, align: 'center', color: '#8fb8e6' });
      } else if (F.en >= 1 && F.ph === 'fight' && b.st !== 'charge' && G.t % .5 < .32) G.txt('TORÓ PRONTO!', b.x, GY - 122 + b.y, { size: 10, bold: true, align: 'center', color: '#8fb8e6' });
      for (const o of F.balls) S('fx_poder', 0, o.x, GY - 12, o.vx < 0, null, null, 1.5);
      for (const s of F.sparks) S(s.dust ? 'fx_poeira' : 'fx_impacto', 0, s.x, s.y + (s.dust ? 2 : 14), false, Math.min(1, s.t * 6), null, s.dust ? .8 : 1 + (.22 - s.t) * 2);
      for (const x of F.fx) G.txt(x.s, x.x, x.y - (1 - x.t) * 14, { size: 14, bold: true, title: true, align: 'center', color: x.c });
      // borda de nuvem: é imaginação
      g.save(); g.fillStyle = PAPER; g.globalAlpha = .92;
      const c = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
      for (let x = 0; x <= 480; x += 30) { c(x, -2, 17); c(x + 15, 274, 14); } for (let y = 30; y < 270; y += 30) { c(-2, y, 14); c(482, y, 14); }
      g.restore();
      const bar = (x, w, p, col, right) => { G.panel(x, 30, w, 11); g.fillStyle = col; const ww = Math.round((w - 4) * p); g.fillRect(right ? x + w - 2 - ww : x + 2, 32, ww, 7); };
      bar(24, 184, b.hp / 100, GOLD); bar(272, 184, e.hp / 100, '#d8432f', true);
      G.txt('NATÓRIO', 26, 43, { size: 9, bold: true }); G.txt('AÇOUGUEIRO', 454, 43, { size: 9, bold: true, align: 'right' });
      G.txt('VS', 240, 26, { size: 13, bold: true, title: true, align: 'center', color: GOLD });
      G.panel(24, 57, 64, 8); g.fillStyle = F.en >= 1 && G.t % .4 < .2 ? PAPER : '#8fb8e6'; g.fillRect(26, 59, Math.round(60 * F.en), 4); G.txt('TORÓ', 92, 54, { size: 8, color: '#8fb8e6' });
      if (F.ph === 'intro') G.txt(F.t < 1.4 ? 'NA IMAGINAÇÃO DO MENINO...' : 'LUTA!', 240, F.t < 1.4 ? 112 : 98, { size: F.t < 1.4 ? 16 : 36, bold: true, title: true, align: 'center', color: GOLD });
      else if (F.ph === 'ko') { G.txt('K.O.', 240, 92, { size: 40, bold: true, title: true, align: 'center', color: '#d8432f' }); if (F.t > 1.5) G.txt('oinc! oinc!', 240, 150, { size: 14, bold: true, align: 'center', color: '#f0a8a8' }); }
      else if (b.st === 'charge') G.hint('Segure ' + A + '... segure... longe dele!');
      else if (F.en >= 1) G.hint('TORÓ pronto! SEGURE ' + A + ' para carregar o poder');
      else if (F.ph === 'fight' && F.t < 10) G.hint(A + ': soco e voadora   ·   ' + B + ': pular   ·   Bata para encher a barra TORÓ');
    },

    update(dt) {
      this.t += dt; const b = this.boy, j = this.jos, to = this.toro;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      if (this.fb && (this.fb.t -= dt) <= 0) this.fb = null;
      this.pulse = Math.max(0, this.pulse - dt); if (this.aud) this.aud.muted = G.muted;
      if (this.pai && this.pai.go) { this.pai.x -= 62 * dt; this.pai.a += dt; }
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) { this.step = 'talk'; G.say([['', 'Num chiqueiro à sombra do abacateiro vivia um porquinho chamado Toró. O menino Natório o amava como se ama um irmão de espécie diferente.']], () => { this.step = 'carinho'; }); }
          break;
        case 'carinho':
          this.move(dt, 20, 300);
          if (G.A && Math.abs(b.x - to.x) < 46) {
            this.pet++; G.tone(320, .12, 'square', .04, 0, 210); G.burst(to.x, GY - 34, 8, ['#d8432f', '#f0a8a8'], { up: 60, life: .6 });
            if (this.pet >= 3) {
              b.moving = false; this.step = 'talk';
              G.say([['Natório', 'Come devagar, Toró. Ninguém vai roubar, uai.'], ['', 'Mas há coisas que os quintais não podem evitar. Certo dia, o pai do menino apareceu com o açougueiro do mercado municipal.']],
                () => G.fadeTo(() => {
                  this.men = true; this.pai = { x: 332, a: 0, go: false }; b.x = 444; b.dir = -1; b.hide = true; this.step = 'talk'; G.music('noite');
                  G.say([['Açougueiro', 'Esse aqui tá no ponto.'], ['Pai', 'Amanhã cedo. Antes do menino acordar.'], ['', 'Mas o menino Natório ouviu tudo, escondido atrás da folhagem.']], () => { this.step = 'paisai'; this.pai.go = true; });
                }));
            }
          } break;
        case 'paisai':
          if (this.pai.x < -40) { this.pai = null; this.step = 'ideia'; this.t = 0; }
          break;
        case 'ideia':
          if (this.t > .6 && G.A) { G.flash(.5); G.sfx.win(); this.startFight(); }
          break;
        case 'luta': this.fight(dt); break;
        case 'sentado':
          // o focinho do Toró traz o menino de volta
          if (to.x < b.x - 46) { to.x += 40 * dt; to.run += dt; } else if (!this.nudge) { this.nudge = true; this.t = 0; G.tone(320, .12, 'square', .05, 0, 210); G.tone(320, .12, 'square', .05, .25, 210); }
          if (this.nudge && (this.t > 1.6 || (this.t > .6 && G.A))) {
            this.step = 'talk'; this.nudge = false;
            G.say([['', 'Mas era só imaginação. Foi o focinho do Toró, buscando a mão do amigo como sempre fazia, que trouxe o menino de volta.'], ['', 'O menino sentou-se ao lado do chiqueiro e chorou sem fazer barulho. Foi então que uma voz rouca veio do outro lado do muro.'], ['???', 'Ei. Menino.']],
              () => G.fadeTo(() => {
                this.scene = 'olho';
                G.say([['', 'Pelo buraco no muro, um olho amarelo o observava. Josefa.'], ['Josefa', 'Escuta aqui. Sua tia Almerinda tem uma vitrola. E essa vitrola é mágica.'], ['Natório', 'Mágica?'], ['Josefa', 'Quando um certo disco toca, o tempo para. Para tudo. E enquanto o tempo tiver parado, eu vou lá e salvo o porco.'], ['Josefa', 'Mas você precisa fazer sua parte. Pula o muro, entra na casa da sua tia e deixa o disco tocando no volume máximo. Se alguém desligar, o tempo volta a correr.']],
                  () => G.fadeTo(() => { this.scene = 'muro'; b.sit = false; to.x = 150; to.dir = 1; this.step = 'muro'; G.music('dia'); }));
              }));
          } break;
        case 'muro':
          this.move(dt, 20, 460);
          if (G.A && Math.abs(b.x - WX) < 20) { b.moving = false; b.x = WX; this.step = 'pulo'; this.t = 0; G.sfx.jump(); }
          break;
        case 'pulo':
          b.jy = Math.min(150, this.t * 270);
          if (this.t > .65) {
            this.step = 'wait';
            G.fadeTo(() => {
              this.scene = 'sala'; b.x = 440; b.dir = -1; b.jy = 0; this.step = 'talk';
              G.say([['', 'A casa de Tia Almerinda estava vazia. Josefa apontou com o bico para a vitrola.'], ['Josefa', 'Aquele disco. O da moça italiana. Gigliola Cinquetti.']], () => { this.step = 'ligar'; });
            });
          } break;
        case 'ligar':
          this.move(dt, 20, 460);
          if (G.A && Math.abs(b.x - VX) < 30) {
            this.on++; G.sfx.thud();
            if (this.on >= 3) {
              b.moving = false; this.step = 'talk'; G.flash(.4); G.shake(.5); G.sfx.win(); G.music('none');
              G.burst(VX, VY - 30, 30, [GOLD, '#a586d1', PAPER], { up: 120, spread: 200, g: 60, life: 1.2 });
              G.say([['', 'A música explodiu pela casa. Vibrou nas janelas, sacudiu a poeira dos móveis, atravessou o quintal e invadiu a Rua Serra do Cristal inteira.'], ['Josefa', 'Agora fica aqui. Fica quietinho até eu voltar. Eu vou salvar o Toró.'], ['', 'O menino ficou. E cantou junto, alto, para garantir que a magia não falhasse.']],
                () => { j.dir = 1; this.startSide(0); });
            }
          } break;
        case 'canta': this.sing(dt); break;
        case 'virar':
          this.move(dt, 20, 460); this.magic = Math.max(.15, this.magic - .06 * dt);
          if ((this.tk -= dt) <= 0) { this.tk = .5; G.tone(1200, .03, 'square', .035); }
          if (G.A && Math.abs(b.x - VX) < 30) { G.sfx.pick(); this.startSide(this.side + 1); }
          break;
      }
      if (j.show && j.dir > 0 && this.scene === 'sala') { j.x += 60 * dt; j.a = (j.a || 0) + dt; if (j.x > 500) j.show = false; }
    },
    draw() {
      KS = this.scene === 'sala' ? 1.75 : G.TAM;
      const b = this.boy, st = this.step, A = G.aName(), j = this.jos, to = this.toro;
      if (this.scene === 'olho') { G.bg('cena_f4_olho'); return; }
      if (this.scene === 'toro') { G.bg('cena_f4_toro'); return; }
      if (this.scene === 'muro') {
        G.bg('bg_f4_muro');
        if (this.F) { this.drawFight(); return; }
        const tr = st === 'sentado' && to.x < b.x - 46;
        S('toro', tr ? 1 + (to.run * 10 | 0) % 5 : 0, to.x, GY, to.dir < 0 && !b.sit ? false : (!b.sit && b.x < to.x));
        if (this.men) {
          S('acougueiro', st === 'talk' ? 1 : 0, 290, GY, true);
          if (this.pai) { if (this.pai.go) S('pai_walk', this.pai.a * 9, this.pai.x, GY, true); else S('pai', 0, this.pai.x, GY, true); }
        }
        if (b.hide) S('nat_crouch', 0, b.x, GY + 1, true);
        else if (b.sit) S('nat_cry', 0, b.x, GY + 1, true);
        else if (b.jy > 0) { if (b.jy < 138) S('nat_jump', 1, b.x, GY - b.jy); }
        else if (b.moving) S('nat_walk', b.anim * 10, b.x, GY, b.dir < 0);
        else S('nat_idle', G.t * 2, b.x, GY, b.dir < 0);
        if (st === 'ideia') {
          const cx = b.x - 60, cy = GY - 134 + Math.sin(G.t * 3) * 2;
          cloud(b.x - 24, GY - 74, .3); cloud(b.x - 36, GY - 92, .45); cloud(cx, cy, 1.15);
          g.save(); g.shadowColor = GOLD; g.shadowBlur = 10 + Math.sin(G.t * 8) * 4; g.fillStyle = G.t % .6 < .3 ? GOLD : '#f7dfa3';
          g.beginPath(); g.arc(cx, cy - 4, 10, 0, 7); g.fill(); g.shadowColor = 'transparent';
          g.lineWidth = 1.2; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#8a8070'; g.fillRect(cx - 5, cy + 5, 10, 7); g.strokeRect(cx - 5, cy + 5, 10, 7); g.restore();
        }
        if (st === 'card') { G.panel(130, 98, 220, 56); G.txt('FASE 4', 240, 104, { size: 10, align: 'center', color: '#b8552f', outline: null }); G.txt('O Tempo Parou', 240, 118, { size: 24, bold: true, title: true, align: 'center', color: INK, outline: null }); }
        else if (st === 'carinho') G.hint(Math.abs(b.x - to.x) < 46 ? 'Aperte ' + A + ' para fazer carinho no Toró' : 'Vá até o Toró');
        else if (st === 'ideia') G.hint('O menino teve uma ideia... Aperte ' + A + (G.touch ? '' : ' ou clique') + ' na lâmpada');
        else if (st === 'muro') { G.arrow(WX, GY - 132); G.hint(Math.abs(b.x - WX) < 20 ? 'Aperte ' + A + ' para pular o muro' : 'Vá até o muro'); }
        return;
      }
      // sala da Tia Almerinda
      const song = st === 'canta' || st === 'virar', low = song && this.magic < .3;
      G.bg('bg_f4_sala');
      G.spr('relogio', 0, 170 + (low ? ((G.t * 20 | 0) % 2 ? 1 : -1) : 0), 140);
      if (low || st === 'virar') G.txt('tic tac', 170, 142, { size: 9, align: 'center', color: '#f0a8a8' });
      G.spr('vitrola', 0, VX, VY - (this.pulse > 0 ? 1 : 0));
      if (j.show) { if (j.dir > 0) S('josefa_walk', j.a * 8, j.x, FY); else S('josefa_idle', G.t * 1.5, j.x, FY, true); }
      if (b.moving) S('nat_walk', b.anim * 10, b.x, FY, b.dir < 0);
      else if (st === 'canta') S('nat_dance', this.st / BEAT, b.x, FY, b.dir < 0);
      else S('nat_idle', G.t * 2, b.x, FY, b.dir < 0);
      if (this.side > 0) { g.fillStyle = 'rgba(255,150,70,.08)'; g.fillRect(0, 0, 480, 270); }

      const near = Math.abs(b.x - VX) < 30;
      if (st === 'ligar') { G.arrow(VX, VY - 52); G.hint(near ? 'Aperte ' + A + ' para ' + ON[this.on] : 'Vá até a vitrola'); }
      if (!song) return;
      if (st === 'canta') {
        const act = [...this.lanes].sort();
        for (const L of act) {
          g.fillStyle = 'rgba(43,31,26,.78)'; g.fillRect(0, LY[L] - 11, 480, 22);
          g.fillStyle = 'rgba(251,246,236,.14)'; g.fillRect(0, LY[L], 480, 1);
          if (this.newL && this.newL.l === L && G.t % .3 < .18) { g.fillStyle = 'rgba(242,196,90,.25)'; g.fillRect(0, LY[L] - 11, 480, 22); }
        }
        const top = LY[act[0]] - 11, bot = LY[act[act.length - 1]] + 11;
        g.fillStyle = 'rgba(242,196,90,' + (this.pulse > 0 ? .45 : .28) + ')'; g.fillRect(HX - 10, top, 20, bot - top);
        g.fillStyle = GOLD; g.fillRect(HX - 10, top, 1, bot - top); g.fillRect(HX + 9, top, 1, bot - top);
        for (const L of act) {
          if (G.touch) continue;
          if (L === 1) { const w = G.tw('ESPAÇO', 7.5, true) + 8; G.panel(4, LY[L] - 8, w, 16, LCOL[L]); G.txt('ESPAÇO', 8, LY[L] - 6, { size: 7.5, bold: true, color: INK, outline: null }); }
          else { G.panel(4, LY[L] - 8, 18, 16, LCOL[L]); const d = L === 0 ? -1 : 1; g.beginPath(); g.moveTo(13, LY[L] + d * 5); g.lineTo(8, LY[L] - d * 3); g.lineTo(18, LY[L] - d * 3); g.closePath(); g.fillStyle = INK; g.fill(); }
        }
        for (const n of this.notes) {
          if (n.s === 1 || !this.lanes.has(n.l)) continue; const x = HX + (n.t - this.st) * SPEED, y = LY[n.l];
          if (x < -8 || x > 488) continue;
          g.save(); g.fillStyle = n.s === 2 ? '#8a8070' : LCOL[n.l]; g.strokeStyle = INK; g.lineWidth = 1.2;
          g.beginPath(); g.ellipse(x, y + 3, 5.5, 4.2, -.35, 0, 7); g.fill(); g.stroke();
          g.fillRect(x + 4, y - 8, 1.6, 11); g.restore();
        }
      }
      const my = st === 'canta' ? LY[Math.max(...this.lanes)] + 16 : 30;
      G.txt('Mágica', 10, my - 1, { size: 8 }); G.panel(46, my, 84, 9);
      g.fillStyle = low ? '#d8432f' : '#a586d1'; g.fillRect(48, my + 2, Math.round(80 * Math.max(0, this.magic)), 5);
      G.txt(LADO[this.side] + '  ·  ' + (this.side + 1) + ' de 2', 470, my - 1, { size: 8, align: 'right' });
      if (this.fb) G.txt(this.fb.s, 180, my - 1, { size: 9, align: 'center', color: this.fb.c });
      if (st === 'virar') { G.arrow(VX, VY - 52); G.hint(near ? 'Aperte ' + A + ' para virar o disco' : 'O lado A acabou! Corra até a vitrola para virar o disco'); }
      else if (this.msg) G.hint(this.msg.s);
      else if (this.side === 0 && this.st < 9) G.hint(G.touch ? 'Toque no botão quando a nota chegar na faixa dourada' : 'Aperte ESPAÇO quando a nota chegar na faixa dourada');
    }
  };

  G.scenes.varanda4 = G.fim(4, {
    bg: 'cena_fim4_assobio', mem: 'o disco da moça italiana', after: 'A seguir: Segura e Não Solta', next: 'fase5',
    lines: [['', 'O menino Natório virou homem. O homem virou avô. E até hoje, quando o sol bate na varanda e o café está fresco, o Vovô Natório assobia Gigliola Cinquetti.'], ['', 'Seus netos acham graça. Dizem que a agulha dele travou na mesma música de tanto que ele a ouviu. Talvez tenha travado mesmo.'], ['', 'Ele não assobia para esconder a dor. Assobia porque aprendeu, com uma galinha mentirosa, que a felicidade é o único som que merece ecoar para sempre.'], ['', 'Por isso o Vovô Natório vive feliz e assobia "Non Ho L\'Età", que quer dizer "não tenho idade". Para sofrer, ele ainda não tem idade.']]
  });
})();
