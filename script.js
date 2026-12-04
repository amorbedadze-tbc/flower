const canvas = document.getElementById("lilyCanvas");
const ctx = canvas.getContext("2d");

let width, height;

// კურსორის კოორდინატები და მდგომარეობა
const pointer = {
  x: -9999,
  y: -9999,
  active: false
};

// თითოეული ყვავილის hover ინტენსივობა (0-დან 1-მდე)
const flowerStates = [
  { hover: 0 },
  { hover: 0 },
  { hover: 0 }
];

// მნათობი ნაწილაკების მასივი
let particles = [];

// ეკრანის ზომაზე მორგება (Retina/HiDPI მხარდაჭერით)
function resize() {
  const dpr = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
resize();

// კურსორის მოძრაობა
window.addEventListener("pointermove", (e) => {
  pointer.x = e.clientX;
  pointer.y = e.clientY;
  pointer.active = true;

  if (Math.random() < 0.45) {
    spawnParticles(pointer.x, pointer.y, 1, false);
  }
});

// კურსორის ეკრანიდან გასვლა
window.addEventListener("pointerleave", () => {
  pointer.active = false;
  pointer.x = -9999;
  pointer.y = -9999;
});

// დაკლიკებაზე ნაწილაკების ფოიერვერკი
window.addEventListener("pointerdown", (e) => {
  spawnParticles(e.clientX, e.clientY, 26, true);
});

// ნაწილაკების შექმნა
function spawnParticles(x, y, count, burst = false) {
  const colors = ["#ffb3c6", "#ff4d8d", "#ffe066", "#e0aaff", "#ffffff"];

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = burst ? 1.5 + Math.random() * 4.2 : 0.4 + Math.random() * 1.4;

    particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 14,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (burst ? 0.5 : 0.8),
      radius: 1.2 + Math.random() * 2.4,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.018,
      color: colors[Math.floor(Math.random() * colors.length)]
    });
  }
}

// ნაწილაკების განახლება და დახატვა
function updateAndDrawParticles() {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.98;
    p.vy *= 0.98;
    p.alpha -= p.decay;

    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.globalAlpha = p.alpha;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 10;
    ctx.fill();
  }

  ctx.restore();
}

