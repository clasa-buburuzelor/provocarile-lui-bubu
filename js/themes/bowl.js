/* Provocările lui Bubu — theme "Bolul": bolul de sticlă cu bilețele, într-o clasă luminoasă, ziua.
   The drawings of the container are 560×460 and stand on the stage at (540, 270);
   every other position is in stage pixels (the stage is 1600×900, the table top is at y 700).
   Its look (wall, window, shelf, table) is in css/themes/bowl.css. */

Themes.register({
  id: 'bowl',
  name: 'Bolul',
  window: 'day',  // the window: 'day' (sun, clouds), 'night' (moon, stars, snow) or 'none'
  sound: 'glass',  // what the search sounds like: 'glass', 'fabric' or 'bells'
  garland: { colors: ['#ff5d73', '#ffb400', '#2fb36b', '#4aa3df', '#9b6bd6', '#ff8a3c'], lights: false },

  container: {
    // outline of the container, in the coordinates of its drawings (Bubu is seen only inside it, or above the opening)
    body: 'M70,60 C10,120 -10,300 110,420 L450,420 C570,300 550,120 490,60 Z',
    opening: { cx: 820, y: 330, rx: 210 },  // the mouth, on the stage: centre x, y and half-width
    seeThrough: true,  // true: the tickets inside are seen (glass); false: only those sticking out of the mouth
    inside: { x: 705, y: 425 },  // Bubu (top-left corner) while searching inside
    apex: { x: 705, y: 20 },  // Bubu above the mouth, before diving in
    search: { dx: 75, dy: 30 },  // how far Bubu moves while searching
    shake: 'rock',  // how the container moves: 'rock', 'squash' or 'tilt'
    pivot: '820px 700px',  // the point it rocks / tilts around
    tag: { x: 1010, y: 430 },  // the label with the number of tickets left
    shadow: { x: 600, w: 440 },  // the shadow on the table
  },

  // behind the tickets and Bubu
  back: `
    <svg class="bowl-svg back" viewBox="0 0 560 460" aria-hidden="true">
      <defs>
        <linearGradient id="glassBack" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#bfe6ff" stop-opacity=".75"/>
          <stop offset=".5" stop-color="#e6f6ff" stop-opacity=".35"/>
          <stop offset="1" stop-color="#bfe6ff" stop-opacity=".75"/>
        </linearGradient>
      </defs>
      <path d="M70,60 C10,120 -10,300 110,420 L450,420 C570,300 550,120 490,60 Z" fill="url(#glassBack)"/>
      <ellipse cx="280" cy="60" rx="210" ry="36" fill="#a9d6f2" fill-opacity=".55" stroke="#ffffff" stroke-opacity=".85" stroke-width="7"/>
    </svg>`,

  // in front of the tickets and Bubu
  front: `
    <svg class="bowl-svg front" viewBox="0 0 560 460" aria-hidden="true">
      <defs>
        <linearGradient id="glassFront" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#d6f0ff" stop-opacity=".45"/>
          <stop offset=".35" stop-color="#ffffff" stop-opacity=".08"/>
          <stop offset=".7" stop-color="#ffffff" stop-opacity=".05"/>
          <stop offset="1" stop-color="#cbe9fb" stop-opacity=".5"/>
        </linearGradient>
        <linearGradient id="ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ff7c98"/>
          <stop offset="1" stop-color="#e5466b"/>
        </linearGradient>
      </defs>
      <!-- foot -->
      <ellipse cx="280" cy="428" rx="168" ry="26" fill="#d9f1ff" fill-opacity=".8" stroke="#ffffff" stroke-width="5"/>
      <ellipse cx="280" cy="420" rx="170" ry="16" fill="#bfe3f8" fill-opacity=".6"/>
      <!-- body -->
      <path d="M70,60 C10,120 -10,300 110,420 L450,420 C570,300 550,120 490,60" fill="url(#glassFront)" stroke="#7fb8dc" stroke-opacity=".55" stroke-width="9"/>
      <path d="M70,60 C10,120 -10,300 110,420 L450,420 C570,300 550,120 490,60" fill="none" stroke="#ffffff" stroke-opacity=".9" stroke-width="4"/>
      <!-- shine -->
      <path d="M78,140 C52,200 58,290 120,368" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="16" stroke-linecap="round"/>
      <path d="M100,108 L92,122" stroke="#ffffff" stroke-opacity=".8" stroke-width="12" stroke-linecap="round"/>
      <path d="M486,170 C500,230 492,280 466,330" fill="none" stroke="#ffffff" stroke-opacity=".5" stroke-width="9" stroke-linecap="round"/>
      <!-- front of the rim -->
      <path d="M70,60 A210,36 0 0 0 490,60" fill="none" stroke="#ffffff" stroke-width="11" stroke-linecap="round"/>
      <path d="M80,66 A205,32 0 0 0 480,66" fill="none" stroke="#9fd3f1" stroke-opacity=".7" stroke-width="3"/>
      <!-- ribbon with a bow -->
      <path d="M46,112 Q280,168 514,112 L518,134 Q280,192 42,134 Z" fill="url(#ribbon)" stroke="#c7355a" stroke-width="2"/>
      <g transform="translate(280,150)">
        <path d="M0,0 C-30,-40 -84,-30 -70,4 C-60,30 -24,18 0,0 Z" fill="#ff7c98" stroke="#c7355a" stroke-width="3"/>
        <path d="M0,0 C30,-40 84,-30 70,4 C60,30 24,18 0,0 Z" fill="#ff7c98" stroke="#c7355a" stroke-width="3"/>
        <path d="M-6,8 L-34,62 L-16,56 L-8,72 L4,14 Z" fill="#ff6a8b" stroke="#c7355a" stroke-width="3"/>
        <path d="M6,8 L34,62 L16,56 L8,72 L-4,14 Z" fill="#ff6a8b" stroke="#c7355a" stroke-width="3"/>
        <circle r="15" fill="#e5466b" stroke="#c7355a" stroke-width="3"/>
        <circle cx="-5" cy="-5" r="4" fill="#fff" opacity=".6"/>
      </g>
    </svg>`,

  // on the wall
  wall: ``,

  // on the shelf, right of the window
  shelf: `
    <div class="deco-bowl">
    <div class="books">
      <span style="--h:118px;--c:#e85d75"></span>
      <span style="--h:100px;--c:#4aa3df"></span>
      <span style="--h:128px;--c:#f6b93b"></span>
      <span style="--h:92px;--c:#6ab04c"></span>
      <span class="lean" style="--h:112px;--c:#9b6bd6"></span>
    </div>
    <div class="plant"><div class="leaf l1"></div><div class="leaf l2"></div><div class="leaf l3"></div><div class="leaf l4"></div></div>
    <div class="pot"></div>
    <div class="abc"><span>A</span><span>B</span><span>C</span></div>
    </div>`,

  // on the table, left of Bubu
  table: ``,

  // small picture on the teacher screen
  icon: `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M10,10 C2,20 2,40 16,50 L48,50 C62,40 62,20 54,10 Z" fill="#cfeeff" stroke="#6fb1da" stroke-width="3"/><ellipse cx="32" cy="10" rx="22" ry="5" fill="#a9d6f2" stroke="#fff" stroke-width="2"/><rect x="18" y="36" width="12" height="8" rx="2" fill="#fff3a8"/><rect x="31" y="38" width="12" height="8" rx="2" fill="#ffd6e0" transform="rotate(15 37 42)"/><path d="M8,22 Q32,30 56,22" stroke="#ff7c98" stroke-width="4" fill="none"/></svg>`,
});
