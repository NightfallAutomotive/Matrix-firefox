// 24-hour clock whose digits are built from matrix characters.
// When a digit changes, the new one falls into place from the top.
const clock = document.getElementById("clock");
const cctx = clock.getContext("2d");
const DW = 6, DH = 11, GAP = 2, THICK = 2; // digit size in characters
const COLS = DW * 4 + THICK + GAP * 4;
// Lit segments: top, top-left, top-right, middle, bottom-left, bottom-right, bottom
const SEGMENTS = ["1110111", "0010010", "1011101", "1011011", "0111010", "1101011", "1101111", "1010010", "1111111", "1111011"];
let unit = 14, shown = "";

const cells = Array.from({ length: DH }, () =>
  Array.from({ length: COLS }, () => ({ glyph: glyph(), level: 0, target: 0, at: 0 })));

function digitOn(d, x, y) {
  const s = SEGMENTS[d], mid = (DH - 1) / 2;
  const left = x < THICK, right = x >= DW - THICK;
  return (s[0] === "1" && y < THICK) || (s[6] === "1" && y >= DH - THICK) ||
    (s[3] === "1" && Math.abs(y - mid) < THICK / 2 + 0.1 && y <= mid + 1) ||
    (s[1] === "1" && left && y <= mid) || (s[2] === "1" && right && y <= mid) ||
    (s[4] === "1" && left && y >= mid) || (s[5] === "1" && right && y >= mid);
}

function setTime(text, now, instant) {
  let x0 = 0;
  for (const ch of text) {
    const w = ch === ":" ? THICK : DW;
    for (let x = 0; x < w; x++) for (let y = 0; y < DH; y++) {
      const on = ch === ":" ? y === 3 || y === 4 || y === 7 || y === 8 : digitOn(+ch, x, y);
      const cell = cells[y][x0 + x];
      if (cell.target === +on) continue;
      cell.target = +on;
      cell.at = instant ? 0 : now + y * 45 + Math.random() * 90;
    }
    x0 += w + GAP;
  }
  shown = text;
  clock.setAttribute("aria-label", "The time is " + text);
}

function sizeClock() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  unit = Math.max(4, Math.min(Math.round(15 * innerHeight / 1080), Math.floor((innerWidth - 40) / COLS)));
  clock.width = COLS * unit * dpr;
  clock.height = DH * unit * dpr;
  clock.style.width = COLS * unit + "px";
  clock.style.height = DH * unit + "px";
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cctx.font = `bold ${unit}px ${FONT}`;
  cctx.textAlign = "center";
  cctx.textBaseline = "middle";
  cctx.fillStyle = COLOUR;
}

function drawClock(now) {
  const d = new Date();
  const text = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  const still = reduceMotion.matches;
  if (text !== shown) setTime(text, now, still);
  cctx.clearRect(0, 0, COLS * unit, DH * unit);
  cells.forEach((row, y) => row.forEach((cell, x) => {
    if (still) cell.level = cell.target;
    else {
      if (now >= cell.at) cell.level += (cell.target - cell.level) * 0.2;
      if (Math.random() < 0.012) cell.glyph = glyph();
    }
    if (cell.level < 0.03) return;
    cctx.globalAlpha = cell.level;
    cctx.fillText(cell.glyph, x * unit + unit / 2, y * unit + unit / 2);
  }));
}

function resizeAll() { sizeClock(); resize(); drawClock(performance.now()); }
addEventListener("resize", resizeAll);
document.getElementById("logo").addEventListener("load", () => { measureQuiet(); draw(); });
// Wallpaper Engine calls this at start and whenever a setting changes.
window.wallpaperPropertyListener = {
  applyUserProperties(p) {
    if (p.schemecolor) COLOUR = "rgb(" + p.schemecolor.value.split(" ").map((v) => Math.round(v * 255)).join(",") + ")";
    if (p.brightness) OPACITY = p.brightness.value / 100;
    if (p.speed) SPEED = p.speed.value / 100;
    if (p.showlogo) document.getElementById("logo").hidden = !p.showlogo.value;
    if (p.showclock) clock.hidden = !p.showclock.value;
    sizeClock();
    ctx.fillStyle = COLOUR;
    measureQuiet();
  },
};
resizeAll();
requestAnimationFrame(loop);
