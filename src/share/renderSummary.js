import { config } from '../config/app.config.js';
import { t } from '../i18n/index.js';
import { formatHour, formatNumber, initials } from '../utils/format.js';
import { GradientBackground } from '../gl/background.js';

const FONT_DISPLAY = '"Unbounded Variable", "Unbounded", system-ui, sans-serif';
const FONT_BODY = '"Archivo Variable", "Archivo", system-ui, sans-serif';

async function ensureFonts() {
  if (!document.fonts?.load) return;
  await Promise.all([
    document.fonts.load(`800 40px ${FONT_DISPLAY}`),
    document.fonts.load(`800 40px ${FONT_BODY}`),
    document.fonts.load(`italic 800 40px ${FONT_BODY}`),
    document.fonts.load(`600 40px ${FONT_BODY}`),
  ]).catch(() => {});
}

function loadImage(src) {
  return new Promise((resolve) => {
    if (!src) return resolve(null);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) s = s.slice(0, -1);
  return `${s.trimEnd()}…`;
}

function wrapText(ctx, text, maxWidth, maxLines) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    const rest = lines.slice(maxLines - 1).join(' ');
    lines.length = maxLines - 1;
    lines.push(fitText(ctx, rest, maxWidth));
  }
  return lines;
}

function drawArt(ctx, W, H) {
  try {
    const canvas = document.createElement('canvas');
    const gl = new GradientBackground(canvas, { animate: false, preserveDrawingBuffer: true });
    gl.renderStill('share', W, H);
    ctx.drawImage(canvas, 0, 0, W, H);
    gl.destroy();
  } catch {
    // Fallback: soft radial blobs
    const blobs = [
      [W * 0.15, H * 0.12, config.theme.cyan],
      [W * 0.8, H * 0.18, config.theme.coral],
      [W * 0.5, H * 0.3, config.theme.lavender],
    ];
    for (const [x, y, c] of blobs) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, W * 0.6);
      g.addColorStop(0, `${c}cc`);
      g.addColorStop(1, `${c}00`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }
}

function drawGrain(ctx, W, H) {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const tctx = tile.getContext('2d');
  const img = tctx.createImageData(160, 160);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  tctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.globalAlpha = 0.07;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(tile, 'repeat');
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

function drawMark(ctx, cx, cy, r, fill, ink) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  const s = r / 22; // svg viewBox radius = 22
  ctx.translate(cx - 24 * s, cy - 24 * s);
  ctx.scale(s, s);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke(new Path2D('M18 16 10 24l8 8M30 16l8 8-8 8M26.5 13l-5 22'));
  ctx.restore();
}

/** Draws the 1080×1920 shareable summary and returns the canvas. */
export async function renderSummary(data) {
  const { width: W, height: H } = config.share;
  const theme = config.theme;
  const accent = theme.shareAccent;
  const pad = 90;
  const col2 = W / 2 + 30;
  const colW = W / 2 - pad - 40;

  await ensureFonts();
  const avatar = await loadImage(data.profile.avatarUrl);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background + art
  ctx.fillStyle = theme.bg;
  ctx.fillRect(0, 0, W, H);
  drawArt(ctx, W, H);
  const fade = ctx.createLinearGradient(0, H * 0.3, 0, H * 0.52);
  fade.addColorStop(0, `${theme.bg}00`);
  fade.addColorStop(1, `${theme.bg}f2`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, W, H);

  // Header
  drawMark(ctx, pad + 26, 112, 26, theme.text, theme.bg);
  ctx.fillStyle = theme.text;
  ctx.textBaseline = 'middle';
  ctx.font = `800 30px ${FONT_DISPLAY}`;
  ctx.fillText(`${config.brand.titleWords.join(' ')} ${data.year}`, pad + 70, 114);

  // Avatar
  const size = 400;
  const ax = (W - size) / 2;
  const ay = 230;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)';
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  roundRect(ctx, ax, ay, size, size, 26);
  ctx.fillStyle = theme.surface;
  ctx.fill();
  ctx.restore();
  ctx.save();
  roundRect(ctx, ax, ay, size, size, 26);
  ctx.clip();
  if (avatar) {
    ctx.drawImage(avatar, ax, ay, size, size);
  } else {
    const g = ctx.createLinearGradient(ax, ay, ax + size, ay + size);
    g.addColorStop(0, theme.lavender);
    g.addColorStop(1, theme.coral);
    ctx.fillStyle = g;
    ctx.fillRect(ax, ay, size, size);
    ctx.fillStyle = theme.bg;
    ctx.textAlign = 'center';
    ctx.font = `900 150px ${FONT_DISPLAY}`;
    ctx.fillText(initials(data.profile.name), W / 2, ay + size / 2 + 8);
  }
  ctx.restore();

  // Name
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = theme.text;
  ctx.font = `800 56px ${FONT_DISPLAY}`;
  ctx.fillText(fitText(ctx, data.profile.name, W - pad * 2), W / 2, ay + size + 110);
  ctx.fillStyle = accent;
  ctx.font = `600 34px ${FONT_BODY}`;
  ctx.fillText(`@${data.profile.username}`, W / 2, ay + size + 160);
  ctx.textAlign = 'left';

  const label = (text, x, y) => {
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.85;
    ctx.font = `600 32px ${FONT_BODY}`;
    ctx.fillText(text, x, y);
    ctx.globalAlpha = 1;
  };
  const value = (text, x, y, font = `800 48px ${FONT_BODY}`) => {
    ctx.fillStyle = accent;
    ctx.font = font;
    ctx.fillText(fitText(ctx, text, colW), x, y);
  };

  // Lists
  let y = 940;
  label(t('shareCard.topLanguages'), pad, y);
  label(t('shareCard.topRepos'), col2, y);
  const langs = data.languages.slice(0, 5);
  const repos = data.topRepos.slice(0, 5);
  for (let i = 0; i < 5; i++) {
    const rowY = y + 70 + i * 64;
    if (langs[i]) value(`${i + 1} ${langs[i].name}`, pad, rowY, `800 46px ${FONT_BODY}`);
    if (repos[i]) value(`${i + 1} ${repos[i].name}`, col2, rowY, `800 46px ${FONT_BODY}`);
  }

  // Commits + personality
  y = 1390;
  label(t(data.commits.unit === 'commits' ? 'shareCard.commitsLive' : 'shareCard.commits', { year: data.year }), pad, y);
  value(formatNumber(data.commits.total), pad, y + 96, `800 84px ${FONT_DISPLAY}`);
  label(t('shareCard.personality'), col2, y);
  ctx.fillStyle = accent;
  ctx.font = `italic 800 50px ${FONT_BODY}`;
  wrapText(ctx, t(`personalities.${data.personality.id}.title`), colW, 2).forEach((line, i) => ctx.fillText(line, col2, y + 66 + i * 54));

  // Streak + peak hour
  y = 1590;
  label(t('shareCard.streak'), pad, y);
  value(t('shareCard.streakValue', { days: data.streak.longest.days }), pad, y + 66, `800 52px ${FONT_BODY}`);
  label(t('shareCard.peakHour'), col2, y);
  value(formatHour(data.activity.mostActiveHour), col2, y + 66, `800 52px ${FONT_BODY}`);

  // Footer
  drawMark(ctx, pad + 34, H - 110, 34, accent, theme.bg);
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = accent;
  ctx.font = `800 36px ${FONT_BODY}`;
  ctx.fillText(config.brand.siteLabel.replace('{username}', data.profile.username).toUpperCase(), W - pad, H - 108);

  drawGrain(ctx, W, H);
  return canvas;
}
