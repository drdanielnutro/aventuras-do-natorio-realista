(function () {
  'use strict';
  const G = window.G, g = G.g, GY = 236, K = G.TAM, BK = 1.2;
  const BUSH = [150, 250, 350], HIDE_X = 440, MARK_X = 300, TOP_X = 320, WALL_Y = 150, PERCH = 80, VINE = 1.62;
  const STARS = [[16, 44], [34, 22], [240, 50], [262, 16], [316, 10], [392, 14], [452, 8]];
  const NIGHT = '#6f80c4';

  G.scenes.fase1 = {
    assets: ['bg_f1_dia', 'bg_f1_noite', 'cena_f1_manha', 'nat_idle', 'nat_walk', 'nat_carry', 'nat_crouch', 'nat_plant', 'nat_pray', 'josefa_idle', 'josefa_walk', 'josefa_flap', 'cidinha_walk', 'cidinha_feathers', 'corina_walk', 'corina_angry', 'moita_azul', 'moita_lilas', 'toco', 'parreira'],
    enter() {
      this.step = 'card'; this.t = 0; this.hearts = 3; this.dusk = 0; this.plant = 0; this.pf = 0; this.lit = 0; this.shout = 0;
      this.msg = null; this.scene = null; this.vine = false; this.planted = false; this.mom = null; this.cid = null;
      this.boy = { x: 50, dir: 1, moving: false, still: 0, hidden: false, carry: null, safeX: 50, anim: 0 };
      this.jos = { x: 268, y: 60, state: 'wait', dir: -1, t: 0, vy: -90 };
      G.music('dia');
    },
    move(dt, sp) {
      const b = this.boy, d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
      if (d) { b.dir = d; b.x = Math.max(16, Math.min(464, b.x + d * sp * dt)); b.anim += dt; b.still = 0; } else b.still += dt;
    },
    momAI(dt) {
      const m = this.mom, b = this.boy; m.t += dt;
      if (m.state === 'walk') {
        m.x += m.dir * 42 * dt;
        if ((m.dir < 0 && m.x <= 62) || (m.dir > 0 && m.x >= 418)) { m.state = 'radio'; m.t = 0; }
        const dx = b.x - m.x, see = !b.hidden && ((dx * m.dir > 0 && Math.abs(dx) < 150) || Math.abs(dx) < 12);
        m.seen = see ? m.seen + dt : 0;
        if (m.seen > .22) { m.state = 'angry'; m.t = 0; m.seen = 0; m.dir = dx < 0 ? -1 : 1; this.hearts--; G.sfx.bad(); G.shake(.3); }
      } else if (m.state === 'radio') { m.seen = 0; if (m.t > 1.4) { m.dir *= -1; m.state = 'walk'; m.t = 0; } }
      else if (m.state === 'angry' && m.t > 1.6) {
        if (this.hearts <= 0) { this.hearts = 3; b.safeX = 50; this.msg = { s: 'Respira fundo e tenta de novo!', t: 2.2 }; }
        b.x = b.safeX; b.still = 1; b.moving = false;
        if (b.safeX < 240) { m.x = 418; m.dir = 1; } else { m.x = 62; m.dir = -1; }
        m.state = 'radio'; m.t = 0;
      }
    },
    update(dt) {
      this.t += dt; const b = this.boy, j = this.jos;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      this.pf = Math.max(0, this.pf - dt); this.shout = Math.max(0, this.shout - dt);
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) {
            this.step = 'queda';
            G.say([['', 'Uma vassourada da Tia Almerinda lançou Josefa por cima do muro de placas de cimento.'], ['Josefa', 'Sou ave de altitude!']], () => { j.state = 'fall'; G.sfx.jump(); });
          } break;
        case 'queda':
          if (j.state === 'fall') {
            j.vy += 420 * dt; j.y += j.vy * dt; j.x -= 16 * dt;
            if (j.y >= GY) { j.y = GY; j.state = 'daze'; G.sfx.thud(); G.sfx.cluck(); G.shake(.25); G.burst(j.x, GY, 12, ['#c4623a', '#d98a3a', '#7a3b22'], { up: 70 }); this.step = 'achar'; }
          } break;
        case 'achar':
          this.move(dt, 70); j.t += dt; j.x += j.dir * 14 * dt; if (j.x < 215) j.dir = 1; if (j.x > 300) j.dir = -1;
          if (Math.abs(b.x - j.x) < 22 && G.A) {
            b.carry = 'josefa'; j.state = 'held'; G.sfx.pick(); G.sfx.cluck(); this.step = 'talk';
            G.say([['Natório', 'Psiu... fica quieta, Josefa. Se a mãe te vê, vira canja.'], ['', 'Leve a Josefa até o esconderijo das hortênsias. Quando a Dona Corina vier olhando, fique parado atrás de uma moita.']],
              () => { this.step = 'esconder'; this.mom = { x: 505, dir: -1, state: 'walk', t: 0, seen: 0 }; });
          } break;
        case 'esconder':
          if (this.mom.state !== 'angry') this.move(dt, 54);
          b.hidden = false; for (const bx of BUSH) if (Math.abs(b.x - bx) <= 13 && b.still > .08) { b.hidden = true; b.safeX = bx; }
          this.momAI(dt);
          if (b.x >= HIDE_X && this.mom.state !== 'angry') { b.carry = null; b.moving = false; j.state = 'hop'; j.t = 0; j.fx = b.x + 12; j.fy = GY - 31; G.sfx.pick(); this.step = 'hop'; }
          break;
        case 'hop': {
          j.t += dt; const k = Math.min(1, j.t / .6);
          j.x = j.fx + (467 - j.fx) * k; j.y = j.fy + (188 - j.fy) * k - Math.sin(k * Math.PI) * 18;
          if (k >= 1) {
            j.state = 'gone'; this.mom = null; G.burst(467, 182, 10, ['#4f8a3c', '#9cc36b', '#7f9be0'], { up: 50 }); G.sfx.cluck(); this.step = 'talk';
            G.say([['', 'Josefa ficou ali, estátua de penas entre as flores azuis. Dona Corina voltou para a cozinha.'], ['Cidinha, do outro lado do muro', 'Bem feito! Aquela metida deve ter virado almoço de raposa!'], ['', 'A tarde caiu. O muro era alto demais. A galinha, pesada demais.'], ['', 'O menino teve uma ideia teimosa: buscar um toco seco de parreira no fundo do quintal, onde o Sr. Eurico guardava as mudas.']],
              () => { this.step = 'toco'; });
          } break;
        }
        case 'toco':
          this.dusk = Math.min(1, this.dusk + dt * .5); this.move(dt, b.carry ? 58 : 72);
          if (!b.carry) { if (Math.abs(b.x - 34) < 18 && G.A) { b.carry = 'toco'; G.sfx.pick(); } }
          else if (Math.abs(b.x - MARK_X) < 14 && G.A) { this.step = 'plantar'; this.plant = 0; this.planted = true; b.x = MARK_X - 20; b.dir = 1; b.carry = null; b.moving = false; G.sfx.thud(); }
          break;
        case 'plantar':
          if (G.A) { this.plant++; this.pf = .12; G.sfx.thud(); G.burst(MARK_X + 4, GY, 4, ['#c4623a', '#7a3b22'], { up: 55 }); }
          if (this.plant >= 8) {
            this.step = 'talk';
            G.say([['Natório', 'Vai crescer, Josefa. Vai virar escada pra você voltar.'], ['', 'Uma parreira leva anos para subir um palmo. O menino não tinha anos; tinha horas.'], ['', 'Naquela noite, o menino Natório não dormiu. Ajoelhou-se e rezou.']],
              () => G.fadeTo(() => { this.step = 'reza'; this.lit = 0; b.x = 270; b.dir = 1; G.music('noite'); }));
          } break;
        case 'reza':
          if (this.lit < 7 && G.A) { const s = STARS[this.lit]; G.sfx.star(this.lit); G.burst(s[0], s[1], 6, ['#fbf6ec', '#f2c45a'], { up: 12, g: 0, life: .5 }); this.lit++; if (this.lit >= 7) this.t = 0; }
          if (this.lit >= 7) {
            if (Math.random() < .5) G.burst(MARK_X + Math.random() * 14 - 3, GY - 8, 1, ['#f2c45a', '#9cc36b', '#fbf6ec'], { up: 60, g: -30, life: .9 });
            if (this.t > 1.8) {
              G.flash(.9); G.sfx.win(); G.music('dia'); this.step = 'talk'; this.scene = 'manha';
              G.say([['', 'Onde ontem havia um toco seco, agora explodia um verde violento. A parreira subiu até transbordar para o outro lado.'], ['', 'Um milagre botânico, silencioso e indiscutível.']],
                () => G.fadeTo(() => {
                  this.scene = null; this.dusk = 0; this.vine = true; this.planted = false; j.state = 'perch'; j.x = TOP_X; j.y = PERCH; b.x = 292; b.dir = 1; b.moving = false;
                  G.say([['Natório', 'Josefa! Você me esperou para se despedir?'], ['Josefa', 'Não, meu filho. Eu só estou esperando a Cidinha passar bem aqui debaixo... porque vou pular em cima dela!']],
                    () => { this.step = 'bomba'; this.cid = { x: 232, dir: 1, state: 'walk', t: 0 }; });
                }));
            }
          } break;
        case 'bomba': {
          const c = this.cid; c.t += dt;
          if (c.state === 'walk') { c.x += c.dir * 52 * dt; if (c.x > 462) c.dir = -1; if (c.x < 228) c.dir = 1; }
          if (j.state === 'perch' && G.A && c.state === 'walk') { j.state = 'dive'; j.t = 0; this.shout = .8; G.sfx.jump(); }
          else if (j.state === 'dive') {
            j.t += dt; const k = Math.min(1, j.t / .5); j.y = PERCH - Math.sin(k * Math.PI) * 16 + k * k * (WALL_Y - PERCH);
            if (k >= 1) {
              if (Math.abs(c.x - TOP_X) < 20) {
                c.state = 'hit'; c.t = 0; j.state = 'gone'; G.sfx.boom(); G.sfx.cluck(); G.shake(.5);
                G.burst(c.x, WALL_Y - 10, 36, ['#d98a3a', '#f2c45a', '#fbf6ec', '#f0a8a8'], { up: 190, spread: 130, g: 170, life: 1.5 });
              } else { j.state = 'miss'; j.t = 0; G.sfx.blip(); this.msg = { s: 'Quase! Espere a Cidinha chegar bem debaixo da Josefa.', t: 2 }; }
            }
          } else if (j.state === 'miss') { j.t += dt; if (j.t > .9) { j.state = 'perch'; j.y = PERCH; } }
          if (c.state === 'hit' && c.t > 2.6) {
            this.step = 'talk'; G.sfx.win();
            G.say([['', 'O grito de Cidinha e o bater de asas subiram juntos, música caótica de uma vingança bem executada.']], () => G.go('varanda1'));
          } break;
        }
      }
    },
    draw() {
      const b = this.boy, j = this.jos, m = this.mom, c = this.cid, st = this.step, A = G.aName();
      if (this.scene === 'manha') { G.bg('cena_f1_manha'); return; }
      const night = st === 'reza', tint = night ? NIGHT : null;
      G.bg(night ? 'bg_f1_noite' : 'bg_f1_dia');
      if (this.dusk > 0 && !night) { g.fillStyle = 'rgba(110,60,150,' + (.3 * this.dusk) + ')'; g.fillRect(0, 0, 480, 270); }
      if (night) STARS.forEach((s, i) => {
        if (i < this.lit) { const p = 1 + ((G.t * 3 + i) % 2 | 0); g.fillStyle = '#fbf6ec'; g.fillRect(s[0] - p - 1, s[1], p * 2 + 3, 1); g.fillRect(s[0], s[1] - p - 1, 1, p * 2 + 3); g.fillStyle = '#f2c45a'; g.fillRect(s[0] - 1, s[1] - 1, 3, 3); }
        else { g.fillStyle = 'rgba(251,246,236,.35)'; g.fillRect(s[0], s[1], 1, 1); }
      });
      if (this.vine) G.spr('parreira', 0, TOP_X, 201, false, null, null, VINE);

      const hb = b.hidden ? BUSH.findIndex(bx => Math.abs(b.x - bx) <= 13) : -1;
      const bush = (i, a) => G.spr(i % 2 ? 'moita_lilas' : 'moita_azul', 0, BUSH[i], GY - 1, false, a, tint, BK);
      BUSH.forEach((bx, i) => { if (i !== hb) bush(i, null); });

      // do outro lado do muro
      if (c) {
        if (c.state === 'walk') { G.spr('cidinha_walk', c.t * 6, c.x, WALL_Y, c.dir < 0, .5, null, K); G.txt('do outro lado do muro', 345, 176, { size: 7, align: 'center', color: '#f7dfa3' }); }
        else { const y = WALL_Y - Math.abs(Math.sin(c.t * 3.2)) * 86 * Math.exp(-c.t * .9); G.spr('cidinha_feathers', 0, c.x, y, false, y > 122 ? .5 : 1, null, K); if (c.t < 2.2) G.txt('BOMBA DE PENAS!', 240, 34, { size: 24, bold: true, align: 'center', color: '#f2c45a' }); }
        if (j.state === 'perch') G.arrow(TOP_X, 208, '#f0a8a8');
      }
      // Josefa solta
      const fl = (G.t * 12 | 0) % 2;
      if (j.state === 'fall' || j.state === 'hop') G.spr('josefa_flap', fl, j.x, j.y, j.state === 'fall', null, null, K);
      else if (j.state === 'daze') G.spr('josefa_walk', j.t * 5, j.x, GY, j.dir < 0, null, null, K);
      else if (j.state === 'perch') G.spr('josefa_idle', G.t * 1.5, j.x, j.y, false, null, null, K);
      else if (j.state === 'dive') G.spr('josefa_flap', fl, j.x, j.y, false, j.y > 114 ? .5 : 1, null, K);
      else if (j.state === 'miss') G.spr('josefa_flap', fl, j.x, WALL_Y, false, .5, null, K);

      // toco e setas
      if (st === 'toco' && !b.carry) { G.spr('toco', 0, 34, GY + 2, false, null, null, K); G.arrow(34, GY - 50); }
      if (st === 'toco' && b.carry) G.arrow(MARK_X, GY - 6);
      if (this.planted) G.spr('toco', 0, MARK_X + 10, GY + 3, false, null, tint, K);
      if (st === 'esconder') G.arrow(467, 162);

      // Dona Corina
      if (m) {
        if (m.state === 'walk') {
          g.fillStyle = 'rgba(255,222,110,' + (m.seen > 0 ? .6 : .4) + ')';
          g.beginPath(); g.moveTo(m.x + m.dir * 10, GY - 96); g.lineTo(m.x + m.dir * 150, GY + 5); g.lineTo(m.x + m.dir * 18, GY + 5); g.closePath(); g.fill();
          g.fillStyle = '#f2c45a'; g.fillRect(Math.min(m.x + m.dir * 18, m.x + m.dir * 150), GY + 4, 132, 3); g.fillStyle = '#2b1f1a'; g.fillRect(Math.round(m.x + m.dir * 150) - 1, GY - 2, 2, 10);
          G.spr('corina_walk', m.t * 4, m.x, GY + 2, m.dir < 0, null, null, K);
          if (m.seen > 0) G.txt('!', m.x, GY - 130, { size: 16, bold: true, align: 'center', color: '#d8432f' });
        } else if (m.state === 'radio') { G.spr('corina_walk', 0, m.x, GY + 2, m.dir < 0, null, null, K); if (G.t % .5 < .3) G.txt('chhh...', m.x, GY - 124, { size: 8, align: 'center', color: '#f7dfa3' }); }
        else { G.spr('corina_angry', 0, m.x, GY + 2, m.dir < 0, null, null, K); G.bubble('Ô menino!', m.x, GY - 114); }
      }
      // Natório
      if (st === 'plantar') G.spr('nat_plant', this.pf > 0 ? 1 : 0, b.x, GY + 3, false, null, null, K);
      else if (night) G.spr('nat_pray', 0, b.x, GY + 3, false, null, tint, K);
      else if (b.hidden) G.spr('nat_crouch', 0, b.x, GY + 3, b.dir < 0, null, null, K);
      else if (b.carry) G.zoom(K, b.x, GY + 2, () => {
        G.spr('nat_carry', b.moving ? b.anim * 7 : 0, b.x, GY + 2, b.dir < 0);
        if (b.carry === 'josefa') G.spr('josefa_idle', 0, b.x + b.dir * 14, GY - 22, b.dir < 0); else G.spr('toco', 0, b.x + b.dir * 16, GY - 18);
      });
      else if (b.moving) G.spr('nat_walk', b.anim * 9, b.x, GY + 2, b.dir < 0, null, null, K);
      else G.spr('nat_idle', G.t * 2, b.x, GY + 2, b.dir < 0, null, null, K);
      if (this.shout > 0) G.bubble('Agora!', b.x, GY - 86);

      // moita do esconderijo na frente
      if (hb >= 0) bush(hb, .8);
      if (b.hidden) G.txt('psiu!', b.x, GY - 88, { size: 8, align: 'center' });

      // avisos
      const near = (x, d) => Math.abs(b.x - x) < d;
      if (st === 'card') { g.fillStyle = 'rgba(43,31,26,.85)'; g.fillRect(0, 96, 480, 62); G.txt('FASE 1', 240, 104, { size: 10, align: 'center', color: '#f2c45a', outline: null }); G.txt('Psiu, Josefa!', 240, 118, { size: 26, bold: true, align: 'center', outline: null }); }
      else if (st === 'achar') G.hint(near(j.x, 22) ? 'Aperte ' + A + ' para pegar a Josefa' : 'Vá até a Josefa');
      else if (st === 'esconder') { G.hearts(this.hearts, 3, 10, 9); if (!this.msg) G.hint(b.hidden ? 'Escondido! Espere a mamãe passar' : 'Leve a Josefa até a seta. Pare atrás de uma moita para se esconder'); }
      else if (st === 'toco') G.hint(!b.carry ? (near(34, 18) ? 'Aperte ' + A + ' para pegar o toco' : 'Busque o toco de parreira no fundo do quintal') : (near(MARK_X, 14) ? 'Aperte ' + A + ' para plantar' : 'Leve o toco até a seta, rente ao muro'));
      else if (st === 'plantar') { G.hint('Aperte ' + A + ' várias vezes para socar a terra'); G.panel(200, 30, 80, 9); g.fillStyle = '#4f8a3c'; g.fillRect(202, 32, Math.round(76 * Math.min(1, this.plant / 8)), 5); }
      else if (st === 'reza' && this.lit < 7) G.hint('Aperte ' + A + ' para rezar');
      else if (st === 'bomba' && c && c.state === 'walk' && !this.msg) G.hint('Aperte ' + A + ' quando a Cidinha passar debaixo da Josefa');
      if (this.msg) G.hint(this.msg.s);
    }
  };

  G.scenes.varanda1 = G.fim(1, {
    bg: 'cena_fim1_poda', mem: 'a tesoura de poda', after: 'A seguir: Guardião da Horta', next: 'fase2',
    lines: [['', 'Julho esfriava as orelhas, e a lua minguante era um risco pálido no céu da tarde. A tesoura de poda parou no ar.'], ['Isabela', 'Por que o senhor poda tanto essa parreira?'], ['Francisco', 'Vô, eu acho que ela já tá quase careca.'], ['Vovô Natório', 'Porque às vezes, para as pessoas voltarem para casa, elas só precisam que alguém prepare o caminho.'], ['Vovô Natório', 'Na dúvida, é melhor podar agora e garantir a casa cheia no Natal: de pessoas e de uvas!'], ['', 'Por isso o Vovô Natório mede o que diz aos outros, e o que não cabe dizer a ninguém, diz a Deus.']]
  });
})();
