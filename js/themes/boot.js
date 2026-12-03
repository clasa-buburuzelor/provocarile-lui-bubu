/* Provocările lui Bubu — theme "Cizmulița lui Moș Nicolae": cizmulița roșie cu blăniță albă, în noaptea de Moș Nicolae.
   The drawings of the container are 560×460 and stand on the stage at (540, 270);
   every other position is in stage pixels (the stage is 1600×900, the table top is at y 700).
   Its look (wall, window, shelf, table) is in css/themes/boot.css. */

Themes.register({
  id: 'boot',
  name: 'Cizmulița lui Moș Nicolae',
  window: 'night',  // the window: 'day' (sun, clouds), 'night' (moon, stars, snow) or 'none'
  sound: 'bells',  // what the search sounds like: 'glass', 'fabric' or 'bells'
  garland: { colors: ['#3f7fd6', '#e53935', '#7fb3ef', '#2e9d57', '#c62828'], lights: true },

  container: {
    // outline of the container, in the coordinates of its drawings (Bubu is seen only inside it, or above the opening)
    body: 'M58,62 L64,300 C64,380 58,436 100,446 L468,446 C540,446 560,400 530,362 C500,326 420,318 362,280 L345,62 Z',
    opening: { cx: 740, y: 332, rx: 140 },  // the mouth, on the stage: centre x, y and half-width
    seeThrough: false,  // true: the tickets inside are seen (glass); false: only those sticking out of the mouth
    inside: { x: 625, y: 420 },  // Bubu (top-left corner) while searching inside
    apex: { x: 625, y: 20 },  // Bubu above the mouth, before diving in
    search: { dx: 30, dy: 25 },  // how far Bubu moves while searching
    shake: 'tilt',  // how the container moves: 'rock', 'squash' or 'tilt'
    pivot: '640px 725px',  // the point it rocks / tilts around
    tag: { x: 915, y: 470 },  // the label with the number of tickets left
    shadow: { x: 590, w: 520 },  // the shadow on the table
  },

  // behind the tickets and Bubu
  back: `
    <svg class="bowl-svg back" viewBox="0 0 560 460" aria-hidden="true">
      <ellipse cx="200" cy="62" rx="162" ry="32" fill="#ffffff" stroke="#dfe6ef" stroke-width="3"/>
      <ellipse cx="200" cy="64" rx="136" ry="21" fill="#5c0b12"/>
    </svg>`,

  // in front of the tickets and Bubu
  front: `
    <svg class="bowl-svg front" viewBox="0 0 560 460" aria-hidden="true">
      <defs>
        <linearGradient id="bootRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#a71d1d"/>
          <stop offset=".25" stop-color="#e53935"/>
          <stop offset=".6" stop-color="#d32f2f"/>
          <stop offset="1" stop-color="#9e1b1b"/>
        </linearGradient>
        <path id="snowStar" d="M0,-12 L3.5,-4 L12,-3.7 L5.6,2 L7.4,10.5 L0,6 L-7.4,10.5 L-5.6,2 L-12,-3.7 L-3.5,-4 Z"/>
      </defs>
      <path d="M58,62 L64,300 C64,380 58,436 100,446 L468,446 C540,446 560,400 530,362 C500,326 420,318 362,280 L345,62 Z" fill="url(#bootRed)" stroke="#7a1010" stroke-width="4" stroke-linejoin="round"/>
      <path d="M58,428 C58,446 76,456 100,456 L470,456 C520,456 554,440 556,410 L548,404 C544,430 512,442 468,442 L100,442 C80,442 64,438 58,428 Z" fill="#6b3f1d"/>
      <rect x="60" y="414" width="98" height="44" rx="8" fill="#5a3416"/>
      <ellipse cx="478" cy="392" rx="46" ry="22" fill="#ffffff" opacity=".16"/>
      <path d="M104,150 C98,220 98,280 108,330" fill="none" stroke="#ffffff" stroke-opacity=".25" stroke-width="14" stroke-linecap="round"/>
      <path d="M366,292 C424,326 500,336 524,366" fill="none" stroke="#ffd0d0" stroke-width="3" stroke-dasharray="9 8"/>
      <g fill="#ffffff" opacity=".9">
        <use href="#snowStar" transform="translate(210,230) scale(1.3)"/>
        <use href="#snowStar" transform="translate(280,340) rotate(20)"/>
        <use href="#snowStar" transform="translate(150,360) rotate(-15) scale(.9)"/>
        <use href="#snowStar" transform="translate(430,400) rotate(10) scale(.8)"/>
        <use href="#snowStar" transform="translate(300,190) rotate(-25) scale(.7)"/>
      </g>
      <!-- white fur cuff -->
      <path d="M38,62 A162,32 0 0 0 362,62 L364,124 C340,140 316,124 292,138 C268,124 244,140 220,128 C196,140 172,124 148,138 C124,124 100,140 76,128 C60,138 46,130 36,124 Z" fill="#ffffff" stroke="#d5deea" stroke-width="3" stroke-linejoin="round"/>
      <g fill="#e6edf6">
        <circle cx="70" cy="104" r="7"/><circle cx="120" cy="112" r="6"/><circle cx="180" cy="108" r="8"/>
        <circle cx="250" cy="112" r="6"/><circle cx="330" cy="104" r="7"/><circle cx="96" cy="88" r="5"/><circle cx="300" cy="90" r="5"/>
      </g>
      <!-- holly -->
      <g transform="translate(296,96)">
        <path d="M0,0 C-14,-20 -40,-22 -54,-10 C-44,-8 -40,0 -44,6 C-30,2 -18,8 0,0 Z" fill="#2e9d57" stroke="#1d6b3a" stroke-width="2"/>
        <path d="M0,0 C14,-22 40,-24 54,-12 C44,-10 40,-2 44,4 C30,0 18,6 0,0 Z" fill="#38b265" stroke="#1d6b3a" stroke-width="2"/>
        <circle cx="-6" cy="4" r="8" fill="#e53935" stroke="#9e1b1b" stroke-width="2"/>
        <circle cx="8" cy="6" r="8" fill="#e53935" stroke="#9e1b1b" stroke-width="2"/>
        <circle cx="1" cy="-7" r="8" fill="#e53935" stroke="#9e1b1b" stroke-width="2"/>
      </g>
    </svg>`,

  // on the wall
  wall: `
    <svg class="flake" style="left:470px;top:190px;width:120px" viewBox="-50 -50 100 100"><use href="#paperFlake"/></svg>
    <svg class="flake" style="left:1060px;top:160px;width:96px;animation-delay:-8s" viewBox="-50 -50 100 100"><use href="#paperFlake"/></svg>
    <svg class="flake" style="left:1510px;top:400px;width:84px;animation-delay:-3s" viewBox="-50 -50 100 100"><use href="#paperFlake"/></svg>
    <svg class="flake" style="left:20px;top:470px;width:70px;animation-delay:-12s" viewBox="-50 -50 100 100"><use href="#paperFlake"/></svg>
    <svg width="0" height="0" style="position:absolute">
      <defs>
        <g id="paperFlake" fill="#ffffff" stroke="#cfe0f5" stroke-width="1.2">
          <path id="flakeArm" d="M-3,0 L-3,-40 L-8,-44 L-3,-46 L0,-50 L3,-46 L8,-44 L3,-40 L3,0 Z M-3,-22 L-14,-32 L-11,-35 L0,-25 L11,-35 L14,-32 L3,-22 Z"/>
          <use href="#flakeArm" transform="rotate(60)"/><use href="#flakeArm" transform="rotate(120)"/>
          <use href="#flakeArm" transform="rotate(180)"/><use href="#flakeArm" transform="rotate(240)"/><use href="#flakeArm" transform="rotate(300)"/>
          <circle r="8"/>
        </g>
      </defs>
    </svg>`,

  // on the shelf, right of the window
  shelf: `
    <div class="deco-boot">
      <div class="candle"><i class="flame"></i></div>
      <div class="candle small"><i class="flame"></i></div>
      <div class="fruit-bowl"><s class="tang t1"></s><s class="tang t2"></s><s class="tang t3"></s></div>
    </div>`,

  // on the table, left of Bubu
  table: `
    <s class="tang t1"></s><s class="tang t2"></s>
    <s class="nut n1"></s><s class="nut n2"></s><s class="nut n3"></s>
    <div class="cane"></div>`,

  // small picture on the teacher screen
  icon: `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M14,10 L15,36 C15,46 14,50 20,51 L50,51 C60,51 61,44 57,40 C53,36 44,35 38,31 L37,10 Z" fill="#d32f2f" stroke="#7a1010" stroke-width="2.5" stroke-linejoin="round"/><rect x="11" y="6" width="29" height="10" rx="5" fill="#fff" stroke="#d5deea" stroke-width="2"/><circle cx="33" cy="11" r="2.6" fill="#e53935"/></svg>`,
});