// ერთი ფურცლის დახატვა
function drawPetal(length, maxWidth, angle, time, seed, hoverFactor) {
  ctx.save();
  ctx.rotate(angle);

  const waveSpeed = 1.8 + hoverFactor * 1.6;
  const waveAmp = 4 + hoverFactor * 4;
  const wave = Math.sin(time * waveSpeed + seed) * waveAmp;

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  if (hoverFactor > 0.05) {
    grad.addColorStop(0, lerpColor("#4a041c", "#5a189a", hoverFactor));
    grad.addColorStop(0.45, lerpColor("#c9184a", "#ff007f", hoverFactor));
    grad.addColorStop(0.85, lerpColor("#ff4d8d", "#ff9e00", hoverFactor * 0.75));
    grad.addColorStop(1, "#fff0f6");
  } else {
    grad.addColorStop(0, "#4a041c");
    grad.addColorStop(0.45, "#c9184a");
    grad.addColorStop(0.85, "#ff4d8d");
    grad.addColorStop(1, "#ffb3c6");
  }

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(
    length * 0.3, -maxWidth,
    length * 0.75, -maxWidth * 0.65 + wave,
    length, wave * 0.5
  );
  ctx.bezierCurveTo(
    length * 0.75, maxWidth * 0.65 + wave,
    length * 0.3, maxWidth,
    0, 0
  );

  ctx.fillStyle = grad;
  ctx.shadowColor = hoverFactor > 0.2
    ? `rgba(255, 140, 220, ${0.55 + hoverFactor * 0.4})`
    : "rgba(255, 60, 130, 0.55)";
  ctx.shadowBlur = 18 + hoverFactor * 18;
  ctx.fill();

  ctx.strokeStyle = `rgba(255, 225, 240, ${0.75 + hoverFactor * 0.25})`;
  ctx.lineWidth = 1.2 + hoverFactor * 0.6;
  ctx.stroke();

  // შიდა მნათობი ძაფები
  ctx.shadowBlur = 6 + hoverFactor * 8;
  ctx.shadowColor = "rgba(255, 240, 250, 0.9)";
  for (let i = -3; i <= 3; i++) {
    const offset = (i / 3) * (maxWidth * 0.55);
    const fiberWave = Math.sin(time * (2.2 + hoverFactor) + seed + i) * (3 + hoverFactor * 2);

    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.quadraticCurveTo(
      length * 0.5,
      offset + fiberWave,
      length * 0.92,
      wave * 0.4 + offset * 0.15
    );
    ctx.strokeStyle = i === 0
      ? "rgba(255, 250, 252, 0.8)"
      : `rgba(255, 190, 225, ${0.28 + hoverFactor * 0.35})`;
    ctx.lineWidth = i === 0 ? 1.1 : 0.75;
    ctx.stroke();
  }

  // წვრილი წინწკლები ფურცელზე
  ctx.shadowBlur = 0;
  ctx.fillStyle = "rgba(60, 0, 20, 0.65)";
  for (let d = 1; d <= 5; d++) {
    const dx = length * (0.22 + d * 0.07);
    const dy = Math.sin(seed * 10 + d * 2.3) * (maxWidth * 0.28);
    ctx.beginPath();
    ctx.arc(dx, dy, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// მტვრიანების დახატვა
function drawStamens(scale, time, seed, hoverFactor) {
  const count = 6;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + 0.3;
    const len = (42 + (i % 2) * 10) * scale * (1 + hoverFactor * 0.12);
    const sway = Math.sin(time * (2.5 + hoverFactor * 1.5) + seed + i) * (4 + hoverFactor * 3);

    ctx.save();
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, sway, len, sway * 1.4);
    ctx.strokeStyle = "rgba(235, 255, 190, 0.85)";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(len, sway * 1.4, (4.5 + hoverFactor * 1.5) * scale, 2 * scale, 0.4, 0, Math.PI * 2);
    ctx.fillStyle = hoverFactor > 0.3 ? "#fff3bf" : "#ffe066";
    ctx.shadowColor = "#ffd43b";
    ctx.shadowBlur = 12 + hoverFactor * 12;
    ctx.fill();

    ctx.restore();
  }
}

// მთლიანი შროშანის აწყობა
function drawLily(x, y, scale, baseRotation, time, seed, hoverFactor) {
  ctx.save();
  ctx.translate(x, y);

  const dynamicScale = scale * (1 + hoverFactor * 0.14);
  ctx.scale(dynamicScale / scale, dynamicScale / scale);
  ctx.rotate(baseRotation + Math.sin(time * (1 + hoverFactor) + seed) * (0.03 + hoverFactor * 0.04));

  const petalLen = 105 * scale;
  const petalWidth = 28 * scale;

  // უკანა 3 ფურცელი
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3 + Math.PI / 3;
    drawPetal(petalLen * 0.95, petalWidth * 0.95, angle, time, seed + i, hoverFactor);
  }

  // წინა 3 ფურცელი
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI * 2) / 3;
    drawPetal(petalLen, petalWidth, angle, time, seed + i + 3, hoverFactor);
  }

  drawStamens(scale, time, seed, hoverFactor);
  ctx.restore();
}

