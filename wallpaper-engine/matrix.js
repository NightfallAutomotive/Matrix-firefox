// Port of nightfall-os MatrixRain.tsx. Starting values; Wallpaper Engine's settings panel changes them.
let COLOUR = "#ffffff";
let OPACITY = 0.6; // brightness, 0 to 1 (the login page uses 0.6)
let SPEED = 1;     // 1 = same as the login page, 0.5 = half
let CELL = 18;       // px per character on a 1080p screen, scaled to fit others
const FPS = 30;
const FONT = "Consolas, 'Yu Gothic', 'MS Gothic', monospace";
const GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF";

const canvas = document.getElementById("rain");
const ctx = canvas.getContext("2d");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let width = 0, height = 0, rows = 0, drops = [], chars = [], last = 0;

const glyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

function newDrop(scatter) {
  return {
    y: scatter ? Math.random() * (rows + 20) - 20 : -Math.random() * 20,
    speed: 0.25 + Math.random() * 0.45,
    length: 8 + Math.floor(Math.random() * 18),
  };
}

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  width = innerWidth;
  height = innerHeight;
  CELL = Math.max(6, Math.round(18 * height / 1080));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = `${Math.round(CELL * 14 / 18)}px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = COLOUR;
  const columns = Math.ceil(width / CELL);
  rows = Math.ceil(height / CELL);
  drops = Array.from({ length: columns }, () => newDrop(true));
  chars = Array.from({ length: columns }, () => Array.from({ length: rows }, glyph));
  measureQuiet();
  draw();
}

// The rain is faint behind the logo and clock so they stay easy to read.
const QUIET = 0.12;
let quiet = [];
function measureQuiet() {
  const boxes = [...document.querySelectorAll("main > *")].filter((el) => !el.hidden).map((el) => el.getBoundingClientRect());
  quiet = Array.from({ length: Math.ceil(width / CELL) }, (_, c) =>
    Array.from({ length: rows }, (_, r) => {
      const x = c * CELL + CELL / 2, y = r * CELL + CELL / 2;
      const gap = Math.min(...boxes.map((b) =>
        Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom))));
      return QUIET + (1 - QUIET) * Math.min(1, Math.max(0, gap - 10) / 70);
    }));
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  drops.forEach((drop, column) => {
    const top = Math.floor(drop.y);
    for (let i = 0; i < drop.length; i++) {
      const row = top - i;
      if (row < 0 || row >= rows) continue;
      ctx.globalAlpha = OPACITY * quiet[column][row] * (i === 0 ? 0.9 : 0.7 * (1 - i / drop.length));
      ctx.fillText(chars[column][row], column * CELL + CELL / 2, row * CELL);
    }
  });
}

function step() {
  drops.forEach((drop, column) => {
    drop.y += drop.speed * SPEED;
    if (drop.y - drop.length > rows) drops[column] = newDrop(false);
    if (Math.random() < 0.08) chars[column][Math.floor(Math.random() * rows)] = glyph();
  });
}

function loop(time) {
  requestAnimationFrame(loop);
  if (time - last < 1000 / FPS - 2) return;
  last = time;
  drawClock(time);
  if (reduceMotion.matches) return;
  step();
  draw();
}

