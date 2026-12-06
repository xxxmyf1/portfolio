/* =========================================================
   3D-скин на skinview3d (https://github.com/bs-community/skinview3d)
   Если библиотека или WebGL недоступны, остаётся обычный 2D-скин.
   ========================================================= */
(() => {
  const NICK = 'xxxmyf1';
  const SKIN_URL = `https://minotar.net/skin/${NICK}`;

  const tile = document.querySelector('.tile-skin');
  const stage = document.querySelector('.skin-stage');
  if (!tile || !stage || !window.skinview3d) return;

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let viewer;
  try {
    const canvas = document.createElement('canvas');
    stage.prepend(canvas);
    viewer = new skinview3d.SkinViewer({
      canvas,
      width: stage.clientWidth,
      height: stage.clientHeight,
      zoom: 0.62,
      fov: 38,
    });
  } catch (e) {
    console.warn('3D-скин не запустился, показываю 2D:', e);
    return;
  }

  viewer.background = null;
  viewer.controls.enableZoom = false;
  viewer.controls.enablePan = false;
  viewer.playerObject.rotation.y = -0.35;
  // Табличка с ником над головой — пиксельным шрифтом, когда он загрузится
  const pixelFont = '"Press Start 2P"';
  document.fonts.load(`16px ${pixelFont}`).then(() => {
    viewer.nameTag = new skinview3d.NameTagObject(NICK, {
      font: `40px ${pixelFont}`,
      textStyle: '#ffffff',
      backgroundStyle: 'rgba(0,0,0,0.35)',
      height: 3.2,
    });
  }).catch(() => { viewer.nameTag = NICK; });

  viewer.loadSkin(SKIN_URL)
    .then(() => tile.classList.add('skin-3d-ready'))
    .catch(() => {
      viewer.dispose();
      stage.querySelector('canvas')?.remove();
    });

  // Размер холста следует за плиткой
  new ResizeObserver(() => {
    viewer.setSize(stage.clientWidth, stage.clientHeight);
  }).observe(stage);

  // Не рендерим, когда плитку не видно
  new IntersectionObserver(([entry]) => {
    viewer.renderPaused = !entry.isIntersecting;
  }).observe(stage);

  /* ---------- Анимации ---------- */
  const animations = {
    idle: () => new skinview3d.IdleAnimation(),
    walk: () => new skinview3d.WalkingAnimation(),
    wave: () => new skinview3d.WaveAnimation(),
  };
  const buttons = tile.querySelectorAll('[data-anim]');
  let current = 'idle';
  let waveTimer;

  function setAnimation(name) {
    clearTimeout(waveTimer);
    current = name;
    viewer.animation = animations[name]();
    if (name === 'walk') viewer.animation.speed = 0.7;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.anim === name)));
    // Помахал — и вернулся в покой
    if (name === 'wave') waveTimer = setTimeout(() => setAnimation('idle'), 2600);
  }

  buttons.forEach((b) => b.addEventListener('click', () => setAnimation(b.dataset.anim)));

  if (reduceMotion) {
    viewer.animation = null;
    buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
  } else {
    setAnimation('idle');
  }

  /* ---------- Голова следит за курсором ---------- */
  const head = viewer.playerObject.skin.head;
  const target = { x: 0, y: 0 };
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  window.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
    const dy = (e.clientY - (r.top + r.height * 0.3)) / (window.innerHeight / 2);
    target.y = clamp(dx, -1, 1) * 0.75 - viewer.playerObject.rotation.y;
    target.x = clamp(dy, -1, 1) * 0.45;
  }, { passive: true });

  window.addEventListener('pointerleave', () => { target.x = 0; target.y = 0; });

  if (!reduceMotion) {
    (function follow() {
      // В ходьбе голова двигается сама — не мешаем ей
      if (current !== 'walk') {
        head.rotation.y += (clamp(target.y, -1.1, 1.1) - head.rotation.y) * 0.08;
        head.rotation.x += (target.x - head.rotation.x) * 0.08;
      }
      requestAnimationFrame(follow);
    })();
  }
})();
