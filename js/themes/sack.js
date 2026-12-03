/* Provocările lui Bubu — theme "Sacul lui Moș Crăciun": sacul roșu al lui Moș Crăciun, seara, într-o cameră de sărbătoare.
   The drawings of the container are 560×460 and stand on the stage at (540, 270);
   every other position is in stage pixels (the stage is 1600×900, the table top is at y 700).
   Its look (wall, window, shelf, table) is in css/themes/sack.css. */

Themes.register({
  id: 'sack',
  name: 'Sacul lui Moș Crăciun',
  window: 'none',  // the window: 'day' (sun, clouds), 'night' (moon, stars, snow) or 'none'
  sound: 'fabric',  // what the search sounds like: 'glass', 'fabric' or 'bells'
  garland: { colors: ['#d32f2f', '#2e9d57', '#e0a21e', '#b71c1c', '#1b7a43'], lights: true },

  container: {
    // outline of the container, in the coordinates of its drawings (Bubu is seen only inside it, or above the opening)
    body: 'M115,70 C120,95 140,110 130,130 C40,180 0,300 30,390 C55,455 180,462 280,462 C380,462 505,455 530,390 C560,300 520,180 430,130 C420,110 440,95 445,70 Z',
    opening: { cx: 820, y: 340, rx: 165 },  // the mouth, on the stage: centre x, y and half-width
    seeThrough: false,  // true: the tickets inside are seen (glass); false: only those sticking out of the mouth
    inside: { x: 705, y: 420 },  // Bubu (top-left corner) while searching inside
    apex: { x: 705, y: 20 },  // Bubu above the mouth, before diving in
    search: { dx: 60, dy: 25 },  // how far Bubu moves while searching
    shake: 'squash',  // how the container moves: 'rock', 'squash' or 'tilt'
    pivot: '820px 730px',  // the point it rocks / tilts around
    tag: { x: 995, y: 395 },  // the label with the number of tickets left
    shadow: { x: 560, w: 520 },  // the shadow on the table
  },

  // behind the tickets and Bubu
  back: `
    <svg class="bowl-svg back" viewBox="0 0 560 460" aria-hidden="true">
      <ellipse cx="280" cy="70" rx="165" ry="30" fill="#4a0d12" stroke="#b71c1c" stroke-width="18"/>
    </svg>`,

  // in front of the tickets and Bubu
  front: `
    <svg class="bowl-svg front" viewBox="0 0 560 460" aria-hidden="true">
      <defs>
        <radialGradient id="sackRed" cx=".35" cy=".4" r=".75">
          <stop offset="0" stop-color="#f05454"/>
          <stop offset=".55" stop-color="#cc2a2a"/>
          <stop offset="1" stop-color="#8e1414"/>
        </radialGradient>
      </defs>
      <path d="M115,70 C120,95 140,110 130,130 C40,180 0,300 30,390 C55,455 180,462 280,462 C380,462 505,455 530,390 C560,300 520,180 430,130 C420,110 440,95 445,70 Z" fill="url(#sackRed)" stroke="#7a1010" stroke-width="4"/>
      <g fill="none" stroke="#6e0b0b" stroke-opacity=".35" stroke-width="8" stroke-linecap="round">
        <path d="M160,150 C120,230 118,330 160,425"/>
        <path d="M295,150 C318,250 300,350 320,450"/>
        <path d="M405,150 C450,240 444,330 410,425"/>
        <path d="M175,130 L190,104 M230,136 L234,102 M330,136 L326,102 M385,130 L370,104"/>
      </g>
      <path d="M90,210 C66,270 70,330 98,380" fill="none" stroke="#ffffff" stroke-opacity=".22" stroke-width="16" stroke-linecap="round"/>
      <!-- a white star on the sack -->
      <path transform="translate(205,300) rotate(-12) scale(3.6)" d="M0,-12 L3.5,-4 L12,-3.7 L5.6,2 L7.4,10.5 L0,6 L-7.4,10.5 L-5.6,2 L-12,-3.7 L-3.5,-4 Z" fill="#fff4d6" stroke="#f2b632" stroke-width="1.2" stroke-linejoin="round"/>
      <!-- patch -->
      <g transform="translate(372,300) rotate(10)">
        <rect x="-44" y="-38" width="88" height="76" rx="8" fill="#2e9d57"/>
        <rect x="-36" y="-30" width="72" height="60" rx="5" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/>
      </g>
      <!-- golden rope with a bow -->
      <path d="M126,120 C200,142 360,142 434,120" fill="none" stroke="#e0a21e" stroke-width="18" stroke-linecap="round"/>
      <path d="M126,120 C200,142 360,142 434,120" fill="none" stroke="#ffd25a" stroke-width="6" stroke-dasharray="10 9" stroke-linecap="round"/>
      <g transform="translate(330,136)">
        <ellipse cx="-24" cy="-6" rx="26" ry="14" transform="rotate(-20)" fill="none" stroke="#e0a21e" stroke-width="9"/>
        <ellipse cx="24" cy="-6" rx="26" ry="14" transform="rotate(20)" fill="none" stroke="#e0a21e" stroke-width="9"/>
        <path d="M-4,4 C-14,30 -20,52 -26,74 M4,4 C12,30 16,52 20,78" fill="none" stroke="#e0a21e" stroke-width="7" stroke-linecap="round"/>
        <circle cx="-27" cy="82" r="10" fill="#ffcc3a" stroke="#c98a10" stroke-width="3"/>
        <circle cx="21" cy="86" r="10" fill="#ffcc3a" stroke="#c98a10" stroke-width="3"/>
        <circle r="11" fill="#ffcc3a" stroke="#c98a10" stroke-width="3"/>
      </g>
      <!-- front of the opening (rolled edge) -->
      <path d="M115,70 A165,30 0 0 0 445,70" fill="none" stroke="#d32f2f" stroke-width="22" stroke-linecap="round"/>
      <path d="M128,78 A156,25 0 0 0 432,78" fill="none" stroke="#ff7070" stroke-width="5" stroke-linecap="round"/>
    </svg>`,

  // on the wall
  wall: `
    <div class="xmas-tree">
      <i class="layer l1"></i><i class="layer l2"></i><i class="layer l3"></i><i class="layer l4"></i>
      <b class="swag s1"></b><b class="swag s2"></b><b class="swag s3"></b>
      <s class="ball" style="left:150px;top:150px;--b:#ffd23f"></s>
      <s class="ball" style="left:230px;top:200px;--b:#4db8ff"></s>
      <s class="ball" style="left:120px;top:260px;--b:#ff4d6d"></s>
      <s class="ball" style="left:270px;top:300px;--b:#ffd23f"></s>
      <s class="ball" style="left:180px;top:340px;--b:#b56bff"></s>
      <s class="ball" style="left:90px;top:400px;--b:#4db8ff"></s>
      <s class="ball" style="left:320px;top:420px;--b:#ff4d6d"></s>
      <s class="ball" style="left:220px;top:450px;--b:#ffd23f"></s>
      <s class="ball" style="left:60px;top:480px;--b:#ffd23f"></s>
      <s class="ball" style="left:360px;top:500px;--b:#4db8ff"></s>
      <u class="tree-star"></u>
    </div>`,

  // on the shelf, right of the window
  shelf: `
    <div class="deco-sack">
      <div class="mini-tree"><i class="t1"></i><i class="t2"></i><i class="t3"></i><b class="top-star"></b><s class="ball b1"></s><s class="ball b2"></s><s class="ball b3"></s><s class="ball b4"></s><u></u></div>
      <div class="gift g1"></div>
      <div class="gift g2"></div>
      <div class="gift g3"></div>
    </div>`,

  // on the table, left of Bubu
  table: `
    <div class="gift big"></div>
    <div class="gift small"></div>`,

  // small picture on the teacher screen
  icon: `<svg viewBox="0 0 64 56" aria-hidden="true"><path d="M20,8 C21,13 24,15 22,18 C6,26 4,44 12,50 C20,55 44,55 52,50 C60,44 58,26 42,18 C40,15 43,13 44,8 Z" fill="#d32f2f" stroke="#7a1010" stroke-width="2.5"/><path d="M22,18 Q32,22 42,18" stroke="#ffcc3a" stroke-width="4" fill="none"/><ellipse cx="32" cy="8" rx="12" ry="3.5" fill="#4a0d12" stroke="#b71c1c" stroke-width="3"/></svg>`,
});
