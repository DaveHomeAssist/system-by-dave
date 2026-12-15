(function () {
  'use strict';

  var KEY = 'avbydave.teleprompter.reader.v1';
  var TAKE = /^— TAKE \d+ —$/;
  var PLACEHOLDER = /\[[^\]\n]+\]/g;

  var demoEl = document.getElementById('demo-script');
  var DEMO = demoEl ? demoEl.textContent : '';
  var stage = document.getElementById('stage');
  var reader = document.getElementById('reader');
  var editor = document.getElementById('editor');
  var playBtn = document.getElementById('play');
  var speedInput = document.getElementById('speed');
  var speedValue = document.getElementById('speed-value');
  var sizeInput = document.getElementById('size');
  var sizeValue = document.getElementById('size-value');
  var mirrorBtn = document.getElementById('mirror');
  var flipBtn = document.getElementById('flip');
  var fullBtn = document.getElementById('full');
  var resetBtn = document.getElementById('reset');
  var editBtn = document.getElementById('edit');
  var demoBtn = document.getElementById('demo');
  var statusEl = document.getElementById('status');

  var state = loadState() || {
    script: DEMO,
    speed: 60,
    fontSize: defaultFont(),
    mirror: false,
    flip: false
  };
  var editing = false;
  var playing = false;
  var raf = 0;
  var last = 0;
  var dragged = false;
  var startY = 0;

  function storage() {
    try { return window.localStorage; } catch (err) { return null; }
  }

  function clamp(n, min, max, fallback) {
    var value = Number(n);
    if (!Number.isFinite(value)) return fallback;
    return Math.min(max, Math.max(min, value));
  }

  function defaultFont() {
    return window.matchMedia('(max-width: 700px)').matches ? 34 : 52;
  }

  function loadState() {
    var store = storage();
    if (!store) return null;
    try {
      var raw = store.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || typeof data.script !== 'string') return null;
      return {
        script: data.script,
        speed: clamp(data.speed, 20, 180, 60),
        fontSize: clamp(data.fontSize, 24, 96, defaultFont()),
        mirror: data.mirror === true,
        flip: data.flip === true
      };
    } catch (err) {
      return null;
    }
  }

  function save() {
    var store = storage();
    if (!store) return;
    try {
      store.setItem(KEY, JSON.stringify({
        script: state.script,
        speed: state.speed,
        fontSize: state.fontSize,
        mirror: state.mirror,
        flip: state.flip
      }));
    } catch (err) {
      setStatus('Could not save in this browser');
    }
  }

  function setStatus(text) {
    statusEl.textContent = text;
  }

  function maxScroll() {
    return Math.max(0, stage.scrollHeight - stage.clientHeight);
  }

  function paint(el, line) {
    var lastIndex = 0;
    var match;
    PLACEHOLDER.lastIndex = 0;
    while ((match = PLACEHOLDER.exec(line))) {
      if (match.index > lastIndex) el.appendChild(document.createTextNode(line.slice(lastIndex, match.index)));
      var mark = document.createElement('mark');
      mark.className = 'placeholder';
      mark.textContent = match[0];
      el.appendChild(mark);
      lastIndex = match.index + match[0].length;
    }
    if (lastIndex < line.length) el.appendChild(document.createTextNode(line.slice(lastIndex)));
  }

  function render() {
    var root = document.createElement('div');
    root.className = 'script';
    var lines = state.script.replace(/\r\n/g, '\n').split('\n');
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line === '') {
        var gap = document.createElement('div');
        gap.className = 'gap';
        root.appendChild(gap);
        continue;
      }
      var marker = TAKE.test(line) || line === '— END —';
      var el = document.createElement(marker ? 'h2' : 'p');
      if (marker) el.className = 'take line';
      else if (/^\(.*\)$/.test(line)) el.className = 'cue line';
      else el.className = 'line';
      paint(el, line);
      root.appendChild(el);
    }
    reader.replaceChildren(root);
    syncChrome();
    alignPadding();
  }

  function syncChrome() {
    speedInput.value = String(state.speed);
    speedValue.textContent = state.speed + ' px/s';
    sizeInput.value = String(state.fontSize);
    sizeValue.textContent = state.fontSize + ' px';
    mirrorBtn.setAttribute('aria-pressed', state.mirror ? 'true' : 'false');
    flipBtn.setAttribute('aria-pressed', state.flip ? 'true' : 'false');
    var script = reader.querySelector('.script');
    if (!script) return;
    script.style.fontSize = state.fontSize + 'px';
    script.classList.toggle('is-mirror', state.mirror);
    script.classList.toggle('is-flip', state.flip);
  }

  function alignPadding() {
    var script = reader.querySelector('.script');
    if (!script) return;
    var guideY = stage.clientHeight * 0.3;
    var sample = script.querySelector('.line');
    var line = sample ? sample.getBoundingClientRect().height : state.fontSize * 1.4;
    script.style.paddingTop = Math.max(0, Math.round(guideY - line / 2)) + 'px';
    script.style.paddingBottom = Math.max(0, Math.round(stage.clientHeight - guideY - line / 2)) + 'px';
  }

  function play() {
    if (editing) commitEdit();
    if (stage.scrollTop >= maxScroll() - 1) stage.scrollTop = 0;
    playing = true;
    last = 0;
    playBtn.textContent = 'Pause';
    playBtn.setAttribute('aria-pressed', 'true');
    stage.classList.add('is-playing');
    setStatus('Playing');
    if (!raf) raf = requestAnimationFrame(tick);
  }

  function pause(message) {
    playing = false;
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    playBtn.textContent = 'Start';
    playBtn.setAttribute('aria-pressed', 'false');
    stage.classList.remove('is-playing');
    setStatus(message || 'Paused');
  }

  function togglePlay() {
    if (playing) pause();
    else play();
  }

  function tick(now) {
    raf = 0;
    if (!playing) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    var max = maxScroll();
    if (stage.scrollTop >= max - 1) {
      pause('End of script');
      return;
    }
    stage.scrollTop = Math.min(max, stage.scrollTop + state.speed * dt);
    raf = requestAnimationFrame(tick);
  }

  function commitEdit() {
    state.script = editor.value;
    editing = false;
    editor.hidden = true;
    editBtn.textContent = 'Edit';
    editBtn.setAttribute('aria-pressed', 'false');
    stage.classList.remove('is-editing');
    save();
    render();
  }

  function openEdit() {
    pause();
    editing = true;
    editor.value = state.script;
    editor.hidden = false;
    editBtn.textContent = 'Done';
    editBtn.setAttribute('aria-pressed', 'true');
    stage.classList.add('is-editing');
    editor.focus();
  }

  function syncFull() {
    var on = Boolean(document.fullscreenElement) || document.body.classList.contains('fs-fallback');
    fullBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
    fullBtn.textContent = on ? 'Exit full screen' : 'Full screen';
  }

  function toggleFull() {
    var on = document.fullscreenElement || document.body.classList.contains('fs-fallback');
    if (on) {
      document.body.classList.remove('fs-fallback');
      if (document.fullscreenElement) {
        document.exitFullscreen().then(syncFull, syncFull);
        return;
      }
      syncFull();
      return;
    }
    if (document.fullscreenEnabled && document.body.requestFullscreen) {
      document.body.requestFullscreen().then(syncFull, function () {
        document.body.classList.add('fs-fallback');
        syncFull();
      });
      return;
    }
    document.body.classList.add('fs-fallback');
    syncFull();
  }

  playBtn.addEventListener('click', togglePlay);
  mirrorBtn.addEventListener('click', function () {
    state.mirror = !state.mirror;
    syncChrome();
    save();
  });
  flipBtn.addEventListener('click', function () {
    state.flip = !state.flip;
    syncChrome();
    save();
  });
  fullBtn.addEventListener('click', toggleFull);
  resetBtn.addEventListener('click', function () {
    stage.scrollTop = 0;
    setStatus('Top');
  });
  editBtn.addEventListener('click', function () {
    if (editing) commitEdit();
    else openEdit();
  });
  demoBtn.addEventListener('click', function () {
    state.script = DEMO;
    editor.value = DEMO;
    save();
    render();
    stage.scrollTop = 0;
    setStatus('Demo script');
  });
  speedInput.addEventListener('input', function () {
    state.speed = clamp(speedInput.value, 20, 180, 60);
    speedValue.textContent = state.speed + ' px/s';
    save();
  });
  sizeInput.addEventListener('input', function () {
    state.fontSize = clamp(sizeInput.value, 24, 96, defaultFont());
    syncChrome();
    alignPadding();
    save();
  });
  editor.addEventListener('input', function () {
    state.script = editor.value;
    save();
  });
  document.addEventListener('fullscreenchange', syncFull);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && playing) pause();
  });
  document.addEventListener('keydown', function (event) {
    var typing = event.target.closest('textarea, input, select, button, a');
    if (event.code === 'Space' && !typing) {
      event.preventDefault();
      togglePlay();
      return;
    }
    if (typing) return;
    var step = state.fontSize * 1.4;
    var nudge = { ArrowUp: -step, ArrowDown: step, ArrowLeft: -step / 3, ArrowRight: step / 3 }[event.key];
    if (!nudge) return;
    event.preventDefault();
    stage.scrollTop = Math.max(0, Math.min(maxScroll(), stage.scrollTop + nudge));
  });

  stage.addEventListener('pointerdown', function (event) {
    if (event.button && event.button !== 0) return;
    startY = event.clientY;
    dragged = false;
  });
  stage.addEventListener('pointermove', function (event) {
    if (Math.abs(event.clientY - startY) > 8) dragged = true;
  });
  stage.addEventListener('click', function (event) {
    if (editing || dragged) return;
    if (event.target.closest('a, button, input, textarea, label')) return;
    var selection = window.getSelection();
    if (selection && !selection.isCollapsed) return;
    togglePlay();
  });

  window.addEventListener('resize', alignPadding);
  if (window.ResizeObserver) new ResizeObserver(alignPadding).observe(stage);

  render();
})();
