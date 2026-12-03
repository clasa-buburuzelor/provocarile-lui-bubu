/* Citește cu Bubu — the game.
   Stage of 1600×900 (scaled to the screen). The children press the big button:
   Bubu hops to the bowl, dives in, searches among the tickets, jumps out with
   one, the ticket flies to the middle of the screen and unfolds (in two, then
   in two again). The teacher can give a "Bravo!" (confetti, applause, a star
   stamped on the ticket), then "Alt bilețel" sends the ticket to the basket. */

const Game = (() => {
  const W = 1600;
  const H = 900;
  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  const bowlGroup = $('bowlGroup');
  const bubuLayer = $('bubuLayer');
  const bubu = $('bubu');
  const body = $('bubuBody');
  const held = $('heldTicket');
  const pileBack = $('pileBack');
  const pileFront = $('pileFront');
  const drawBtn = $('drawBtn');
  const veil = $('veil');
  const paperFly = $('paperFly');
  const paper = $('paper');
  const flapTop = $('flapTop');
  const flaps = [$('flapTR'), $('flapBR')];
  const creases = $('creases');
  const stamp = $('stamp');
  const bravoBtn = $('bravoBtn');
  const nextBtn = $('nextBtn');
  const emptyMsg = $('emptyMsg');
  const basketPile = $('basketPile');
  const badge = $('badge');
  const badgeNum = $('badgeNum');
  const tag = $('tag');
  const tagNum = $('tagNum');

  /* pastel paper colours: [paper, darker edge / back] */
  const PAPERS = [
    ['#fff3a8', '#efd767'],
    ['#ffd6e0', '#f4a7bc'],
    ['#cff3dc', '#93d9ae'],
    ['#d4eaff', '#9cc8f1'],
    ['#e8dcff', '#c3aaf0'],
    ['#ffe0c2', '#f4b981'],
  ];

  const HOME = { x: 200, y: 476 };      // Bubu on the table, left of the bowl (top-left corner)
  const IN_BOWL = { x: 705, y: 425 };   // Bubu deep in the bowl
  const APEX = { x: 705, y: 20 };       // above the bowl (Bubu is all above the rim at y 330)
  const PACKET = { x: 490, y: 615 };    // centre of the folded ticket inside #paperFly (stage coords)
  const PAPER_C = { x: 800, y: 440 };   // centre of the opened ticket
  const BASKET = { x: 1355, y: 612 };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  let scale = 1, ox = 0, oy = 0;
  let items = [];
  let opts = { letterCase: 'asis', font: 'print', noRepeat: true };
  let deck = [];
  let lastIndex = -1;
  let readCount = 0;
  let state = 'off';          // off | idle | busy | reveal | empty
  let idleAnim = null;        // promise of the idle animation running now
  let entered = false;
  let starred = false;
  const B = { x: HOME.x, y: HOME.y };

  /* ================= layout ================= */

  function layout() {
    scale = Math.min(innerWidth / W, innerHeight / H);
    ox = (innerWidth - W * scale) / 2;
    oy = (innerHeight - H * scale) / 2;
    const r = document.documentElement.style;
    r.setProperty('--s', scale);
    r.setProperty('--ox', ox + 'px');
    r.setProperty('--oy', oy + 'px');
  }
  addEventListener('resize', layout);
  layout();

  const toScreen = (x, y) => [ox + x * scale, oy + y * scale];

  /* ================= animation helpers ================= */

  /* Runs a Web Animation; the element keeps whatever style was set before
     (set the final style first, then animate towards it). */
  function anim(el, frames, duration, easing = 'ease', extra = {}) {
    const a = el.animate(frames, { duration, easing, ...extra });
    return a.finished.catch(() => {});
  }

  function setBubu(x, y) {
    B.x = x;
    B.y = y;
    bubu.style.transform = `translate(${x}px, ${y}px)`;
  }

  /* the path of a jump: x moves evenly, y follows a curve */
  function arcFrames(x1, y1, x2, y2, yAt, n = 24) {
    const f = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      f.push({ transform: `translate(${x1 + (x2 - x1) * t}px, ${yAt(t, y1, y2)}px)`, offset: t });
    }
    return f;
  }
  const parabola = (h) => (t, y1, y2) => y1 + (y2 - y1) * t - h * 4 * t * (1 - t);
  const easeUp = (t, y1, y2) => y1 + (y2 - y1) * (1 - (1 - t) ** 2);
  const easeDown = (t, y1, y2) => y1 + (y2 - y1) * t * t;

  function squash(dur = 110) {
    return anim(body, [{ transform: 'scale(1, 1)' }, { transform: 'scale(1.18, .8)' }], dur, 'ease-out', { fill: 'forwards' });
  }

  async function land(sound = true) {
    if (sound) Sound.land();
    await anim(body, [
      { transform: 'scale(1.22, .76)' },
      { transform: 'scale(.94, 1.07)', offset: 0.5 },
      { transform: 'scale(1, 1)' },
    ], 280, 'ease-out');
  }

  /* a normal jump from where Bubu is to (x, y) */
  async function hop(x, y, { h = 120, dur = 520, pitch = 1, sound = true, gain } = {}) {
    await squash();
    if (sound) Sound.hop(pitch, gain);
    const x1 = B.x, y1 = B.y;
    setBubu(x, y);
    body.getAnimations().forEach((a) => a.cancel());
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, x, y, parabola(h)), dur, 'linear'),
      anim(body, [
        { transform: 'scale(1.18, .8)' },
        { transform: 'scale(.88, 1.14)', offset: 0.2 },
        { transform: 'scale(1, 1)', offset: 0.6 },
        { transform: 'scale(1, 1)' },
      ], dur, 'linear'),
    ]);
    await land(sound);
  }

  async function wiggle(times = 2, deg = 9, dur = 520) {
    const f = [{ transform: 'rotate(0deg)' }];
    for (let i = 0; i < times; i++) {
      f.push({ transform: `rotate(${-deg}deg)` }, { transform: `rotate(${deg}deg)` });
    }
    f.push({ transform: 'rotate(0deg)' });
    await anim(body, f, dur, 'ease-in-out');
  }

  /* ================= garland ================= */

  function buildGarland() {
    const g = $('garland');
    const curve = (x) => 14 + 84 * (1 - ((x - 800) / 860) ** 2);
    let pts = '';
    for (let x = -60; x <= 1660; x += 20) pts += `${x},${curve(x).toFixed(1)} `;
    g.innerHTML = `<svg width="1600" height="200"><polyline points="${pts}" fill="none" stroke="#c98a4a" stroke-width="5"/></svg>`;
    const word = 'CITEȘTE CU BUBU';
    const colors = ['#ff5d73', '#ffb400', '#2fb36b', '#4aa3df', '#9b6bd6', '#ff8a3c'];
    const n = word.length;
    [...word].forEach((ch, i) => {
      const x = 100 + (i * 1400) / (n - 1);
      const slope = (curve(x + 1) - curve(x - 1)) / 2;
      const f = document.createElement('div');
      f.className = 'flag' + (ch === ' ' ? ' dot' : '');
      f.style.left = x + 'px';
      f.style.top = curve(x) - 2 + 'px';
      f.style.setProperty('--c', colors[i % colors.length]);
      f.style.setProperty('--r', (Math.atan(slope) * 180 / Math.PI).toFixed(1) + 'deg');
      f.style.animationDelay = (-i * 0.37).toFixed(2) + 's';
      if (ch !== ' ') f.innerHTML = `<b>${ch}</b>`;
      g.appendChild(f);
    });
  }

  /* ================= tickets in the bowl ================= */

  // left wall of the bowl (stage coords): cubic from (610,330) to (650,690)
  const wallPts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, u = 1 - t;
    wallPts.push({
      x: u * u * u * 610 + 3 * u * u * t * 550 + 3 * u * t * t * 530 + t * t * t * 650,
      y: u * u * u * 330 + 3 * u * u * t * 390 + 3 * u * t * t * 570 + t * t * t * 690,
    });
  }
  function wallX(y) {
    for (let i = 1; i < wallPts.length; i++) {
      const a = wallPts[i - 1], b = wallPts[i];
      if (y >= a.y && y <= b.y) return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y || 1);
    }
    return 650;
  }

  /* positions for up to 64 tickets, filled from the bottom up */
  const PILE_MAX = 64;
  const pileSpecs = [];
  (function makePile() {
    let y = 640;
    while (pileSpecs.length < PILE_MAX) {
      const xl = wallX(y) + 30;
      const xr = 1640 - wallX(y) - 30 - 76;
      const row = [];
      for (let x = xl + rnd(0, 20); x <= xr; x += rnd(46, 58)) {
        row.push({
          x: x + rnd(-6, 6),
          y: y + rnd(-7, 7),
          rot: rnd(-40, 40),
          color: pick(PAPERS)[0],
          front: Math.random() < 0.5,
        });
      }
      row.sort(() => Math.random() - 0.5);
      pileSpecs.push(...row);
      y -= 21;
    }
    pileSpecs.length = PILE_MAX;
  })();

  function ticketEl(color, x, y, rot) {
    const t = document.createElement('div');
    t.className = 'ticket';
    t.style.setProperty('--c', color);
    t.style.left = x + 'px';
    t.style.top = y + 'px';
    t.style.transform = `rotate(${rot}deg)`;
    return t;
  }

  function remaining() {
    return opts.noRepeat ? deck.length : items.length;
  }

  function buildPile() {
    pileBack.textContent = '';
    pileFront.textContent = '';
    const n = Math.min(remaining(), PILE_MAX);
    for (let i = 0; i < n; i++) {
      const s = pileSpecs[i];
      (s.front ? pileFront : pileBack).appendChild(ticketEl(s.color, s.x, s.y, s.rot));
    }
    tag.hidden = !opts.noRepeat;
    tagNum.textContent = remaining();
  }

  function jiggleTickets(dur) {
    const all = [...pileBack.children, ...pileFront.children];
    all.forEach((t) => {
      const r = parseFloat(t.style.transform.slice(7)) || 0;
      const f = [];
      for (let i = 0; i <= 6; i++) {
        const k = i === 0 || i === 6 ? 0 : 1;
        f.push({ transform: `translate(${rnd(-9, 9) * k}px, ${rnd(-14, 4) * k}px) rotate(${r + rnd(-18, 18) * k}deg)` });
      }
      anim(t, f, dur, 'ease-in-out');
    });
  }

  /* a ticket flies up out of the bowl and falls back in */
  function spray(count = 1, high = false) {
    for (let i = 0; i < count; i++) {
      const color = pick(PAPERS)[0];
      const x1 = rnd(680, 900);
      const t = ticketEl(color, 0, 0, 0);
      bubuLayer.appendChild(t);
      const top = high ? rnd(60, 160) : rnd(150, 260);
      const x2 = x1 + rnd(-110, 110);
      const r = rnd(-200, 200);
      const f = [];
      for (let k = 0; k <= 16; k++) {
        const s = k / 16;
        const y = 560 + (600 - 560) * s - (560 - top + 40 * s) * 4 * s * (1 - s) * 1.0;
        f.push({ transform: `translate(${x1 + (x2 - x1) * s}px, ${y}px) rotate(${r * s}deg)`, offset: s });
      }
      anim(t, f, rnd(800, 1100), 'linear').then(() => t.remove());
    }
  }

  /* ================= basket ================= */

  function addToBasket(color) {
    const n = basketPile.children.length;
    if (n >= 16) basketPile.firstElementChild.remove();
    const t = ticketEl(color, rnd(6, 160), 52 - Math.min(n, 12) * 3 + rnd(-6, 6), rnd(-50, 50));
    basketPile.appendChild(t);
    anim(t, [{ transform: t.style.transform + ' translateY(-90px) scale(1.5)', opacity: 0 }, { transform: t.style.transform, opacity: 1 }], 320, 'cubic-bezier(.3,1.5,.5,1)');
  }

  function setBadge(n, bump = true) {
    badgeNum.textContent = n;
    if (bump) {
      anim(badge, [
        { transform: 'translateX(-50%) scale(1)' },
        { transform: 'translateX(-50%) scale(1.35) rotate(-6deg)', offset: 0.35 },
        { transform: 'translateX(-50%) scale(1)' },
      ], 500, 'ease-out');
    }
  }

  /* ================= the ticket's paper ================= */

  const measure = document.createElement('div');
  measure.className = 'words';
  measure.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;';
  document.body.appendChild(measure);
  const measureWord = document.createElement('span');
  measureWord.className = 'words';
  measureWord.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;white-space:nowrap;';
  document.body.appendChild(measureWord);

  const AVAIL_W = 1240 - 2 * 104;
  const AVAIL_H = 700 - 2 * 84;

  function transformCase(text) {
    if (opts.letterCase === 'upper') return text.toLocaleUpperCase('ro-RO');
    if (opts.letterCase === 'lower') return text.toLocaleLowerCase('ro-RO');
    return text;
  }

  /* biggest font size that fits the paper: words are never cut */
  function fitSize(text) {
    const hand = opts.font === 'hand';
    measure.classList.toggle('hand', hand);
    measureWord.classList.toggle('hand', hand);
    measureWord.style.fontSize = '100px';
    let widest = 1;
    for (const w of text.split(/\s+/)) {
      measureWord.textContent = w;
      widest = Math.max(widest, measureWord.offsetWidth);
    }
    let hi = Math.min(hand ? 230 : 290, (AVAIL_W * 100) / widest);
    let lo = 24;
    measure.style.width = AVAIL_W + 'px';
    measure.textContent = text;
    measure.style.fontSize = hi + 'px';
    if (measure.offsetHeight <= AVAIL_H) return Math.floor(hi);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      measure.style.fontSize = mid + 'px';
      if (measure.offsetHeight <= AVAIL_H) lo = mid;
      else hi = mid;
    }
    return Math.floor(lo);
  }

  const BUG = `<svg viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="14" r="10" fill="#2b2340"/>
    <ellipse cx="32" cy="38" rx="22" ry="22" fill="#ff5d5d" stroke="#2b2340" stroke-width="3"/>
    <path d="M32 16 V60" stroke="#2b2340" stroke-width="3"/>
    <circle cx="22" cy="32" r="4.5" fill="#2b2340"/><circle cx="42" cy="32" r="4.5" fill="#2b2340"/>
    <circle cx="23" cy="47" r="4" fill="#2b2340"/><circle cx="41" cy="47" r="4" fill="#2b2340"/>
    <circle cx="26" cy="11" r="2.4" fill="#fff"/><circle cx="38" cy="11" r="2.4" fill="#fff"/>
  </svg>`;

  function fillPaper(text, colors) {
    paper.style.setProperty('--pc', colors[0]);
    paper.style.setProperty('--pd', colors[1]);
    const size = fitSize(text);
    const sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.innerHTML = BUG.replace('<svg', '<svg class="bug b1"') + BUG.replace('<svg', '<svg class="bug b2"');
    const words = document.createElement('div');
    words.className = 'words' + (opts.font === 'hand' ? ' hand' : '');
    words.style.fontSize = size + 'px';
    words.textContent = text;
    sheet.appendChild(words);
    paper.querySelectorAll('.face.front').forEach((f) => {
      f.textContent = '';
      f.appendChild(sheet.cloneNode(true));
    });
  }

  function resetPaper() {
    paperFly.hidden = true;
    paperFly.style.transform = '';
    paper.className = 'paper folded';
    flapTop.style.transform = '';
    flaps.forEach((f) => (f.style.transform = ''));
    creases.classList.remove('on');
    stamp.hidden = true;
    stamp.classList.remove('go');
  }

  /* transform of #paperFly that puts stage point P (of the opened paper) at T */
  function flyTransform(P, T, s, rotDeg) {
    const a = (rotDeg * Math.PI) / 180;
    const dx = (P.x - PACKET.x) * s, dy = (P.y - PACKET.y) * s;
    const rx = dx * Math.cos(a) - dy * Math.sin(a);
    const ry = dx * Math.sin(a) + dy * Math.cos(a);
    const tx = T.x - PACKET.x - rx;
    const ty = T.y - PACKET.y - ry;
    return `translate(${tx}px, ${ty}px) scale(${s}) rotate(${rotDeg}deg)`;
  }

  /* ================= choosing a ticket ================= */

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function nextItem() {
    if (opts.noRepeat) return items[deck.pop()];
    let i = Math.floor(Math.random() * items.length);
    if (items.length > 1 && i === lastIndex) i = (i + 1 + Math.floor(Math.random() * (items.length - 1))) % items.length;
    lastIndex = i;
    return items[i];
  }

  /* ================= the big moment ================= */

  async function draw() {
    if (state !== 'idle') return;
    state = 'busy';
    if (idleAnim) await idleAnim;
    Sound.click();
    drawBtn.classList.add('away');

    const text = transformCase(nextItem());
    const colors = pick(PAPERS);

    // ready… (Bubu wiggles and looks at the bowl)
    await wiggle(1, 8, 360);
    await hop(400, 470, { h: 80, dur: 420, pitch: 1 });

    // big leap above the bowl
    await squash(140);
    Sound.hop(1.25, 0.22);
    Sound.whoosh(0.5, true, 0.12);
    let x1 = B.x, y1 = B.y;
    setBubu(APEX.x, APEX.y);
    body.getAnimations().forEach((a) => a.cancel());
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, APEX.x, APEX.y, easeUp), 520, 'linear'),
      anim(body, [{ transform: 'scale(1.18, .8)' }, { transform: 'scale(.88, 1.15)', offset: 0.25 }, { transform: 'scale(1, 1)' }], 520, 'ease-out'),
    ]);

    // dive in, head first
    bubuLayer.classList.add('inbowl');
    body.style.transformOrigin = '50% 50%';
    body.style.transform = 'rotate(180deg)';
    x1 = B.x; y1 = B.y;
    setBubu(IN_BOWL.x, IN_BOWL.y);
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, IN_BOWL.x, IN_BOWL.y, easeDown), 430, 'linear'),
      anim(body, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], 430, 'ease-in'),
    ]);
    Sound.dive();
    spray(5);
    jiggleTickets(450);
    anim(bowlGroup, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-2.2deg)' }, { transform: 'rotate(1.4deg)' }, { transform: 'rotate(0deg)' }], 450, 'ease-out');
    await wait(300);

    // searching among the tickets
    const SEARCH = 1800;
    Sound.rummage(SEARCH / 1000);
    const f = [{ transform: `translate(${B.x}px, ${B.y}px)` }];
    const fb = [{ transform: 'rotate(180deg)' }];
    for (let i = 0; i < 7; i++) {
      f.push({ transform: `translate(${B.x + rnd(-75, 75)}px, ${B.y + rnd(-30, 20)}px)` });
      fb.push({ transform: `rotate(${180 + rnd(-24, 24)}deg)` });
    }
    f.push({ transform: `translate(${B.x}px, ${B.y}px)` });
    fb.push({ transform: 'rotate(180deg)' });
    anim(bubu, f, SEARCH, 'ease-in-out');
    anim(body, fb, SEARCH, 'ease-in-out');
    jiggleTickets(SEARCH);
    anim(bowlGroup, [
      { transform: 'rotate(0deg)' }, { transform: 'rotate(-1.6deg)' }, { transform: 'rotate(1.6deg)' },
      { transform: 'rotate(-1.2deg)' }, { transform: 'rotate(1.2deg)' }, { transform: 'rotate(-0.8deg)' }, { transform: 'rotate(0deg)' },
    ], SEARCH, 'ease-in-out');
    for (let i = 0; i < 6; i++) setTimeout(() => spray(1), 150 + i * 260);
    await wait(SEARCH);

    // found one! (the bowl now has one ticket less)
    buildPile();
    held.style.setProperty('--c', colors[0]);
    held.hidden = false;

    // out of the bowl, turning upright
    Sound.pop();
    Sound.whoosh(0.45, true, 0.12);
    spray(4, true);
    x1 = B.x; y1 = B.y;
    setBubu(APEX.x, APEX.y + 10);
    body.style.transform = 'rotate(360deg)';
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, APEX.x, APEX.y + 10, easeUp), 480, 'linear'),
      anim(body, [{ transform: 'rotate(180deg)' }, { transform: 'rotate(360deg)' }], 480, 'ease-out'),
    ]);
    bubuLayer.classList.remove('inbowl');
    body.style.transform = '';
    body.style.transformOrigin = '';

    // back on the table
    x1 = B.x; y1 = B.y;
    setBubu(HOME.x, HOME.y);
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, HOME.x, HOME.y, (t, a, b) => a + (b - a) * t - 70 * 4 * t * (1 - t) * (1 - t)), 620, 'linear'),
      anim(body, [{ transform: 'scale(1, 1)' }, { transform: 'scale(.92, 1.1)', offset: 0.7 }, { transform: 'scale(1, 1)' }], 620, 'linear'),
    ]);
    await land();
    wiggle(2, 10, 600);
    await wait(250);

    // the ticket flies to the middle of the screen
    held.hidden = true;
    fillPaper(text, colors);
    resetPaper();
    const hand = { x: B.x + 115, y: B.y + 176 };
    const startT = flyTransform(PACKET, hand, 0.132, -12);
    const endT = flyTransform(PACKET, PAPER_C, 1, 0);
    const midT = flyTransform(PACKET, { x: (hand.x + PAPER_C.x) / 2, y: PAPER_C.y - 140 }, 0.55, 14);
    paperFly.hidden = false;
    paperFly.style.transform = endT;
    veil.classList.add('on');
    Sound.whoosh(0.7, true, 0.2);
    await anim(paperFly, [{ transform: startT }, { transform: midT, offset: 0.5 }, { transform: endT }], 800, 'cubic-bezier(.45,.05,.25,1)');

    // it wiggles…
    Sound.rustle();
    await anim(paperFly, [
      { transform: endT }, { transform: endT + ' rotate(-5deg)' }, { transform: endT + ' rotate(5deg)' },
      { transform: endT + ' rotate(-3deg)' }, { transform: endT },
    ], 420, 'ease-in-out');
    await wait(120);

    // first fold opens (the top half comes up)
    const halfT = flyTransform({ x: 490, y: 440 }, PAPER_C, 1, 0);
    paper.className = 'paper half-open';
    paperFly.style.transform = halfT;
    Sound.unfold(0.55);
    await Promise.all([
      anim(flapTop, [{ transform: 'rotateX(-180deg) translateZ(-6px)' }, { transform: 'rotateX(8deg) translateZ(0px)', offset: 0.8 }, { transform: 'rotateX(0deg) translateZ(0px)' }], 620, 'cubic-bezier(.3,.6,.3,1)'),
      anim(paperFly, [{ transform: endT }, { transform: halfT }], 620, 'cubic-bezier(.3,.6,.3,1)'),
    ]);
    await wait(160);

    // second fold opens (the right half comes out)
    paper.className = 'paper';
    paperFly.style.transform = 'none';
    Sound.unfold(0.6);
    await Promise.all([
      ...flaps.map((fl) => anim(fl, [{ transform: 'rotateY(-180deg) translateZ(-2px)' }, { transform: 'rotateY(6deg) translateZ(0px)', offset: 0.8 }, { transform: 'rotateY(0deg) translateZ(0px)' }], 660, 'cubic-bezier(.3,.6,.3,1)')),
      anim(paperFly, [{ transform: halfT }, { transform: 'translate(0px, 0px)' }], 660, 'cubic-bezier(.3,.6,.3,1)'),
    ]);

    // flat, with a little bounce and sparkles
    creases.classList.add('on');
    Sound.reveal();
    anim(paperFly, [{ transform: 'scale(1)' }, { transform: 'scale(1.035)', offset: 0.4 }, { transform: 'scale(1)' }], 380, 'ease-out');
    const [sx, sy] = toScreen(180, 90);
    FX.sparkles(sx, sy, 1240 * scale, 700 * scale, 34, Math.max(0.6, scale));
    starred = false;
    await wait(300);
    bravoBtn.hidden = false;
    nextBtn.hidden = false;
    state = 'reveal';
  }

  /* ================= after reading ================= */

  async function bravo() {
    if (state !== 'reveal') return;
    Sound.bravo();
    const [lx, by] = toScreen(0, 900);
    const [rx] = toScreen(1600, 900);
    const sc = Math.max(0.7, scale * 1.3);
    FX.confetti(Math.max(0, lx), Math.min(innerHeight, by), 90, { angle: -Math.PI / 3, spread: 0.9, power: 1.25, scale: sc });
    FX.confetti(Math.min(innerWidth, rx), Math.min(innerHeight, by), 90, { angle: (-2 * Math.PI) / 3, spread: 0.9, power: 1.25, scale: sc });
    if (!starred) {
      starred = true;
      stamp.hidden = false;
      stamp.classList.remove('go');
      void stamp.offsetWidth;
      stamp.classList.add('go');
      setTimeout(() => Sound.stamp(), 250);
    }
    anim(paperFly, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-2deg) scale(1.03)' }, { transform: 'rotate(2deg) scale(1.03)' }, { transform: 'rotate(0deg)' }], 600, 'ease-in-out');
    if (!happyRunning) happyJumps(2);
  }

  let happyRunning = false;
  async function happyJumps(n) {
    happyRunning = true;
    for (let i = 0; i < n; i++) await hop(B.x, B.y, { h: 110, dur: 440, pitch: 1.3, sound: false });
    happyRunning = false;
  }

  async function next() {
    if (state !== 'reveal') return;
    state = 'busy';
    Sound.click();
    bravoBtn.hidden = true;
    nextBtn.hidden = true;
    creases.classList.remove('on');
    const color = getComputedStyle(paper).getPropertyValue('--pc').trim();

    // the ticket flies into the basket
    const endT = flyTransform(PAPER_C, BASKET, 0.09, 30);
    const midT = flyTransform(PAPER_C, { x: 1150, y: 260 }, 0.45, 12);
    paperFly.style.transform = endT;
    veil.classList.remove('on');
    Sound.whoosh(0.6, false, 0.2);
    await anim(paperFly, [{ transform: 'none', opacity: 1 }, { transform: midT, opacity: 1, offset: 0.45 }, { transform: endT, opacity: 0.6 }], 720, 'cubic-bezier(.5,0,.4,1)');
    resetPaper();
    if (happyRunning) await waitFor(() => !happyRunning);

    addToBasket(color);
    readCount++;
    setBadge(readCount);
    Sound.ding();
    const [bx, by] = toScreen(BASKET.x, BASKET.y - 60);
    FX.confetti(bx, by, 26, { spread: 1.2, power: 0.6, scale: Math.max(0.6, scale) });
    await wait(400);

    if (remaining() === 0) {
      await finished();
    } else {
      drawBtn.classList.remove('away');
      state = 'idle';
    }
  }

  function waitFor(cond) {
    return new Promise((res) => {
      const t = setInterval(() => { if (cond()) { clearInterval(t); res(); } }, 50);
    });
  }

  /* every ticket was read */
  async function finished() {
    state = 'empty';
    Sound.empty();
    await hop(400, 470, { h: 60, dur: 380, pitch: 0.9, gain: 0.12 });
    await anim(body, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(14deg)', offset: 0.3 }, { transform: 'rotate(14deg)', offset: 0.7 }, { transform: 'rotate(0deg)' }], 900, 'ease-in-out');
    await hop(HOME.x, HOME.y, { h: 60, dur: 380, pitch: 0.9, gain: 0.12 });
    emptyMsg.hidden = false;
    Sound.bravo();
    const [cx, cy] = toScreen(800, 900);
    const sc = Math.max(0.7, scale * 1.3);
    FX.confetti(cx - 300 * scale, cy, 100, { angle: -Math.PI / 2 - 0.3, spread: 1, power: 1.4, scale: sc });
    FX.confetti(cx + 300 * scale, cy, 100, { angle: -Math.PI / 2 + 0.3, spread: 1, power: 1.4, scale: sc });
    happyJumps(3);
  }

  async function refill() {
    if (state !== 'empty') return;
    state = 'busy';
    Sound.click();
    emptyMsg.hidden = true;
    deck = shuffle(items.map((_, i) => i));
    Sound.refill();
    // tickets jump from the basket back into the bowl
    const flying = [...basketPile.children].slice(-10);
    flying.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      const sx = (r.left - ox) / scale, sy = (r.top - oy) / scale;
      const clone = ticketEl(t.style.getPropertyValue('--c'), 0, 0, 0);
      bubuLayer.appendChild(clone);
      const tx = rnd(700, 900), ty = 560;
      const f = [];
      for (let k = 0; k <= 16; k++) {
        const s = k / 16;
        f.push({ transform: `translate(${sx + (tx - sx) * s}px, ${sy + (ty - sy) * s - 380 * 4 * s * (1 - s)}px) rotate(${s * 360}deg)`, offset: s });
      }
      t.remove();
      setTimeout(() => {
        bubuLayer.classList.add('inbowl');
        anim(clone, f, 900, 'linear').then(() => clone.remove());
      }, i * 90);
    });
    basketPile.textContent = '';
    await wait(flying.length * 90 + 900);
    bubuLayer.classList.remove('inbowl');
    buildPile();
    jiggleTickets(500);
    readCount = 0;
    setBadge(0);
    if (happyRunning) await waitFor(() => !happyRunning);
    await hop(HOME.x, HOME.y, { h: 90, dur: 420, pitch: 1.2 });
    drawBtn.classList.remove('away');
    state = 'idle';
  }

  /* ================= Bubu while waiting ================= */

  setInterval(() => {
    if (state !== 'idle' || idleAnim || document.hidden) return;
    const r = Math.random();
    let p;
    if (r < 0.4) p = hop(B.x, B.y, { h: 50, dur: 360, sound: false });
    else if (r < 0.7) p = wiggle(2, 7, 700);
    else {
      body.style.transformOrigin = '50% 95%';
      p = anim(body, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(12deg) translateX(10px)', offset: 0.35 }, { transform: 'rotate(12deg) translateX(10px)', offset: 0.7 }, { transform: 'rotate(0deg)' }], 1300, 'ease-in-out');
    }
    idleAnim = p.then(() => { idleAnim = null; });
  }, 5200);

  /* ================= start / input ================= */

  function start(list, options) {
    items = list.slice();
    opts = { ...opts, ...options };
    deck = shuffle(items.map((_, i) => i));
    lastIndex = -1;
    readCount = 0;
    setBadge(0, false);
    basketPile.textContent = '';
    resetPaper();
    veil.classList.remove('on');
    bravoBtn.hidden = true;
    nextBtn.hidden = true;
    emptyMsg.hidden = true;
    held.hidden = true;
    buildPile();
    if (!entered) {
      entered = true;
      enter();
    } else {
      drawBtn.classList.remove('away');
      state = 'idle';
    }
  }

  /* Bubu hops in from the left */
  async function enter() {
    state = 'busy';
    drawBtn.classList.add('away');
    setBubu(-260, HOME.y);
    await wait(350);
    await hop(-30, HOME.y, { h: 110, dur: 480, pitch: 0.95 });
    await hop(HOME.x, HOME.y, { h: 110, dur: 480, pitch: 1.05 });
    await wiggle(2, 10, 600);
    drawBtn.classList.remove('away');
    state = 'idle';
  }

  drawBtn.addEventListener('click', draw);
  bravoBtn.addEventListener('click', bravo);
  nextBtn.addEventListener('click', next);
  $('refillBtn').addEventListener('click', refill);

  addEventListener('keydown', (e) => {
    if (state === 'off' || !$('setup').hidden) return;
    if (e.target.closest && e.target.closest('button, textarea, input')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (state === 'idle') draw();
      else if (state === 'reveal') next();
      else if (state === 'empty') refill();
    } else if (e.key === 'b' || e.key === 'B') {
      bravo();
    }
  });

  buildGarland();
  setBubu(-300, HOME.y);

  return {
    start,
    get busy() { return state === 'busy'; },
    stop() { if (state !== 'busy') state = 'off'; },
  };
})();
