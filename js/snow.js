(() => {
  const canvas = document.getElementById("snow-canvas");
  if (!(canvas instanceof HTMLCanvasElement)) {
    return;
  }

  const context = canvas.getContext("2d");
  if (!context) {
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const snowColors = [
    "255, 255, 255",
    "226, 245, 255",
    "201, 233, 250"
  ];

  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let particles = [];
  let animationFrame = 0;
  let previousTime = 0;

  function randomBetween(minimum, maximum) {
    return minimum + Math.random() * (maximum - minimum);
  }

  function resetParticle(particle, startAnywhere = false) {
    particle.length = randomBetween(4, 13);
    particle.radius = randomBetween(0.75, 2);
    particle.speed = randomBetween(0.38, 1.45);
    particle.drift = randomBetween(-0.16, 0.16);
    particle.sway = randomBetween(0.12, 0.48);
    particle.swaySpeed = randomBetween(0.00035, 0.0011);
    particle.phase = randomBetween(0, Math.PI * 2);
    particle.opacity = randomBetween(0.34, 0.88);
    particle.color = snowColors[Math.floor(Math.random() * snowColors.length)];
    particle.x = randomBetween(-12, width + 12);
    particle.y = startAnywhere
      ? randomBetween(0, height)
      : randomBetween(-height * 0.18, -particle.length);
  }

  function createParticles() {
    const targetCount = Math.max(58, Math.min(160, Math.round((width * height) / 13500)));
    particles = Array.from({ length: targetCount }, () => {
      const particle = {};
      resetParticle(particle, true);
      return particle;
    });
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    createParticles();
    if (reduceMotion) {
      drawSnow(performance.now(), 0);
    }
  }

  function drawSnow(time, delta) {
    context.clearRect(0, 0, width, height);
    context.lineCap = "round";

    particles.forEach((particle) => {
      if (delta > 0) {
        particle.y += particle.speed * delta;
        particle.x += (
          Math.sin(time * particle.swaySpeed + particle.phase) * particle.sway
          + particle.drift
        ) * delta;
      }

      if (
        particle.y - particle.length > height + 24
        || particle.x < -36
        || particle.x > width + 36
      ) {
        resetParticle(particle, false);
      }

      const swayOffset = Math.sin(time * particle.swaySpeed + particle.phase) * particle.sway;

      context.globalAlpha = particle.opacity;
      context.strokeStyle = "rgba(71, 137, 172, 0.3)";
      context.lineWidth = particle.radius + 1.2;
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x + swayOffset * 2.2, particle.y + particle.length);
      context.stroke();

      context.strokeStyle = `rgba(${particle.color}, 0.94)`;
      context.lineWidth = particle.radius;
      context.beginPath();
      context.moveTo(particle.x, particle.y);
      context.lineTo(particle.x + swayOffset * 2.2, particle.y + particle.length);
      context.stroke();

      if (particle.radius > 1.3) {
        context.globalAlpha = particle.opacity * 0.72;
        context.fillStyle = `rgba(${particle.color}, 0.96)`;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius * 0.8, 0, Math.PI * 2);
        context.fill();
      }
    });

    context.globalAlpha = 1;
  }

  function animate(time) {
    if (!previousTime) {
      previousTime = time;
    }

    const delta = Math.min((time - previousTime) / 16.667, 2.2);
    previousTime = time;
    drawSnow(time, delta);
    animationFrame = window.requestAnimationFrame(animate);
  }

  function startAnimation() {
    if (reduceMotion || animationFrame) {
      return;
    }

    previousTime = 0;
    animationFrame = window.requestAnimationFrame(animate);
  }

  function stopAnimation() {
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    }
  }

  window.addEventListener("resize", resizeCanvas, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  });

  resizeCanvas();
  drawSnow(performance.now(), 0);
  startAnimation();
})();
