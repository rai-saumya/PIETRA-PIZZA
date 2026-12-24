// Turns the photos in design/source into the site's assets. Run: npm run images
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = "design/source";
const OUT = "public/img";
await mkdir(`${OUT}/menu`, { recursive: true });

const smooth = (pts) => {
  // Closed Catmull-Rom spline as an SVG path, so traced outlines look organic.
  const n = pts.length;
  let d = `M${pts[0]}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  return d + "Z";
};
const mask = (w, h, body) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`);

/** The photo shows a bit over half a pizza. Join it to itself turned 180°,
 *  along the least visible seam inside the strip where both copies exist. */
async function wholePizza() {
  const W = 736, H = 1308, CX = 655, CY = 704, R = 606, S = R * 2;
  const outline = [
    [760, 108], [690, 111], [640, 114], [590, 120], [540, 133], [490, 149], [440, 167], [400, 191],
    [360, 223], [320, 251], [280, 284], [245, 316], [211, 352], [181, 393], [156, 436], [132, 481],
    [112, 526], [88, 560], [71, 597], [69, 650], [72, 720], [78, 790], [88, 850], [98, 905], [113, 958],
    [138, 1008], [168, 1052], [203, 1088], [247, 1127], [292, 1157], [342, 1187], [392, 1213], [436, 1236],
    [458, 1238], [470, 1215], [484, 1238], [540, 1260], [600, 1273], [660, 1281], [760, 1285],
  ];
  const { data: rgb } = await sharp(`${SRC}/2.jpg`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { data: m } = await sharp(mask(W, H, `<path d="${smooth(outline)}" fill="#fff"/>`))
    .extractChannel(3).blur(0.8).raw().toBuffer({ resolveWithObject: true });

  const at = (x, y, c) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : c === 3 ? m[y * W + x] : rgb[(y * W + x) * 3 + c]);
  const A = (x, y, c) => at(x + CX - R, y + CY - R, c);
  const B = (x, y, c) => A(S - x, S - y, c);

  const x0 = R - 78, x1 = R + 78, bw = x1 - x0;
  const cost = Array.from({ length: S }, () => new Float64Array(bw));
  for (let y = 0; y < S; y++)
    for (let i = 0; i < bw; i++) {
      let e = 0;
      for (let c = 0; c < 4; c++) e += (A(x0 + i, y, c) - B(x0 + i, y, c)) ** 2;
      let best = 0;
      if (y) best = Math.min(cost[y - 1][Math.max(0, i - 1)], cost[y - 1][i], cost[y - 1][Math.min(bw - 1, i + 1)]);
      cost[y][i] = Math.sqrt(e) + best;
    }
  const seam = new Int32Array(S);
  seam[S - 1] = cost[S - 1].indexOf(Math.min(...cost[S - 1]));
  for (let y = S - 2; y >= 0; y--) {
    let b = seam[y + 1];
    for (const j of [seam[y + 1] - 1, seam[y + 1] + 1]) if (j >= 0 && j < bw && cost[y][j] < cost[y][b]) b = j;
    seam[y] = b;
  }
  const F = 5;
  const out = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const t = Math.min(1, Math.max(0, (x - (x0 + seam[y]) + F) / (2 * F)));
      for (let c = 0; c < 4; c++) out[(y * S + x) * 4 + c] = A(x, y, c) * (1 - t) + B(x, y, c) * t;
    }
  await sharp(out, { raw: { width: S, height: S, channels: 4 } })
    .modulate({ brightness: 1.22, saturation: 1.05 })
    .webp({ quality: 86, alphaQuality: 95 })
    .toFile(`${OUT}/pizza.webp`);
}

async function cutout(file, box, pts, name) {
  const [left, top, width, height] = box;
  const m = await sharp(mask(width, height, `<path transform="translate(${-left} ${-top})" d="${smooth(pts)}" fill="#fff"/>`)).blur(0.7).png().toBuffer();
  const base = await sharp(`${SRC}/${file}`).extract({ left, top, width, height }).modulate({ brightness: 1.15 }).ensureAlpha().png().toBuffer();
  await sharp(base).composite([{ input: m, blend: "dest-in" }]).webp({ quality: 88 }).toFile(`${OUT}/${name}.webp`);
}

const crop = (file, [left, top, width, height], name, opts = {}) => {
  let s = sharp(`${SRC}/${file}`).extract({ left, top, width, height });
  if (opts.size) s = s.resize(opts.size, opts.size, { kernel: "lanczos3" });
  if (opts.brightness) s = s.modulate({ brightness: opts.brightness });
  return s.webp({ quality: 86 }).toFile(`${OUT}/${name}.webp`);
};
const thumb = (file, box, name, brightness = 1.15) => crop(file, box, `menu/${name}`, { size: 240, brightness });

await Promise.all([
  wholePizza(),
  cutout("2.jpg", [440, 884, 160, 278], [
    [510, 889], [530, 920], [560, 946], [582, 985], [591, 1020], [586, 1050], [568, 1079], [540, 1094], [517, 1102],
    [514, 1130], [507, 1154], [503, 1150], [508, 1122], [506, 1101], [481, 1085], [461, 1055], [448, 1010], [448, 975], [461, 945], [485, 920],
  ], "basil"),
  cutout("2.jpg", [402, 648, 124, 136], [
    [462, 656], [490, 659], [510, 674], [519, 697], [517, 722], [502, 748], [482, 767], [455, 775], [428, 768], [411, 750], [408, 725], [417, 694], [436, 669],
  ], "tomato"),
  // Phone interface around the photo is cropped away.
  crop("5.jpg", [20, 214, 698, 1010], "room-oven"),
  crop("6.jpg", [0, 0, 736, 1308], "room-crust"),
  // Another restaurant's neon sign and packaging are left out of frame.
  crop("4.jpg", [0, 275, 736, 610], "table", { brightness: 1.12 }),
  crop("3.jpg", [0, 0, 736, 442], "prep-tomato"),
  crop("3.jpg", [0, 448, 736, 394], "prep-greens"),
  crop("3.jpg", [0, 848, 736, 460], "prep-aubergine"),
  thumb("2.jpg", [170, 440, 370, 370], "pomodorino"),
  thumb("2.jpg", [470, 250, 266, 266], "margherita"),
  thumb("1.jpg", [262, 490, 180, 180], "pepperoni", 1),
  thumb("4.jpg", [316, 642, 104, 104], "formaggi", 1.2),
  thumb("4.jpg", [180, 742, 138, 138], "diavola", 1.3),
  thumb("4.jpg", [520, 818, 160, 160], "burrata", 1.3),
  thumb("4.jpg", [376, 566, 78, 78], "ortolana", 1.15),
  thumb("4.jpg", [118, 578, 84, 84], "prosciutto", 1.1),
  thumb("3.jpg", [255, 150, 220, 220], "tomato-salad"),
  thumb("3.jpg", [250, 960, 240, 240], "aubergine"),
]);
