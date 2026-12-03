/* Citește cu Bubu — the teacher's screen: the list of words / sentences and the options.
   Everything is kept in localStorage, so the list is there next time.
   "Copiază linkul" puts the list in the address (#…), to open it on another computer. */

(() => {
  const $ = (id) => document.getElementById(id);
  const setup = $('setup');
  const list = $('list');
  const count = $('count');
  const msg = $('setupMsg');
  const hud = $('hud');
  const KEY = 'citeste-cu-bubu:settings';

  const EXAMPLES = {
    words: ['mama', 'tata', 'Ana', 'mere', 'casa', 'Bubu', 'soare', 'nor', 'lup', 'mac', 'oală', 'minge', 'rață', 'pisica', 'lună', 'pom'],
    sentences: [
      'Ana are mere.',
      'Mama are mac.',
      'Bubu e o buburuză.',
      'Tata are o casă.',
      'Soarele e sus.',
      'Eu am o minge.',
      'Pisica bea lapte.',
      'Rața e în lac.',
      'Bubu citește.',
      'Ema are un ou.',
    ],
  };

  function lines() {
    return list.value
      .split('\n')
      .map((l) => l.trim().replace(/\s+/g, ' '))
      .filter(Boolean);
  }

  function settings() {
    return {
      list: list.value,
      letterCase: document.querySelector('input[name="case"]:checked').value,
      font: document.querySelector('input[name="font"]:checked').value,
      noRepeat: $('noRepeat').checked,
    };
  }

  function apply(s) {
    if (typeof s.list === 'string') list.value = s.list;
    const c = document.querySelector(`input[name="case"][value="${s.letterCase}"]`);
    if (c) c.checked = true;
    const f = document.querySelector(`input[name="font"][value="${s.font}"]`);
    if (f) f.checked = true;
    if (typeof s.noRepeat === 'boolean') $('noRepeat').checked = s.noRepeat;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(settings())); } catch (e) { /* private mode */ }
  }

  function update() {
    const n = lines().length;
    count.textContent = n === 1 ? '1 bilețel' : `${n} bilețele`;
    msg.textContent = '';
    save();
  }

  /* ----- link with the list (base64 of UTF-8 JSON, in the #hash) ----- */
  function encode(obj) {
    const bytes = new TextEncoder().encode(JSON.stringify(obj));
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(str) {
    const bin = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  }

  // load: the link wins over what was saved on this computer
  let loaded = false;
  const m = location.hash.match(/lista=([\w-]+)/);
  if (m) {
    try {
      const s = decode(m[1]);
      apply({ list: (s.l || []).join('\n'), letterCase: s.c, font: s.f, noRepeat: s.r !== 0 });
      loaded = true;
    } catch (e) { /* bad link: ignore */ }
  }
  if (!loaded) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (s) apply(s);
      else list.value = EXAMPLES.words.join('\n');
    } catch (e) {
      list.value = EXAMPLES.words.join('\n');
    }
  }
  update();

  list.addEventListener('input', update);
  document.querySelectorAll('.opt input').forEach((i) => i.addEventListener('change', save));
  document.querySelectorAll('[data-example]').forEach((b) =>
    b.addEventListener('click', () => {
      list.value = EXAMPLES[b.dataset.example].join('\n');
      update();
    })
  );
  $('clearList').addEventListener('click', () => {
    list.value = '';
    update();
    list.focus();
  });

  $('copyLink').addEventListener('click', async () => {
    const s = settings();
    const code = encode({ l: lines(), c: s.letterCase, f: s.font, r: s.noRepeat ? 1 : 0 });
    const url = location.href.split('#')[0] + '#lista=' + code;
    history.replaceState(null, '', '#lista=' + code);
    try {
      await navigator.clipboard.writeText(url);
      msg.style.color = '#1d8a4e';
      msg.textContent = 'Linkul a fost copiat. Deschideți-l pe calculatorul de la tablă.';
    } catch (e) {
      msg.style.color = '#1d8a4e';
      msg.textContent = 'Linkul cu lista este acum în bara de adrese: copiați-l de acolo.';
    }
  });

  /* ----- start ----- */
  function start() {
    const items = lines();
    if (!items.length) {
      msg.style.color = '';
      msg.textContent = 'Scrieți cel puțin un cuvânt sau o propoziție.';
      list.focus();
      return;
    }
    Sound.init();
    Sound.click();
    const s = settings();
    setup.hidden = true;
    hud.hidden = false;
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    const fontReady = document.fonts && document.fonts.load
      ? Promise.all([
          document.fonts.load('700 100px "Andika"'),
          document.fonts.load('400 100px "Playwrite RO"'),
          document.fonts.load('800 60px "Baloo 2"'),
        ]).catch(() => {})
      : Promise.resolve();
    Promise.race([fontReady, new Promise((r) => setTimeout(r, 1500))]).then(() =>
      Game.start(items, { letterCase: s.letterCase, font: s.font, noRepeat: s.noRepeat })
    );
  }
  $('startBtn').addEventListener('click', start);

  /* ----- HUD ----- */
  $('btnSetup').addEventListener('click', () => {
    if (Game.busy) return;
    Game.stop();
    setup.hidden = false;
    hud.hidden = true;
  });

  const soundBtn = $('btnSound');
  const SPEAKER = '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>';
  const showSound = () => {
    soundBtn.innerHTML = '<svg viewBox="0 0 24 24">' + SPEAKER +
      (Sound.muted ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/>') + '</svg>';
  };
  showSound();
  soundBtn.addEventListener('click', () => {
    Sound.init();
    Sound.setMuted(!Sound.muted);
    showSound();
  });

  $('btnFullscreen').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
  });

  // the first click anywhere wakes up the sound
  addEventListener('pointerdown', () => Sound.init(), { once: true });
})();
