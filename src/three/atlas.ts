import * as THREE from 'three';

/**
 * One 2048×2048 truck-art texture atlas, painted once with Canvas 2D and cached.
 * Regions (in pixels):
 *   SIDE    0,0       2048×1186  truck side panel (3.8 × 2.2 units): scallops, flowers, parrots, "PAPA MASALA"
 *   BACK    0,1200    700×404    tailgate: "HORN OK PLEASE"
 *   CAB     700,1200  700×404    cab door: flowers + "INDIAN STREET FOOD"
 *   AWNING  1400,1200 520×300    awning stripes + scallop edge
 *   GLOW    1920,1200 128×128    soft radial glow (light pools, steam puffs)
 *   PAPER   1920,1328 128×128    red-and-cream paper stripes (fries cone, wrap)
 */
export const ATLAS_W = 2048;
export const ATLAS_H = 2048;
export type Rect = { x: number; y: number; w: number; h: number };
export const R = {
  SIDE: { x: 0, y: 0, w: 2048, h: 1186 },
  BACK: { x: 0, y: 1200, w: 700, h: 404 },
  CAB: { x: 700, y: 1200, w: 700, h: 404 },
  AWNING: { x: 1400, y: 1200, w: 520, h: 300 },
  GLOW: { x: 1920, y: 1200, w: 128, h: 128 },
  PAPER: { x: 1920, y: 1328, w: 128, h: 128 },
} satisfies Record<string, Rect>;

const C = {
  cream: '#FFF4E0',
  ink: '#1C1530',
  marigold: '#FFA41B',
  chili: '#D7261E',
  peacock: '#0E7C86',
  magenta: '#C3177E',
  leaf: '#3BA55C',
  mango: '#FFC93C',
  blue: '#1F4FBF',
};

function scallopRow(g: CanvasRenderingContext2D, x: number, y: number, w: number, r: number, fill: string, down = true) {
  g.lineWidth = 4;
  g.strokeStyle = C.ink;
  for (let cx = x + r; cx < x + w + r; cx += r * 2) {
    g.beginPath();
    g.arc(cx, y, r, down ? 0 : Math.PI, down ? Math.PI : Math.PI * 2);
    g.fillStyle = fill;
    g.fill();
    g.stroke();
  }
}

function flower(g: CanvasRenderingContext2D, x: number, y: number, r: number, petal: string, center = C.mango) {
  g.save();
  g.translate(x, y);
  g.lineWidth = Math.max(2, r * 0.12);
  g.strokeStyle = C.ink;
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3);
    g.beginPath();
    g.ellipse(0, -r * 0.6, r * 0.38, r * 0.62, 0, 0, Math.PI * 2);
    g.fillStyle = petal;
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  g.fillStyle = center;
  g.fill();
  g.stroke();
  g.restore();
}

function leaf(g: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(len * 0.5, -len * 0.35, len, 0);
  g.quadraticCurveTo(len * 0.5, len * 0.35, 0, 0);
  g.fillStyle = C.leaf;
  g.fill();
  g.lineWidth = 3;
  g.strokeStyle = C.ink;
  g.stroke();
  g.restore();
}

function parrot(g: CanvasRenderingContext2D, x: number, y: number, s: number, flip = false) {
  g.save();
  g.translate(x, y);
  g.scale(flip ? -s : s, s);
  g.lineWidth = 3 / s;
  g.strokeStyle = C.ink;
  const shape = (fill: string, draw: () => void) => {
    g.beginPath();
    draw();
    g.fillStyle = fill;
    g.fill();
    g.stroke();
  };
  shape(C.peacock, () => {
    g.moveTo(-6, 40);
    g.lineTo(-30, 110);
    g.lineTo(-4, 70);
    g.lineTo(6, 112);
    g.lineTo(12, 50);
  });
  shape(C.leaf, () => g.ellipse(0, 20, 30, 42, -0.25, 0, Math.PI * 2));
  shape(C.blue, () => g.ellipse(10, 30, 16, 28, -0.4, 0, Math.PI * 2));
  shape(C.leaf, () => g.arc(-10, -24, 22, 0, Math.PI * 2));
  shape(C.chili, () => {
    g.moveTo(-28, -30);
    g.quadraticCurveTo(-48, -26, -40, -8);
    g.quadraticCurveTo(-34, -16, -26, -16);
  });
  shape(C.cream, () => g.arc(-14, -28, 6, 0, Math.PI * 2));
  shape(C.ink, () => g.arc(-15, -28, 2.5, 0, Math.PI * 2));
  g.lineWidth = 6 / s;
  g.strokeStyle = C.chili;
  g.beginPath();
  g.arc(-10, -24, 24, 0.6, 1.9);
  g.stroke();
  g.restore();
}

