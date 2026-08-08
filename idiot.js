/*
   YOU ARE AN IDIOT
   Trigger: youareanidiot
   Stop:    stopidiot
*/
(function () {
  'use strict';

  const _s = document.createElement('style');
  _s.textContent = `
    .yaai-question {
      position: fixed;
      width: 760px;
    }
    .yaai-q-body {
      background: #fff;
      padding: 8px;
      text-align: center;
    }
    .yaai-q-img {
      width: 100%;
      display: block;
    }
    .yaai-q-label {
      font-family: Verdana, Arial, sans-serif;
      font-size: 18px;
      font-weight: bold;
      margin: 10px 0 8px;
      color: #FFFFF0;
    }
    .yaai-q-btns {
      display: flex;
      gap: 6px;
      justify-content: center;
      margin-bottom: 6px;
    }
    .yaai-q-btns button {
      font-family: Verdana, Arial, sans-serif;
      font-size: 12px;
      min-width: 100px;
    }
    .yaai-haha {
      position: fixed;
    }
    .yaai-haha-body {
      padding: 0 !important;
      overflow: hidden;
      height: 212px;
    }
    .yaai-haha-body img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }
    .yaai-hang, .yaai-hang * { cursor: wait !important; }
    .yaai-dead, .yaai-dead * { cursor: none !important; }

    #yaai-smear {
      position: fixed; inset: 0; z-index: 2147483640; pointer-events: none;
    }
    #yaai-smear .yaai-stamp { position: fixed; }
    #yaai-smear .yaai-dead-body {
      background: #c0c0c0 !important;
      min-height: 60px;
    }
    #yaai-smear .yaai-dead-body > * { visibility: hidden; }

    #yaai-vga {
      position: fixed; inset: 0; width: 100vw; height: 100vh;
      z-index: 2147483643; pointer-events: none;
      image-rendering: pixelated; image-rendering: crisp-edges;
    }

    .yaai-gpf { position: fixed; width: 430px; z-index: 2147483641; }
    .yaai-gpf .window-body {
      display: flex; gap: 14px; align-items: flex-start; padding: 14px 12px 10px;
    }
    .yaai-gpf p {
      margin: 0 0 8px; font-family: 'Pixelated MS Sans Serif', Arial, sans-serif;
      font-size: 12px; line-height: 1.45;
    }
    .yaai-gpf .yaai-gpf-sub { color: #444; }
    .yaai-gpf .yaai-gpf-btns {
      display: flex; gap: 8px; justify-content: flex-end; margin-top: 12px;
    }
    .yaai-gpf .yaai-gpf-btns button { min-width: 88px; }
    #yaai-bsod {
      position: fixed; inset: 0; z-index: 2147483647;
      background: #0000aa; color: #fff;
      font-family: 'Lucida Console', 'Courier New', monospace;
      font-size: 15px; line-height: 1.5;
      padding: 8% 12%; box-sizing: border-box;
      user-select: none; cursor: none;
    }
    #yaai-bsod .yaai-bsod-h {
      background: #aaa; color: #0000aa;
      display: inline-block; padding: 0 8px; margin-bottom: 18px;
    }
    #yaai-bsod p { margin: 0 0 14px; }
    #yaai-countdown {
      position: fixed; top: 8px; left: 50%; transform: translateX(-50%);
      z-index: 2147483646; pointer-events: none; white-space: nowrap;
      font-family: 'Comic Sans MS', 'Comic Sans', cursive;
      font-size: 22px; font-weight: bold; color: #9d04cc;
      text-shadow: 0 0 8px #9d04cc, 0 0 2px #fff;
    }
    #yaai-skip {
      position: fixed; left: 6px; z-index: 2147483646;
      font-family: 'Pixelated MS Sans Serif', Arial, sans-serif;
      font-size: 11px; padding: 2px 7px; min-width: 0; cursor: pointer;
    }
  `;
  document.head.appendChild(_s);

  const HAHA_W = 291;
  const MAX_HAHAS = 50;
  const INITIAL_HAHAS = 3;
  const SPAWN_ON_CLOSE = 3;
  const SPAWN_EVERY_MS = 1400;
  const SPAWN_PER_TICK = 2;
  const FULL_FACTOR  = 1;
  const SLOW_FACTOR  = 0.55;
  const FAST_WINDOWS = 10;

  /* timeline in ms, the whole run is 45 seconds */
  const MELTDOWN_AT   = 30000;
  const GLITCH_AT     = 40000;
  const BSOD_AT       = 45000;
  const MELTDOWN_MAX  = 350;
  const MELTDOWN_EVERY_MS = 90;
  const MELTDOWN_PER_TICK = 6;

  const FONT_COLOURS = [
    '#FFFFF0',
    '#FFB6C1',
    '#87CEFA',
    '#00FF00',
    '#9370DB',
    '#00FA9A',
    '#FFC0CB',
    '#FF0000',
    '#FFFAFA',
  ];

  let isRunning         = false;
  let audioShort        = null;
  let audioLong         = null;
  let usingLong         = false;
  let questionEls       = [];
  let fontColourInterval= null;
  let fontColourIdx     = 0;
  let keyHandler        = null;
  let spawnInterval     = null;
  let iconBackup        = [];
  let containEl         = null;
  let termEl            = null;
  let meltdown          = false;
  let meltdownInterval  = null;
  let timers            = [];
  let bsodEl            = null;
  let bsodDismiss       = null;
  let spawnCount        = 0;
  let glitchAudioInterval = null;
  let countdownEl       = null;
  let countdownInterval = null;
  let runStart          = 0;
  let skipBtn           = null;
  let zTop              = 20000;

  /* stage offsets from the start of the crash */
  const S_SMEAR = 900;
  const S_VGA   = 1800;
  const S_TEAR  = 2400;
  const S_ROT   = 3400;
  const S_TOTAL = 4400;
  const S_BLACK = 4750;
  const S_END   = 5000;

  const EGA = ['#000000','#0000aa','#00aa00','#00aaaa','#aa0000','#aa00aa','#aa5500','#aaaaaa',
               '#555555','#5555ff','#55ff55','#55ffff','#ff5555','#ff55ff','#ffff55','#ffffff'];
  const VGA_W = 320, VGA_H = 200;
  const CP437 = '░▒▓│┤║╗╝┐└┴┬├─┼' +
                '☺☻♥♦♣♠•◘○♂♀♪♫☼' +
                '►◄↕‼¶§▬↑↓→←∟↔▲▼0123456789ABCDEF';
  const VRAM_STRINGS = ['YOUAREANIDIOT', 'HAHAHAHA', 'GDI.EXE', 'KRNL386', 'IDIOT(01)+00010E36',
                        'VMM32.VXD', '0028:C000IDIOT'];

  const GPF_DIALOGS = [
    { app: 'IDIOT',
      body: 'This program has performed an illegal operation and will be shut down.',
      sub:  'IDIOT caused a general protection fault in module GDI.EXE at 0005:00001b8f.' },
    { app: 'EXPLORER',
      body: 'This program has performed an illegal operation and will be shut down.',
      sub:  'If the problem persists, contact the program vendor.' },
    { app: 'KRNL386',
      body: 'Insufficient memory to run this application.',
      sub:  'Quit one or more Windows applications and try again.' },
  ];

  const STAGES = [
    { at: 0,       css: 'grayscale(.15) contrast(1.05)' },
    { at: S_SMEAR, css: 'grayscale(.3) contrast(1.2) saturate(.75)' },
    { at: S_VGA,   css: 'url(#yaai-f-crush) contrast(1.15)' },
    { at: S_TEAR,  css: 'url(#yaai-f-crush) url(#yaai-f-bgr) contrast(1.3)' },
    { at: S_ROT,   css: 'url(#yaai-f-crush) saturate(.25) brightness(1.15) contrast(1.5)' },
    { at: S_TOTAL, css: 'url(#yaai-f-burn) contrast(2)' },
    { at: S_BLACK, css: 'none' },
  ];

  let glitchT0     = 0;
  let glitchRAF    = null;
  let glitchLast   = 0;
  let stageIdx     = -1;
  let curFilter    = '';
  let vgaCanvas    = null, vgaCtx = null;
  let smearLayer   = null;
  let gpfEls       = [];
  let beepCtx      = null;
  let glitchVol0   = null;
  let glitchCfg    = {};
  let glitchTimers = [];
  function gLater(fn, ms) { glitchTimers.push(setTimeout(fn, ms)); }
  function alive() { return glitchT0 !== 0 && (!glitchCfg.alive || glitchCfg.alive()); }

  function getDesktopBounds() {
    const tb = document.getElementById('windows-taskbar');
    const tbH = tb ? tb.offsetHeight : 28;
    return { w: window.innerWidth, h: window.innerHeight - tbH };
  }

  function initAudio() {
    if (audioShort) return;
    audioShort = new Audio('you-are-an-idiot.mp3');
    audioLong  = new Audio('you-are-an-idiot-long.mp3');
    audioShort.volume = 0.7;
    audioLong.volume  = 0.7;
    audioLong.loop    = true;
  }

  function switchToLong() {
    if (usingLong) return;
    usingLong = true;
    audioShort.pause();
    audioLong.currentTime = 0;
    audioLong.play().catch(() => {});
  }

  function randVel(factor) {
    const mult = window.screen.height >= 1440 ? 2 : 1;
    return (1 + Math.round(Math.random() * 34)) * mult * factor;
  }

  const BOUNCE_INTERVAL = 1000 / 60;

  function startBounce(win) {
    const db = getDesktopBounds();
    const speed = spawnCount < FAST_WINDOWS ? FULL_FACTOR : SLOW_FACTOR;
    spawnCount++;
    const s = {
      speed,
      x:  20 + Math.random() * Math.max(10, db.w - HAHA_W - 40),
      y:  20 + Math.random() * Math.max(10, db.h - 360),
      vx: (Math.random() < 0.5 ? 1 : -1) * randVel(speed),
      vy: (Math.random() < 0.5 ? 1 : -1) * randVel(speed),
      lastTick: performance.now(),
    };
    win.style.left = s.x + 'px';
    win.style.top  = s.y + 'px';

    function step(timestamp) {
      if (!win.isConnected || win._dying) return;

      const elapsed = timestamp - s.lastTick;
      if (elapsed < BOUNCE_INTERVAL) {
        s.raf = requestAnimationFrame(step);
        return;
      }
      s.lastTick = timestamp - (elapsed % BOUNCE_INTERVAL);

      const b    = getDesktopBounds();
      const maxX = b.w - HAHA_W;
      const maxY = b.h - (win.offsetHeight || 345);

      s.x += s.vx;
      s.y += s.vy;

      if (s.x >= maxX) {
        s.x  = maxX;
        s.vx = -randVel(s.speed);
        if      (s.vy < 0) s.vy = -randVel(s.speed);
        else if (s.vy > 0) s.vy =  randVel(s.speed);
      }
      if (s.y >= maxY) {
        s.y  = maxY;
        s.vy = -randVel(s.speed);
        if      (s.vx < 0) s.vx = -randVel(s.speed);
        else if (s.vx > 0) s.vx =  randVel(s.speed);
      }
      if (s.x <= 0) {
        s.x  = 0;
        s.vx = randVel(s.speed);
        if      (s.vy < 0) s.vy = -randVel(s.speed);
        else if (s.vy > 0) s.vy =  randVel(s.speed);
      }
      if (s.y <= 0) {
        s.y  = 0;
        s.vy = randVel(s.speed);
      }

      win.style.left = s.x + 'px';
      win.style.top  = s.y + 'px';
      s.raf = requestAnimationFrame(step);
    }
    s.raf = requestAnimationFrame(step);
    win._bounce = s;
  }

  function killHAHA(win) {
    if (!win || win._dying) return;
    win._dying = true;
    if (win._bounce && win._bounce.raf) cancelAnimationFrame(win._bounce.raf);
    win.remove();
  }

  function spawnHAHA() {
    if (!isRunning) return;
    const cap = meltdown ? MELTDOWN_MAX : MAX_HAHAS;
    if (document.querySelectorAll('.yaai-haha').length >= cap) return;

    const win = document.createElement('div');
    win.className = 'window yaai-haha';
    win.style.cssText = `position:fixed;width:${HAHA_W}px;z-index:${++zTop};left:0;top:0;`;
    win.innerHTML = `
      <div class="title-bar">
        <div class="title-bar-text">HAHA</div>
        <div class="title-bar-controls">
          <button aria-label="Close"></button>
        </div>
      </div>
      <div class="window-body yaai-haha-body">
        <img src="idiot.gif" alt="" draggable="false">
      </div>`;

    win.querySelector('[aria-label="Close"]').addEventListener('click', () => {
      killHAHA(win);
      for (let i = 0; i < SPAWN_ON_CLOSE; i++) spawnHAHA();
    });
    win.addEventListener('mousedown', () => { win.style.zIndex = ++zTop; });
    document.body.appendChild(win);
    startBounce(win);
  }

  function startFontColour() {
    if (fontColourInterval) return;
    fontColourIdx = 0;
    fontColourInterval = setInterval(() => {
      const c = FONT_COLOURS[fontColourIdx];
      document.querySelectorAll('.yaai-q-label').forEach(l => { l.style.color = c; });
      fontColourIdx = (fontColourIdx + 1) % FONT_COLOURS.length;
    }, 55);
  }

  function startAutoSpawn() {
    if (spawnInterval) return;
    spawnInterval = setInterval(() => {
      if (!isRunning) return;
      for (let i = 0; i < SPAWN_PER_TICK; i++) spawnHAHA();
    }, SPAWN_EVERY_MS);
  }

  function spawnQuestions() {
    if (questionEls.length) return;

    const win = document.createElement('div');
    win.className = 'window yaai-question';
    win.style.cssText =
      `position:fixed;width:760px;z-index:${++zTop};` +
      `left:50%;top:50%;transform:translate(-50%,-50%);`;
    win.innerHTML = `
      <div class="title-bar">
        <div class="title-bar-text">Are You An Idiot?</div>
        <div class="title-bar-controls">
          <button aria-label="Close"></button>
        </div>
      </div>
      <div class="window-body yaai-q-body">
        <img class="yaai-q-img" src="idiot.gif" alt="" draggable="false">
        <div class="yaai-q-label">Are You An Idiot ?</div>
        <div class="yaai-q-btns">
          <button class="yaai-btn-no">No, I'm not.</button>
          <button class="yaai-btn-idk">I don't know =[</button>
          <button class="yaai-btn-yes">Yes, I am.</button>
        </div>
      </div>`;

    questionEls.push(win);
    document.body.appendChild(win);

    win.querySelectorAll('.yaai-q-btns button').forEach(btn =>
      btn.addEventListener('mouseenter', switchToLong)
    );

    win.addEventListener('mousedown', () => { win.style.zIndex = ++zTop; });
    startFontColour();
  }

  function _termLine(text, color) {
    if (typeof window.terminalAppendLine === 'function')
      window.terminalAppendLine(text, color || '');
  }
  function muteBgAudio() {
    const bg = document.getElementById('background-audio');
    if (bg) { bg._yaaiWas = !bg.paused; bg.pause(); }
  }
  function restoreBgAudio() {
    const bg = document.getElementById('background-audio');
    if (bg && bg._yaaiWas) { delete bg._yaaiWas; bg.play().catch(() => {}); }
  }

  function hideContain() {
    containEl = document.querySelector('.contain');
    if (containEl) containEl.style.display = 'none';
  }
  function restoreContain() {
    if (containEl) { containEl.style.display = ''; containEl = null; }
  }

  let termPrevDisplay = '';
  function hideTerminal() {
    termEl = document.getElementById('sal-term');
    if (termEl) { termPrevDisplay = termEl.style.display; termEl.style.display = 'none'; }
  }
  function restoreTerminal() {
    if (termEl) { termEl.style.display = termPrevDisplay; termEl = null; }
  }

  function swapDesktopIcons() {
    const icons = new Set();
    document.querySelectorAll('#fake-icon > a').forEach(a => icons.add(a));
    document.querySelectorAll('a').forEach(a => {
      const z = a.style.zIndex, p = a.style.position;
      const isDesktop = (p === 'fixed' && z === '9979') || (p === 'absolute' && z === '1');
      if (!isDesktop) return;
      if (a.closest('[id^="sal-"]') || a.closest('.window') ||
          a.closest('#start-menu') || a.closest('[id$="-submenu"]') ||
          a.closest('#ctx-menu')) return;
      icons.add(a);
    });
    iconBackup = [];
    icons.forEach(a => a.querySelectorAll('img').forEach(img => {
      iconBackup.push({ img, src: img.src });
      img.src = 'idiot.gif';
    }));
  }
  function restoreDesktopIcons() {
    iconBackup.forEach(({ img, src }) => { img.src = src; });
    iconBackup = [];
  }

  function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }

  function startCountdown() {
    countdownEl = document.createElement('div');
    countdownEl.id = 'yaai-countdown';
    document.body.appendChild(countdownEl);
    const tick = () => {
      const remainMs = MELTDOWN_AT - (Date.now() - runStart);
      if (remainMs > 0) {
        countdownEl.textContent =
          `time before meltdown: ${(remainMs / 1000).toFixed(3)} seconds`;
      } else {
        countdownEl.textContent = '>>> MELTDOWN <<<';
      }
    };
    tick();
    countdownInterval = setInterval(tick, 31);
  }

  function createSkipBtn() {
    const tb = document.getElementById('windows-taskbar');
    const tbH = tb ? tb.offsetHeight : 30;
    skipBtn = document.createElement('button');
    skipBtn.id = 'yaai-skip';
    skipBtn.textContent = '» skip to meltdown';
    skipBtn.style.bottom = (tbH + 4) + 'px';
    skipBtn.addEventListener('click', skipToMeltdown);
    document.body.appendChild(skipBtn);
  }
  function removeSkipBtn() {
    if (skipBtn) { skipBtn.remove(); skipBtn = null; }
  }

  function skipToMeltdown() {
    if (!isRunning || meltdown) return;
    timers.forEach(clearTimeout); timers = [];
    if (!questionEls.length) spawnQuestions();
    startMeltdown();
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    if (countdownEl) countdownEl.textContent = '>>> MELTDOWN <<<';
    later(glitchScreen, GLITCH_AT - MELTDOWN_AT);
    later(showBSOD,     BSOD_AT  - MELTDOWN_AT);
  }

  function skipToCrash() {
    if (!isRunning || glitchT0) return;
    timers.forEach(clearTimeout); timers = [];
    removeSkipBtn();
    for (let i = 0; i < 90; i++) spawnHAHA();
    later(glitchScreen, 400);
    later(showBSOD,     400 + (BSOD_AT - GLITCH_AT));
  }

  function startMeltdown() {
    if (meltdown) return;
    meltdown = true;
    if (skipBtn) {
      skipBtn.textContent = '» skip to crash';
      skipBtn.removeEventListener('click', skipToMeltdown);
      skipBtn.addEventListener('click', skipToCrash);
    }
    if (spawnInterval) { clearInterval(spawnInterval); spawnInterval = null; }
    meltdownInterval = setInterval(() => {
      if (!isRunning) return;
      for (let i = 0; i < MELTDOWN_PER_TICK; i++) spawnHAHA();
    }, MELTDOWN_EVERY_MS);
  }

  /*
     salGlitchOut(opts)
       windows    selector for the windows that hang and smear
       audio      HTMLAudioElement to torture
       audioMode  'full' seeks and repitches it, 'cut' only gates the volume
       alive      predicate, the sequence stops when it returns false
       onFreeze   called once at the hang
       onEnd      called when the screen is black
  */
  window.salGlitchOut = function (opts) {
    if (glitchT0) return;
    glitchCfg  = opts || {};
    glitchT0   = performance.now();
    glitchLast = 0;
    stageIdx   = -1;

    if (glitchCfg.onFreeze) { try { glitchCfg.onFreeze(); } catch (e) {} }

    let n = 0;
    deathWindows().forEach(w => {
      const t = w.querySelector('.title-bar-text');
      if (t && ++n % 3 === 0) t.textContent += ' (Not Responding)';
    });

    document.documentElement.classList.add('yaai-hang');
    installFilters();
    startAudioDeath();

    gLater(() => spawnGPF(0), 140);
    gLater(() => spawnGPF(1), 560);
    gLater(() => spawnGPF(2), 1010);
    gLater(startSmear, S_SMEAR);
    gLater(makeVGA,    S_VGA);
    if (glitchCfg.onEnd) gLater(() => { try { glitchCfg.onEnd(); } catch (e) {} }, S_END);

    glitchRAF = requestAnimationFrame(glitchFrame);
  };
  window.salGlitchStop = function () { endGlitch(); };

  function deathWindows() {
    const sel = glitchCfg.windows || '.window';
    return Array.from(document.querySelectorAll(sel)).filter(w => {
      if (w.closest('#yaai-smear') || w.classList.contains('yaai-gpf')) return false;
      const r = w.getBoundingClientRect();
      return r.width > 40 && r.height > 30 && r.top < window.innerHeight && r.bottom > 0;
    });
  }

  function glitchScreen() {
    removeSkipBtn();
    window.salGlitchOut({
      windows:   '.yaai-haha, .yaai-question',
      audio:     usingLong ? audioLong : audioShort,
      audioMode: 'full',
      alive:     () => isRunning,
      onFreeze() {
        if (meltdownInterval) { clearInterval(meltdownInterval); meltdownInterval = null; }
        if (spawnInterval)    { clearInterval(spawnInterval);    spawnInterval    = null; }
        document.querySelectorAll('.yaai-haha').forEach(w => {
          if (w._bounce && w._bounce.raf) { cancelAnimationFrame(w._bounce.raf); w._bounce.raf = null; }
        });
        if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
        if (countdownEl)       { countdownEl.remove(); countdownEl = null; }
      },
    });
  }

  function glitchFrame(now) {
    if (!alive()) return;
    glitchRAF = requestAnimationFrame(glitchFrame);
    if (now - glitchLast < 55) return;
    glitchLast = now;

    const t = now - glitchT0;
    applyStage(t);
    jitterRoot(t);
    if (vgaCtx) drawVGA(t);
    if (t >= S_TEAR) tearStamps();
  }

  function applyStage(t) {
    let i = 0;
    while (i + 1 < STAGES.length && t >= STAGES[i + 1].at) i++;
    if (i !== stageIdx) {
      stageIdx = i;
      setFilter(STAGES[i].css);
      if (STAGES[i].at === S_BLACK) document.documentElement.classList.add('yaai-dead');
      return;
    }
    if (t >= S_TEAR && t < S_BLACK) {
      setFilter(Math.random() < 0.06 ? STAGES[i].css + ' invert(1)' : STAGES[i].css);
    }
  }
  function setFilter(css) {
    if (css === curFilter) return;
    curFilter = css;
    document.documentElement.style.filter = css;
  }

  function jitterRoot(t) {
    let x = 0, y = 0;
    if (t >= S_SMEAR) { x = rnd(-3, 3); }
    if (t >= S_TEAR)  { x = Math.random() < 0.25 ? rnd(-28, 28) : rnd(-5, 5); y = rnd(-3, 3); }
    if (t >= S_ROT)   { if (Math.random() < 0.15) y = rnd(-16, 16); }
    if (t >= S_TOTAL) { x = rnd(-44, 44); y = rnd(-18, 18); }
    if (t >= S_BLACK) { x = 0; y = 0; }
    document.documentElement.style.transform =
      `translate3d(${x | 0}px, ${y | 0}px, 0) scale(${t >= S_SMEAR ? 1.04 : 1})`;
  }

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(arr) { return arr[(Math.random() * arr.length) | 0]; }

  function installFilters() {
    if (document.getElementById('yaai-svg')) return;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'yaai-svg';
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:fixed;width:0;height:0;pointer-events:none';
    svg.innerHTML = `
      <filter id="yaai-f-crush" color-interpolation-filters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="0 .33 .66 1"/>
          <feFuncG type="discrete" tableValues="0 .33 .66 1"/>
          <feFuncB type="discrete" tableValues="0 .5 1"/>
        </feComponentTransfer>
      </filter>
      <filter id="yaai-f-bgr" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0 0 1 0 0  0 1 0 0 0  1 0 0 0 0  0 0 0 1 0"/>
      </filter>
      <filter id="yaai-f-burn" color-interpolation-filters="sRGB">
        <feComponentTransfer>
          <feFuncR type="discrete" tableValues="0 1"/>
          <feFuncG type="discrete" tableValues="0 .66 1"/>
          <feFuncB type="discrete" tableValues="0 1"/>
        </feComponentTransfer>
      </filter>`;
    document.body.appendChild(svg);
  }

  function spawnGPF(i) {
    if (!alive()) return;
    const g = GPF_DIALOGS[i];
    if (!g) return;
    const el = document.createElement('div');
    el.className = 'window yaai-gpf';
    el.style.left = Math.round(window.innerWidth  / 2 - 215 + (i - 1) * 28) + 'px';
    el.style.top  = Math.round(window.innerHeight / 2 -  80 + (i - 1) * 34) + 'px';
    el.innerHTML = `
      <div class="title-bar">
        <div class="title-bar-text">${g.app}</div>
        <div class="title-bar-controls"><button aria-label="Close"></button></div>
      </div>
      <div class="window-body">
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" style="flex:0 0 32px">
          <circle cx="16" cy="16" r="14" fill="#c00000" stroke="#800000" stroke-width="2"/>
          <path d="M10 10 L22 22 M22 10 L10 22" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
        </svg>
        <div style="flex:1 1 auto">
          <p>${g.body}</p>
          <p class="yaai-gpf-sub">${g.sub}</p>
          <div class="yaai-gpf-btns">
            <button>Close</button><button>Details &gt;&gt;</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(el);
    gpfEls.push(el);
    beep(i);
  }

  function beep(i) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = beepCtx || (beepCtx = new AC());
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = 'square';
      osc.frequency.value = [880, 660, 494][i % 3];
      osc.connect(amp); amp.connect(ctx.destination);
      const t0 = ctx.currentTime;
      amp.gain.setValueAtTime(0.05, t0);
      amp.gain.setValueAtTime(0.0001, t0 + 0.11);
      osc.start(t0); osc.stop(t0 + 0.12);
    } catch (e) {}
  }

  function startSmear() {
    if (!alive() || smearLayer) return;
    smearLayer = document.createElement('div');
    smearLayer.id = 'yaai-smear';
    document.body.appendChild(smearLayer);

    const wins  = deathWindows();
    const drags = wins.length <= 4 ? wins
      : [0, 0.34, 0.67, 1].map(f => wins[Math.min(wins.length - 1, (f * wins.length) | 0)]);
    let delay = 0;
    drags.forEach((el, k) => {
      if (!el) return;
      const r  = el.getBoundingClientRect();
      const dx = (k % 2 ? -1 : 1) * rnd(16, 30);
      const dy = (k > 1 ? -1 : 1) * rnd(6, 14);
      for (let i = 1; i <= 13; i++) {
        const x = r.left + dx * i, y = r.top + dy * i;
        gLater(() => stamp(el, x, y, i), (delay += 24));
      }
    });
  }

  function stamp(el, x, y, i) {
    if (!smearLayer) return;
    const c = el.cloneNode(true);
    c.classList.add('yaai-stamp');
    c.classList.remove('yaai-question');
    c.removeAttribute('id');
    c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id'));
    c.style.cssText =
      `position:fixed;left:${Math.round(x)}px;top:${Math.round(y)}px;` +
      `width:${el.offsetWidth}px;transform:none;`;
    const src  = el.querySelector('.window-body');
    const body = c.querySelector('.window-body');
    if (body && i > 3) {
      if (i % 2) body.remove();
      else {
        body.classList.add('yaai-dead-body');
        if (src) body.style.height = src.offsetHeight + 'px';
      }
    }
    smearLayer.appendChild(c);
  }

  function tearStamps() {
    if (!smearLayer) return;
    const kids = smearLayer.children;
    for (let i = 0; i < kids.length; i++) {
      if (Math.random() < 0.25) kids[i].style.transform = `translateX(${rnd(-38, 38) | 0}px)`;
    }
  }

  function makeVGA() {
    if (!alive() || vgaCanvas) return;
    vgaCanvas = document.createElement('canvas');
    vgaCanvas.id = 'yaai-vga';
    vgaCanvas.width  = VGA_W;
    vgaCanvas.height = VGA_H;
    document.body.appendChild(vgaCanvas);
    vgaCtx = vgaCanvas.getContext('2d');
    vgaCtx.textBaseline = 'top';
  }

  function drawVGA(t) {
    const c = vgaCtx;
    c.clearRect(0, 0, VGA_W, VGA_H);
    if (t >= S_BLACK) { c.fillStyle = '#000'; c.fillRect(0, 0, VGA_W, VGA_H); return; }

    const cov = Math.min(1, (t - S_VGA) / (S_TOTAL - S_VGA));
    if (cov <= 0) return;

    if (t >= S_TOTAL) drawBand(1, 0, VGA_H);
    const bands = 2 + Math.round(cov * 8);
    for (let i = 0; i < bands; i++) drawBand(cov);
    if (t >= S_ROT) {
      drawStale();
      if (Math.random() < 0.10) { c.fillStyle = '#000'; c.fillRect(0, 0, VGA_W, VGA_H); }
    }
  }

  function drawBand(cov, forceY, forceH) {
    const c = vgaCtx;
    const y = forceY !== undefined ? forceY : (Math.random() * VGA_H) | 0;
    const h = forceH !== undefined ? forceH : 2 + ((Math.random() * (4 + cov * 28)) | 0);
    const style = Math.random();

    if (style < 0.16) { drawTextRow(y, h); return; }
    if (style < 0.30) {
      c.fillStyle = pick(EGA);
      c.fillRect(0, y, VGA_W, h);
      return;
    }
    const n   = 2 + ((Math.random() * 5) | 0);
    const pat = [];
    for (let i = 0; i < n; i++) pat.push(pick(EGA));
    const cw   = 2 + ((Math.random() * 6) | 0);
    const ch   = 2 + ((Math.random() * 5) | 0);
    const tear = -((Math.random() * VGA_W) | 0) % (cw * n);
    for (let yy = y; yy < y + h; yy += ch) {
      let phase = (Math.random() * n) | 0;
      for (let x = tear; x < VGA_W; x += cw) {
        c.fillStyle = pat[phase++ % n];
        c.fillRect(x, yy, cw, ch);
        if (Math.random() < 0.01) phase++;
      }
    }
  }

  function drawTextRow(y, h) {
    const c = vgaCtx;
    c.fillStyle = '#000';
    c.fillRect(0, y, VGA_W, Math.max(h, 9));
    c.font = '8px "Courier New", monospace';
    c.fillStyle = EGA[pick([3, 7, 10, 11, 15])];
    let s = '';
    while (s.length < 72) {
      s += (Math.random() < 0.55 ? pick(VRAM_STRINGS) : randChars(3 + ((Math.random() * 6) | 0)));
      s += ' ';
    }
    c.fillText(s.slice(0, 72), -((Math.random() * 26) | 0), y + 1);
  }
  function randChars(n) {
    let s = '';
    for (let i = 0; i < n; i++) s += CP437[(Math.random() * CP437.length) | 0];
    return s;
  }

  function drawStale() {
    const c = vgaCtx;
    const n = 1 + ((Math.random() * 4) | 0);
    for (let i = 0; i < n; i++) {
      c.fillStyle = Math.random() < 0.7 ? '#000000' : '#c0c0c0';
      c.fillRect((Math.random() * VGA_W) | 0, (Math.random() * VGA_H) | 0,
                 20 + ((Math.random() * 170) | 0), 10 + ((Math.random() * 70) | 0));
    }
  }

  function startAudioDeath() {
    const a = glitchCfg.audio;
    if (!a || glitchCfg.audioMode === 'none') return;
    const full = glitchCfg.audioMode !== 'cut';
    const wasPlaying = !a.paused;
    if (!wasPlaying) return;

    if (!full) {
      glitchVol0 = a.volume;
      glitchAudioInterval = setInterval(() => {
        const t = performance.now() - glitchT0;
        try {
          if (t >= S_BLACK) { a.volume = 0; return; }
          a.volume = signalLeft(t) ? glitchVol0 : 0;
        } catch (e) {}
      }, 55);
      return;
    }

    try { a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = false; } catch (e) {}
    let anchor = a.currentTime;
    glitchAudioInterval = setInterval(() => {
      const t = performance.now() - glitchT0;
      const r = Math.random();
      try {
        if (t >= S_BLACK) { a.pause(); return; }
        if (t >= S_TOTAL)  a.playbackRate = rnd(0.28, 0.5);
        else if (r < 0.35) a.playbackRate = rnd(0.55, 1.45);
        if (r < 0.30)      { a.currentTime = anchor; }
        else if (r < 0.50) anchor = a.currentTime;
        if (r >= 0.30 && r < 0.45) { if (a.paused) a.play().catch(() => {}); else a.pause(); }
        if (a.paused && r > 0.82) a.play().catch(() => {});
      } catch (e) {}
    }, 70);
  }

  function signalLeft(t) {
    if (t >= S_TOTAL) return Math.random() < 0.07;
    if (t >= S_ROT)   return Math.random() < 0.28;
    if (t >= S_TEAR)  return Math.random() < 0.52;
    if (t >= S_SMEAR) return Math.random() < 0.78;
    return Math.random() < 0.9;
  }

  function stopGlitchAudio() {
    if (glitchAudioInterval) { clearInterval(glitchAudioInterval); glitchAudioInterval = null; }
    [audioShort, audioLong, glitchCfg.audio].forEach(a => {
      if (!a) return;
      try { a.playbackRate = 1; a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true; }
      catch (e) {}
    });
    if (glitchCfg.audio) {
      if (glitchVol0 !== null) { try { glitchCfg.audio.volume = glitchVol0; } catch (e) {} }
      if (glitchCfg.audioMode !== 'cut') { try { glitchCfg.audio.pause(); } catch (e) {} }
    }
    glitchVol0 = null;
  }

  function endGlitch() {
    glitchT0 = 0;
    stageIdx = -1;
    curFilter = '';
    if (glitchRAF) { cancelAnimationFrame(glitchRAF); glitchRAF = null; }
    glitchTimers.forEach(clearTimeout);
    glitchTimers = [];
    stopGlitchAudio();
    glitchCfg = {};
    const h = document.documentElement;
    h.classList.remove('yaai-hang', 'yaai-dead');
    h.style.filter = '';
    h.style.transform = '';
    if (vgaCanvas)  { vgaCanvas.remove(); vgaCanvas = null; vgaCtx = null; }
    if (smearLayer) { smearLayer.remove(); smearLayer = null; }
    gpfEls.forEach(e => e.remove());
    gpfEls = [];
    const svg = document.getElementById('yaai-svg');
    if (svg) svg.remove();
  }

  function showBSOD() {
    if (bsodEl) return;
    endGlitch();
    try { if (audioShort) audioShort.pause(); } catch (e) {}
    try { if (audioLong)  audioLong.pause();  } catch (e) {}
    if (meltdownInterval) { clearInterval(meltdownInterval); meltdownInterval = null; }
    document.querySelectorAll('.yaai-haha').forEach(w => {
      if (w._bounce && w._bounce.raf) cancelAnimationFrame(w._bounce.raf);
    });

    bsodEl = document.createElement('div');
    bsodEl.id = 'yaai-bsod';
    bsodEl.innerHTML = `
      <div class="yaai-bsod-h">youareanidiot.exe</div>
      <p>A fatal exception 0E has occurred at 0028:C000IDIOT in VXD IDIOT(01) +
         00010E36. The current application will be terminated.</p>
      <p>* Press any key to terminate the current application.<br>
         * Press CTRL+ALT+DEL again to restart your computer. You will
         lose any unsaved information in all applications.</p>
      <p style="text-align:center;margin-top:40px;">YOU&nbsp;&nbsp;ARE&nbsp;&nbsp;AN&nbsp;&nbsp;IDIOT&nbsp;&nbsp;:)</p>
      <p style="text-align:center;">Press any key to continue _</p>`;
    document.body.appendChild(bsodEl);

    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    bsodDismiss = () => window.stopIdiotVirus();
    later(() => {
      if (!bsodEl) return;
      document.addEventListener('keydown', bsodDismiss);
      document.addEventListener('mousedown', bsodDismiss);
    }, 500);
  }
  function removeBSOD() {
    if (bsodDismiss) {
      document.removeEventListener('keydown', bsodDismiss);
      document.removeEventListener('mousedown', bsodDismiss);
      bsodDismiss = null;
    }
    if (bsodEl) { bsodEl.remove(); bsodEl = null; }
  }

  window.runIdiotVirus = function (appendLineFn) {
    if (isRunning) {
      if (appendLineFn) appendLineFn('already running. HA HA HA HA.', '#ff66ff');
      return;
    }
    if (appendLineFn) window.terminalAppendLine = appendLineFn;

    isRunning = true;
    usingLong = false;
    spawnCount = 0;
    runStart = Date.now();
    muteBgAudio();
    initAudio();

    audioShort.currentTime = 0;
    audioShort.play().catch(() => {});
    audioShort.addEventListener('ended', switchToLong, { once: true });

    keyHandler = function (e) {
      if (!isRunning) return;
      if (['Control', 'Alt', 'Delete', 'F4'].includes(e.key))
        for (let i = 0; i < SPAWN_ON_CLOSE; i++) spawnHAHA();
    };
    document.addEventListener('keydown', keyHandler);

    const boot = [
      ['YOU ARE AN IDIOT',           '#ff44ff',   0],
      ['HA HA HA HA HA HA HA!',      '#dd00dd', 200],
      ['HA HA HA HA HA HA HA!',      '#dd00dd', 380],
      ['[type  stopidiot  to stop]', '#888888', 560],
    ];
    boot.forEach(([text, color, delay]) =>
      setTimeout(() => _termLine(text, color), delay)
    );

    hideContain();
    hideTerminal();
    swapDesktopIcons();
    startCountdown();
    createSkipBtn();

    later(spawnQuestions, 400);
    later(() => {
      for (let i = 0; i < INITIAL_HAHAS; i++) spawnHAHA();
      startAutoSpawn();
    }, 5000);
    later(startMeltdown, MELTDOWN_AT);
    later(glitchScreen,  GLITCH_AT);
    later(showBSOD,      BSOD_AT);
  };

  window.stopIdiotVirus = function () {
    isRunning = false;
    meltdown = false;
    timers.forEach(clearTimeout); timers = [];
    if (fontColourInterval) { clearInterval(fontColourInterval); fontColourInterval = null; }
    if (spawnInterval)      { clearInterval(spawnInterval); spawnInterval = null; }
    if (meltdownInterval)   { clearInterval(meltdownInterval); meltdownInterval = null; }
    endGlitch();
    if (countdownInterval)  { clearInterval(countdownInterval); countdownInterval = null; }
    if (countdownEl)        { countdownEl.remove(); countdownEl = null; }
    removeSkipBtn();
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    try { if (audioShort) { audioShort.pause(); audioShort.currentTime = 0; } } catch (e) {}
    try { if (audioLong)  { audioLong.pause();  audioLong.currentTime  = 0; } } catch (e) {}
    restoreBgAudio();
    restoreContain();
    restoreTerminal();
    restoreDesktopIcons();
    removeBSOD();
    questionEls.forEach(w => w.remove());
    questionEls = [];
    document.querySelectorAll('.yaai-haha').forEach(w => {
      if (w._bounce && w._bounce.raf) cancelAnimationFrame(w._bounce.raf);
      w.remove();
    });
    _termLine('YOU ARE AN IDIOT: terminated.', '#aaaaaa');
    _termLine('', '');
  };

})();
