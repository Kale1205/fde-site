// Adapted from baked-kale-spectrum-title.html → iframe.display-content[srcdoc].
export const titleFace = "Georgia, serif";
export const silverRamp = ".,:;i!+x%#@";

export function createSilverTitle() {
  const TITLE = "Baked Kale";
  const LETTER_DELAY = 0.78;
  const BUILD_TIME = 0.64;
  const RAMP = silverRamp;
  // Crop the original display to the word; keep particle and mask coordinates intact.
  const W = 1080, H = 284, centerY = 623;
  const canvas = surface(W * 2, H * 2);
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  const mono = "Menlo, Consolas, monospace";
  const clamp = value => Math.max(0, Math.min(1, value));

  function smooth(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }

  let seed = 30219;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function surface(width, height) {
    const layer = document.createElement("canvas");
    layer.width = width;
    layer.height = height;
    return layer;
  }

  const mask = surface(W, 300);
  const ink = mask.getContext("2d", { willReadFrequently: true });
  ink.font = `italic bold 200px ${titleFace}`;
  const fontSize = Math.min(228, 200 * 971 / ink.measureText(TITLE).width);
  ink.font = `italic bold ${fontSize}px ${titleFace}`;
  ink.fillStyle = "#fff";

  const left = (W - ink.measureText(TITLE).width) / 2;
  const letters = [];
  const particles = [];
  for (let i = 0; i < TITLE.length; i++) {
    if (TITLE[i] === " ") continue;
    const start = left + ink.measureText(TITLE.slice(0, i)).width;
    const end = left + ink.measureText(TITLE.slice(0, i + 1)).width;
    const index = letters.length;
    letters.push(TITLE[i]);
    ink.clearRect(0, 0, W, mask.height);
    ink.fillText(TITLE[i], start, 202);
    const pixels = ink.getImageData(0, 0, W, mask.height).data;

    function solid(x, y) {
      if (x < 0 || x >= W || y < 0 || y >= mask.height) return 0;
      return pixels[(y * W + x) * 4 + 3] / 255;
    }

    const firstX = Math.max(4, 4 * Math.floor((start - 40) / 4));
    const lastX = Math.min(W - 3, end + 40);
    for (let y = 5; y < 292; y += 6) {
      for (let x = firstX; x < lastX; x += 4) {
        if (solid(x, y) < 0.28) continue;
        const across = clamp((x - start) / (end - start));
        const bevel =
          (1 - solid(x - 4, y - 5)) * 0.48 -
          (1 - solid(x + 5, y + 6)) * 0.21;
        particles.push({
          x,
          y: y + 494,
          onset: 0.4 + index * LETTER_DELAY + across * 0.24 + random() * 0.08,
          light: clamp(0.52 + bevel + Math.cos(x * 0.035 + y * 0.062) * 0.16 + random() * 0.18),
          dx: (random() - 0.66) * 95,
          dy: (random() - 0.5) * 130,
          sparkle: random()
        });
      }
    }
  }

  // Match the three-second projection even when the device rasterizes Georgia differently.
  const first = Math.min(...particles.map(p => p.onset));
  const last = Math.max(...particles.map(p => p.onset));
  const onsetScale = (3 - BUILD_TIME) / (last - first);
  for (const p of particles) p.onset = (p.onset - first) * onsetScale;

  const atlas = surface(RAMP.length * 28, 32);
  const glyph = atlas.getContext("2d");
  glyph.scale(2, 2);
  glyph.font = `bold 9px ${mono}`;
  glyph.fillStyle = "#f5f6ff";
  for (let i = 0; i < RAMP.length; i++) glyph.fillText(RAMP[i], i * 14, 10);

  const glints = particles.filter(p => p.light > 0.65 && p.sparkle > 0.963);
  function drawStar(x, y, radius, alpha) {
    if (alpha < 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = `rgba(238,240,255,${alpha})`;
    ctx.beginPath();
    ctx.moveTo(0, -radius * 1.7);
    ctx.lineTo(1.3, -1);
    ctx.lineTo(radius, 0);
    ctx.lineTo(1.3, 1);
    ctx.lineTo(0, radius * 1.7);
    ctx.lineTo(-1.3, 1);
    ctx.lineTo(-radius, 0);
    ctx.lineTo(-1.3, -1);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawWord(t) {
    for (const p of particles) {
      const progress = clamp((t - p.onset) / BUILD_TIME);
      if (progress === 0) continue;

      const drift = (1 - smooth(progress)) ** 2;
      const sheen = (0.5 + 0.5 * Math.cos(p.x * 0.009 + p.y * 0.014 - t * 2)) ** 8;
      const light = clamp(p.light + 0.26 * sheen + 0.18 * (1 - progress));
      const charIndex = Math.round(light * (RAMP.length - 1));

      ctx.globalAlpha = clamp(progress * 2) * (0.69 + 0.31 * light);
      ctx.drawImage(
        atlas, charIndex * 28, 0, 28, 32,
        p.x + p.dx * drift - 2, p.y + p.dy * drift - 8, 14, 16
      );
    }

    ctx.globalAlpha = 1;

    for (const p of glints) {
      const wave = (0.5 + 0.5 * Math.sin(t * 2.45 + p.x * 0.038 + p.y * 0.017)) ** 44;
      drawStar(p.x, p.y, (6 + 12 * p.sparkle) * wave, clamp((t - p.onset - 0.4) * 2) * wave * 0.87);
    }
  }

  const firstOnset = Math.min(...particles.map(p => p.onset));
  const completion = Math.max(...particles.map(p => p.onset + BUILD_TIME));
  const bounds = {
    left: Math.min(...particles.map(p => p.x)) / W,
    right: Math.max(...particles.map(p => p.x)) / W,
    top: (Math.min(...particles.map(p => p.y)) - centerY + H / 2) / H,
    bottom: (Math.max(...particles.map(p => p.y)) - centerY + H / 2) / H
  };

  // Aim through the lower strokes of a letter that is already visible at activation.
  function crossing(t) {
    const visible = particles.filter(p => p.onset < t);
    const points = visible.length ? visible : particles;
    const right = Math.max(...points.map(p => p.x));
    const targetX = Math.min(W * .635, right - 8);
    const near = points.reduce((a, b) =>
      Math.hypot(a.x - targetX, a.y - 659) < Math.hypot(b.x - targetX, b.y - 659) ? a : b);
    return { x: near.x / W - .5, y: (centerY - near.y) / W };
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(0, H / 2 - centerY);
    drawWord(t);
    ctx.restore();
  }
  return { canvas, aspect: W / H, firstOnset, completion, bounds, crossing, draw };
}