function paintedText(g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill = C.cream, font = "'Rozha One', Georgia, serif") {
  g.save();
  g.font = `${size}px ${font}`;
  g.textAlign = 'center';
  g.textBaseline = 'alphabetic';
  g.lineJoin = 'round';
  // drop shadows
  g.fillStyle = C.ink;
  g.fillText(text, x + size * 0.09, y + size * 0.09);
  g.fillStyle = C.chili;
  g.fillText(text, x + size * 0.045, y + size * 0.045);
  g.lineWidth = size * 0.09;
  g.strokeStyle = C.ink;
  g.strokeText(text, x, y);
  g.fillStyle = fill;
  g.fillText(text, x, y);
  g.restore();
}

function chevrons(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, a: string, b: string) {
  g.save();
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  g.fillStyle = a;
  g.fillRect(x, y, w, h);
  g.fillStyle = b;
  const step = h * 1.2;
  for (let cx = x - h; cx < x + w + h; cx += step) {
    g.beginPath();
    g.moveTo(cx, y);
    g.lineTo(cx + step / 2, y);
    g.lineTo(cx + step / 2 + h / 2, y + h / 2);
    g.lineTo(cx + step / 2, y + h);
    g.lineTo(cx, y + h);
    g.lineTo(cx + h / 2, y + h / 2);
    g.closePath();
    g.fill();
  }
  g.restore();
  g.strokeStyle = C.ink;
  g.lineWidth = 4;
  g.strokeRect(x, y, w, h);
}

function dots(g: CanvasRenderingContext2D, x: number, y: number, w: number, gap: number, r: number, colors: string[]) {
  let i = 0;
  for (let cx = x + gap / 2; cx < x + w; cx += gap) {
    g.beginPath();
    g.arc(cx, y, r, 0, Math.PI * 2);
    g.fillStyle = colors[i++ % colors.length];
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = C.ink;
    g.stroke();
  }
}

function brush(g: CanvasRenderingContext2D, rect: Rect, seed = 1) {
  // tiny painted imperfections
  let s = seed;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.save();
  g.globalAlpha = 0.06;
  g.strokeStyle = '#fff';
  for (let i = 0; i < 160; i++) {
    const x = rect.x + rnd() * rect.w;
    const y = rect.y + rnd() * rect.h;
    g.lineWidth = 1 + rnd() * 2;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 20 + rnd() * 40, y + (rnd() - 0.5) * 3);
    g.stroke();
  }
  g.restore();
}

/** Side panel, 3.8 × 2.2 units → 2048 × 1186 px (≈ 539 px per unit).
 *  The serving window covers x≈135–1430, y≈160–700; art lives around it. */
function paintSide(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = R.SIDE;
  g.fillStyle = C.blue;
  g.fillRect(x, y, w, h);
  // top chevron band + scallops + dots
  chevrons(g, x, y, w, 56, C.mango, C.chili);
  scallopRow(g, x, y + 56, w, 24, C.marigold);
  dots(g, x, y + 104, w, 36, 7, [C.cream, C.magenta, C.mango, C.leaf]);
  // flower column left of the window
  for (let i = 0; i < 4; i++) flower(g, 66, 200 + i * 130, 34, i % 2 ? C.mango : C.magenta, C.chili);
  // right art panel: two parrots facing a flower, in a framed arch
  const px = 1500;
  const pw = 520;
  g.fillStyle = C.peacock;
  g.strokeStyle = C.ink;
  g.lineWidth = 6;
  g.beginPath();
  g.roundRect(px, 150, pw, 560, [200, 200, 26, 26]);
  g.fill();
  g.stroke();
  g.strokeStyle = C.mango;
  g.lineWidth = 5;
  g.setLineDash([18, 12]);
  g.beginPath();
  g.roundRect(px + 16, 166, pw - 32, 528, [186, 186, 18, 18]);
  g.stroke();
  g.setLineDash([]);
  for (let i = 0; i < 5; i++) leaf(g, px + pw / 2 + (i - 2) * 50, 660, 60, -Math.PI / 2 + (i - 2) * 0.32);
  flower(g, px + pw / 2, 330, 70, C.magenta);
  flower(g, px + pw / 2, 500, 40, C.marigold, C.chili);
  parrot(g, px + 120, 470, 1.25);
  parrot(g, px + pw - 120, 470, 1.25, true);
  // lower lettering band
  const by = 740;
  g.fillStyle = C.chili;
  g.fillRect(x, by, w, h - by);
  g.strokeStyle = C.ink;
  g.lineWidth = 6;
  g.strokeRect(x, by, w, h - by);
  scallopRow(g, x, by, w, 22, C.mango);
  paintedText(g, 'PAPA MASALA', 1024, 1020, 250, C.mango);
  flower(g, 110, 960, 60, C.magenta);
  flower(g, 1938, 960, 60, C.magenta);
  dots(g, x, 1130, w, 34, 8, [C.mango, C.cream]);
  chevrons(g, x, 1150, w, 36, C.peacock, C.mango);
  brush(g, R.SIDE, 3);
}

