const motionCanvas = document.querySelector('#motion-canvas');
const motionButtons = document.querySelectorAll('[data-motion-theme]');

if (motionCanvas) {
  const context = motionCanvas.getContext('2d');
  const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const themeNames = ['nodes', 'waves', 'orbits'];
  const queryTheme = new URLSearchParams(window.location.search).get('motion');
  let storedTheme;

  try {
    storedTheme = window.localStorage.getItem('portfolio-motion');
  } catch (_) {
    storedTheme = null;
  }

  let activeTheme = themeNames.includes(queryTheme)
    ? queryTheme
    : themeNames[Number(queryTheme) - 1] || (themeNames.includes(storedTheme) ? storedTheme : 'nodes');
  let width = 0;
  let height = 0;
  let frameId = 0;
  let previousFrame = 0;
  let nodes = [];

  const wrapped = (value, size) => ((value % size) + size) % size;

  const setActiveButton = () => {
    document.body.dataset.motion = activeTheme;
    motionButtons.forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.motionTheme === activeTheme));
    });
  };

  const makeNodes = () => {
    const amount = Math.min(56, Math.max(26, Math.round((width * height) / 24000)));
    nodes = Array.from({ length: amount }, (_, index) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - .5) * .11,
      vy: (Math.random() - .5) * .11,
      accent: index % 7 === 0,
    }));
  };

  const resizeCanvas = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    motionCanvas.width = Math.round(width * ratio);
    motionCanvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    makeNodes();
    draw(performance.now(), false);
  };

  const drawNodes = (time, animate) => {
    if (animate) {
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -20) node.x = width + 20;
        if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20;
        if (node.y > height + 20) node.y = -20;
      });
    }

    const scrollShift = window.scrollY * .24;
    const verticalLoop = height + 80;
    const renderedNodes = nodes.map((node) => ({
      ...node,
      displayY: wrapped(node.y - scrollShift + 40, verticalLoop) - 40,
    }));
    const reach = Math.min(205, width * .24);
    for (let first = 0; first < renderedNodes.length; first += 1) {
      for (let second = first + 1; second < renderedNodes.length; second += 1) {
        const dx = renderedNodes[first].x - renderedNodes[second].x;
        const dy = renderedNodes[first].displayY - renderedNodes[second].displayY;
        const distance = Math.hypot(dx, dy);
        if (distance > reach) continue;
        const alpha = .16 * (1 - distance / reach);
        context.beginPath();
        context.moveTo(renderedNodes[first].x, renderedNodes[first].displayY);
        context.lineTo(renderedNodes[second].x, renderedNodes[second].displayY);
        context.strokeStyle = `rgba(131, 185, 232, ${alpha})`;
        context.lineWidth = 1;
        context.stroke();
      }
    }

    renderedNodes.forEach((node, index) => {
      const pulse = .72 + Math.sin(time * .00055 + index) * .28;
      context.beginPath();
      context.arc(node.x, node.displayY, node.accent ? 1.55 : 1.05, 0, Math.PI * 2);
      context.fillStyle = node.accent
        ? `rgba(255, 118, 71, ${.46 * pulse})`
        : `rgba(233, 229, 218, ${.29 * pulse})`;
      context.fill();
    });
  };

  const drawWaves = (time) => {
    const palette = [
      [255, 118, 71, .085],
      [131, 185, 232, .07],
      [161, 214, 159, .055],
    ];

    palette.forEach((color, index) => {
      const waveLoop = height * 1.08;
      const baseline = wrapped(height * (.28 + index * .22) - window.scrollY * .16, waveLoop) - height * .04;
      const amplitude = 22 + index * 10;
      const phase = time * (.00009 + index * .000025) + index * 1.8;
      context.beginPath();
      for (let x = -20; x <= width + 20; x += 14) {
        const y = baseline
          + Math.sin(x * .006 + phase) * amplitude
          + Math.sin(x * .0024 - phase * .7) * amplitude * .42;
        if (x === -20) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${color[3]})`;
      context.lineWidth = 1;
      context.stroke();

      const progress = (time * (.000025 + index * .000006) + index * .31) % 1;
      const dotX = progress * width;
      const dotY = baseline
        + Math.sin(dotX * .006 + phase) * amplitude
        + Math.sin(dotX * .0024 - phase * .7) * amplitude * .42;
      context.beginPath();
      context.arc(dotX, dotY, 1.8, 0, Math.PI * 2);
      context.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${Math.min(color[3] * 2.8, .25)})`;
      context.fill();
    });
  };

  const drawOrbits = (time) => {
    const baseRadius = Math.min(width, height) * (width > 900 ? .13 : .16);
    const centerX = width > 900 ? width * .73 : width * .5;
    const ringLoop = height + baseRadius * 5;
    const centerY = wrapped(height * .47 - window.scrollY * .2 + baseRadius * 2.5, ringLoop) - baseRadius * 2.5;
    const colors = ['255, 118, 71', '131, 185, 232', '233, 229, 218'];

    context.save();
    context.translate(centerX, centerY);

    for (let ring = 0; ring < 5; ring += 1) {
      const radius = baseRadius * (.72 + ring * .44);
      const color = colors[ring % colors.length];
      const direction = ring % 2 ? -1 : 1;
      const rotation = time * (.000035 + ring * .000008) * direction;

      context.beginPath();
      context.arc(0, 0, radius, 0, Math.PI * 2);
      context.strokeStyle = `rgba(${color}, ${.11 - ring * .009})`;
      context.lineWidth = 1;
      context.stroke();

      context.beginPath();
      context.arc(0, 0, radius, rotation, rotation + Math.PI * (.42 + ring * .09));
      context.strokeStyle = `rgba(${color}, ${.34 - ring * .025})`;
      context.lineWidth = ring === 0 ? 1.8 : 1.25;
      context.stroke();

      const nodeAngle = rotation + Math.PI * (.42 + ring * .09);
      context.beginPath();
      context.arc(Math.cos(nodeAngle) * radius, Math.sin(nodeAngle) * radius, ring === 0 ? 3 : 2, 0, Math.PI * 2);
      context.fillStyle = `rgba(${color}, ${.62 - ring * .055})`;
      context.fill();
    }

    context.beginPath();
    context.arc(0, 0, 5, 0, Math.PI * 2);
    context.fillStyle = 'rgba(255, 118, 71, .72)';
    context.fill();
    context.restore();

    const crossSize = baseRadius * 3;
    context.beginPath();
    context.moveTo(centerX - crossSize, centerY);
    context.lineTo(centerX + crossSize, centerY);
    context.moveTo(centerX, centerY - crossSize);
    context.lineTo(centerX, centerY + crossSize);
    context.strokeStyle = 'rgba(233, 229, 218, .045)';
    context.lineWidth = 1;
    context.stroke();
  };

  const draw = (time, animate = true) => {
    context.clearRect(0, 0, width, height);
    if (activeTheme === 'waves') drawWaves(time);
    else if (activeTheme === 'orbits') drawOrbits(time);
    else drawNodes(time, animate);
  };

  const animate = (time) => {
    if (time - previousFrame > 32) {
      draw(time, true);
      previousFrame = time;
    }
    frameId = requestAnimationFrame(animate);
  };

  const syncAnimation = () => {
    cancelAnimationFrame(frameId);
    draw(performance.now(), false);
    if (!motionPreference.matches && !document.hidden) frameId = requestAnimationFrame(animate);
  };

  const chooseTheme = (theme, updateAddress = true) => {
    if (!themeNames.includes(theme)) return;
    activeTheme = theme;
    setActiveButton();
    try {
      window.localStorage.setItem('portfolio-motion', activeTheme);
    } catch (_) {
      // The selected theme still works when storage is unavailable.
    }
    if (updateAddress) {
      const address = new URL(window.location.href);
      address.searchParams.set('motion', String(themeNames.indexOf(activeTheme) + 1));
      window.history.replaceState({}, '', address);
    }
    syncAnimation();
  };

  motionButtons.forEach((button) => {
    button.addEventListener('click', () => chooseTheme(button.dataset.motionTheme));
  });

  window.addEventListener('resize', resizeCanvas);
  document.addEventListener('visibilitychange', syncAnimation);
  motionPreference.addEventListener('change', syncAnimation);

  setActiveButton();
  resizeCanvas();
  syncAnimation();
}
