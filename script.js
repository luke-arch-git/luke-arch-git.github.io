const canvas = document.querySelector("#field-canvas");
const ctx = canvas.getContext("2d", { alpha: true });
const pointer = { x: 0, y: 0, active: false };
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let width = 0;
let height = 0;
let particles = [];
let rafId = 0;

function resizeCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  width = Math.max(1, Math.floor(rect.width));
  height = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(width * ratio);
  canvas.height = Math.floor(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

  const count = Math.round(Math.min(88, Math.max(44, width / 18)));
  particles = Array.from({ length: count }, (_, index) => {
    const lane = index / count;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      baseY: height * (0.18 + lane * 0.72),
      radius: 1.2 + Math.random() * 2.8,
      speed: 0.18 + Math.random() * 0.42,
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.72 ? "#e5c95b" : Math.random() > 0.48 ? "#78f6df" : "#fffdf4",
    };
  });
}

function drawBackground(time) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "rgba(15, 62, 50, 0.82)");
  gradient.addColorStop(0.52, "rgba(17, 23, 20, 0.34)");
  gradient.addColorStop(1, "rgba(189, 89, 56, 0.42)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalAlpha = 0.18;
  ctx.strokeStyle = "#78f6df";
  ctx.lineWidth = 1;
  const waveCount = 9;
  for (let i = 0; i < waveCount; i += 1) {
    const y = height * (0.18 + i * 0.08);
    ctx.beginPath();
    for (let x = -40; x <= width + 40; x += 18) {
      const drift = Math.sin(x * 0.008 + time * 0.0004 + i) * 18;
      const pulse = Math.cos(time * 0.0003 + i * 1.7) * 8;
      if (x === -40) {
        ctx.moveTo(x, y + drift + pulse);
      } else {
        ctx.lineTo(x, y + drift + pulse);
      }
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(time) {
  particles.forEach((particle, index) => {
    const pullX = pointer.active ? (pointer.x - particle.x) * 0.0008 : 0;
    const pullY = pointer.active ? (pointer.y - particle.y) * 0.0008 : 0;
    particle.x += particle.speed + pullX * 26;
    particle.y =
      particle.baseY +
      Math.sin(time * 0.0007 + particle.phase + index * 0.16) * 34 +
      pullY * 240;

    if (particle.x > width + 24) {
      particle.x = -24;
      particle.baseY = Math.random() * height;
    }

    for (let nextIndex = index + 1; nextIndex < particles.length; nextIndex += 1) {
      const next = particles[nextIndex];
      const dx = particle.x - next.x;
      const dy = particle.y - next.y;
      const distance = Math.hypot(dx, dy);

      if (distance < 132) {
        ctx.globalAlpha = (1 - distance / 132) * 0.22;
        ctx.strokeStyle = "#78f6df";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(particle.x, particle.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();
      }
    }
  });

  particles.forEach((particle) => {
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 0.16;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius * 5.5, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

function frame(time) {
  ctx.clearRect(0, 0, width, height);
  drawBackground(time);
  drawParticles(time);

  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(frame);
  }
}

function init() {
  resizeCanvas();
  cancelAnimationFrame(rafId);
  frame(0);
}

window.addEventListener("resize", init);
window.addEventListener("pointermove", (event) => {
  pointer.x = event.clientX;
  pointer.y = event.clientY;
  pointer.active = true;
});
window.addEventListener("pointerleave", () => {
  pointer.active = false;
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
  });
});

init();
