(function () {
  'use strict';
  const G = window.G, g = G.g, GY = 222, DOOR = 346, ROOTS = [150, 252], DAY = 10, BASK = [385, 238], DOORP = [36, 250], FL = 252, PERCH = [346, 136], NRATS = 7, INK = '#2b1f1a', K = G.TAM, QB = 2.2, QA = 1.75, QG = 1.95; // no quarto a cena é de perto: menino, adultas e galinha
  const ON = ['fazer um furinho no ovo grande', 'chupar o líquido de dentro', 'guardar a casca oca, leve como mentira'];
  const DIA = ['Ficou ali por horas.', 'Depois por dias.', 'Dormia sentado, a cabeça tombada, a mão da avó na sua.'];
  const SX = 280, OCO = [['Natório', 'Pode escolher o ovo que a senhora quiser, vó!'], ['', 'A avó olhou os dois ovos na mão pequena. Olhou o neto. E escolheu o maior. Quando quebrou a casca na beira do prato, encontrou apenas ar.'], ['Natório', 'Viu só, vó? A senhora quis pegar o maior, mas acabou sem nada!'], ['', 'Vó Leodina olhou para o ovo vazio. E caiu na gargalhada.'], ['Vó Leodina', 'Ai, meu fio. Ocê é luz demais.']];
  const JOSEFA = [['', 'A doença chegou sem avisar. O barracão passou a cheirar a remédio e álcool. Numa tarde de céu cinza, o menino sentou-se perto do galinheiro, olhando o nada.'], ['Josefa', 'Tá com cara de quem engoliu pimenta, menino.'], ['Natório', 'Minha avó tá doente, Josefa. Muito doente.'], ['Josefa', 'Vou te contar uma coisa que nunca contei pra ninguém. Botei uma dúzia de ovos e pedi ao galo Carijó que ficasse de olho no ninho. Quando voltei, o ninho tava vazio.'], ['Josefa', 'Sua avó pediu pra ocê segurar a mão dela? Então segura. Segura e não solta. Porque quem a gente ama pode sumir que nem ovo de ninho. E quando some, não volta.'], ['', 'O menino correu.']];
  const BANDO = [['', 'Dormia sentado, a cabeça tombada, a mão da avó na sua. Até que, numa tarde, os ratos voltaram. E não era um só.'], ['Josefa', 'É rato demais pra um bico só! Me ajuda, menino!'], ['Natório', 'Não posso, Josefa. Não vou soltar.'], ['Vó Leodina', 'Ocê é luz demais pra ver o escuro que vem. Vai, meu fio.'], ['', 'O menino soltou a mão da avó, só um instantinho, e pegou a vassoura atrás da porta.']];

  G.scenes.fase5 = {
    assets: ['bg_f5_parreira', 'bg_f1_dia', 'cena_f5_ovo_oco', 'cena_f5_vigilia', 'cena_f5_quarto', 'josefa_idle', 'josefa_walk', 'josefa_flap', 'josefa_peck', 'ovo', 'nat_idle', 'nat_walk', 'nat_run', 'nat_carry', 'nat_jump', 'nat_cry', 'nat_sentado', 'nat_vassoura', 'vassoura', 'rato', 'corina_look', 'almerinda', 'josefa_talk', 'galinha_walk', 'cesta', 'ovo_rachado', 'raiz'],
    enter() {
      this.step = 'card'; this.t = 0; this.scene = 'parreira'; this.msg = null; this.run = false; this.night = false;
      this.boy = { x: 74, y: 0, vy: 0, dir: 1, moving: false, anim: 0, stun: 0 };
      this.eggs = 6; this.sway = 0; this.hens = []; this.ht = 2.5; this.broken = []; this.rin = {}; this.on = 0;
      this.warm = .5; this.prog = 0; this.pl = this.pr = true; this.tia = null; this.fight = false;
      this.rats = []; this.rt = 3; this.jo = { x: PERCH[0], y: PERCH[1], st: 'perch', t: 0, dir: -1, cd: 0 }; this.paint = false; this.eggsV = 6; this.call = 0; this.hits = 0; this.sw = 0; this.side = 0;
      G.music('dia');
    },
    walk(dt, sp) {
      const b = this.boy;
      if (b.stun > 0) { b.stun -= dt; b.moving = false; }
      else {
        const d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
        if (d) { b.dir = d; b.x = Math.max(60, Math.min(DOOR, b.x + d * sp * dt)); b.anim += dt; }
        if (G.A && b.y >= 0) { b.vy = -250; b.y = -1; G.sfx.jump(); }
      }
      if (b.y < 0 || b.vy < 0) { b.vy += 820 * dt; b.y += b.vy * dt; if (b.y >= 0) { b.y = 0; b.vy = 0; if (!this.run) this.sway = Math.min(1.2, this.sway + .22); } }
    },
    drop() {
      const b = this.boy; this.eggs--; this.sway = .25; this.broken.push(b.x + b.dir * 14);
      G.tone(500, .1, 'square', .05, 0, 150); G.sfx.salt(); G.shake(.15); this.msg = { s: 'Ih! Quebrou um ovo', t: 1.4 };
      if (this.eggs <= 0) { this.eggs = 6; this.broken = []; this.hens = []; this.sway = 0; b.x = 74; G.sfx.bad(); this.msg = { s: 'Dona Corina: "Ô, menino! Volta aqui e leva outros."', t: 2.8 }; }
    },
    trip() { this.boy.stun = .5; G.sfx.thud(); if (this.run) this.msg = { s: 'Tropeçou!', t: 1 }; else this.drop(); },
    hazards(dt) {
      const b = this.boy;
      if ((this.ht -= dt) <= 0 && this.hens.length < 2) { this.ht = 3.5 + Math.random() * 2; this.hens.push({ x: 500, t: 0 }); }
      for (const h of this.hens) { h.x -= (this.run ? 70 : 40) * dt; h.t += dt; if (!h.hit && Math.abs(h.x - b.x) < 15 && b.y > -16) { h.hit = true; G.sfx.cluck(); this.trip(); } }
      this.hens = this.hens.filter(h => h.x > -20);
      ROOTS.forEach((rx, i) => { if (Math.abs(b.x - rx) >= 9) this.rin[i] = false; else if (b.y > -8) { if (!this.rin[i]) this.trip(); this.rin[i] = true; } });
    },
    mv(o, tx, ty, d) { const dx = tx - o.x, dy = ty - o.y, L = Math.hypot(dx, dy); if (L <= d) { o.x = tx; o.y = ty; return true; } if (Math.abs(dx) > .5) o.dir = dx > 0 ? 1 : -1; o.x += dx / L * d; o.y += dy / L * d; return false; },
    addRat(sp, right) { const x = right ? 492 : DOORP[0], y = (right ? 250 : DOORP[1]) + Math.random() * 6; this.rats.push({ x, y, hx: x, hy: y, tx: BASK[0] + (right ? 16 : -16), st: 'in', t: 0, dir: right ? -1 : 1, sp }); G.tone(1100, .05, 'square', .03, 0, 1500); },
    shoo(r) { r.st = 'flee'; G.sfx.puff(); G.burst(r.x, r.y - 6, 8, ['#fbf6ec', '#f2c45a'], { up: 50, life: .4 }); },
    ratsUpd(dt) {
      for (const r of this.rats) {
        r.t += dt;
        if (r.st === 'in') {
          if (this.mv(r, r.tx, BASK[1] + 10, r.sp * dt)) { if (this.eggsV > 1) { this.eggsV--; r.egg = true; this.msg = { s: 'Um rato levou um ovo da vovó!', t: 1.8 }; G.tone(300, .15, 'square', .05, 0, 160); } r.st = 'flee'; }
        } else { r.ft = (r.ft || 0) + dt; if (r.ft > .25 && this.mv(r, r.hx, r.hy, 140 * dt)) r.dead = true; }
      }
      this.rats = this.rats.filter(r => !r.dead);
    },
    josefa(dt) {
      const jo = this.jo; jo.t += dt; jo.cd = Math.max(0, jo.cd - dt); jo.moving = false;
      const peck = r => { jo.st = 'peck'; jo.pt = .4; jo.dir = -r.dir; this.shoo(r); G.sfx.cluck(); };
      if (jo.st === 'down') { const r = jo.tg; if (!r || r.dead || r.st !== 'in') jo.st = 'up'; else if (this.mv(jo, r.x + r.dir * 14, r.y, 190 * dt)) peck(r); }
      else if (jo.st === 'peck') { if ((jo.pt -= dt) <= 0) jo.st = this.fight ? 'floor' : 'up'; }
      else if (jo.st === 'up') { if (this.mv(jo, PERCH[0], PERCH[1], 150 * dt)) { jo.st = 'perch'; jo.dir = -1; } }
      else if (jo.st === 'floor') {
        const r = this.rats.filter(r => r.st === 'in').sort((a, c) => Math.abs(a.x - jo.x) - Math.abs(c.x - jo.x))[0];
        if (r) { jo.moving = true; if ((this.mv(jo, r.x + r.dir * 14, FL, 52 * dt) || Math.abs(jo.x - r.x) < 18) && jo.cd <= 0) { jo.cd = 2.6; this.hits++; peck(r); } }
        else if (!this.mv(jo, 200, FL, 52 * dt)) jo.moving = true;
      }
    },
    update(dt) {
      this.t += dt; const b = this.boy;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) { this.step = 'talk'; G.say([['Dona Corina', 'Leva esses ovos pra sua avó. E não vai correndo, que ovo não dá em árvore, menino!']], () => { this.step = 'cesta'; this.t = 0; }); }
          break;
        case 'cesta':
          this.walk(dt, 62); this.hazards(dt);
          this.sway = Math.max(0, this.sway + (b.moving && b.y >= 0 && b.stun <= 0 ? .55 : -.9) * dt);
          if (this.sway >= 1) this.drop();
          if (b.x >= DOOR - 2 && b.y >= 0) { b.moving = false; this.step = 'ovo'; this.hens = []; this.msg = null; G.sfx.pick(); }
          break;
        case 'ovo':
          if (G.A) {
            this.on++; G.sfx.blip(); G.burst(b.x + 20, GY - 32, 5, ['#fbf6ec', '#f7dfa3'], { up: 40, life: .4 });
            if (this.on >= 3) {
              this.step = 'wait';
              G.fadeTo(() => {
                this.scene = 'oco';
                G.say(OCO, () => G.fadeTo(() => {
                  this.scene = 'quintal'; G.music('noite');
                  G.say(JOSEFA, () => G.fadeTo(() => { this.scene = 'parreira'; this.step = 'corre'; this.run = true; this.t = 0; b.x = 74; b.dir = 1; this.hens = []; this.ht = 1; this.broken = []; this.rin = {}; G.music('horta'); }));
                }));
              });
            }
          } break;
        case 'corre':
          this.walk(dt, 150); this.hazards(dt);
          if (b.x >= DOOR - 2 && b.y >= 0) {
            this.step = 'wait';
            G.fadeTo(() => {
              this.scene = 'vigilia'; this.paint = true; G.music('noite');
              G.say([['', 'A avó estava deitada. Parecia menor sob o lençol. Mas quando viu o neto, o rosto iluminou-se.'], ['Vó Leodina', 'Ô, meu fio. Ocê veio.'], ['Natório', 'Vim, vó. E não vou sair.'], ['Josefa', 'Pode segurar, menino. Eu fico de guarda: rato que vier atrás dos ovos da sua avó, eu bico.']], () => G.fadeTo(() => { this.paint = false; this.step = 'vigia'; this.t = 0; this.msg = { s: DIA[0], t: 3.2 }; }));
            });
          } break;
        case 'vigia': {
          const hold = G.hold, pk = (G.L && !this.pl) || (G.R && !this.pr), jo = this.jo; this.pl = G.L; this.pr = G.R;
          this.warm = Math.max(0, Math.min(1, this.warm + (hold ? .5 : -.35) * dt)); this.call = Math.max(0, this.call - dt);
          if (hold && this.warm > .15) {
            const d0 = Math.floor(this.prog / DAY); this.prog += dt; const d1 = Math.floor(this.prog / DAY);
            if (d1 !== d0 && d1 < 2) { this.msg = { s: DIA[d1], t: 3.4 }; G.sfx.star(d1 + 2); }
            if (Math.random() < dt * 1.3) G.burst(268, 200, 1, ['#d8432f', '#f0a8a8'], { up: 22, g: -10, life: .8, spread: 16 });
          }
          if (!this.rats.length && (this.rt -= dt) <= 0) { this.rt = 1.5 + Math.random(); this.addRat(this.prog >= DAY ? 52 : 42); }
          this.ratsUpd(dt);
          if (pk && this.call <= 0) { this.call = .8; G.sfx.cluck(); const r = this.rats.find(r => r.st === 'in'); if (r && jo.st === 'perch') { jo.st = 'down'; jo.tg = r; } }
          this.josefa(dt);
          if (this.prog >= DAY * 2) {
            this.step = 'talk'; this.msg = null; this.call = 0; jo.st = 'perch'; jo.x = PERCH[0]; jo.y = PERCH[1]; jo.dir = -1;
            this.rats = []; [[70, 248], [96, 253], [48, 255]].forEach(p => this.rats.push({ x: p[0], y: p[1], hx: DOORP[0], hy: DOORP[1], tx: BASK[0] - 16, st: 'in', t: p[0], dir: 1, sp: 0 }));
            G.tone(1100, .05, 'square', .03, 0, 1500); G.tone(1300, .05, 'square', .03, .12, 1700);
            G.say(BANDO, () => G.fadeTo(() => { this.fight = true; this.step = 'vassoura'; this.t = 0; this.rt = 1.2; b.x = 300; b.y = 0; b.dir = -1; b.moving = false; jo.st = 'floor'; jo.x = 200; jo.y = FL; this.rats.forEach(r => { r.sp = 40; }); G.music('horta'); }));
          } break;
        }
        case 'vassoura': {
          const d = (G.R ? 1 : 0) - (G.L ? 1 : 0), jo = this.jo; this.sw = Math.max(0, this.sw - dt); b.moving = d !== 0 && this.sw <= 0;
          if (b.moving) { b.dir = d; b.x = Math.max(70, Math.min(452, b.x + d * 125 * dt)); b.anim += dt; }
          if (G.A && this.sw <= 0) {
            this.sw = .28; let hit = 0;
            for (const r of this.rats) if (r.st === 'in' && Math.abs(r.x - (b.x + b.dir * 42)) < 40) { this.shoo(r); hit++; }
            if (hit) { this.hits += hit; G.sfx.thud(); G.shake(.1); } else G.tone(220, .08, 'triangle', .04, 0, 120);
          }
          if ((this.rt -= dt) <= 0 && this.rats.filter(r => r.st === 'in').length < 3) { this.rt = 1.3 + Math.random() * .6; this.addRat(34 + Math.random() * 8, (this.side++) % 2 === 1); }
          this.ratsUpd(dt); this.josefa(dt);
          if (this.hits >= NRATS) {
            this.step = 'talk'; this.msg = null; this.sw = 0; b.moving = false; G.sfx.star(4);
            for (const r of this.rats) G.burst(r.x, r.y - 6, 6, ['#fbf6ec', '#f2c45a'], { up: 50, life: .4 });
            this.rats = []; jo.st = 'idle';
            G.say([['', 'O último rato sumiu pela porta. O menino riu, a vassoura no ombro, e a Josefa estufou o peito.'], ['Natório', 'Viu só, vó? Não sobrou nem um!'], ['', 'A avó não respondeu.']], () => { this.step = 'chegam'; this.tia = { x: 400, a: 0 }; jo.st = 'up'; G.music('none'); G.tone(320, .5, 'sawtooth', .03, 0, 190); });
          } break;
        }
        case 'chegam': {
          const tx = Math.min(290, b.x); b.moving = Math.abs(b.x - tx) > 1; if (b.moving) { b.x = Math.max(tx, b.x - 80 * dt); b.anim += dt; b.dir = -1; } else b.dir = 1;
          this.josefa(dt); if (this.tia.x > 346) { this.tia.x -= 50 * dt; this.tia.a += dt; }
          if (this.tia.x <= 346 && !b.moving) {
            this.step = 'wait';
            G.say([['', 'A porta rangeu. Tia Almerinda entrou com Dona Corina logo atrás. As duas irmãs olharam para a cama, e o silêncio disse tudo.'], ['Tia Almerinda', 'Vem comigo, meu filho.'], ['Natório', 'Não!'], ['Tia Almerinda', 'Vem, benzinho.']], () => G.fadeTo(() => {
              this.scene = 'fora'; this.tia = null;
              G.say([['', 'Tia Almerinda levou o menino para fora e o segurou contra o peito. Depois, um salmo. E então o Salve-Rainha.'], ['Tia Almerinda', 'Ela foi, meu filho. Foi pro céu.'], ['', 'O menino ficou parado, olhando para as próprias mãos vazias.'], ['Natório', 'Eu soltei.']],
                () => G.fadeTo(() => {
                  this.night = true; G.music('noite');
                  G.say([['Dona Corina', 'Não foi você que soltou, meu filho. Foi Deus que chamou. Quando Deus chama, a gente vai. Não tem escolha.'], ['', 'O menino guardou as palavras, mas não a paz. E o conselho da galinha custosa ficou: não se solta o que se ama.']],
                    () => G.go('varanda5'));
                }));
            }));
          } break;
        }
      }
    },
    draw() {
      const b = this.boy, st = this.step, A = G.aName(), sc = this.scene;
      if (sc === 'oco') { G.bg('cena_f5_ovo_oco'); return; }
      if (sc === 'quintal') {
        G.bg('bg_f1_dia'); G.spr('josefa_talk', 0, 222, 236, false, null, null, K); G.spr('nat_cry', 0, 290, 238, true, null, null, K);
        g.fillStyle = 'rgba(90,95,115,.38)'; g.fillRect(0, 0, 480, 270); return;
      }
      if (sc === 'fora') {
        G.bg('bg_f5_parreira');
        if (this.night) { G.spr('nat_cry', 0, 290, GY + 2, false, null, null, K); G.spr('corina_look', 0, 350, GY + 2, true, null, null, K); }
        else { G.spr('nat_idle', 0, 296, GY + 2, false, null, null, K); G.spr('almerinda', 1, 340, GY + 2, true, null, null, K); }
        g.fillStyle = this.night ? 'rgba(20,25,70,.5)' : 'rgba(120,70,140,.28)'; g.fillRect(0, 0, 480, 270); return;
      }
      if (sc === 'vigilia') { this.drawVigil(); return; }
      // caminho da parreira
      G.bg('bg_f5_parreira');
      ROOTS.forEach(rx => G.spr('raiz', 0, rx, GY + 5));
      for (const x of this.broken) G.spr('ovo_rachado', 0, x, GY + 3);
      if (!this.run) G.spr('corina_look', 0, 28, GY + 2, false, null, null, K);
      for (const h of this.hens) G.spr('galinha_walk', h.t * 8, h.x, GY + 2, true, null, null, K);
      const by = GY + 2 + b.y, fl = b.dir < 0;
      if (this.run) {
        if (b.y < 0) G.spr('nat_jump', b.vy < 0 ? 0 : 1, b.x, by, fl, null, null, K); else if (b.moving) G.spr('nat_run', b.anim * 12, b.x, by, fl, null, null, K); else G.spr('nat_idle', G.t * 2, b.x, by, fl, null, null, K);
      } else G.zoom(K, b.x, by, () => {
        G.spr('nat_carry', b.moving ? b.anim * 7 : 0, b.x, by, fl);
        G.spr('cesta', 0, b.x + b.dir * 17 + Math.sin(G.t * 14) * this.sway * 3, by - 26 - Math.abs(Math.sin(G.t * 14)) * this.sway * 2);
      });
      if (st === 'card') { G.panel(130, 98, 220, 56); G.txt('FASE 5', 240, 104, { size: 10, align: 'center', color: '#b8552f', outline: null }); G.txt('Segura e Não Solta', 240, 118, { size: 24, bold: true, title: true, align: 'center', color: INK, outline: null }); return; }
      if (st === 'cesta' || st === 'corre') G.arrow(DOOR, 92);
      if (st === 'cesta') {
        G.txt('Ovos: ' + this.eggs + ' de 6', 10, 30, { size: 9 }); G.txt('Balanço', 10, 43, { size: 8 }); G.panel(50, 44, 64, 8);
        g.fillStyle = this.sway > .7 ? '#d8432f' : '#f2c45a'; g.fillRect(52, 46, Math.round(60 * Math.min(1, this.sway)), 4);
        if (this.sway > .7) G.bubble('Não vai correndo!', 46, GY - 114);
        if (this.msg) G.hint(this.msg.s); else if (this.t < 9) G.hint('Leve os ovos devagar: ande e pare para a cesta não balançar. ' + A + ' pula');
      } else if (st === 'ovo') G.hint('Hora da graça! Aperte ' + A + ' para ' + ON[Math.min(2, this.on)]);
      else if (st === 'corre') G.hint(this.msg ? this.msg.s : 'Corra até o barracão! ' + A + ' pula');
    },
    rat(r) {
      const fresh = r.st === 'flee' && (r.ft || 0) < .25, fl = r.dir < 0;
      G.spr('rato', fresh ? 4 : r.t * 12, r.x, r.y - (fresh ? 8 : 0), fl, null, null, 2.2);
      if (r.egg) G.spr('ovo', 0, r.x + r.dir * 18, r.y - 3, false, null, null, 1.4);
    },
    drawVigil() {
      const st = this.step, A = G.aName(), b = this.boy, jo = this.jo, fight = this.fight;
      if (this.paint) { G.bg('cena_f5_vigilia'); return; }
      const p = st === 'vigia' ? (this.prog % DAY) / DAY : fight || this.prog >= DAY * 2 ? .48 : 0, night = p >= .55 && p < .9;
      G.bg('cena_f5_quarto');
      const WR = [221, 13, 66, 58];
      if (p >= .4 && p < .55) { g.fillStyle = 'rgba(240,150,60,.55)'; g.fillRect(...WR); }
      else if (night) { g.fillStyle = 'rgba(27,35,80,.88)'; g.fillRect(...WR); g.fillStyle = '#fbf6ec'; [[232, 24], [256, 20], [272, 44], [244, 58]].forEach(s => { if ((G.t * 2 + s[0]) % 3 > .6) g.fillRect(s[0], s[1], 1.2, 1.2); }); }
      else if (p >= .9) { g.fillStyle = 'rgba(240,170,170,.5)'; g.fillRect(...WR); }
      if (!fight) G.spr('vassoura', 0, 440, 208, false, null, null, 1.8);
      if (this.tia) { G.spr('corina_look', 0, 446, 204, true, null, null, QA); G.spr('almerinda', 1, this.tia.x + 44, 214 - (st === 'chegam' && this.tia.x > 346 ? Math.abs(Math.sin(G.t * 9)) * 2 : 0), true, null, null, QA); }
      for (const r of this.rats) this.rat(r);
      const jf = jo.dir < 0;
      if (jo.st === 'down' || jo.st === 'up') G.spr('josefa_flap', G.t * 12, jo.x, jo.y, jf, null, null, QG);
      else if (jo.st === 'peck') { G.spr('josefa_peck', Math.min(2, (.4 - jo.pt) * 9), jo.x, jo.y, jf, null, null, QG); G.txt('bica!', jo.x, jo.y - 62, { size: 11, bold: true, title: true, align: 'center', color: '#f2c45a' }); }
      else if (jo.moving) G.spr('josefa_walk', G.t * 8, jo.x, jo.y, jf, null, null, QG);
      else G.spr('josefa_idle', G.t * 2, jo.x, jo.y, jf, null, null, QG);
      if (fight) {
        const fl = b.dir < 0;
        if (this.sw > 0) G.spr('nat_vassoura', this.sw > .16 ? 0 : 2, b.x, FL + 4, fl, null, null, QB);
        else G.spr('nat_vassoura', 0, b.x, FL + 4 - (b.moving ? Math.abs(Math.sin(b.anim * 12)) * 1.5 : 0), fl, null, null, QB);
      } else {
        G.spr('nat_sentado', night && G.hold ? 1 : 0, SX, 254, true, null, null, 2.8);
        if (this.call > .25) G.bubble('Bica, Josefa!', SX, 112);
      }
      if (night) { g.fillStyle = 'rgba(15,18,50,.36)'; g.fillRect(0, 0, 480, 270); }
      else if (p >= .4 && p < .55 || p >= .9) { g.fillStyle = 'rgba(200,110,40,.1)'; g.fillRect(0, 0, 480, 270); }
      if (night && st === 'vigia' && G.hold) G.txt('z z z', SX + 10, 104 - (G.t * 6 % 8), { size: 10, color: '#8fb8e6' });
      if (st === 'vigia') {
        G.txt('Calor das mãos', 10, 30, { size: 9 }); G.panel(10, 44, 104, 9); g.fillStyle = this.warm > .3 ? '#d8432f' : '#8fb8e6'; g.fillRect(12, 46, Math.round(100 * this.warm), 5);
        G.txt((Math.min(1, Math.floor(this.prog / DAY)) + 1) + 'º dia', 470, 30, { size: 12, bold: true, align: 'right', color: '#f7dfa3' });
        G.txt('Ovos da vovó: ' + this.eggsV, 470, 47, { size: 9, align: 'right' });
        if (!G.hold) G.hint('Segure ' + A + ' apertado para segurar a mão da vó');
        else if (this.rats.some(r => r.st === 'in') && jo.st === 'perch') G.hint('Um rato! Aperte uma seta para mandar a Josefa bicar');
        else if (this.msg) G.hint(this.msg.s);
      } else if (st === 'vassoura') {
        G.txt('Ratos espantados: ' + Math.min(NRATS, this.hits) + ' de ' + NRATS, 10, 30, { size: 9 }); G.txt('Ovos da vovó: ' + this.eggsV, 470, 30, { size: 9, align: 'right' });
        G.hint(this.msg ? this.msg.s : 'Espante os ratos! As setas andam e ' + A + ' bate com a vassoura');
      }
    }
  };

  G.scenes.varanda5 = G.fim(5, {
    bg: 'cena_f5_maos', mem: 'a cestinha de ovos', after: 'A seguir: Operação Sabão de Coco', next: 'fase6',
    lines: [['', 'Os anos passaram. O menino virou homem. Casou com Elena. Mas uma coisa não mudou: quando o Vovô Natório sai na rua, ele segura a mão da esposa. Sempre.'], ['Vovó Elena', 'Eu não vou fugir, Natório.'], ['Vovô Natório', 'Eu sei. Mas não vou soltar.'], ['', 'Por isso o Vovô Natório está sempre de mãos dadas com a Vovó Elena, mesmo depois de quase cinquenta anos de casamento: não se solta o que se ama.']]
  });
})();