function paintBack(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = R.BACK;
  g.fillStyle = C.mango;
  g.fillRect(x, y, w, h);
  chevrons(g, x, y, w, 40, C.chili, C.mango);
  g.fillStyle = C.magenta;
  g.strokeStyle = C.ink;
  g.lineWidth = 5;
  g.beginPath();
  g.roundRect(x + 60, y + 90, w - 120, 150, 20);
  g.fill();
  g.stroke();
  paintedText(g, 'HORN', x + w / 2, y + 160, 70);
  paintedText(g, 'OK PLEASE', x + w / 2, y + 225, 58);
  flower(g, x + 70, y + 310, 34, C.peacock);
  flower(g, x + w - 70, y + 310, 34, C.peacock);
  g.font = "34px 'Bungee', sans-serif";
  g.textAlign = 'center';
  g.fillStyle = C.ink;
  g.fillText('USE DIPPER AT NIGHT', x + w / 2, y + 330);
  dots(g, x, y + h - 22, w, 30, 7, [C.chili, C.blue]);
}

function paintCab(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = R.CAB;
  g.fillStyle = C.chili;
  g.fillRect(x, y, w, h);
  scallopRow(g, x, y, w, 20, C.mango);
  for (let i = 0; i < 4; i++) flower(g, x + 110 + i * 160, y + 160, 50, i % 2 ? C.magenta : C.peacock);
  g.font = "38px 'Bungee', sans-serif";
  g.textAlign = 'center';
  g.lineWidth = 8;
  g.strokeStyle = C.ink;
  g.strokeText('INDIAN STREET FOOD', x + w / 2, y + 300);
  g.fillStyle = C.mango;
  g.fillText('INDIAN STREET FOOD', x + w / 2, y + 300);
  dots(g, x, y + 360, w, 32, 8, [C.mango, C.cream, C.leaf]);
}

function paintAwning(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = R.AWNING;
  const stripes = [C.chili, C.cream, C.peacock, C.cream];
  const sw = w / 10;
  for (let i = 0; i < 10; i++) {
    g.fillStyle = stripes[i % stripes.length];
    g.fillRect(x + i * sw, y, sw, h - 40);
  }
  g.strokeStyle = C.ink;
  g.lineWidth = 3;
  for (let i = 0; i <= 10; i++) {
    g.beginPath();
    g.moveTo(x + i * sw, y);
    g.lineTo(x + i * sw, y + h - 40);
    g.stroke();
  }
  g.fillStyle = C.mango;
  g.fillRect(x, y + h - 60, w, 20);
  scallopRow(g, x, y + h - 40, w, sw / 2, C.marigold);
}

function paintGlow(g: CanvasRenderingContext2D) {
  const { x, y, w } = R.GLOW;
  const r = w / 2;
  const grd = g.createRadialGradient(x + r, y + r, 0, x + r, y + r, r);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.clearRect(x, y, w, w);
  g.fillStyle = grd;
  g.fillRect(x, y, w, w);
}

function paintPaper(g: CanvasRenderingContext2D) {
  const { x, y, w, h } = R.PAPER;
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 ? C.chili : C.cream;
    g.fillRect(x, y + (i * h) / 8, w, h / 8);
  }
}

let cached: THREE.CanvasTexture | null = null;

export function getAtlas(): THREE.CanvasTexture {
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_W;
  canvas.height = ATLAS_H;
  const g = canvas.getContext('2d')!;
  paintSide(g);
  paintBack(g);
  paintCab(g);
  paintAwning(g);
  paintGlow(g);
  paintPaper(g);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.generateMipmaps = true;
  cached = tex;
  return tex;
}

/** Remap a geometry's 0..1 UVs into an atlas rect (texture flipY=true convention). */
export function remapUV(geo: THREE.BufferGeometry, r: Rect) {
  const uv = geo.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i);
    const v = uv.getY(i);
    uv.setXY(i, (r.x + u * r.w) / ATLAS_W, 1 - (r.y + (1 - v) * r.h) / ATLAS_H);
  }
  uv.needsUpdate = true;
  return geo;
}

export function atlasPlane(w: number, h: number, r: Rect) {
  return remapUV(new THREE.PlaneGeometry(w, h), r);
}

let readyPromise: Promise<THREE.CanvasTexture> | null = null;
/** Waits for the lettering fonts, then paints the atlas once. */
export function prepareAtlas(): Promise<THREE.CanvasTexture> {
  readyPromise ??= Promise.all([
    document.fonts.load("150px 'Rozha One'"),
    document.fonts.load("38px 'Bungee'"),
  ])
    .catch(() => undefined)
    .then(() => getAtlas());
  return readyPromise;
}
