/* Provocările lui Bubu — the teacher's screen: the list of tickets, the theme and the options.
   Everything on the tickets is written by the teacher. It is kept in localStorage,
   so it is there next time; "Copiază linkul" puts it in the address (#…),
   to open it on another computer. */

(() => {
  const $ = (id) => document.getElementById(id);
  const setup = $('setup');
  const list = $('list');
  const count = $('count');
  const msg = $('setupMsg');
  const hud = $('hud');
  const labelInput = $('label');
  const KEY = 'provocarile-lui-bubu:settings';
  const OLD_KEY = 'citeste-cu-bubu:settings';   // the game's first name: a list saved then is still found

  const state = { theme: Themes.list[0].id, font: 'print', letterCase: 'asis' };

  /* ----- theme buttons, one for every file in js/themes/ ----- */
  const themesBox = $('themes');
  Themes.list.forEach((t) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'theme-btn';
    b.dataset.theme = t.id;
    b.setAttribute('role', 'radio');
    b.innerHTML = `${t.icon}<span>${t.name}</span>`;
    b.addEventListener('click', () => {
      state.theme = t.id;
      show();
      save();
      Game.setTheme(t.id);
    });
    themesBox.appendChild(b);
  });

  /* ----- segmented buttons (font, letter case) ----- */
  document.querySelectorAll('.seg').forEach((seg) => {
    seg.querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => {
        state[seg.dataset.name] = b.dataset.value;
        show();
        save();
      })
    );
  });

  function show() {
    themesBox.querySelectorAll('.theme-btn').forEach((b) => {
      const on = b.dataset.theme === state.theme;
      b.classList.toggle('on', on);
      b.setAttribute('aria-checked', on);
    });
    document.querySelectorAll('.seg').forEach((seg) => {
      seg.querySelectorAll('button').forEach((b) => {
        const on = state[seg.dataset.name] === b.dataset.value;
        b.classList.toggle('on', on);
        b.setAttribute('aria-pressed', on);
      });
    });
  }

  function lines() {
    return list.value
      .split('\n')
      .map((l) => l.trim().replace(/[ \t]+/g, ' '))
      .filter((l) => l && l !== '|');
  }

  function settings() {
    return {
      list: list.value,
      label: labelInput.value,
      theme: state.theme,
      font: state.font,
      letterCase: state.letterCase,
      noRepeat: $('noRepeat').checked,
    };
  }

  function apply(s) {
    if (typeof s.list === 'string') list.value = s.list;
    if (typeof s.label === 'string') labelInput.value = s.label;
    if (Themes.list.some((t) => t.id === s.theme)) state.theme = s.theme;
    if (s.font === 'print' || s.font === 'hand') state.font = s.font;
    if (['asis', 'upper', 'lower'].includes(s.letterCase)) state.letterCase = s.letterCase;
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
      apply({ list: (s.l || []).join('\n'), label: s.e || '', theme: s.t, letterCase: s.c, font: s.f, noRepeat: s.r !== 0 });
      loaded = true;
    } catch (e) { /* bad link: ignore */ }
  }
  if (!loaded) {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY) || 'null');
      if (s) apply(s);
    } catch (e) { /* nothing saved */ }
  }
  list.placeholder = 'Câte un bilețel pe rând…\nRăspunsul, dacă vreți, după bara |';
  show();
  update();
  Game.setTheme(state.theme);

  list.addEventListener('input', update);
  labelInput.addEventListener('input', save);
  $('noRepeat').addEventListener('change', save);
  $('clearList').addEventListener('click', () => {
    if (list.value.trim() && !confirm('Ștergeți toată lista?')) return;
    list.value = '';
    update();
    list.focus();
  });

  $('copyLink').addEventListener('click', async () => {
    const s = settings();
    const code = encode({ l: lines(), e: s.label, t: s.theme, c: s.letterCase, f: s.font, r: s.noRepeat ? 1 : 0 });
    const url = location.href.split('#')[0] + '#lista=' + code;
    history.replaceState(null, '', '#lista=' + code);
    msg.style.color = '#1d8a4e';
    try {
      await navigator.clipboard.writeText(url);
      msg.textContent = 'Linkul a fost copiat. Deschideți-l pe calculatorul de la tablă.';
    } catch (e) {
      msg.textContent = 'Linkul cu lista este acum în bara de adrese: copiați-l de acolo.';
    }
  });

  /* ----- start ----- */
  function start() {
    const items = lines();
    if (!items.length) {
      msg.style.color = '';
      msg.textContent = 'Scrieți cel puțin un bilețel.';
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
      Game.start(items, { theme: s.theme, label: s.label, letterCase: s.letterCase, font: s.font, noRepeat: s.noRepeat })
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
