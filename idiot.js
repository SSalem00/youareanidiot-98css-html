/* ============================================================
   YOU ARE AN IDIOT — Win98 easter egg
   Faithful C# port of YouAreAnIdiot-UnFlash:
     - Question dialog with rainbow text, 3 buttons
     - HAHA windows that bounce and multiply on close

   Trigger: type  youareanidiot  in the terminal
   Stop:    type  stopidiot
   ============================================================ */
(function () {
  'use strict';

  /* ── Styles ─────────────────────────────────────────────────────────── */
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
    @keyframes yaai-glitch {
      0%   { filter: none; transform: translate(0,0); }
      20%  { filter: invert(1) hue-rotate(90deg); transform: translate(-4px, 2px); }
      40%  { filter: invert(0) hue-rotate(200deg); transform: translate(5px, -3px); }
      60%  { filter: invert(1) saturate(4); transform: translate(-3px, -2px); }
      80%  { filter: invert(0) hue-rotate(300deg); transform: translate(4px, 3px); }
      100% { filter: none; transform: translate(0,0); }
    }
    .yaai-glitching { animation: yaai-glitch 120ms steps(2) infinite; }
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

  /* ── Constants ──────────────────────────────────────────────────────── */
  const HAHA_W = 291;        // 253 * 1.15 — 
  const MAX_HAHAS = 50;
  const INITIAL_HAHAS = 3;   // gentler opening than the C# 5
  const SPAWN_ON_CLOSE = 3;  // closing still multiplies (bonus, not required)
  const SPAWN_EVERY_MS = 1400; // windows open themselves on this cadence
  const SPAWN_PER_TICK = 2;    // how many self-open per tick
  const FULL_FACTOR  =  1;   // top speed for the first windows
  const SLOW_FACTOR  = 0.55;   // calmer speed for the bulk of the swarm
  const FAST_WINDOWS = 10;     // the first N windows may hit full speed; the rest are slow

  /* ── Timeline (ms) ──────────────────────────────────────────────────── */
  const MELTDOWN_AT   = 90000;  // flood the screen to lag it out
  const GLITCH_AT     = 112400; // glitch + music cutting in/out — runs ~5s before the crash
  const BSOD_AT       = 117400; // fake blue screen of death (music stops; waits for input)
  const MELTDOWN_MAX  = 350;    // heavy lag, but still survives long enough to BSOD
  const MELTDOWN_EVERY_MS = 90; // meltdown spawn cadence
  const MELTDOWN_PER_TICK = 6;

  /* Sequence from C# FontColour_Tick — Timer_FT starts at 0, increments
     to 1 before first colour check, so Indigo (0) is never shown.       */
  const FONT_COLOURS = [
    '#FFFFF0', // Ivory            (step 1)
    '#FFB6C1', // LightPink        (2)
    '#87CEFA', // LightSkyBlue     (3)
    '#00FF00', // Lime             (4)
    '#9370DB', // MediumPurple     (5)
    '#00FA9A', // MediumSpringGreen(6)
    '#FFC0CB', // Pink             (7)
    '#FF0000', // Red              (8)
    '#FFFAFA', // Snow → reset     (9)
  ];

  let isRunning         = false;
  let audioShort        = null;
  let audioLong         = null;
  let usingLong         = false;
  let questionEls       = [];   // the "Are You An Idiot?" popups
  let fontColourInterval= null;
  let fontColourIdx     = 0;
  let keyHandler        = null;
  let spawnInterval     = null;
  let iconBackup        = [];   // [{img, src}] for restoring desktop icons
  let containEl         = null; // hidden .contain, restored on stop
  let termEl            = null; // hidden #sal-term, restored on stop
  let meltdown          = false;
  let meltdownInterval  = null;
  let timers            = [];   // all setTimeout ids, cleared on stop
  let bsodEl            = null;
  let bsodDismiss       = null; // key/click handler that ends the run from the BSOD
  let spawnCount        = 0;    // how many HAHA windows have spawned this run
  let glitchAudioInterval = null;
  let countdownEl       = null;
  let countdownInterval = null;
  let runStart          = 0;    // timestamp the run began, for the countdown
  let skipBtn           = null; // "skip to meltdown" testing button
  let zTop              = 20000;

  /* ── Desktop bounds (above taskbar) ────────────────────────────────── */
  function getDesktopBounds() {
    const tb = document.getElementById('windows-taskbar');
    const tbH = tb ? tb.offsetHeight : 28;
    return { w: window.innerWidth, h: window.innerHeight - tbH };
  }

  /* ── Audio ──────────────────────────────────────────────────────────── */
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

  /* ── Random velocity — C# (1 + round(34 * rand)) * mult, scaled by the
     window's own speed factor (slow for most, full speed for a few) ──── */
  function randVel(factor) {
    const mult = window.screen.height >= 1440 ? 2 : 1;
    return (1 + Math.round(Math.random() * 34)) * mult * factor;
  }

  /* ── Bounce (faithful port of HAHA Timer1_Tick) ─────────────────────── */
  const BOUNCE_INTERVAL = 1000 / 60; // cap physics to 60 ticks/s regardless of refresh rate

  function startBounce(win) {
    const db = getDesktopBounds();
    /* the first FAST_WINDOWS windows may hit full speed; everything after is slow */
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

      // skip frames that arrive faster than our target tick rate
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

      /* Right wall — C#: MoveX goes neg; MoveY keeps sign, re-randomised */
      if (s.x >= maxX) {
        s.x  = maxX;
        s.vx = -randVel(s.speed);
        if      (s.vy < 0) s.vy = -randVel(s.speed);
        else if (s.vy > 0) s.vy =  randVel(s.speed);
      }
      /* Bottom wall */
      if (s.y >= maxY) {
        s.y  = maxY;
        s.vy = -randVel(s.speed);
        if      (s.vx < 0) s.vx = -randVel(s.speed);
        else if (s.vx > 0) s.vx =  randVel(s.speed);
      }
      /* Left wall — C#: MoveX goes pos; MoveY keeps sign, re-randomised */
      if (s.x <= 0) {
        s.x  = 0;
        s.vx = randVel(s.speed);
        if      (s.vy < 0) s.vy = -randVel(s.speed);
        else if (s.vy > 0) s.vy =  randVel(s.speed);
      }
      /* Top wall — C#: MoveY goes pos (always positive after the wall) */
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

  /* ── HAHA spawn / kill ──────────────────────────────────────────────── */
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

    /* Closing spawns 5 more — faithful to C# HAHA_Closing */
    win.querySelector('[aria-label="Close"]').addEventListener('click', () => {
      killHAHA(win);
      for (let i = 0; i < SPAWN_ON_CLOSE; i++) spawnHAHA();
    });
    win.addEventListener('mousedown', () => { win.style.zIndex = ++zTop; });
    document.body.appendChild(win);
    startBounce(win);
  }

  /* ── Rainbow label (55 ms interval, 9 colours — C# FontColour_Tick) ──
     One shared interval colours every open popup's label in sync.       */
  function startFontColour() {
    if (fontColourInterval) return;
    fontColourIdx = 0;
    fontColourInterval = setInterval(() => {
      const c = FONT_COLOURS[fontColourIdx];
      document.querySelectorAll('.yaai-q-label').forEach(l => { l.style.color = c; });
      fontColourIdx = (fontColourIdx + 1) % FONT_COLOURS.length;
    }, 55);
  }

  /* ── Self-opening windows — they multiply on a timer, no close needed ─ */
  function startAutoSpawn() {
    if (spawnInterval) return;
    spawnInterval = setInterval(() => {
      if (!isRunning) return;
      for (let i = 0; i < SPAWN_PER_TICK; i++) spawnHAHA();
    }, SPAWN_EVERY_MS);
  }

  /* ── The single "Are You An Idiot?" popup — stays loaded, never closes ─
     Buttons still do their C# thing (alert / confirm + switch to the long
     song) but the window itself is permanent until the virus stops.      */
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

    /* Hover any button → switch to long audio (C# button_MouseHover) */
    win.querySelectorAll('.yaai-q-btns button').forEach(btn =>
      btn.addEventListener('mouseenter', switchToLong)
    );

    /* Buttons (and the X) are inert — native alert/confirm froze the page
       and stalled the swarm spawning, so they do nothing now. */

    win.addEventListener('mousedown', () => { win.style.zIndex = ++zTop; });
    startFontColour();
  }

  /* ── Helpers ────────────────────────────────────────────────────────── */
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

  /* Hide the main desktop content wrapper while the virus runs */
  function hideContain() {
    containEl = document.querySelector('.contain');
    if (containEl) containEl.style.display = 'none';
  }
  function restoreContain() {
    if (containEl) { containEl.style.display = ''; containEl = null; }
  }

  /* Close the cmd.exe terminal window (same as its native close), but
     remember its prior state so we don't force it open on restore. */
  let termPrevDisplay = '';
  function hideTerminal() {
    termEl = document.getElementById('sal-term');
    if (termEl) { termPrevDisplay = termEl.style.display; termEl.style.display = 'none'; }
  }
  function restoreTerminal() {
    if (termEl) { termEl.style.display = termPrevDisplay; termEl = null; }
  }

  /* Swap every desktop shortcut icon to idiot.gif (mirrors the icon
     collection in desktop-icons.js: #fake-icon strip + free-floating). */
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

  /* track timeouts so stop can cancel pending stages */
  function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }

  /* ── Purple Comic Sans countdown to the meltdown, pinned up top ─────── */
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
    countdownInterval = setInterval(tick, 31); // fast enough for live milliseconds
  }

  /* ── Bottom-left "skip to meltdown" button (above the Start button) ──── */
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

  /* Jump straight to the meltdown; glitch + BSOD then follow at their
     normal offsets after meltdown (skips only the calm wait). */
  function skipToMeltdown() {
    if (!isRunning || meltdown) return;
    timers.forEach(clearTimeout); timers = [];   // cancel the calm-phase timers
    if (!questionEls.length) spawnQuestions();    // ensure the popup exists
    startMeltdown();
    if (countdownInterval) { clearInterval(countdownInterval); countdownInterval = null; }
    if (countdownEl) countdownEl.textContent = '>>> MELTDOWN <<<';
    later(glitchScreen, GLITCH_AT - MELTDOWN_AT);
    later(showBSOD,     BSOD_AT  - MELTDOWN_AT);
  }

  /* ── Final phase: flood the screen with windows to lag the site out ─── */
  function startMeltdown() {
    if (meltdown) return;
    meltdown = true;
    removeSkipBtn();   // nothing left to skip to
    if (spawnInterval) { clearInterval(spawnInterval); spawnInterval = null; }
    meltdownInterval = setInterval(() => {
      if (!isRunning) return;
      for (let i = 0; i < MELTDOWN_PER_TICK; i++) spawnHAHA();
    }, MELTDOWN_EVERY_MS);
  }

  /* ── Screen glitch + music cutting in and out before the crash ──────── */
  function glitchScreen() {
    document.documentElement.classList.add('yaai-glitching');
    glitchAudioInterval = setInterval(() => {
      const a = usingLong ? audioLong : audioShort;
      if (!a) return;
      if (a.paused) a.play().catch(() => {}); else a.pause();
    }, 130);
  }
  function stopGlitchAudio() {
    if (glitchAudioInterval) { clearInterval(glitchAudioInterval); glitchAudioInterval = null; }
  }

  /* ── Fake BSOD — the climax, just before "out of memory" ────────────── */
  function showBSOD() {
    if (bsodEl) return;
    document.documentElement.classList.remove('yaai-glitching');
    /* music cuts out completely the moment we blue-screen */
    stopGlitchAudio();
    try { if (audioShort) audioShort.pause(); } catch (e) {}
    try { if (audioLong)  audioLong.pause();  } catch (e) {}
    /* freeze the swarm so the BSOD renders cleanly over the lag */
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

    /* the BSOD lingers — it only clears when the user presses a key or clicks.
       stop the HAHA keydown handler first so "any key" doesn't spawn windows. */
    if (keyHandler) { document.removeEventListener('keydown', keyHandler); keyHandler = null; }
    bsodDismiss = () => window.stopIdiotVirus();
    /* arm after a short beat so it's actually seen before it can be dismissed */
    later(() => {
      if (!bsodEl) return;
      document.addEventListener('keydown', bsodDismiss);
      document.addEventListener('mousedown', bsodDismiss);
    }, 500);
  }
  function removeBSOD() {
    document.documentElement.classList.remove('yaai-glitching');
    if (bsodDismiss) {
      document.removeEventListener('keydown', bsodDismiss);
      document.removeEventListener('mousedown', bsodDismiss);
      bsodDismiss = null;
    }
    if (bsodEl) { bsodEl.remove(); bsodEl = null; }
  }

  /* ── Public: start ──────────────────────────────────────────────────── */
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
    /* If short clip ends before the user interacts, fall through to long */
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

    /* clear the desktop content, close cmd.exe, turn the icons into idiots */
    hideContain();
    hideTerminal();
    swapDesktopIcons();
    startCountdown();
    createSkipBtn();

    /* timeline: popup → (7.8s) swarm → meltdown (T-20s) → glitch+audio cuts → BSOD → stop */
    later(spawnQuestions, 400);
    later(() => {
      for (let i = 0; i < INITIAL_HAHAS; i++) spawnHAHA();
      startAutoSpawn();
    }, 7800);                    // HAHA windows hold off until 7.8s in
    later(startMeltdown, MELTDOWN_AT);
    later(glitchScreen,  GLITCH_AT);
    later(showBSOD,      BSOD_AT);
    /* no auto-stop: the BSOD lingers until the user presses a key / clicks */
  };

  /* ── Public: stop ───────────────────────────────────────────────────── */
  window.stopIdiotVirus = function () {
    isRunning = false;
    meltdown = false;
    timers.forEach(clearTimeout); timers = [];
    if (fontColourInterval) { clearInterval(fontColourInterval); fontColourInterval = null; }
    if (spawnInterval)      { clearInterval(spawnInterval); spawnInterval = null; }
    if (meltdownInterval)   { clearInterval(meltdownInterval); meltdownInterval = null; }
    if (glitchAudioInterval){ clearInterval(glitchAudioInterval); glitchAudioInterval = null; }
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
