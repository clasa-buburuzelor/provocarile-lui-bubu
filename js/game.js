/* Provocările lui Bubu — the game.
   Stage of 1600×900 (scaled to the screen). The children press the big button:
   Bubu hops to the container (bowl, sack, boot… see js/themes/), dives in,
   searches among the tickets, jumps out with one, the ticket flies to the middle
   of the screen and unfolds (in two, then in two again). If the line has an
   answer (after "|"), the teacher can show it. "Bravo!" gives confetti,
   applause and a star on the ticket; "Alt bilețel" sends it to the basket.

   What is written on a ticket:
     text | answer      the answer is shown only when the teacher asks for it
     a lone ?           drawn as an empty box to fill in (3 + ? = 5)
     [buburuze 7]       drawn as 7 ladybugs (to count) */

const Game = (() => {
  const W = 1600;
  const H = 900;
  const ART = { x: 540, y: 270 };   // where the container drawings (560×460) stand on the stage
  const $ = (id) => document.getElementById(id);

  const bowlGroup = $('bowlGroup');
  const contBack = $('contBack');
  const contFront = $('contFront');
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
  const answerBtn = $('answerBtn');
  const answerBox = $('answer');
  const answerText = $('answerText');
  const emptyMsg = $('emptyMsg');
  const basketPile = $('basketPile');
  const badge = $('badge');
  const badgeNum = $('badgeNum');
  const tag = $('tag');
  const tagNum = $('tagNum');
  const shadow = document.querySelector('.bowl-shadow');

  /* pastel paper colours: [paper, darker edge / back] */
  const PAPERS = [
    ['#fff3a8', '#efd767'],
    ['#ffd6e0', '#f4a7bc'],
    ['#cff3dc', '#93d9ae'],
    ['#d4eaff', '#9cc8f1'],
    ['#e8dcff', '#c3aaf0'],
    ['#ffe0c2', '#f4b981'],
  ];

  const HOME = { x: 200, y: 476 };      // Bubu on the table, left of the container (top-left corner)
  const PACKET = { x: 490, y: 615 };    // centre of the folded ticket inside #paperFly (stage coords)
  const PAPER_C = { x: 800, y: 440 };   // centre of the opened ticket
  const PAPER_UP = { x: 800, y: 330 };  // …moved up, when the answer is shown under it
  const BASKET = { x: 1355, y: 612 };

  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  let scale = 1, ox = 0, oy = 0;
  let items = [];
  let opts = { letterCase: 'asis', font: 'print', noRepeat: true, label: '' };
  let theme = null;
  let C = null;               // theme.container
  let clip = '';
  let deck = [];
  let lastIndex = -1;
  let readCount = 0;
  let state = 'off';          // off | idle | busy | reveal | empty
  let idleAnim = null;        // promise of the idle animation running now
  let entered = false;
  let starred = false;
  let current = null;         // { text, answer } on the opened ticket
  let paperT = 'none';        // transform of the opened ticket now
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

  /* the container moves while Bubu is inside: rocks, squashes or tilts */
  function shake(dur, strength = 1) {
    const k = strength;
    const frames = {
      rock: [0, -1.6, 1.6, -1.2, 1.2, -0.8, 0].map((d) => ({ transform: `rotate(${d * k}deg)` })),
      squash: [[1, 1], [1.05, 0.94], [0.97, 1.04], [1.04, 0.95], [0.98, 1.03], [1.02, 0.98], [1, 1]]
        .map(([x, y]) => ({ transform: `scale(${1 + (x - 1) * k}, ${1 + (y - 1) * k})` })),
      tilt: [0, -2.5, 1, -2, 1.5, -1, 0].map((d) => ({ transform: `rotate(${d * k}deg)` })),
    }[C.shake] || [];
    return anim(bowlGroup, frames, dur, 'ease-in-out');
  }

  /* ================= garland ================= */

  function buildGarland() {
    const g = $('garland');
    const curve = (x) => 14 + 84 * (1 - ((x - 800) / 860) ** 2);
    let pts = '';
    for (let x = -60; x <= 1660; x += 20) pts += `${x},${curve(x).toFixed(1)} `;
    let lights = '';
    if (theme.garland.lights) {
      const lc = ['#ff4d4d', '#ffd23f', '#4dd97a', '#4db8ff', '#ff8adf'];
      for (let i = 0, x = 0; x <= 1600; x += 50, i++) {
        lights += `<circle class="bulb" cx="${x + 25}" cy="${curve(x + 25) + 9}" r="7" fill="${lc[i % lc.length]}" style="animation-delay:${(-(i % 4) * 0.4).toFixed(1)}s"/>`;
      }
    }
    g.innerHTML = `<svg width="1600" height="200"><polyline points="${pts}" fill="none" stroke="${theme.garland.lights ? '#2f6b3a' : '#c98a4a'}" stroke-width="${theme.garland.lights ? 7 : 5}"/>${lights}</svg>`;
    const word = g.dataset.text || '';
    const colors = theme.garland.colors;
    const n = word.length;
    const step = 1460 / Math.max(1, n - 1);
    g.style.setProperty('--fw', Math.min(84, step * 1.06).toFixed(1) + 'px');   // longer names, smaller flags
    [...word].forEach((ch, i) => {
      const x = 70 + i * step;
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

  /* ================= the theme ================= */

  /* the container outline, sampled into points on the stage */
  const sampler = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const samplerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  samplerSvg.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
  samplerSvg.appendChild(sampler);
  document.body.appendChild(samplerSvg);
  let outline = [];

  /* left and right of the inside of the container at height y */
  function rangeAt(y) {
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i], b = outline[(i + 1) % outline.length];
      if ((a.y <= y && b.y > y) || (b.y <= y && a.y > y)) {
        const x = a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
        lo = Math.min(lo, x);
        hi = Math.max(hi, x);
      }
    }
    return [lo, hi];
  }

  const PILE_MAX = 64;
  let pileSpecs = [];

  function ticketSpec(x, y, rot) {
    return { x, y, rot, color: pick(PAPERS)[0], front: Math.random() < 0.5 };
  }

  /* where the tickets lie: seen through glass, filled from the bottom up;
     otherwise only the ones sticking out of the mouth */
  function makePile() {
    pileSpecs = [];
    const o = C.opening;
    if (C.seeThrough) {
      let y = Math.max(...outline.map((p) => p.y)) - 66;
      while (pileSpecs.length < PILE_MAX && y > o.y + 40) {
        const [l, r] = rangeAt(y + 24);
        const row = [];
        for (let x = l + 30 + rnd(0, 20); x <= r - 30 - 76; x += rnd(46, 58)) {
          row.push(ticketSpec(x + rnd(-6, 6), y + rnd(-7, 7), rnd(-40, 40)));
        }
        row.sort(() => Math.random() - 0.5);
        pileSpecs.push(...row);
        y -= 21;
      }
    } else {
      for (let i = 0; i < 16; i++) {
        const x = o.cx - 38 + (i % 2 ? 1 : -1) * rnd(0, o.rx - 70) * Math.min(1, 0.35 + i / 12);
        pileSpecs.push(ticketSpec(x, o.y - rnd(6, 34), rnd(-70, 70)));
      }
    }
  }

  function setTheme(id) {
    theme = Themes.get(id);
    C = theme.container;
    document.body.className = `theme-${theme.id} window-${theme.window || 'day'}`;
    contBack.innerHTML = theme.back;
    contFront.innerHTML = theme.front;
    $('wallDeco').innerHTML = theme.wall || '';
    $('shelfDeco').innerHTML = theme.shelf || '';
    $('tableDeco').innerHTML = theme.table || '';
    bowlGroup.style.transformOrigin = C.pivot;
    tag.style.left = C.tag.x + 'px';
    tag.style.top = C.tag.y + 'px';
    shadow.style.left = C.shadow.x + 'px';
    shadow.style.width = C.shadow.w + 'px';
    Sound.setKind(theme.sound);

    // the outline on the stage, the clip for Bubu (above the mouth + inside), the tickets
    sampler.setAttribute('d', C.body);
    const len = sampler.getTotalLength();
    outline = [];
    for (let i = 0; i < 300; i++) {
      const p = sampler.getPointAtLength((len * i) / 300);
      outline.push({ x: p.x + ART.x, y: p.y + ART.y });
    }
    const bodyOnStage = C.body.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_, x, y) => `${+x + ART.x},${+y + ART.y}`);
    clip = `path('M-400,-400 L2000,-400 L2000,${C.opening.y} L-400,${C.opening.y} Z ${bodyOnStage}')`;
    makePile();
    buildGarland();
    buildPile(items.length ? remaining() : 24);   // before the game: a full container, to see the theme
  }

  /* ================= tickets in the container ================= */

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

  function buildPile(count = remaining()) {
    pileBack.textContent = '';
    pileFront.textContent = '';
    const n = Math.min(count, pileSpecs.length);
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

  function enterContainer(on) {
    bubuLayer.classList.toggle('inbowl', on);
    bubuLayer.style.clipPath = on ? clip : '';
  }

  /* a ticket flies up out of the container and falls back in */
  function spray(count = 1, high = false) {
    const o = C.opening;
    const y0 = o.y + 200;
    for (let i = 0; i < count; i++) {
      const t = ticketEl(pick(PAPERS)[0], 0, 0, 0);
      bubuLayer.appendChild(t);
      const x1 = o.cx - 38 + rnd(-o.rx * 0.55, o.rx * 0.55);
      const x2 = x1 + rnd(-110, 110);
      const top = high ? rnd(60, 160) : rnd(150, 250);
      const r = rnd(-200, 200);
      const f = [];
      for (let k = 0; k <= 16; k++) {
        const s = k / 16;
        const y = y0 + 40 * s - (y0 - top + 40 * s) * 4 * s * (1 - s);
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

  /* ================= what is written on the ticket ================= */

  const BUG = `<svg class="bug" viewBox="0 0 64 64" aria-hidden="true">
    <circle cx="32" cy="14" r="10" fill="#2b2340"/>
    <ellipse cx="32" cy="38" rx="22" ry="22" fill="#ff5d5d" stroke="#2b2340" stroke-width="3"/>
    <path d="M32 16 V60" stroke="#2b2340" stroke-width="3"/>
    <circle cx="22" cy="32" r="4.5" fill="#2b2340"/><circle cx="42" cy="32" r="4.5" fill="#2b2340"/>
    <circle cx="23" cy="47" r="4" fill="#2b2340"/><circle cx="41" cy="47" r="4" fill="#2b2340"/>
    <circle cx="26" cy="11" r="2.4" fill="#fff"/><circle cx="38" cy="11" r="2.4" fill="#fff"/>
  </svg>`;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TOKENS = /\[buburuze\s+(\d+)\]|[^ \t\n]+/gi;

  function tokenHtml(tok) {
    const m = tok.match(/^\[buburuze\s+(\d+)\]$/i);
    if (m) {
      const n = Math.max(1, Math.min(20, +m[1]));
      return `<span class="bugs">${BUG.repeat(n)}</span>`;
    }
    if (tok === '?') return '<span class="blank">?</span>';
    return esc(tok);
  }
  const toHtml = (text) => (text.match(TOKENS) || []).map(tokenHtml).join(' ');

  function transformCase(text) {
    if (opts.letterCase === 'upper') return text.toLocaleUpperCase('ro-RO');
    if (opts.letterCase === 'lower') return text.toLocaleLowerCase('ro-RO');
    return text;
  }

  /* "text | answer" */
  function parseLine(line) {
    const i = line.indexOf('|');
    const text = transformCase((i < 0 ? line : line.slice(0, i)).trim());
    const answer = i < 0 ? '' : transformCase(line.slice(i + 1).trim());
    return { text: text || '?', answer };
  }

  const measure = document.createElement('div');
  measure.className = 'words';
  measure.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;';
  document.body.appendChild(measure);
  const measureWord = document.createElement('span');
  measureWord.className = 'words';
  measureWord.style.cssText = 'position:absolute;left:-99999px;top:0;visibility:hidden;white-space:nowrap;';
  document.body.appendChild(measureWord);

  /* biggest font size at which the text fits in w×h: words are never cut */
  function fitSize(text, w, h, max) {
    const hand = opts.font === 'hand';
    measure.classList.toggle('hand', hand);
    measureWord.classList.toggle('hand', hand);
    measureWord.style.fontSize = '100px';
    let widest = 1;
    for (const tok of text.match(TOKENS) || []) {
      measureWord.innerHTML = tokenHtml(tok);
      widest = Math.max(widest, measureWord.offsetWidth);
    }
    let hi = Math.min(hand ? max * 0.8 : max, (w * 100) / widest);
    let lo = 20;
    measure.style.width = w + 'px';
    measure.innerHTML = toHtml(text);
    measure.style.fontSize = hi + 'px';
    if (measure.offsetHeight <= h) return Math.floor(hi);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      measure.style.fontSize = mid + 'px';
      if (measure.offsetHeight <= h) lo = mid;
      else hi = mid;
    }
    return Math.floor(lo);
  }

  const MINI_BUG = BUG.replace('class="bug"', 'class="corner-bug"');

  function fillPaper(text, colors) {
    paper.style.setProperty('--pc', colors[0]);
    paper.style.setProperty('--pd', colors[1]);
    const label = opts.label.trim();
    const size = fitSize(text, 1240 - 2 * 104, label ? 700 - 84 - 150 : 700 - 2 * 84, 290);
    const sheet = document.createElement('div');
    sheet.className = 'sheet' + (label ? ' has-label' : '');
    sheet.innerHTML = MINI_BUG.replace('corner-bug', 'corner-bug b1') + MINI_BUG.replace('corner-bug', 'corner-bug b2') +
      (label ? `<div class="label">${esc(label)}</div>` : '');
    const words = document.createElement('div');
    words.className = 'words' + (opts.font === 'hand' ? ' hand' : '');
    words.style.fontSize = size + 'px';
    words.innerHTML = toHtml(text);
    sheet.appendChild(words);
    paper.querySelectorAll('.face.front').forEach((f) => {
      f.textContent = '';
      f.appendChild(sheet.cloneNode(true));
    });
  }

  function resetPaper() {
    paperFly.hidden = true;
    paperFly.style.transform = '';
    paperT = 'none';
    paper.className = 'paper folded';
    flapTop.style.transform = '';
    flaps.forEach((f) => (f.style.transform = ''));
    creases.classList.remove('on');
    stamp.hidden = true;
    stamp.classList.remove('go');
    answerBox.hidden = true;
    answerBtn.hidden = true;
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

    current = parseLine(nextItem());
    const colors = pick(PAPERS);
    const IN = C.inside, APEX = C.apex;

    // ready… (Bubu wiggles, then hops closer)
    await wiggle(1, 8, 360);
    await hop(400, 470, { h: 80, dur: 420, pitch: 1 });

    // big leap above the container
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
    enterContainer(true);
    body.style.transformOrigin = '50% 50%';
    body.style.transform = 'rotate(180deg)';
    x1 = B.x; y1 = B.y;
    setBubu(IN.x, IN.y);
    await Promise.all([
      anim(bubu, arcFrames(x1, y1, IN.x, IN.y, easeDown), 430, 'linear'),
      anim(body, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(180deg)' }], 430, 'ease-in'),
    ]);
    Sound.dive();
    spray(5);
    jiggleTickets(450);
    shake(450, 1.4);
    await wait(300);

    // searching among the tickets
    const SEARCH = 1800;
    Sound.rummage(SEARCH / 1000);
    const f = [{ transform: `translate(${B.x}px, ${B.y}px)` }];
    const fb = [{ transform: 'rotate(180deg)' }];
    for (let i = 0; i < 7; i++) {
      f.push({ transform: `translate(${B.x + rnd(-C.search.dx, C.search.dx)}px, ${B.y + rnd(-C.search.dy, C.search.dy * 0.7)}px)` });
      fb.push({ transform: `rotate(${180 + rnd(-24, 24)}deg)` });
    }
    f.push({ transform: `translate(${B.x}px, ${B.y}px)` });
    fb.push({ transform: 'rotate(180deg)' });
    anim(bubu, f, SEARCH, 'ease-in-out');
    anim(body, fb, SEARCH, 'ease-in-out');
    jiggleTickets(SEARCH);
    shake(SEARCH);
    for (let i = 0; i < 6; i++) setTimeout(() => spray(1), 150 + i * 260);
    await wait(SEARCH);

    // found one! (one ticket less inside)
    buildPile();
    held.style.setProperty('--c', colors[0]);
    held.hidden = false;

    // out, turning upright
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
    enterContainer(false);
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
    resetPaper();
    fillPaper(current.text, colors);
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
    answerBtn.hidden = !current.answer;
    state = 'reveal';
  }

  /* ================= after reading ================= */

  /* the answer appears under the ticket, which moves up a little */
  async function showAnswer() {
    if (state !== 'reveal' || !current.answer || !answerBox.hidden) return;
    answerBtn.hidden = true;
    const upT = flyTransform(PAPER_C, PAPER_UP, 0.78, 0);
    paperFly.style.transform = upT;
    paperT = upT;
    anim(paperFly, [{ transform: 'none' }, { transform: upT }], 450, 'cubic-bezier(.3,.7,.3,1)');
    const size = fitSize(current.answer, 900, 150, 150);
    answerText.innerHTML = toHtml(current.answer);
    answerText.className = 'answer-text words' + (opts.font === 'hand' ? ' hand' : '');
    answerText.style.fontSize = size + 'px';
    await wait(250);
    answerBox.hidden = false;
    Sound.answer();
    const r = answerBox.getBoundingClientRect();
    FX.sparkles(r.left, r.top, r.width, r.height, 20, Math.max(0.6, scale));
  }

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
    anim(paperFly, [
      { transform: paperT }, { transform: paperT + ' rotate(-2deg) scale(1.03)' },
      { transform: paperT + ' rotate(2deg) scale(1.03)' }, { transform: paperT },
    ], 600, 'ease-in-out');
    if (!happyRunning) happyJumps(2);
  }

  let happyRunning = false;
  async function happyJumps(n) {
    happyRunning = true;
    for (let i = 0; i < n; i++) await hop(B.x, B.y, { h: 110, dur: 440, pitch: 1.3, sound: false });
    happyRunning = false;
  }

  function waitFor(cond) {
    return new Promise((res) => {
      const t = setInterval(() => { if (cond()) { clearInterval(t); res(); } }, 50);
    });
  }

  async function next() {
    if (state !== 'reveal') return;
    state = 'busy';
    Sound.click();
    bravoBtn.hidden = true;
    nextBtn.hidden = true;
    answerBtn.hidden = true;
    creases.classList.remove('on');
    if (!answerBox.hidden) anim(answerBox, [{ opacity: 1 }, { opacity: 0, transform: 'translateY(60px) scale(.8)' }], 300).then(() => (answerBox.hidden = true));
    const color = getComputedStyle(paper).getPropertyValue('--pc').trim();

    // the ticket flies into the basket
    const endT = flyTransform(PAPER_C, BASKET, 0.09, 30);
    const midT = flyTransform(PAPER_C, { x: 1150, y: 260 }, 0.45, 12);
    const fromT = paperT;
    paperFly.style.transform = endT;
    veil.classList.remove('on');
    Sound.whoosh(0.6, false, 0.2);
    await anim(paperFly, [{ transform: fromT, opacity: 1 }, { transform: midT, opacity: 1, offset: 0.45 }, { transform: endT, opacity: 0.6 }], 720, 'cubic-bezier(.5,0,.4,1)');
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

  /* every ticket was taken out */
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
    // tickets jump from the basket back into the container
    const flying = [...basketPile.children].slice(-10);
    const o = C.opening;
    enterContainer(true);
    flying.forEach((t, i) => {
      const r = t.getBoundingClientRect();
      const sx = (r.left - ox) / scale, sy = (r.top - oy) / scale;
      const clone = ticketEl(t.style.getPropertyValue('--c'), 0, 0, 0);
      bubuLayer.appendChild(clone);
      const tx = o.cx - 38 + rnd(-o.rx * 0.5, o.rx * 0.5), ty = o.y + 200;
      const f = [];
      for (let k = 0; k <= 16; k++) {
        const s = k / 16;
        f.push({ transform: `translate(${sx + (tx - sx) * s}px, ${sy + (ty - sy) * s - 380 * 4 * s * (1 - s)}px) rotate(${s * 360}deg)`, offset: s });
      }
      t.remove();
      setTimeout(() => anim(clone, f, 900, 'linear').then(() => clone.remove()), i * 90);
    });
    basketPile.textContent = '';
    await wait(flying.length * 90 + 900);
    enterContainer(false);
    buildPile();
    jiggleTickets(500);
    shake(500);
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
    setTheme(opts.theme);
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
  answerBtn.addEventListener('click', showAnswer);
  $('refillBtn').addEventListener('click', refill);

  addEventListener('keydown', (e) => {
    if (state === 'off' || !$('setup').hidden) return;
    if (e.target.closest && e.target.closest('button, textarea, input, select')) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (state === 'idle') draw();
      else if (state === 'reveal') next();
      else if (state === 'empty') refill();
    } else if (e.key === 'b' || e.key === 'B') {
      bravo();
    } else if (e.key === 'r' || e.key === 'R') {
      showAnswer();
    }
  });

  setBubu(-300, HOME.y);
  setTheme(Themes.list[0].id);

  return {
    start,
    setTheme,   // the teacher screen shows the chosen theme behind it
    get busy() { return state === 'busy'; },
    stop() { if (state !== 'busy') state = 'off'; },
  };
})();
