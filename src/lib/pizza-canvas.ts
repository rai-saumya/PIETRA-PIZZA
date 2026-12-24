// Draws the hero pizza. Each scene is a pose; scrolling blends between poses.

type Pose = {
  x: number; y: number; r: number; // centre (fraction of canvas) and radius (px)
  tilt: number; // 0 = seen from above, higher = lying on a table (radians)
  spin: number; gap: number; // gap: how far slices part, in radii
  lift: number; // how far the one chosen slice is pulled out, in radii
  peel: number; // 1 = resting on the wooden peel, 0 = peel gone
  loose: number; // 1 = basil and tomatoes floating around it
};

function poses(w: number, h: number): Pose[] {
  const wide = w >= 768 && w > h * 0.9;
  return wide
    ? [
        { x: 0.5, y: 0.66, r: Math.min(w * 0.25, h * 0.43), tilt: 0.95, spin: 0, gap: 0, lift: 0, peel: 1, loose: 0 },
        { x: 0.7, y: 0.49, r: Math.min(w * 0.25, h * 0.42), tilt: 0, spin: 1.1, gap: 0, lift: 0, peel: 0, loose: 1 },
        { x: 0.5, y: 0.6, r: Math.min(w * 0.2, h * 0.31), tilt: 0.7, spin: 1.9, gap: 0.24, lift: 0, peel: 0, loose: 0.5 },
        { x: 0.29, y: 0.48, r: Math.min(w * 0.22, h * 0.39), tilt: 0, spin: 2.42, gap: 0, lift: 0.42, peel: 0, loose: 0 },
        { x: 0.5, y: 1.02, r: Math.min(w * 0.42, h * 0.56), tilt: 0, spin: 4.2, gap: 0, lift: 0, peel: 0, loose: 0 },
      ]
    : [
        { x: 0.52, y: 0.63, r: Math.min(w * 0.42, h * 0.3), tilt: 0.85, spin: 0, gap: 0, lift: 0, peel: 1, loose: 0 },
        { x: 0.5, y: 0.6, r: Math.min(w * 0.42, h * 0.27), tilt: 0, spin: 1.1, gap: 0, lift: 0, peel: 0, loose: 1 },
        { x: 0.5, y: 0.6, r: Math.min(w * 0.33, h * 0.23), tilt: 0.4, spin: 1.9, gap: 0.24, lift: 0, peel: 0, loose: 0.5 },
        { x: 0.42, y: 0.6, r: Math.min(w * 0.36, h * 0.27), tilt: 0, spin: 2.42, gap: 0, lift: 0.42, peel: 0, loose: 0 },
        { x: 0.5, y: 0.98, r: Math.min(w * 0.72, h * 0.46), tilt: 0, spin: 4.2, gap: 0, lift: 0, peel: 0, loose: 0 },
      ];
}

/** Hold each pose for a moment, then move to the next. */
function blend(all: Pose[], p: number): Pose {
  const i = Math.min(all.length - 2, Math.floor(p));
  const f = Math.min(1, Math.max(0, (p - i - 0.12) / 0.76));
  const t = f * f * (3 - 2 * f);
  const a = all[i], b = all[i + 1], out = { ...a };
  for (const k of Object.keys(a) as (keyof Pose)[]) out[k] = a[k] + (b[k] - a[k]) * t;
  return out;
}

const SLICES = 8;
const STEP = (Math.PI * 2) / SLICES;
const FIRST_CUT = 0.344; // lines the cuts up with the ones in the photo
const CHOSEN = 4; // the slice that gets pulled out; faces the headline in that pose
const OVERLAP = 4; // px each slice reaches under its neighbours, so closed cuts leave no hairline

type Sprite = { img: HTMLCanvasElement; dark: HTMLCanvasElement; x: number; y: number; mid: number };
// Angle, distance (radii), size (radii), own rotation.
const LOOSE: ["basil" | "tomato", number, number, number, number][] = [
  ["basil", -2.3, 1.2, 0.24, 0.6], ["tomato", -0.75, 1.17, 0.2, 0.2], ["basil", 0.35, 1.2, 0.26, 2.3],
  ["tomato", 2.5, 1.2, 0.17, 1.4], ["basil", 1.75, 1.16, 0.2, -1.2], ["tomato", -1.5, 1.16, 0.15, 2],
];

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};

