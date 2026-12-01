import type { MoodId } from "../data/moods";

function hash(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

interface Pose {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}

function poseFor(mood: MoodId, t: number, w: number, h: number): Pose {
  if (mood === "dance") {
    const bounce = Math.abs(Math.sin(t * 6.4));
    return {
      x: Math.sin(t * 6.4) * w * 0.035,
      y: (0.35 - bounce) * h * 0.09,
      rot: Math.sin(t * 6.4) * 0.09,
      sx: 1 + bounce * 0.12,
      sy: 1 - bounce * 0.1,
    };
  }
  if (mood === "glitch") {
    const kick = hash(Math.floor(t * 14));
    return {
      x: (kick - 0.5) * w * 0.07,
      y: (hash(Math.floor(t * 11) + 3) - 0.5) * h * 0.04,
      rot: (kick - 0.5) * 0.05,
      sx: 1 + (kick - 0.5) * 0.06,
      sy: 1,
    };
  }
  if (mood === "subway") {
    return {
      x: Math.sin(t * 1.7) * w * 0.05,
      y: Math.sin(t * 9) * h * 0.012,
      rot: Math.sin(t * 1.7) * 0.035,
      sx: 1.04,
      sy: 1,
    };
  }
  if (mood === "signal") {
    const pulse = 1 + Math.sin(t * 2.8) * 0.07;
    return {
      x: 0,
      y: Math.sin(t * 2.2) * h * 0.025,
      rot: Math.sin(t * 1.4) * 0.02,
      sx: pulse,
      sy: pulse,
    };
  }
  if (mood === "archive") {
    return {
      x: Math.sin(t * 0.9) * w * 0.028,
      y: Math.sin(t * 1.35) * h * 0.04,
      rot: Math.sin(t * 0.8) * 0.05,
      sx: 1,
      sy: 1 + Math.sin(t * 1.35) * 0.03,
    };
  }
  if (mood === "rain") {
    return {
      x: Math.sin(t * 2.4) * w * 0.012,
      y: Math.sin(t * 3.6) * h * 0.014,
      rot: Math.sin(t * 2.4) * 0.02,
      sx: 1,
      sy: 1,
    };
  }
  if (mood === "roof") {
    return {
      x: Math.sin(t * 0.8) * w * 0.03,
      y: Math.sin(t * 0.8) * h * 0.012,
      rot: Math.sin(t * 0.8) * 0.045,
      sx: 1,
      sy: 1,
    };
  }
  if (mood === "arcade") {
    const lean = Math.sin(t * 1.6);
    return {
      x: lean * w * 0.02,
      y: Math.abs(Math.sin(t * 3.2)) * h * 0.012,
      rot: lean * 0.03,
      sx: 1,
      sy: 1,
    };
  }
  return {
    x: Math.sin(t * 1.1) * w * 0.012,
    y: Math.sin(t * 1.7) * h * 0.022,
    rot: Math.sin(t * 1.25) * 0.028,
    sx: 1 + Math.sin(t * 1.7) * 0.03,
    sy: 1 - Math.sin(t * 1.7) * 0.025,
  };
}

function paintMoved(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  pose: Pose,
  glitch: boolean,
  t: number,
) {
  ctx.save();
  ctx.translate(w / 2 + pose.x, h / 2 + pose.y);
  ctx.rotate(pose.rot);
  ctx.scale(pose.sx, pose.sy);
  ctx.translate(-w / 2, -h / 2);
  cover(ctx, img, w, h, 1.24, 0, 0, glitch ? t : undefined);
  ctx.restore();
}

function cover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number,
  scale: number,
  ox: number,
  oy: number,
  glitchT?: number,
) {
  const fitted = Math.max(w / img.width, h / img.height) * scale;
  const dw = img.width * fitted;
  const dh = img.height * fitted;
  const dx = (w - dw) / 2 + ox;
  const dy = (h - dh) / 2 + oy;

  if (glitchT === undefined) {
    ctx.drawImage(img, dx, dy, dw, dh);
    return;
  }

  const slices = 8;
  for (let i = 0; i < slices; i += 1) {
    const shift = (hash(i * 19 + Math.floor(glitchT * 11)) - 0.5) * w * 0.16;
    const sy = (img.height / slices) * i;
    const sh = img.height / slices + 1;
    ctx.drawImage(
      img,
      0,
      sy,
      img.width,
      sh,
      dx + shift,
      dy + (dh / slices) * i,
      dw,
      dh / slices + 1,
    );
  }

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.globalAlpha = 0.4;
  ctx.drawImage(img, dx - w * 0.012, dy, dw, dh);
  ctx.restore();
}

