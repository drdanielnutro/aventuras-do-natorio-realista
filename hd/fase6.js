(function () {
  'use strict';
  const G = window.G, g = G.g, FL = 214, SY = 240, WORLD = 1760, END = 1590, VX = 118, INK = '#2b1f1a', K = G.TAM, KB = 1.7, KE = 2; // KB e KE: bica e escola são vistas de perto
  const HK = { casa_rosa: 1.5, casa_amarela: 1.5, casa_azul: 1.5, casa_cinza: 1.38, escola: 1.26 };
  const HOUSES = [['casa_rosa', 150], ['casa_amarela', 520], ['casa_azul', 880], ['casa_cinza', 1230], ['escola', 1620]];
  const KJ = 1.5; // galinhas na bica
  const INTRO1 = [['', 'Primeiro ano de Grupo, e a professora anunciou: amanhã é dia de foto oficial. A primeira da vida do menino Natório.'], ['Natório', 'Josefa! Vou tirar retrato amanhã. Retrato de escola, coisa séria. Tenho medo de não sair esbelto!'], ['Josefa', 'Só não vá aparecer na foto com cabelo de Juboso, hein. Olha lá.']];
  const INTRO2 = [['', 'Na véspera do grande dia, Josefa estava no ninho, chocando. Quem respondeu foi Cidinha, a maior fofoqueira da rua.'], ['Cidinha', 'O Dilermano acabou de dizer: pra cabelo ruim não ter erro, o segredo é babosa. Passa no cabelo e deixa quarar no sol. Fica um espelho.']];
  const BAB = ['espremer a babosa na cabeça', 'esfregar com gosto', 'deixar quarar no sol'];
  const ESPELHO = [['', 'Amanheceu o dia da foto. O menino pulou da cama e correu para o espelho do guarda-roupa. O grito ficou preso na garganta.'], ['', 'O cabelo estava chupado, oleoso, grudado no crânio. Parecia que uma vaca tinha passado a língua. Estava... uma tragédia bíblica.']];
  const T1 = [['Cidinha', 'Iih! Olha o cabelo dele! Derreteu!'], ['Josefa', 'Menino! O que aconteceu com você? Você está a cara do Juboso!'], ['Natório', 'Quem é Juboso?']];
  const T2 = [['Josefa', 'O frango da chocadeira! Fugiu da granja e foi criado por uma vaca no Buracão. A vaca lambia ele todo dia. Ficou com as penas grudadas pra sempre.'], ['', 'O menino sentiu o frio na espinha. Faltava uma hora para a escola.'], ['Josefa', 'Cidinha é uma terrorista. Eram vinte gotas em um litro d\'água, não a folha inteira na cabeça! Mas agora... rápido! As galinhas!']];
  const BICA = [['Josefa', 'Na bica! Agora!'], ['', 'A água era fria, de doer o dente, mas ele não reclamou. As galinhas bicavam o sabão e esfregavam na cabeça dele.']];
  const ORD = ['Mais força na nuca!', 'Tira essa nhaca de planta!', 'Esfrega!'];
  const LIMPO = [['', 'Quando enxaguaram, o cabelo estava seco, esturricado de limpo, parecia palha de milho ao sol. Josefa penteou para trás com a própria unha do pé. Ficou lambido, mas decente.'], ['Josefa', 'Falta o toque final. O casquete.']];
  const XIS = [[0, 'Atenção...'], [.8, 'Olha o passarinho...'], [1.6, 'Um, dois, três...'], [2.4, 'XIS!']];
  const FOTO = [['', 'Ele tirou o boné. O cabelo, domado pelo sabão e moldado pelo casquete, caiu num topete perfeito, uma onda sólida de galã de novela das seis.'], ['', 'O flash estourou. O "click" foi o som da vitória sobre a sabotagem.'], ['', 'Daquele dia em diante, o menino Natório nunca mais quis saber de xampu, creme, babosa ou conselho de vizinha.']];

  G.scenes.fase6 = {
    assets: ['bg_f1_dia', 'bg_f6_bica', 'bg_f6_terreiro', 'bg_f6_escola', 'cena_f6_espelho', 'cena_f6_foto', 'bg_f3_ceu', 'bg_f3_chao', 'casa_rosa', 'casa_amarela', 'casa_azul', 'casa_cinza', 'escola', 'nat_idle', 'nat_walk', 'nat_jump', 'nat_crouch', 'josefa_talk', 'josefa_idle', 'cidinha_walk', 'cidinha_laugh', 'galinha_walk', 'juboso', 'sabao', 'bone', 'varal'],
    enter() {
      this.step = 'card'; this.t = 0; this.scene = 'quintal'; this.who = 'josefa'; this.msg = null; this.pl = this.pr = true;
      this.boy = { x: 296, y: 0, vy: 0, dir: 1, moving: false, anim: 0 };
      this.goo = 0; this.hat = false; this.topete = false; this.on = 0; this.jub = false;
      this.soap = { x: 330, y: -20, vx: -95, vy: 0 }; this.hens = [{ x: 350, dir: -1 }, { x: 366, dir: -1 }, { x: 382, dir: -1 }]; this.got = 0;
      this.cmd = 'l'; this.n = 0; this.foam = 0; this.scrub = 0; this.sd = 0;
      this.cam = 0; this.wind = { ph: 'calm', t: 2.5 }; this.fly = null; this.q = -1.4;
      G.music('dia');
    },
    move(dt, sp, min, max, jump) {
      const b = this.boy, d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
      if (d) { b.dir = d; b.x = Math.max(min, Math.min(max, b.x + d * sp * dt)); b.anim += dt; }
      if (jump && G.A && b.y >= 0) { b.vy = -250; b.y = -1; G.sfx.jump(); }
      this.fall(dt);
    },
    fall(dt) { const b = this.boy; if (b.y < 0) { b.vy += 820 * dt; b.y += b.vy * dt; if (b.y >= 0) { b.y = 0; b.vy = 0; } } },
    next() { return this.goo <= .1 || this.n % 4 === 3 ? 'a' : Math.random() < .5 ? 'l' : 'r'; },
    update(dt) {
      this.t += dt; const b = this.boy;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      const el = G.L && !this.pl, er = G.R && !this.pr; this.pl = G.L; this.pr = G.R;
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) {
            this.step = 'talk';
            G.say(INTRO1, () => { this.who = 'cidinha'; G.say(INTRO2, () => G.fadeTo(() => { this.scene = 'bica'; this.step = 'babosa'; b.x = 150; b.dir = -1; })); });
          } break;
        case 'babosa':
          if (G.A) {
            this.on++; this.goo = this.on / 3; G.sfx.blip(); G.burst(b.x, FL - 104, 6, ['#a9c94a', '#e6f5a8'], { up: 40, life: .5 });
            if (this.on >= 3) {
              this.step = 'wait';
              G.fadeTo(() => {
                this.scene = 'espelho'; G.sfx.bad();
                G.say(ESPELHO, () => G.fadeTo(() => {
                  this.scene = 'terreiro'; b.x = 150; b.dir = 1;
                  G.say(T1, () => { this.jub = true; G.say(T2, () => { this.jub = false; this.step = 'sabao'; this.t = 0; G.music('horta'); G.sfx.cluck(); }); });
                }));
              });
            }
          } break;
        case 'sabao': {
          const s = this.soap; this.move(dt, 125, 60, 440);
          s.vy += 600 * dt; s.y += s.vy * dt; s.x += s.vx * dt;
          if (s.y >= 0) { s.y = 0; s.vy = -(150 + Math.random() * 90); G.tone(500, .04, 'square', .03, 0, 300); const d = (Math.random() < .3 ? -1 : 1) * (s.vx < 0 ? -1 : 1); s.vx = d * Math.max(90, Math.abs(s.vx) * .7); }
          if (s.x < 70) { s.x = 70; s.vx = Math.abs(s.vx); } else if (s.x > 440) { s.x = 440; s.vx = -Math.abs(s.vx); }
          this.hens.forEach((h, i) => { const tx = s.x - (s.vx < 0 ? -1 : 1) * (18 + i * 16), dx = tx - h.x; if (Math.abs(dx) > 1) h.dir = dx > 0 ? 1 : -1; h.x += Math.max(-105 * dt, Math.min(105 * dt, dx)); });
          if (G.A) {
            if (Math.abs(s.x - b.x) < 24) {
              this.got++; G.sfx.pick(); G.burst(s.x, FL - 10 + s.y, 8, ['#fbf6ec', '#f7dfa3'], { up: 50, life: .4 });
              if (this.got >= 3) {
                this.step = 'wait'; G.sfx.win();
                G.fadeTo(() => { this.scene = 'bica'; this.step = 'talk'; b.x = 246; b.dir = 1; b.moving = false; G.say(BICA, () => { this.step = 'lava'; this.t = 0; this.cmd = this.next(); }); });
              } else { s.vx = (b.x < 250 ? 1 : -1) * 190; s.vy = -260; s.y = -28; this.msg = { s: 'Escorregou da mão! Pegue de novo', t: 1.6 }; }
            } else G.tone(220, .08, 'triangle', .04, 0, 120);
          } break;
        }
        case 'lava': {
          const k = el ? 'l' : er ? 'r' : G.A ? 'a' : null;
          this.goo = Math.min(1, this.goo + .015 * dt); this.scrub = Math.max(0, this.scrub - dt);
          if (k && k === this.cmd) {
            this.n++; this.goo -= .09; this.scrub = .25; this.sd = k === 'l' ? -1 : k === 'r' ? 1 : 0;
            if (k === 'a') { this.foam = 0; G.sfx.salt(); G.burst(b.x, FL - 70, 14, ['#8fc8f0', '#d6ecfa'], { up: 70, life: .5 }); }
            else { this.foam = Math.min(1, this.foam + .34); G.sfx.star(this.n); G.burst(b.x, FL - 76, 6, ['#fbf6ec', '#e8f4ff'], { up: 40, g: -30, life: .7 }); }
            if (this.goo <= 0) {
              this.goo = 0; this.foam = 0; this.step = 'talk'; this.msg = null; G.sfx.win(); b.x = 236;
              G.say(LIMPO, () => { this.step = 'bone'; this.t = 0; });
            } else this.cmd = this.next();
          } else if (k) { G.sfx.cluck(); this.msg = { s: 'Aí não! Olhe a ordem da Josefa', t: 1.2 }; }
          break;
        }
        case 'bone':
          this.move(dt, 110, 60, 440, true);
          if (Math.abs(b.x - VX) < 14 && b.y < -8) { this.hat = true; this.step = 'pegou'; b.moving = false; G.sfx.pick(); G.burst(VX, FL - 118, 10, ['#8a9ad1', '#fbf6ec'], { up: 50, life: .5 }); }
          break;
        case 'pegou':
          this.fall(dt);
          if (b.y >= 0) {
            this.step = 'talk';
            G.say([['Josefa', 'Sabão de coco e casquete: a única cura para a maldição do Juboso. O sabão tirou o óleo, o boné faz a forma. Só tire na hora do "Xis". Vá!']],
              () => G.fadeTo(() => { this.scene = 'rua'; this.step = 'vento'; this.t = 0; b.x = 60; b.dir = 1; this.cam = 0; G.music('rua'); }));
          } break;
        case 'vento': {
          const w = this.wind, hold = G.hold && this.hat, d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
          if (d) { b.dir = d; b.x = Math.max(40, Math.min(END, b.x + d * (hold ? 50 : 125) * dt)); b.anim += dt * (hold ? .5 : 1); }
          w.t -= dt;
          if (w.ph === 'calm' && w.t <= 0) { w.ph = 'warn'; w.t = 1; this.msg = { s: 'Lá vem o vento! Segure o boné', t: 1 }; G.tone(300, .9, 'sine', .03, 0, 600); }
          else if (w.ph === 'warn' && w.t <= 0) { w.ph = 'blow'; w.t = 1.5; G.sfx.puff(); }
          else if (w.ph === 'blow') {
            if (w.t <= 0) { w.ph = 'calm'; w.t = 2.4 + Math.random() * 1.4; }
            else if (this.hat && !G.hold && w.t < 1.3) { this.hat = false; this.fly = { x: b.x, y: -78, vx: -170, vy: -90 }; G.sfx.bad(); this.msg = { s: 'O vento levou o boné! Volte para buscar', t: 2.4 }; }
          }
          const f = this.fly;
          if (f) {
            if (f.y < 0) { f.vy += 300 * dt; f.y += f.vy * dt; f.x = Math.max(30, f.x + f.vx * dt); if (f.y >= 0) f.y = 0; }
            else if (Math.abs(f.x - b.x) < 14) { this.hat = true; this.fly = null; G.sfx.pick(); this.msg = null; }
          }
          const c = Math.max(0, Math.min(WORLD - 480, b.x - 190)); if (G.scroll) G.scroll(c - this.cam); this.cam = c;
          if (b.x >= END - 1 && this.hat) {
            this.step = 'wait'; b.moving = false; this.msg = null;
            G.fadeTo(() => {
              this.scene = 'escola'; b.x = 204; b.dir = -1; G.music('none');
              G.say([['', 'A sala estava cheia, cheiro de talco e laquê. Quando chegou sua vez, foi para o banquinho, na frente do pano azul que imitava um céu sem nuvens.']], () => { this.step = 'xis'; this.q = -1.2; });
            });
          } break;
        }
        case 'xis': {
          const q0 = this.q; this.q += dt;
          XIS.forEach((x, i) => { if (q0 < x[0] && this.q >= x[0]) G.tone(i === 3 ? 880 : 440, i === 3 ? .3 : .1, 'square', .04); });
          if (G.A && this.q >= 0) {
            if (this.q >= 2.4) {
              this.step = 'pose'; this.t = 0; this.hat = false; this.topete = true; this.msg = null; G.flash(1.2); G.tone(1800, .04, 'square', .08); G.sfx.win();
              G.burst(b.x, FL - 118, 18, ['#fbf6ec', '#f2c45a'], { up: 80, spread: 90, life: .9 });
            } else { this.q = -1.6; G.sfx.bad(); this.msg = { s: 'Cedo demais! Só tire o boné na hora do "Xis"', t: 1.6 }; }
          } else if (this.q > 3.3) { this.q = -1.6; G.sfx.cluck(); this.msg = { s: 'Passou da hora! Vamos de novo', t: 1.6 }; }
          break;
        }
        case 'pose':
          if (this.t > 1.6) { this.step = 'wait'; G.fadeTo(() => { this.scene = 'foto'; G.music('varanda'); G.say(FOTO, () => G.go('varanda6')); }); }
          break;
      }
    },
    head(x, top, dir) {
      x = Math.round(x); top = Math.round(top);
      if (this.goo > .05) {
        const a = Math.min(1, this.goo);
        g.fillStyle = '#a9c94a'; g.fillRect(x - 6, top + 1, 12, 2 + Math.round(a * 3)); g.fillRect(x - 7, top + 3, 1, 2 + Math.round(a * 4)); g.fillRect(x + 6, top + 3, 1, 1 + Math.round(a * 3));
        g.fillStyle = '#e6f5a8'; g.fillRect(x - 3, top + 2, 4, 1);
      }
      if (this.foam > 0) { g.fillStyle = '#fbf6ec'; for (let i = 0; i < Math.round(this.foam * 7); i++) g.fillRect(x - 9 + (i * 5) % 17, top - 3 + (i * 3) % 7, 4, 4); }
      if (this.hat) G.spr('bone', 0, x + dir, top + 9, dir > 0);
      if (this.topete && G.t % .5 < .3) { g.fillStyle = '#fbf6ec'; g.fillRect(x - 1, top - 8, 3, 1); g.fillRect(x, top - 9, 1, 3); g.fillRect(x + 8, top - 2, 3, 1); g.fillRect(x + 9, top - 3, 1, 3); }
    },
    drawBoy(bx, fy, k) { G.zoom(k || K, bx, fy, () => this.boy1(bx, fy)); },
    boy1(bx, fy) {
      const b = this.boy, fl = b.dir < 0; let h = 64;
      if (b.y < 0) { G.spr('nat_jump', b.vy < 0 ? 0 : 1, bx, fy + b.y, fl); h = 58; }
      else if (b.moving) G.spr('nat_walk', b.anim * 12, bx, fy, fl);
      else G.spr('nat_idle', G.t * 2, bx, fy, fl);
      this.head(bx, fy + b.y - h, b.dir);
    },
    key(x, w, on, kind) {
      const y = 62 - (on ? Math.round(Math.abs(Math.sin(G.t * 8)) * 2) : 0);
      G.panel(x, y, w, 22, on ? '#f2c45a' : '#cfc5b3');
      if (kind === 'a') { G.txt(G.touch ? 'TOQUE' : 'ESPAÇO', x + w / 2, y + 6, { size: 9, bold: true, align: 'center', color: INK, outline: null }); return; }
      g.fillStyle = INK; const cx = x + (w >> 1), cy = y + 11;
      for (let i = 0; i < 5; i++) g.fillRect(kind === 'l' ? cx - 5 + i : cx + 4 - i, cy - i, 1, i * 2 + 1);
      g.fillRect(kind === 'l' ? cx : cx - 5, cy - 1, 6, 3);
    },
    draw() {
      const b = this.boy, st = this.step, A = G.aName(), sc = this.scene;
      if (sc === 'espelho') { G.bg('cena_f6_espelho'); return; }
      if (sc === 'foto') { G.bg('cena_f6_foto'); return; }
      if (sc === 'quintal') {
        G.bg('bg_f1_dia'); G.spr('nat_idle', G.t * 2, 292, 212, false, null, null, K);
        if (this.who === 'josefa') G.spr('josefa_talk', 0, 352, 212, true, null, null, K); else G.spr('cidinha_walk', G.t * 3, 352, 212, true, null, null, K);
        if (st === 'card') { g.fillStyle = 'rgba(43,31,26,.85)'; g.fillRect(0, 96, 480, 62); G.txt('FASE 6', 240, 104, { size: 10, align: 'center', color: '#f2c45a', outline: null }); G.txt('Operação Sabão de Coco', 240, 118, { size: 24, bold: true, align: 'center', outline: null }); }
        return;
      }
      if (sc === 'terreiro') {
        G.bg('bg_f6_terreiro'); G.spr('josefa_talk', 0, 318, FL + 2, true, null, null, K);
        if (st === 'sabao') {
          const s = this.soap; G.spr('cidinha_walk', G.t * 2, 452, FL + 2, true, null, null, K);
          for (const h of this.hens) G.spr('galinha_walk', G.t * 9, h.x, FL + 2, h.dir < 0, null, null, K);
          G.spr('sabao', 0, s.x, FL + 2 + s.y, false, null, null, K);
          this.drawBoy(b.x, FL + 2);
          G.txt('Sabão: ' + this.got + ' de 3', 10, 30, { size: 9 });
          if (this.msg) G.hint(this.msg.s); else G.hint('Pegue o sabão que as galinhas trouxeram! As setas andam e ' + A + ' agarra');
        } else {
          G.spr('cidinha_laugh', 0, 214, FL + 2 - Math.abs(Math.sin(G.t * 9)) * 2, false, null, null, K); this.drawBoy(b.x, FL + 2);
          if (this.jub) {
            g.fillStyle = INK; g.fillRect(172, 130, 8, 8); g.fillRect(182, 116, 11, 11); g.fillStyle = '#fbf6ec'; g.fillRect(174, 132, 4, 4); g.fillRect(184, 118, 7, 7);
            G.panel(196, 72, 70, 62); G.spr('juboso', 0, 231, 129); G.txt('Juboso', 231, 76, { size: 8, bold: true, align: 'center', color: INK, outline: null });
          }
        }
        return;
      }
      if (sc === 'bica') {
        G.bg('bg_f6_bica');
        if (st === 'bone' || st === 'pegou' || (st === 'talk' && this.goo <= 0)) { G.zoom(KB, VX, FL + 2, () => { G.spr('varal', 0, VX, FL + 2); if (!this.hat) G.spr('bone', 0, VX, FL - 63); }); }
        if (st === 'lava') {
          g.fillStyle = 'rgba(143,200,240,.85)'; g.fillRect(244, 104, 3, FL - 75 - 104 + 4);
          G.spr('josefa_talk', 0, 206, 129, false, null, null, KJ); G.bubble(ORD[this.n % 3], 206, 86);
          G.spr('galinha_walk', G.t * 10, 196, FL + 2 - Math.abs(Math.sin(G.t * 12)) * 2, false, null, null, KJ); G.spr('galinha_walk', G.t * 10 + 1, 296, FL + 2 - Math.abs(Math.cos(G.t * 12)) * 2, true, null, null, KJ);
          const bx = b.x + (this.scrub > 0 ? this.sd * 2 : 0); G.zoom(KB, bx, FL + 2, () => { G.spr('nat_crouch', 0, bx, FL + 2); this.head(bx, FL + 2 - 44, 1); });
          G.spr('juboso', 0, 28, 64); G.txt('Maldição do Juboso', 50, 30, { size: 8 }); G.panel(50, 42, 104, 9); g.fillStyle = '#a9c94a'; g.fillRect(52, 44, Math.round(100 * Math.max(0, this.goo)), 5);
          this.key(292, 28, this.cmd === 'l', 'l'); this.key(324, 28, this.cmd === 'r', 'r'); this.key(356, 62, this.cmd === 'a', 'a');
          G.txt(this.cmd === 'a' ? 'Enxágua!' : 'Esfrega!', 355, 46, { size: 11, bold: true, align: 'center', color: '#f2c45a' });
          G.hint(this.msg ? this.msg.s : 'Aperte a tecla acesa: as setas esfregam e ' + A + ' enxágua');
          return;
        }
        if (st === 'talk' && this.goo > 0 && this.on >= 3) { G.spr('josefa_talk', 0, 206, 129, false, null, null, KJ); G.zoom(KB, b.x, FL + 2, () => { G.spr('nat_crouch', 0, b.x, FL + 2); this.head(b.x, FL + 2 - 44, 1); }); return; }
        if (st !== 'babosa' && st !== 'wait') G.spr('josefa_talk', 0, 206, 129, false, null, null, KJ);
        this.drawBoy(b.x, FL + 2, KB);
        if (st === 'babosa') G.hint('Aperte ' + A + ' para ' + BAB[Math.min(2, this.on)]);
        else if (st === 'bone') { G.arrow(VX, FL - 134); G.hint('O casquete está no varal! Vá até lá e pule com ' + A); }
        return;
      }
      if (sc === 'rua') {
        const cam = Math.round(this.cam), w = this.wind, f = this.fly, bx = b.x - cam;
        const so = -(Math.round(cam * .15) % 480); G.draw('bg_f3_ceu', so, 0); G.draw('bg_f3_ceu', so + 480, 0);
        for (let x = -(cam % 240); x < 480; x += 240) G.draw('bg_f3_chao', x, 206);
        for (const h of HOUSES) G.spr(h[0], 0, h[1] - cam, 212, false, null, null, HK[h[0]]);
        if (f) { G.spr('bone', 0, f.x - cam, SY + 2 + f.y, false, null, null, K); if (f.y >= 0) G.arrow(f.x - cam, SY - 26); }
        this.drawBoy(bx, SY + 2);
        if (w.ph !== 'calm') { g.fillStyle = w.ph === 'blow' ? 'rgba(251,246,236,.8)' : 'rgba(251,246,236,.3)'; for (let k = 0; k < 12; k++) { const x = 500 - ((G.t * (300 + k * 23) + k * 97) % 560); g.fillRect(Math.round(x), 70 + k * 13, 26, 1); } }
        if (this.hat && G.hold) G.txt('segurando!', bx, SY - 98, { size: 8, align: 'center', color: '#f2c45a' });
        if (st === 'vento') {
          if (this.msg) G.hint(this.msg.s); else if (!this.hat) G.hint('Volte e pegue o boné!');
          else G.hint('Corra para a escola! Quando ventar, segure ' + A + ' para não perder o boné');
        }
        return;
      }
      // escola
      G.bg('bg_f6_escola'); this.drawBoy(b.x, 220, KE);
      if (st === 'xis') {
        let wd = null; for (const x of XIS) if (this.q >= x[0]) wd = x;
        if (wd) { const big = wd[0] === 2.4; G.txt(wd[1], 240, big ? 26 : 32, { size: big ? 30 : 16, bold: true, align: 'center', color: big ? '#f2c45a' : '#fbf6ec' }); }
        G.hint(this.msg ? this.msg.s : 'Tire o boné só na hora do "Xis": aperte ' + A);
      }
    }
  };

  G.scenes.varanda6 = G.fim(6, {
    bg: 'cena_fim6_moldura', mem: 'o sabão de coco', after: 'Estante completa!', next: 'final',
    lines: [['', 'E hoje, quando o Vovô Natório entra no banho e esfrega o sabão de coco na cabeça branca, ele ainda sorri para o espelho embaçado.'], ['', 'A foto, na moldura da sala, não deixa mentir: sério, impecável, e com o cabelo mais bonito que o primeiro ano já viu.'], ['', 'Por isso no banheiro do Vovô Natório não entra moda nem invenção: lá mora, desde o tempo de menino, o mesmo sabão de coco. Nunca prometeu nada. Nunca falhou.']]
  });
})();
