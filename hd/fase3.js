(function () {
  'use strict';
  const G = window.G, g = G.g, M = window.NAT_ASSETS, GY = 240, HY = 212, NY = 218, WORLD = 3200, END = 2800, K = G.TAM, BK = 1.2;
  // casas ampliadas para a porta ficar mais alta que as pessoas
  const HK = { casa_rosa: 1.5, casa_amarela: 1.5, casa_azul: 1.5, capela: 1.28, escola: 1.26, casa_cinza: 1.38 };
  const HS = [['casa_rosa', .32], ['casa_amarela', .53], ['casa_azul', .32], ['capela', .53], ['escola', .58], ['casa_cinza', .36]];
  const DX = [330, 850, 1370, 1890, 2410, 2960], DIL = 2925, FP = 2876;
  const PUD = [590, 700, 1090, 1230, 1600, 1740, 2100, 2230, 2640, 2760];
  const FLO = [[470, 0], [590, 70], [980, 0], [1090, 70], [1480, 0], [1740, 70], [2010, 0], [2230, 70], [2550, 0], [2760, 70]];
  const BUSH = [110, 520, 660, 1130, 1215, 1620, 2075, 2185, 2590, 2720];
  const GAP = [0, 2.6, 2.2, 1.9, 2.5];
  const hx = i => DX[i] + (.5 - HS[i][1]) * M[HS[i][0]].fw * HK[HS[i][0]], nx = i => DX[i] + 34;
  const INTRO = [
    ['', 'Na casinha cinza da Rua Serra do Cristal vivia Dilermano, de língua afiada como navalha. Falava mal de todo mundo.'],
    ['Dona Corina', 'Chega de brincar com esse Dilermano. Ele só tem vinagre na boca. Vai acabar te azedando.'],
    ['Natório', 'Mãe... ele é muito sozinho.']];
  const TIA = [
    ['Natório', 'Tia, a senhora não vai acreditar! Ontem a Josefa e a Cidinha estavam brigando, e sabe quem apareceu? O Dilermano.'],
    ['Tia Almerinda', 'Aquele menino? Deve ter ido jogar pedra...'],
    ['Natório', 'Foi o contrário. Ele se meteu no meio das duas e disse: "Parem agora! Bicho tem que viver em paz." Parecia um santo de calça curta.'],
    ['Tia Almerinda', 'Meu afilhado fez isso? Meu Dilermano?'],
    ['', 'Tia Almerinda levou a mão ao peito. E saiu com a história debaixo do braço.']];
  const TALK = [null,
    [['Dona Sebastiana', 'Aquele menino Dilermano tem coração de ouro. Salvou as galinhas!']],
    [['Seu Zé', 'Salvou as galinhas, foi? Isso o padre precisa saber.']],
    [['Padre', 'Um santo de calça curta, quem diria.'], ['', 'De tanto a rua repetir, as palavras começaram a fazer serviço.']],
    [['Professora', 'Dilermano, ajuda seu colega?']]];

  G.scenes.fase3 = {
    assets: ['bg_f3_ceu', 'bg_f3_chao', 'casa_rosa', 'casa_amarela', 'casa_azul', 'capela', 'escola', 'casa_cinza', 'moita_azul', 'moita_lilas', 'nat_idle', 'nat_walk', 'nat_jump', 'nat_slip', 'almerinda', 'vizinhos', 'dilermano_grumpy', 'dilermano_smile', 'dilermano_hand', 'barro', 'nuvem', 'flor', 'janela_aberta'],
    enter() {
      this.step = 'card'; this.t = 0; this.intro = true; this.cam = WORLD - 480; this.prog = 0; this.gray = .5; this.open = false; this.msg = null;
      this.boy = { x: 60, y: GY, vy: 0, dir: 1, moving: false, anim: 0, slip: 0, sour: 0, air: false };
      this.puds = PUD.map(x => ({ x, in: false })); this.flo = FLO.map(f => ({ x: f[0], o: f[1], got: false })); this.nflo = 0;
      this.clouds = []; this.ct = 1.5; this.heart = null; this.dil = 'grumpy';
      G.music('rua');
    },
    ctrl(dt, maxX) {
      const b = this.boy;
      if (b.slip > 0) { b.slip -= dt; b.moving = false; return; }
      const d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
      if (d) { b.dir = d; b.x = Math.max(16, Math.min(maxX, b.x + d * (b.sour > 0 ? 55 : 108) * dt)); b.anim += dt; }
      if (G.A && !b.air) { b.vy = -330; b.air = true; G.sfx.jump(); }
      if (b.air) { b.vy += 820 * dt; b.y += b.vy * dt; if (b.y >= GY) { b.y = GY; b.air = false; b.vy = 0; } }
      b.sour = Math.max(0, b.sour - dt);
    },
    hazards(dt) {
      const b = this.boy, cam = this.cam;
      for (const p of this.puds) {
        if (Math.abs(b.x - p.x) >= 15) p.in = false;
        else if (!b.air) {
          if (!p.in && b.slip <= 0) { b.slip = .9; G.sfx.thud(); G.shake(.2); G.burst(b.x - cam, GY, 10, ['#7a3b22', '#8a5a3c'], { up: 80 }); this.msg = { s: 'Escorregou no barro!', t: 1.4 }; }
          p.in = true;
        }
      }
      if (this.prog < 5) {
        this.ct -= dt;
        if (this.ct <= 0) { this.ct = GAP[this.prog]; const x = cam + 510; if (x < DIL - 60) this.clouds.push({ x, hi: Math.random() < .28 }); }
      }
      for (const c of this.clouds) {
        c.x -= 58 * dt; const cy = GY - (c.hi ? 100 : 30);
        if (b.slip <= 0 && Math.abs(c.x - b.x) < 19 && cy + 10 > b.y - 60 && cy - 10 < b.y) {
          c.dead = true; b.sour = 2.2; G.sfx.bad(); this.msg = { s: 'Azedou! O vinagre deixa o passo lento', t: 1.8 };
          G.burst(c.x - cam, cy, 10, ['#b8ae9c', '#8a8070', '#d9d0c0'], { up: 40, g: -20, life: .6 });
        }
      }
      this.clouds = this.clouds.filter(c => !c.dead && c.x > cam - 40);
      for (const f of this.flo) if (!f.got && Math.abs(f.x - b.x) < 14 && (f.o ? b.y < GY - 22 : b.y > GY - 30)) {
        f.got = true; this.nflo++; G.sfx.star(this.nflo); G.burst(f.x - cam, GY - f.o - 10, 8, ['#f2c45a', '#fbf6ec'], { up: 50, life: .5 });
      }
    },
    update(dt) {
      this.t += dt; const b = this.boy;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) { this.step = 'talk'; G.say(INTRO, () => G.fadeTo(() => { this.step = 'ideia'; this.intro = false; this.cam = 0; })); }
          break;
        case 'ideia':
          this.ctrl(dt, DX[0] - 30);
          if (b.x >= DX[0] - 34 && !b.air) {
            b.moving = false; this.step = 'talk';
            G.say(TIA, () => { this.prog = 1; this.step = 'rua'; this.t = 0; this.heart = { x: nx(0) }; G.sfx.pick(); G.burst(nx(0) - this.cam, 104, 14, ['#d8432f', '#f0a8a8', '#f2c45a'], { up: 60 }); });
          } break;
        case 'rua': {
          const i = this.prog, h = this.heart, tx = i <= 4 ? nx(i) : DIL;
          this.ctrl(dt, i <= 4 ? DX[i] - 8 : END); this.hazards(dt);
          if (h.x < tx) { h.x = Math.min(tx, h.x + 150 * dt); if (Math.random() < .4) G.burst(h.x - this.cam, 106, 1, ['#f2c45a', '#fbf6ec'], { up: 10, g: 20, life: .5 }); }
          if (b.air || b.slip > 0) break;
          if (i <= 4) {
            if (b.x >= DX[i] - 30 && h.x >= tx) {
              b.moving = false; this.step = 'talk';
              G.say(TALK[i], () => {
                this.prog++; this.step = 'rua'; G.sfx.pick(); G.burst(nx(i) - this.cam, 104, 14, ['#d8432f', '#f0a8a8', '#f2c45a'], { up: 60 });
                if (this.prog === 5) { for (const c of this.clouds) G.burst(c.x - this.cam, GY - (c.hi ? 100 : 30), 8, ['#b8ae9c', '#d9d0c0'], { up: 40, g: -20, life: .6 }); this.clouds = []; G.sfx.puff(); }
              });
            }
          } else if (b.x >= END) {
            b.moving = false; this.step = 'talk';
            G.say([['', 'Dilermano estranhou. Olhava desconfiado, esperando o tapa. Mas o tapa não vinha. Vinha sorriso.'], ['', 'E elogio, quando pega no ouvido, faz o sujeito querer caber dentro dele.']], () => {
              this.open = true; this.dil = 'smile'; this.heart = null; G.flash(.5); G.sfx.win(); G.music('dia');
              G.burst(DIL - this.cam, GY - 50, 24, ['#f2c45a', '#f0a8a8', '#fbf6ec', '#a586d1'], { up: 110, spread: 120, life: 1.1 });
              G.say([['Dilermano', 'Bom dia.']], () => { this.step = 'queda'; });
            });
          } break;
        }
        case 'queda':
          b.dir = 1; b.moving = true; b.x += 70 * dt; b.anim += dt;
          if (b.x >= FP - 2) { b.moving = false; b.slip = 1e9; G.sfx.thud(); G.shake(.25); G.burst(b.x - this.cam, GY, 12, ['#7a3b22', '#8a5a3c'], { up: 80 }); this.step = 'mao'; this.t = 0; }
          break;
        case 'mao':
          if (this.t > .9 && this.dil !== 'hand') { this.dil = 'hand'; G.sfx.pick(); }
          if (this.t > 5 || (this.t > 2.6 && G.A)) {
            this.step = 'talk';
            G.say([['', 'Foi um gesto pequeno, mas para quem vivia de espinho, qualquer flor é jardim.'], ['', 'O que a rua nunca soube: naquela tarde, Dilermano não salvou ninguém. Tentou roubar as galinhas, levou bicada da Josefa e fugiu mancando.'], ['', 'O menino Natório viu tudo. E escolheu contar a história que Dilermano ainda não sabia viver. O resto a rua fez: pegou a mentira pela mão e ensinou a andar.']],
              () => G.go('varanda3'));
          } break;
      }
      if (!this.intro) { const c = Math.max(0, Math.min(WORLD - 480, b.x - 190)); G.scroll(c - this.cam); this.cam = c; }
    },
    draw() {
      const b = this.boy, cam = Math.round(this.cam), st = this.step, A = G.aName();
      const so = -(Math.round(cam * .15) % 480); G.draw('bg_f3_ceu', so, 0); G.draw('bg_f3_ceu', so + 480, 0);
      for (let x = -(cam % 240); x < 480; x += 240) G.draw('bg_f3_chao', x, 208);
      BUSH.forEach((x, i) => G.spr(i % 2 ? 'moita_lilas' : 'moita_azul', 0, x - cam, HY + 8, false, null, null, BK));
      HS.forEach((h, i) => G.spr(h[0], 0, hx(i) - cam, HY, false, null, null, HK[h[0]]));
      if (this.open) { const m = M.casa_cinza, k = HK.casa_cinza, l = hx(5) - m.fw * k / 2; G.spr('janela_aberta', 0, l + .64 * m.fw * k - cam, HY - (m.fh * .4 - 3) * k, false, null, null, .95 * k); }
      for (let i = 0; i < 5; i++) { const y = NY - (this.prog > i ? Math.abs(Math.sin(G.t * 4 + i)) * 2 : 0); if (i) G.spr('vizinhos', this.prog > i ? i - 1 : i + 3, nx(i) - cam, y, true, null, null, K); else G.spr('almerinda', 0, nx(0) - cam, y, true, null, null, K); }
      for (const p of this.puds) G.spr('barro', 0, p.x - cam, GY + 6);
      G.spr('barro', 0, FP - cam, GY + 6);
      this.gray += (.5 * (1 - this.prog / 5) - this.gray) * .04;
      if (this.gray > .01) { g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = this.gray; g.fillStyle = '#808080'; g.fillRect(0, 0, 480, 270); g.restore(); }

      for (const f of this.flo) if (!f.got) G.spr('flor', 0, f.x - cam, GY + 2 - f.o + Math.sin(G.t * 3 + f.x) * 2);
      if (this.dil === 'grumpy') G.spr('dilermano_grumpy', this.prog < 5 ? G.t * 2.5 : 0, DIL - cam, GY - 2, true, null, null, K);
      else G.spr(this.dil === 'hand' ? 'dilermano_hand' : 'dilermano_smile', 0, DIL - cam, GY - 2, true, null, null, K);
      if (this.intro && st !== 'card') G.bubble('Tudo burro. Cabeça de vento.', DIL - cam, GY - 96);
      if (this.intro) for (let k = 0; k < 3; k++) { const u = (G.t * .35 + k / 3) % 1; G.spr('nuvem', 0, DIL - 28 - u * 170 - cam, GY - 56 - Math.sin(u * 6 + k) * 8, false, 1 - u); }
      for (const c of this.clouds) G.spr('nuvem', 0, c.x - cam, GY - (c.hi ? 100 : 30) + 13 + Math.sin(G.t * 5 + c.x * .05) * 2);

      const bx = b.x - cam, tint = b.sour > 0 ? '#b9d08a' : null;
      if (b.slip > 0) G.spr('nat_slip', 0, bx, GY + 4, b.dir < 0, null, null, K);
      else if (b.air) G.spr('nat_jump', b.vy < 0 ? 0 : 1, bx, b.y + 2, b.dir < 0, null, tint, K);
      else if (b.moving) G.spr('nat_walk', b.anim * 9, bx, GY + 2, b.dir < 0, null, tint, K);
      else G.spr('nat_idle', G.t * 2, bx, GY + 2, b.dir < 0, null, tint, K);
      if (b.sour > 0 && b.slip <= 0) G.txt('azedou!', bx, b.y - 98, { size: 8, align: 'center', color: '#cfe39a' });
      if (this.heart) { const hx0 = Math.round(this.heart.x - cam), hy = Math.round(98 + Math.sin(G.t * 5) * 3); g.save(); g.beginPath(); g.arc(hx0, hy + 7, 12, 0, 7); g.shadowColor = 'rgba(43,31,26,.4)'; g.shadowBlur = 3; g.fillStyle = '#fbf6ec'; g.fill(); g.shadowColor = 'transparent'; g.lineWidth = 1.1; g.strokeStyle = '#2b1f1a'; g.stroke(); g.restore(); G.hearts(1, 1, hx0 - 7, hy - 1); }

      if (st === 'card') { g.fillStyle = 'rgba(43,31,26,.85)'; g.fillRect(0, 96, 480, 62); G.txt('FASE 3', 240, 104, { size: 10, align: 'center', color: '#f2c45a', outline: null }); G.txt('O Elogio que Caminhou', 240, 118, { size: 26, bold: true, align: 'center', outline: null }); }
      else if (st === 'ideia') { G.hint('Conte a novidade para a Tia Almerinda'); G.arrow(nx(0) - cam, NY - 116); }
      else if (st === 'mao' && this.dil === 'hand') G.hint('O menino Natório caiu. E Dilermano estendeu a mão.');
      else if (st === 'rua') {
        G.txt('Flores: ' + this.nflo + ' de ' + FLO.length, 10, 30, { size: 9 });
        G.txt('Elogio: ' + (this.prog - 1) + ' de 4 vizinhos', 10, 42, { size: 9, color: '#f0a8a8' });
        if (this.msg) G.hint(this.msg.s);
        else if (this.prog === 5) G.hint('O elogio chegou à casinha cinza. Vá até o Dilermano');
        else if (this.t < 9) G.hint('O elogio saiu andando! Vá atrás dele. ' + A + ' pula o barro e o vinagre');
      }
    }
  };

  G.scenes.varanda3 = G.fim(3, {
    bg: 'cena_fim3_padaria', mem: 'o pão da padaria', after: 'A seguir: O Tempo Parou', next: 'fase4',
    lines: [['', 'Hoje, o Vovô Natório ouve o dono da padaria reclamar do ajudante novo, que conta os pães com uma lentidão que afronta o relógio.'], ['Dono da padaria', 'O rapaz é lerdo demais, Deus me livre.'], ['Vovô Natório', 'Lerdo, não. É cuidadoso. Não amassa o miolo.'], ['Alécio', 'Desculpa, senhor, sou o Alécio. Que desastre...'], ['Vovô Natório', 'Alécio? Que nome bonito. Nome de gente importante.'], ['', 'Por isso o Vovô Natório não deixa falar mal de ninguém perto dele: em cima do defeito, planta um elogio. E espera a colheita.']]
  });
})();