export function drawPortrait(
  ctx: CanvasRenderingContext2D,
  options: {
    img: HTMLImageElement;
    mood: MoodId;
    accent: string;
    bg: string;
    time: number;
    width: number;
    height: number;
    hud?: { name: string; mood: string; handle: string };
  },
) {
  const { img, mood, accent, bg, time: t, width: w, height: h, hud } = options;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const pose = poseFor(mood, t, w, h);
  if (mood === "dance" || mood === "subway") {
    ctx.save();
    ctx.globalAlpha = 0.28;
    paintMoved(ctx, img, w, h, { ...pose, x: pose.x - w * 0.035, y: pose.y + h * 0.03 }, false, t);
    ctx.restore();
  }
  paintMoved(ctx, img, w, h, pose, mood === "glitch", t);

  if (mood === "subway") {
    ctx.save();
    for (let i = 0; i < 16; i += 1) {
      const y = ((i * 41 + t * 260) % (h + 48)) - 24;
      ctx.globalAlpha = i % 3 === 0 ? 0.7 : 0.35;
      ctx.fillStyle = i % 2 === 0 ? accent : "rgba(255,255,255,0.7)";
      ctx.fillRect(-20, y, w + 40, i % 4 === 0 ? 4 : 2);
    }
    ctx.restore();
    const wash = ctx.createLinearGradient(0, h * 0.4, 0, h);
    wash.addColorStop(0, "transparent");
    wash.addColorStop(1, "rgba(90, 10, 12, 0.5)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
  }

  if (mood === "dance") {
    const glow = ctx.createRadialGradient(w / 2, h * 0.72, 8, w / 2, h * 0.72, w * 0.62);
    glow.addColorStop(0, "rgba(180, 26, 26, 0.55)");
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
  }

  if (mood === "signal") {
    ctx.save();
    ctx.strokeStyle = accent;
    for (let i = 0; i < 4; i += 1) {
      const p = (t * 0.55 + i / 4) % 1;
      ctx.globalAlpha = 0.85 * (1 - p);
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.46, 18 + p * w * 0.52, 0, Math.PI * 2);
      ctx.lineWidth = 4;
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.12 + Math.sin(t * 3) * 0.08;
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  if (mood === "rain") {
    ctx.save();
    for (let i = 0; i < 22; i += 1) {
      const x = ((i * 37 + t * 40) % (w + 30)) - 15;
      const y = ((i * 53 + t * 320) % (h + 40)) - 20;
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = i % 2 === 0 ? "rgba(220,240,255,0.9)" : accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (mood === "archive") {
    ctx.save();
    for (let i = 0; i < 10; i += 1) {
      const angle = t * 0.9 + (i / 10) * Math.PI * 2;
      const radius = w * (0.18 + (i % 4) * 0.07);
      const x = w / 2 + Math.cos(angle) * radius;
      const y = h * 0.46 + Math.sin(angle) * radius * 0.78;
      ctx.fillStyle = i % 2 === 0 ? accent : "rgba(243,236,228,0.9)";
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(x, y, 5 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const vig = ctx.createRadialGradient(w / 2, h * 0.45, w * 0.25, w / 2, h * 0.48, w * 0.72);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(0,0,0,0.1)";
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);

  if (hud) {
    const bar = Math.round(h * 0.078);
    ctx.fillStyle = "rgba(10,8,8,0.62)";
    ctx.fillRect(0, 0, w, bar);
    ctx.fillRect(0, h - bar, w, bar);
    const titleSize = Math.max(8, Math.round(w * 0.028));
    const bodySize = Math.max(10, Math.round(w * 0.034));
    ctx.fillStyle = accent;
    ctx.font = `bold ${titleSize}px "Press Start 2P", monospace`;
    ctx.fillText("NULLS", w * 0.03, bar * 0.68);
    ctx.fillStyle = "rgba(243,236,228,0.9)";
    ctx.font = `${bodySize}px "IBM Plex Mono", monospace`;
    ctx.fillText(`${hud.name} · ${hud.mood}`, w * 0.3, bar * 0.64);
    ctx.fillText(hud.handle, w * 0.03, h - bar * 0.34);
    ctx.fillStyle = accent;
    ctx.fillRect(0, h - Math.max(3, Math.round(h * 0.012)), w, Math.max(3, Math.round(h * 0.012)));
  }
}
