(function () {
  'use strict';
  const G = window.G, g = G.g, GY = 246, KY = 233, INK = '#2b1f1a', K = G.TAM;
  const KX = [96, 148, 200, 280, 332, 384], KALE = ['couve', 'couve_mordida', 'couve_talo'];
  const WAVES = [{ gap: 3, list: 'LLLLLL' }, { gap: 2.6, list: 'LCLLCLCL' }, { gap: 2.2, list: 'LTCLTLCTLT' }];
  const TYPES = { L: { spr: 'lesma', sp: 20, hp: 1 }, C: { spr: 'caramujo', sp: 13, hp: 2 }, T: { spr: 'tatu', sp: 22, hp: 1 } };
  const SMOKE = ['#fbf6ec', '#d9d0c0', '#b8ae9c'], CHEW = 3, ASH = 5;

  G.scenes.fase2 = {
    assets: ['bg_f2_horta', 'bg_f1_dia', 'nat_idle', 'nat_walk', 'nat_carry', 'nat_crouch', 'nat_throw', 'josefa_talk', 'corina_look', 'moita_azul', 'lesma', 'caramujo', 'tatu', 'couve', 'couve_mordida', 'couve_talo'],
    enter() {
      this.step = 'card'; this.t = 0; this.scene = null; this.msg = null; this.banner = null; this.mom = null;
      this.boy = { x: 40, dir: 1, moving: false, anim: 0, carry: false, throwT: 0, cd: 0 };
      this.kale = KX.map(x => ({ x, s: 0, shake: 0, guest: false }));
      this.sun = [96, 240, 392].map(x => ({ x })); this.saved = [];
      this.amb = [{ x: 190, dir: 1 }, { x: 336, dir: -1 }];
      this.pests = []; this.wv = 0; this.k = 0; this.wt = 0; this.ash = 0; this.bar = null;
      G.music('dia');
    },
    move(dt, sp) {
      const b = this.boy, d = (G.R ? 1 : 0) - (G.L ? 1 : 0); b.moving = d !== 0;
      if (d) { b.dir = d; b.x = Math.max(16, Math.min(464, b.x + d * sp * dt)); b.anim += dt; }
    },
    startDefesa() {
      const b = this.boy; this.scene = null; this.step = 'defesa'; this.t = 0;
      b.x = 240; b.dir = 1; b.carry = false; b.moving = false;
      this.kale.forEach((k, i) => { k.s = (i === 1 || i === 4) ? 1 : 0; k.guest = false; });
      this.saved = []; this.sun = []; this.amb = []; this.pests = []; this.ash = 0; this.bar = null; this.wv = 0;
      this.startWave(); G.music('horta');
    },
    startWave() { this.k = 0; this.wt = 1.8; this.banner = { s: 'Leva ' + (this.wv + 1) + ' de 3', t: 1.8 }; },
    spawn(ch, k) {
      const left = (k % 2 === 0) !== (Math.random() < .25), T = TYPES[ch];
      this.pests.push({ ty: ch, spr: T.spr, sp: T.sp, hp: T.hp, x: left ? -14 : 494, dir: left ? 1 : -1, t: 0, chew: 0, stun: 0, at: false, roll: false });
    },
    throwSalt() {
      const b = this.boy, a = b.x + b.dir * 6, z = b.x + b.dir * 84, x0 = Math.min(a, z), x1 = Math.max(a, z), ashNow = this.ash >= ASH;
      b.cd = .38; b.throwT = .24; G.sfx.salt();
      G.burst(b.x + b.dir * 26, GY - 47, 16, ['#fbf6ec', '#ffffff', '#e6dcc8'], { vx: b.dir * 120, spread: 70, up: 40, g: 330, life: .55 });
      for (const p of this.pests) if (p.hp > 0 && p.x >= x0 && p.x <= x1) { p.hp--; if (p.hp > 0) { p.stun = .9; G.sfx.blip(); } else this.ash = Math.min(ASH, this.ash + 1); }
      if (ashNow) { this.ash = 0; this.bar = { x: Math.max(20, Math.min(460, b.x + b.dir * 46)), t: 7 }; G.burst(this.bar.x, GY - 4, 18, ['#8a8070', '#b8ae9c', '#5e564c'], { up: 50, spread: 50, life: .8 }); }
    },
    pestsAI(dt) {
      const alive = this.kale.filter(k => k.s < 2);
      for (const p of this.pests) {
        p.t += dt;
        if (this.bar && Math.abs(p.x - this.bar.x) < 16) { p.hp = 0; continue; }
        if (p.stun > 0) { p.stun -= dt; continue; }
        const tg = p.dir > 0 ? alive[0] : alive[alive.length - 1]; if (!tg) continue;
        const stop = tg.x - p.dir * 12; p.at = p.dir > 0 ? p.x >= stop : p.x <= stop;
        if (!p.at) { p.roll = p.ty === 'T' && p.t > 1.2; p.x += p.dir * (p.roll ? 90 : p.sp) * dt; p.chew = 0; }
        else {
          p.roll = false; p.chew += dt; tg.shake = .1;
          if (p.chew >= CHEW && tg.s < 2) { p.chew = 0; tg.s++; G.sfx.chomp(); G.burst(tg.x, GY - 22, 8, ['#4f8a3c', '#9cc36b'], { up: 60 }); }
        }
      }
      this.pests = this.pests.filter(p => { if (p.hp > 0) return true; G.burst(p.x, GY - 6, 10, SMOKE, { up: 45, g: -30, life: .7 }); G.sfx.puff(); return false; });
    },
    finish() {
      const b = this.boy; this.step = 'talk'; this.bar = null; this.banner = null; G.sfx.win(); G.music('dia');
      this.kale.forEach(k => { if (k.s === 1) { k.s = 0; G.burst(k.x, GY - 26, 8, ['#9cc36b', '#f2c45a', '#fbf6ec'], { up: 50, life: .8 }); } });
      this.mom = { x: 440 }; b.dir = b.x < 440 ? 1 : -1; b.moving = false;
      G.say([['', 'Dona Corina viu a couve se endireitando devagar. Viu a alface ficando mais verde, sem a renda dos furos.'], ['Dona Corina', 'Bom.'], ['', 'E virou o rosto para o tanque, como se não quisesse ver o menino Natório ficando sério demais para quem só tinha oito anos.'], ['', 'O que o menino nunca soube: na noite anterior, Dona Corina tinha ido até as hortênsias cobrar da Josefa uma mentira bem contada.'], ['Josefa', 'Mentir para salvar a própria pele? Isso é fácil. Difícil é engolir a couve furada do mundo sem reclamar.']],
        () => G.go('varanda2'));
    },
    update(dt) {
      this.t += dt; const b = this.boy;
      if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      if (this.banner && (this.banner.t -= dt) <= 0) this.banner = null;
      b.throwT = Math.max(0, b.throwT - dt); b.cd = Math.max(0, b.cd - dt);
      for (const k of this.kale) k.shake = Math.max(0, k.shake - dt);
      switch (this.step) {
        case 'card':
          if (this.t > 2.4 || G.A) {
            this.step = 'talk';
            G.say([['', 'O sol das duas da tarde lambia o muro. A horta cheirava a terra úmida e cinza de fogão.'], ['', 'O menino Natório passava por ali como quem atravessa igreja em dia de procissão: devagar, olhando o chão com reverência.']], () => { this.step = 'bom'; });
          } break;
        case 'bom':
          this.move(dt, b.carry ? 70 : 85);
          for (const a of this.amb) a.x += a.dir * 5 * dt;
          if (G.A) {
            if (!b.carry) { const i = this.sun.findIndex(s => Math.abs(s.x - b.x) < 18); if (i >= 0) { this.sun.splice(i, 1); b.carry = true; G.sfx.pick(); } }
            else {
              const k = this.kale.find(k => Math.abs(k.x - b.x) < 18 && !k.guest);
              if (k) {
                k.guest = true; b.carry = false; this.saved.push({ x: k.x + 14 }); G.sfx.blip(); G.burst(k.x + 14, GY - 12, 8, ['#9cc36b', '#fbf6ec'], { up: 40, life: .6 });
                if (this.saved.length >= 3) {
                  this.step = 'talk'; this.mom = { x: 440 }; b.dir = b.x < 440 ? 1 : -1; b.moving = false;
                  G.say([['Dona Corina', 'Menino Natório! Esses bichos vão acabar com minha couve. Com minha alface. Faça alguma coisa.'], ['Natório', 'Eles também têm fome, mãe. Também precisam viver.'], ['', 'E assim ficava. A couve diminuía, a fome dos bichos aumentava, e a paciência de Dona Corina esticava feito elástico velho.'], ['', 'Até que, numa tarde, o menino levou um punhado de milho e uma tampinha de água para Josefa, escondida sob as hortênsias.']],
                    () => G.fadeTo(() => {
                      this.scene = 'toca'; this.mom = null;
                      G.say([['Josefa', 'Meu menino... você é bom demais. E gente boa, às vezes, é a primeira a levar rasteira.'], ['Natório', 'Que rasteira, Josefa?'], ['Josefa', 'Os ovos. Os pobres ovos das minhas irmãs... São eles, menino Natório. Os caramujos, as lesmas, os tatu-bolinhas.'], ['Josefa', 'Eles quebram as cascas. Por inveja. Eu vi!'], ['Josefa', 'Praga não tem coração, meu filho. E coração demais, às vezes, dá prejuízo.'], ['', 'Naquele silêncio, alguma coisa mudou de lugar dentro dele, com o rangido pesado de portão velho se fechando.'], ['', 'No dia seguinte, ele voltou à horta com um saquinho de sal grosso e um punhado de cinza fria.']],
                        () => G.fadeTo(() => this.startDefesa()));
                    }));
                }
              }
            }
          } break;
        case 'defesa': {
          this.move(dt, 100);
          if (G.A && b.cd <= 0) this.throwSalt();
          const w = WAVES[this.wv]; this.wt -= dt;
          if (this.k < w.list.length && this.wt <= 0) { this.spawn(w.list[this.k], this.k); this.k++; this.wt = w.gap; }
          this.pestsAI(dt);
          if (this.bar && (this.bar.t -= dt) <= 0) this.bar = null;
          if (this.kale.filter(k => k.s < 2).length < 3) {
            G.sfx.bad(); G.shake(.3); this.pests = []; this.bar = null; this.kale.forEach(k => { if (k.s === 2) k.s = 1; });
            this.startWave(); this.msg = { s: 'A horta quase acabou! Tente essa leva de novo', t: 2.6 };
          } else if (this.k >= w.list.length && !this.pests.length) { if (this.wv < WAVES.length - 1) { this.wv++; this.startWave(); G.sfx.pick(); } else this.finish(); }
          break;
        }
      }
    },
    draw() {
      const b = this.boy, st = this.step, A = G.aName();
      if (this.scene === 'toca') {
        G.bg('bg_f1_dia');
        g.fillStyle = '#f2c45a'; [[240, 218], [244, 220], [248, 217], [251, 220]].forEach(p => { g.beginPath(); g.ellipse(p[0], p[1], 1.4, 1, 0, 0, 7); g.fill(); });
        g.beginPath(); g.ellipse(256, 219, 4, 1.6, 0, 0, 7); g.fillStyle = '#8fb8e6'; g.fill();
        G.spr('josefa_talk', 0, 216, 218, false, null, null, K); G.spr('nat_crouch', 0, 280, 222, true, null, null, K);
        return;
      }
      G.bg('bg_f2_horta');
      for (const k of this.kale) G.spr(KALE[k.s], 0, k.x + (k.shake > 0 ? Math.sin(G.t * 60) * 1.2 : 0), KY);
      for (const s of this.saved) G.spr('tatu', 0, s.x, KY + 3, false, null, null, .8);
      for (const s of this.sun) { G.spr('tatu', 2, s.x, GY + 1); if (!b.carry) G.arrow(s.x, GY - 22); }
      for (const a of this.amb) G.spr('lesma', G.t * 1.5, a.x, GY + 2, a.dir < 0);
      if (this.bar) {
        const bx = this.bar.x; g.save(); g.globalAlpha = Math.min(1, this.bar.t);
        [['#5e564c', 0, 1, 17, 4], ['#8a8070', 0, -2, 13, 4], ['#b8ae9c', 1, -5, 8, 3]].forEach(([c, dx, dy, rx, ry]) => { g.beginPath(); g.ellipse(bx + dx, GY + dy, rx, ry, 0, 0, 7); g.fillStyle = c; g.fill(); });
        g.restore();
        if (Math.random() < .3) G.burst(bx + Math.random() * 22 - 11, GY - 7, 1, ['#b8ae9c', '#d9d0c0'], { up: 25, g: -10, life: .6 });
      }
      for (const p of this.pests) {
        const fl = p.dir < 0, al = p.stun > 0 && (G.t * 12 | 0) % 2 ? .35 : null;
        if (p.ty === 'T') G.spr('tatu', p.roll ? 2 : (p.t * 8 | 0) % 2, p.x, GY + 2 - (p.roll ? Math.abs(Math.sin(p.t * 14)) * 3 : 0), fl, al);
        else G.spr(p.spr, p.t * (p.at ? 6 : 3), p.x, GY + 2, fl, al);
        if (p.at && p.stun <= 0) { g.save(); G.rr(p.x - 9, GY - 30, 18, 5, 2.5); g.fillStyle = INK; g.fill(); G.rr(p.x - 8, GY - 29, 16 * Math.min(1, p.chew / CHEW), 3, 1.5); g.fillStyle = '#d8432f'; g.fill(); g.restore(); }
      }
      if (this.mom) G.spr('corina_look', 0, this.mom.x, GY + 2, true, null, null, K);
      if (b.throwT > 0) G.spr('nat_throw', b.throwT > .12 ? 0 : 1, b.x, GY + 2, b.dir < 0, null, null, K);
      else if (b.carry) G.zoom(K, b.x, GY + 2, () => { G.spr('nat_carry', b.moving ? b.anim * 7 : 0, b.x, GY + 2, b.dir < 0); G.spr('tatu', 2, b.x + b.dir * 15, GY - 22, false, null, null, 1 / K); });
      else if (b.moving) G.spr('nat_walk', b.anim * 9, b.x, GY + 2, b.dir < 0, null, null, K);
      else G.spr('nat_idle', G.t * 2, b.x, GY + 2, b.dir < 0, null, null, K);
      if (st === 'bom' || (st === 'talk' && this.saved.length)) for (let i = 0; i < 3; i++) {
        const x = b.x + Math.sin(G.t * 1.7 + i * 2.1) * 24, y = GY - 92 + Math.cos(G.t * 2.3 + i * 1.3) * 7;
        g.save(); g.globalAlpha = .6 + .4 * Math.sin(G.t * 5 + i * 2); g.fillStyle = '#fbf6ec'; g.beginPath(); for (let a = 0; a < 8; a++) { const r = a % 2 ? .9 : 2.6, an = a * Math.PI / 4 + G.t; g.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); } g.closePath(); g.fill(); g.restore();
      }

      if (st === 'card') { g.fillStyle = 'rgba(43,31,26,.85)'; g.fillRect(0, 96, 480, 62); G.txt('FASE 2', 240, 104, { size: 10, align: 'center', color: '#f2c45a', outline: null }); G.txt('Guardião da Horta', 240, 118, { size: 26, bold: true, align: 'center', outline: null }); }
      else if (st === 'bom') {
        if (b.carry) G.hint(this.kale.some(k => Math.abs(k.x - b.x) < 18 && !k.guest) ? 'Aperte ' + A + ' para guardar na sombra da couve' : 'Leve o tatu-bolinha para a sombra fresca de uma couve');
        else G.hint(this.sun.some(s => Math.abs(s.x - b.x) < 18) ? 'Aperte ' + A + ' para pegar com cuidado' : 'Tire os tatu-bolinhas do sol (' + this.saved.length + ' de 3)');
      } else if (st === 'defesa') {
        const ready = this.ash >= ASH;
        G.txt('Couves: ' + this.kale.filter(k => k.s < 2).length + ' de 6', 10, 7, { size: 10 });
        G.panel(10, 25, 50, 9); g.save(); G.rr(12, 27, 46 * this.ash / ASH, 5, 2.5); g.fillStyle = ready && G.t % .5 < .25 ? '#f2c45a' : '#8a8070'; g.fill(); g.restore();
        G.txt('cinza', 64, 23, { size: 9, color: ready ? '#f2c45a' : '#fbf6ec' });
        if (this.msg) G.hint(this.msg.s);
        else if (ready) G.hint('Cinza pronta! O próximo punhado vira barreira');
        else if (this.wv === 0 && this.t < 10) G.hint('Aperte ' + A + ' para jogar sal nas pragas');
        if (this.banner) G.txt(this.banner.s, 240, 66, { size: 22, bold: true, align: 'center', color: '#f2c45a' });
      }
    }
  };

  G.scenes.varanda2 = G.fim(2, {
    bg: 'cena_fim2_horta', mem: 'o suco de couve com laranja', after: 'A seguir: O Elogio que Caminhou', next: 'fase3',
    lines: [['', 'Hoje, quando o Vovô Natório entra na horta, ninguém duvida do que vai acontecer. Faz o serviço sem raiva e sem festa.'], ['Vovô Natório', 'Essa casa fica muito vazia sem os netos... Mas sábado eles vêm! Vou fazer aquele suco de couve com laranja que eles gostam. Uma folha de couve pra quatro laranjas. Sem açúcar.'], ['Vovô Natório', 'Coração demais dá prejuízo, né, Josefa?'], ['', 'Por isso o Vovô Natório capricha no cuidado e economiza na dó: com praga ele não negocia, e com açúcar, menos ainda.']]
  });
})();