// ღეროები და კოკორი
function drawStems(cx, cy, unit, time) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(120, 220, 90, 0.45)";
  ctx.shadowBlur = 10;

  const stems = [
    { startX: cx - unit * 0.05, startY: cy + unit * 0.85, endX: cx - unit * 0.32, endY: cy - unit * 0.35 },
    { startX: cx + unit * 0.02, startY: cy + unit * 0.88, endX: cx + unit * 0.32, endY: cy - unit * 0.25 },
    { startX: cx - unit * 0.02, startY: cy + unit * 0.9, endX: cx - unit * 0.18, endY: cy + unit * 0.35 },
    { startX: cx, startY: cy + unit * 0.85, endX: cx + unit * 0.03, endY: cy - unit * 0.62 }
  ];

  stems.forEach((s, idx) => {
    const sway = Math.sin(time * 1.4 + idx) * 6;
    ctx.beginPath();
    ctx.moveTo(s.startX, s.startY);
    ctx.quadraticCurveTo(
      (s.startX + s.endX) / 2 + sway,
      (s.startY + s.endY) / 2,
      s.endX,
      s.endY
    );
    ctx.strokeStyle = "rgba(130, 195, 85, 0.7)";
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // ზედა მწვანე კოკორი
  const budX = cx + unit * 0.03;
  const budY = cy - unit * 0.62;
  ctx.save();
  ctx.translate(budX, budY);
  ctx.rotate(-0.15 + Math.sin(time * 1.5) * 0.04);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-14, -25, -10, -65, 0, -85);
  ctx.bezierCurveTo(10, -65, 14, -25, 0, 0);

  const budGrad = ctx.createLinearGradient(0, 0, 0, -85);
  budGrad.addColorStop(0, "#4f772d");
  budGrad.addColorStop(1, "#aacc00");
  ctx.fillStyle = budGrad;
  ctx.fill();
  ctx.strokeStyle = "rgba(210, 255, 150, 0.6)";
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// ჰორიზონტალური მნათობი ძაფები
function drawEnergyThreads(cx, cy, unit, time) {
  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  for (let i = 0; i < 18; i++) {
    const yOffset = (i - 9) * (unit * 0.065);
    const phase = time * 1.6 + i * 0.35;

    ctx.beginPath();
    for (let x = -unit * 0.65; x <= unit * 0.65; x += 10) {
      const px = cx + x;
      let py =
        cy +
        yOffset +
        Math.sin(x * 0.015 + phase) * 14 +
        Math.cos(x * 0.008 - time) * 8;

      if (pointer.active) {
        const dx = px - pointer.x;
        const dy = py - pointer.y;
        const dist = Math.hypot(dx, dy);
        const radius = 110;
        if (dist < radius) {
          const force = (1 - dist / radius) * 26;
          py += (dy >= 0 ? 1 : -1) * force;
        }
      }

      if (x === -unit * 0.65) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }

    ctx.strokeStyle = `rgba(255, 180, 220, ${0.045 + (i % 3) * 0.025})`;
    ctx.lineWidth = 0.85;
    ctx.stroke();
  }

  ctx.restore();
}

// ორ HEX ფერს შორის გლუვი გადასვლა
function lerpColor(hexA, hexB, t) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const rA = (a >> 16) & 255, gA = (a >> 8) & 255, bA = a & 255;
  const rB = (b >> 16) & 255, gB = (b >> 8) & 255, bB = b & 255;
  const r = Math.round(rA + (rB - rA) * t);
  const g = Math.round(gA + (gB - gA) * t);
  const bl = Math.round(bA + (bB - bA) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

// მთავარი ანიმაციის ციკლი
function animate(ms) {
  const time = ms * 0.001;
  ctx.clearRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;
  const unit = Math.min(width, height) * 0.45;
  const flowerScale = unit / 240;

  const flowerConfigs = [
    { x: cx - unit * 0.32, y: cy - unit * 0.35, scale: flowerScale * 0.95, rot: -0.3, seed: 1.1 },
    { x: cx + unit * 0.32, y: cy - unit * 0.25, scale: flowerScale * 1.05, rot: 0.25, seed: 2.4 },
    { x: cx - unit * 0.18, y: cy + unit * 0.35, scale: flowerScale * 1.0, rot: -0.1, seed: 3.7 }
  ];

  const hitRadius = 115 * flowerScale;
  flowerConfigs.forEach((cfg, idx) => {
    const state = flowerStates[idx];
    const dist = pointer.active ? Math.hypot(pointer.x - cfg.x, pointer.y - cfg.y) : Infinity;
    const targetHover = dist < hitRadius ? 1 - dist / hitRadius : 0;

    state.hover += (targetHover - state.hover) * 0.1;

    if (state.hover > 0.25 && Math.random() < state.hover * 0.45) {
      spawnParticles(
        cfg.x + (Math.random() - 0.5) * 40,
        cfg.y + (Math.random() - 0.5) * 40,
        1,
        false
      );
    }
  });

  drawStems(cx, cy, unit, time);

  flowerConfigs.forEach((cfg, idx) => {
    drawLily(cfg.x, cfg.y, cfg.scale, cfg.rot, time, cfg.seed, flowerStates[idx].hover);
  });

  drawEnergyThreads(cx, cy, unit, time);
  updateAndDrawParticles();

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);