function layer(w: number, h: number, paint: (c: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = Math.ceil(w);
  cv.height = Math.ceil(h);
  paint(cv.getContext("2d")!);
  return cv;
}
const crust = (src: HTMLCanvasElement) =>
  layer(src.width, src.height, (c) => {
    c.drawImage(src, 0, 0);
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = "rgb(92 48 18 / 0.72)";
    c.fillRect(0, 0, src.width, src.height);
  });

export async function loadPizza(cv: HTMLCanvasElement) {
  const [photo, basil, tomato] = await Promise.all(["pizza", "basil", "tomato"].map((n) => load(`/img/${n}.webp`)));
  const ctx = cv.getContext("2d")!;
  const R = photo.width / 2;
  const whole = layer(photo.width, photo.height, (c) => c.drawImage(photo, 0, 0));
  const wholeDark = crust(whole);

  const slices: Sprite[] = Array.from({ length: SLICES }, (_, i) => {
    const a = FIRST_CUT + i * STEP;
    const arc = Array.from({ length: 13 }, (_, k) => a - OVERLAP / R + ((STEP + (2 * OVERLAP) / R) * k) / 12).map((t) => [Math.cos(t) * R * 1.02, Math.sin(t) * R * 1.02]);
    const mid = a + STEP / 2;
    const tip = [-Math.cos(mid) * OVERLAP * 2, -Math.sin(mid) * OVERLAP * 2];
    const pts = [tip, ...arc];
    const x = Math.min(...pts.map((p) => p[0])), y = Math.min(...pts.map((p) => p[1]));
    const w = Math.max(...pts.map((p) => p[0])) - x, h = Math.max(...pts.map((p) => p[1])) - y;
    const img = layer(w, h, (c) => {
      c.translate(-x, -y);
      c.beginPath();
      pts.forEach((p) => c.lineTo(p[0], p[1]));
      c.clip();
      c.drawImage(photo, -R, -R);
    });
    return { img, dark: crust(img), x, y, mid };
  });

  let w = 0, h = 0, dpr = 1, all: Pose[] = [];

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    w = cv.clientWidth;
    h = cv.clientHeight;
    cv.width = Math.round(w * dpr);
    cv.height = Math.round(h * dpr);
    all = poses(w, h);
  }

  function draw(p: number, intro: number) {
    if (!w || !h) return;
    const s = blend(all, p);
    const flat = Math.cos(s.tilt), side = Math.sin(s.tilt);
    const cx = s.x * w, cy = s.y * h + (1 - intro) * -40;
    const spin = s.spin - (1 - intro) * 0.7;
    const thick = s.r * 0.075 * side;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.globalAlpha = Math.min(1, intro * 1.6);

    const plane = (dy: number) => ctx.setTransform(dpr, 0, 0, dpr * flat, cx * dpr, (cy + dy) * dpr);

    // Shadow on the page
    const reach = s.r * (1.16 + s.gap);
    plane(s.r * (0.1 + side * 0.34));
    const g = ctx.createRadialGradient(0, 0, reach * 0.55, 0, 0, reach);
    g.addColorStop(0, "rgb(60 40 20 / 0.34)");
    g.addColorStop(1, "rgb(60 40 20 / 0)");
    ctx.fillStyle = g;
    ctx.fillRect(-reach, -reach, reach * 2, reach * 2);

    if (s.peel > 0.01) drawPeel(s, plane);

    const chosenFirst = s.gap > 0.001 || s.lift > 0.001;
    if (!chosenFirst) {
      const k = s.r / R;
      for (let i = Math.ceil(thick / 2); i >= 0; i--) {
        plane(i * 2);
        ctx.rotate(spin);
        ctx.scale(k, k);
        ctx.drawImage(i ? wholeDark : whole, -R, -R);
      }
    } else {
      const k = s.r / R;
      const ordered = slices.map((sl, i) => ({ sl, i, depth: Math.sin(sl.mid + spin) })).sort((a, b) => a.depth - b.depth);
      for (const { sl, i } of ordered) {
        const out = R * (s.gap + (i === CHOSEN ? s.lift : 0));
        for (let j = Math.ceil(thick / 2); j >= 0; j--) {
          plane(j * 2);
          ctx.rotate(spin);
          ctx.scale(k, k);
          ctx.drawImage(j ? sl.dark : sl.img, sl.x + Math.cos(sl.mid) * out, sl.y + Math.sin(sl.mid) * out);
        }
      }
    }

    if (s.loose > 0.01) {
      for (const [kind, angle, dist, size, turn] of LOOSE) {
        const img = kind === "basil" ? basil : tomato;
        const d = s.r * (0.7 + (dist - 0.7 + s.gap) * s.loose);
        const a = angle + spin * 0.25;
        const k = (s.r * size) / Math.max(img.width, img.height) * 1.5;
        ctx.setTransform(dpr, 0, 0, dpr, (cx + Math.cos(a) * d) * dpr, (cy + Math.sin(a) * d * flat) * dpr);
        ctx.globalAlpha = Math.min(1, s.loose * 2);
        ctx.rotate(turn + spin * 0.8);
        ctx.scale(k, k);
        ctx.drawImage(img, -img.width / 2, -img.height / 2);
      }
    }
    ctx.globalAlpha = 1;
  }

  /** Pale wooden peel, sliding off to the left as it leaves. */
  function drawPeel(s: Pose, plane: (dy: number) => void) {
    const away = 1 - s.peel, r = s.r;
    const under = r * 0.075 * Math.sin(s.tilt);
    for (let i = 5; i >= 0; i--) {
      plane(under + i * 1.6);
      ctx.rotate(-0.42);
      ctx.translate(-away * w * 1.3, 0);
      const wood = ctx.createLinearGradient(0, -r, 0, r);
      wood.addColorStop(0, "#e6d6bd");
      wood.addColorStop(0.5, "#d9c4a4");
      wood.addColorStop(1, "#c9b08c");
      ctx.fillStyle = i ? "#a98d68" : wood;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(-r * 1.95, -r * 0.13, r * 1.2, r * 0.26, r * 0.13);
      ctx.fill();
      if (i === 0) {
        ctx.fillStyle = "#8c7350";
        ctx.beginPath();
        ctx.arc(-r * 1.83, 0, r * 0.035, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  return { resize, draw };
}
export type PizzaScene = Awaited<ReturnType<typeof loadPizza>>;
