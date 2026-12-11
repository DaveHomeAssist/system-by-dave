(() => {
  const root = document.documentElement;
  const main = document.querySelector('main');
  const nav = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = [...main.querySelectorAll('.home-view')];
  const theme = document.querySelector('.theme');
  const film = document.querySelector('#heroFilm');
  const filmToggle = document.querySelector('.film-toggle');
  const consoleDemo = document.querySelector('#consoleDemo');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const compactFilm = matchMedia('(max-width: 720px)');
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const themeKey = 'av-theme-mode.v1';
  let mode = 'white';
  let active;
  let timeline;
  let filmPaused = false;

  try {
    const saved = localStorage.getItem(themeKey);
    if (['light', 'dark', 'white', 'black', 'system'].includes(saved)) mode = saved;
  } catch {
    // The toggle still works for this visit when storage is unavailable.
  }

  function applyTheme() {
    const dark = ['dark', 'black'].includes(mode) || (mode === 'system' && systemDark.matches);
    root.dataset.avTheme = mode;
    root.dataset.theme = dark ? 'dark' : 'light';
    theme.textContent = dark ? 'Light' : 'Dark';
    theme.setAttribute('aria-pressed', String(dark));
    theme.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    document.querySelector('#themeColor').content = getComputedStyle(root).getPropertyValue('--av-surface').trim();
  }

  function updateFilm() {
    if (reduceMotion.matches || active?.id !== 'overview' || filmPaused || document.hidden) {
      film.pause();
      return;
    }
    const source = compactFilm.matches ? film.dataset.compactSrc : film.dataset.src;
    if (film.getAttribute('src') !== source) {
      const time = film.currentTime;
      film.src = source;
      if (time > 0) film.addEventListener('loadedmetadata', () => {
        film.currentTime = time % film.duration;
      }, { once: true });
    }
    film.play().catch(error => {
      if (error.name === 'AbortError') return;
      filmPaused = true;
      updateFilmButton();
    });
  }

  function updateFilmButton() {
    filmToggle.hidden = reduceMotion.matches;
    filmToggle.textContent = filmPaused ? 'Play film' : 'Pause film';
    filmToggle.setAttribute('aria-label', filmPaused ? 'Play equipment film' : 'Pause equipment film');
  }

  function showSection(moveFocus) {
    const target = sections.find(section => '#' + section.id === location.hash);
    if (!target && location.hash && active) return;
    const section = target || sections[0];
    if (active === section) return;
    timeline?.revert();
    active = section;
    main.dataset.section = section.id;
    nav.forEach(link => {
      if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
    if (section.id !== 'console') consoleDemo.pause();
    main.scrollTop = 0;
    if (moveFocus) section.querySelector('h1, h2').focus({ preventScroll: true });
    updateFilm();
    if (!window.gsap || reduceMotion.matches) return;
    const copy = section.querySelector('.hero-copy, .section-copy');
    const visual = section.querySelector('.film, .showcase-grid, .demo-film, .switcher, .contact');
    timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
    timeline.from(copy.children, { y: 24, opacity: 0, duration: .7, stagger: .075, clearProps: 'transform,opacity' })
      .from(visual, { clipPath: 'inset(10% 5% 10% 5% round 18px)', opacity: .3, duration: 1.05, clearProps: 'clipPath,opacity' }, 0);
    if (section.id === 'tools') {
      timeline.from('.throw-copy > *, .throw-stage, .throw-shot', {
        y: 16, opacity: 0, duration: .64, stagger: .06, clearProps: 'transform,opacity'
      }, .14);
    }
    if (section.id === 'overview') {
      timeline.from(film, { scale: 1.15, xPercent: 4, duration: 1.65, clearProps: 'transform' }, 0)
        .from('.film figcaption, .film-toggle:not([hidden])', { opacity: 0, y: 10, duration: .45, clearProps: 'opacity,transform' }, .72);
    }
  }

  const hero = document.querySelector('.hero');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  hero.addEventListener('pointermove', event => {
    if (!window.gsap || !hover.matches || reduceMotion.matches || timeline?.isActive()) return;
    const bounds = hero.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width - .5) * 10;
    const y = ((event.clientY - bounds.top) / bounds.height - .5) * 7;
    gsap.to(film, { x, y, scale: 1.035, duration: .7, overwrite: 'auto', ease: 'power3.out' });
  });
  hero.addEventListener('pointerleave', () => {
    if (!window.gsap || reduceMotion.matches || timeline?.isActive()) return;
    gsap.to(film, { x: 0, y: 0, scale: 1, duration: .7, overwrite: 'auto', clearProps: 'transform' });
  });

  main.addEventListener('scroll', () => {
    if (!window.gsap || reduceMotion.matches || active?.id !== 'overview' || timeline?.isActive()) return;
    gsap.to(film, { yPercent: Math.min(main.scrollTop * .035, 9), duration: .32, overwrite: 'auto', ease: 'power2.out' });
  }, { passive: true });

  const toolTabs = [...document.querySelectorAll('.tool-tabs [role="tab"]')];
  function showToolPanel(tab, moveFocus) {
    toolTabs.forEach(item => {
      const on = item === tab;
      item.setAttribute('aria-selected', String(on));
      item.tabIndex = on ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
    });
    if (moveFocus) tab.focus();
  }
  if (toolTabs.length) {
    // Without this script every tool panel stays visible; tabs are an enhancement.
    toolTabs[0].parentElement.hidden = false;
    showToolPanel(toolTabs.find(tab => tab.getAttribute('aria-selected') === 'true') || toolTabs[0], false);
  }
  toolTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => showToolPanel(tab, false));
    tab.addEventListener('keydown', event => {
      const step = { ArrowRight: 1, ArrowLeft: -1, Home: -index, End: toolTabs.length - 1 - index }[event.key];
      if (step === undefined) return;
      event.preventDefault();
      showToolPanel(toolTabs[(index + step + toolTabs.length) % toolTabs.length], true);
    });
  });

  const sourceNames = { ptz: 'PTZ 1', bars: 'BARS' };
  const presets = [...document.querySelectorAll('[data-preset]')];
  const take = document.querySelector('#take');
  let preview = 'bars';
  let program = 'ptz';

  function updateSwitcher() {
    document.querySelector('#previewPicture').dataset.source = preview;
    document.querySelector('#programPicture').dataset.source = program;
    document.querySelector('#previewName').textContent = sourceNames[preview];
    document.querySelector('#programName').textContent = sourceNames[program];
    document.querySelector('#switchStatus').textContent =
      sourceNames[program] + ' on Program. ' + sourceNames[preview] + ' on Preview.';
    presets.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.preset === preview)));
  }

  presets.forEach(button => button.addEventListener('click', () => {
    preview = button.dataset.preset;
    updateSwitcher();
  }));
  take.addEventListener('click', () => {
    if (preview === program) return;
    [program, preview] = [preview, program];
    updateSwitcher();
    if (window.gsap && !reduceMotion.matches) {
      gsap.fromTo('.bus.program figcaption', { backgroundColor: '#763347' },
        { backgroundColor: '#171b2b', duration: .36, overwrite: true, clearProps: 'backgroundColor' });
    }
  });

  theme.addEventListener('click', () => {
    mode = root.dataset.theme === 'dark' ? 'white' : 'black';
    try { localStorage.setItem(themeKey, mode); } catch {}
    applyTheme();
  });
  filmToggle.addEventListener('click', () => {
    filmPaused = !filmPaused;
    updateFilmButton();
    updateFilm();
  });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) {
      timeline?.revert();
      if (window.gsap) {
        gsap.killTweensOf(film);
        gsap.set(film, { clearProps: 'transform' });
      }
    }
    updateFilmButton();
    updateFilm();
  });
  compactFilm.addEventListener('change', updateFilm);
  document.addEventListener('visibilitychange', updateFilm);
  systemDark.addEventListener('change', applyTheme);
  window.addEventListener('hashchange', () => showSection(true));
  applyTheme();
  updateFilmButton();
  showSection(false);
})();
