/* ==========================================================================
   DATA CENTER MASTER — CELEBRATION FIREWORKS CANVAS (60fps, Reduced-Motion Safe)
   ========================================================================== */
window.DCM = window.DCM || {};

(function () {
  let canvas, ctx;
  let running = false;
  let rafId = null;
  let particles = [];
  let spawnCounter = 0;

  const COLORS = ['#22D3EE', '#34D399', '#FBBF24', '#E30613', '#C084FC', '#FFFFFF'];

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function spawnBurst() {
    if (!canvas) return;
    const cx = canvas.width * (0.2 + Math.random() * 0.6);
    const cy = canvas.height * (0.15 + Math.random() * 0.4);
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
      const speed = 2.2 + Math.random() * 5.2;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1.0,
        color,
        size: 2.2 + Math.random() * 2.4
      });
    }
  }

  function loop() {
    if (!running || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    spawnCounter++;
    if (spawnCounter % 28 === 1 && spawnCounter < 220) {
      spawnBurst();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08; // gravity
      p.vx *= 0.985;
      p.alpha -= 0.016;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (spawnCounter > 260 && particles.length === 0) {
      stopFireworks();
      return;
    }
    rafId = requestAnimationFrame(loop);
  }

  function startFireworks() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!canvas) {
      canvas = document.getElementById('celebration-canvas');
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      window.addEventListener('resize', resize);
    }
    resize();
    particles = [];
    spawnCounter = 0;
    running = true;
    spawnBurst();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(loop);
  }

  function stopFireworks() {
    running = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    particles = [];
  }

  window.DCM.FX = {
    startFireworks,
    stopFireworks
  };
})();
