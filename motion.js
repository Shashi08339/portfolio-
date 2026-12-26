(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = document.querySelector('.hero');
  const art = hero.querySelector('.art');
  const canvas = art.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const tau = Math.PI * 2;
  let smooth, frame, visible = false, previous = 0, angle = 0;
  let x = 0, y = 0, targetX = 0, targetY = 0;

  // Project a sphere onto the canvas, hiding grid lines on the far hemisphere.
  function globe(longitude, tilt) {
    if (!ctx) return;
    const radius = canvas.width / 2;
    ctx.setTransform(radius, 0, 0, radius, radius, radius);
    ctx.clearRect(-1, -1, 2, 2);
    ctx.rotate(-0.32);
    ctx.lineWidth = 1.15 / canvas.clientWidth;
    ctx.strokeStyle = 'rgba(68,18,5,.48)';
    ctx.beginPath();
    const c = Math.cos(tilt), s = Math.sin(tilt);
    function line(lat, lon, dy, dx) {
      let pen = false;
      for (let i = 0; i <= 100; i++, lat += dy, lon += dx) {
        const r = Math.cos(lat), height = Math.sin(lat);
        const depth = r * Math.cos(lon);
        if (depth * c + height * s < 0) { pen = false; continue; }
        const u = r * Math.sin(lon), v = height * c - depth * s;
        if (pen) ctx.lineTo(u, v);
        else ctx.moveTo(u, v);
        pen = true;
      }
    }
    for (let i = 0; i < 24; i++) line(-tau/4, longitude + i*tau/24, tau/200, 0);
    for (let i = -7; i <= 7; i++) line(i*tau/32, 0, 0, tau/100);
    ctx.stroke();
  }

  function tick(now) {
    const dt = Math.min(50, now - previous);
    previous = now;
    const ease = 1 - Math.exp(-dt / 140);
    x += (targetX - x) * ease;
    y += (targetY - y) * ease;
    angle += dt * .00016;
    const progress = Math.min(1, scrollY / hero.offsetHeight);
    globe(angle + x * .6 + progress * 1.65, .22 + y * .28 + progress * .35);
    art.style.setProperty('--dx', x * 14 + 'px');
    art.style.setProperty('--dy', y * 10 + 'px');
    frame = requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    if (visible && !reduced.matches && !document.hidden) frame = requestAnimationFrame(tick);
    else if (reduced.matches) {
      art.removeAttribute('style');
      globe(0, .22);
    }
  }
  new ResizeObserver(() => {
    const size = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio));
    if (canvas.width !== size) canvas.width = canvas.height = size;
    globe(angle, .22);
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  }).observe(art);
  document.addEventListener('visibilitychange', run);
  hero.addEventListener('pointermove', e => {
    if (reduced.matches || e.pointerType !== 'mouse') return;
    const r = hero.getBoundingClientRect();
    targetX = (e.clientX - r.left) / r.width * 2 - 1;
    targetY = (e.clientY - r.top) / r.height * 2 - 1;
  });
  hero.addEventListener('pointerleave', () => { targetX = targetY = 0; });

  for (const card of document.querySelectorAll('.showcase')) {
    const cover = card.querySelector('.cover');
    card.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType !== 'mouse') return;
      const rect = card.getBoundingClientRect();
      const u = (e.clientX - rect.left) / rect.width;
      const v = Math.min(1, (e.clientY - rect.top) / cover.offsetHeight);
      cover.style.setProperty('--rx', (0.5 - v) * 18 + 'deg');
      cover.style.setProperty('--ry', (u - 0.5) * 22 + 'deg');
      cover.style.setProperty('--shine', u*100 + '% ' + v*100 + '%');
    });
    card.addEventListener('pointerleave', () => cover.removeAttribute('style'));
  }

  function configure() {
    smooth?.destroy();
    smooth = null;
    if (!reduced.matches && window.Lenis) {
      smooth = new Lenis({autoRaf:true, lerp:.105, stopInertiaOnNavigate:true});
    }
    run();
  }
  // Hand scrolling back to the browser before a keyboard jump or focus change.
  window.addEventListener('keydown', event => {
    if (smooth?.isScrolling === 'smooth' &&
        ['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Tab', ' '].includes(event.key)) {
      smooth.reset();
    }
  });
  reduced.addEventListener('change', configure);
  configure();
})();
