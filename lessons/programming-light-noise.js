// A ball under a square lamp, painted with rays of chance. They go anywhere, or right at the lamp, and a finger makes the lamp small.
visual('programming-light-noise', (stage) => {
  const W = 360, H = 250, PW = 144, PH = 100, LAMP = 2.1, COUNTS = [4, 16, 64], EYE = [0, 1.15, -4.2], F = 1.55, BALL = [0, 0.62, 0, 0.62];
  let half = 0.6, aimed = 0, count = 1; // half: half the side of the lamp

  // ---- The picture: where the ray of each pixel ends ----
  const spots = [];
  const ray = (x, y) => { const d = [(x / W - 0.5) * W / H / F * 1, (0.5 - y / H) / F, 1], l = Math.hypot(...d); return d.map((v) => v / l); };
  /** How far along the ray from p toward d the ball is, or Infinity. */
  const ball = (px, py, pz, dx, dy, dz) => { const x = px - BALL[0], y = py - BALL[1], z = pz - BALL[2], b = x * dx + y * dy + z * dz, c = x * x + y * y + z * z - BALL[3] ** 2, q = b * b - c; if (q < 0) return Infinity; const t = -b - Math.sqrt(q); return t > 1e-4 ? t : Infinity; };
  for (let j = 0; j < PH; j++) for (let i = 0; i < PW; i++) {
    const d = ray((i + 0.5) * W / PW, (j + 0.5) * H / PH), b = ball(...EYE, ...d), floor = d[1] < 0 ? -EYE[1] / d[1] : Infinity, back = (2.2 - EYE[2]) / d[2], t = Math.min(b, floor, back), p = EYE.map((v, k) => v + d[k] * t);
    spots.push({ p, n: t === b ? p.map((v, k) => (v - BALL[k]) / BALL[3]) : t === floor ? [0, 1, 0] : [0, 0, -1], own: t === b ? [0.85, 0.5, 0.36] : [0.78, 0.78, 0.78], d });
  }
  // ---- The light: the mean of many rays. Chance begins anew for each picture, always in the same way ----
  let seed = 1;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const light = new Float32Array(PW * PH);
  let noise = 0, done = '';
  function work() {
    // While a finger pulls, one ray bundle paints a block of pixels, so that the picture keeps up. All pixels get their own when it is let go.
    const block = stage.held ? [1, 3, 4][count] : 1, key = [half, aimed, count, block].join();
    if (key === done) return false;
    done = key; seed = 1;
    const n = COUNTS[count], area = 4 * half * half, power = 9.2 / area; // a small lamp is brighter, so that it gives the same light
    let spread = 0, sum = 0, asked = 0;
    spots.forEach(({ p, n: [nx, ny, nz] }, i) => {
      const x = i % PW, y = Math.floor(i / PW), first = (y - y % block) * PW + x - x % block;
      if (first !== i) { light[i] = light[first]; return; }
      asked++;
      let a = 0, aa = 0;
      // Two directions that stand square on the normal, for the rays that go anywhere.
      const w = Math.abs(ny) < 0.9 ? [nz, 0, -nx] : [0, -nz, ny], wl = Math.hypot(...w), [ux, uy, uz] = [w[0] / wl, w[1] / wl, w[2] / wl], [vx, vy, vz] = [ny * uz - nz * uy, nz * ux - nx * uz, nx * uy - ny * ux];
      for (let k = 0; k < n; k++) {
        const r1 = chance(), r2 = chance();
        let v = 0;
        if (aimed) {
          const dx = (r1 * 2 - 1) * half - p[0], dy = LAMP - p[1], dz = (r2 * 2 - 1) * half - p[2], rr = dx * dx + dy * dy + dz * dz, l = Math.sqrt(rr), c = (nx * dx + ny * dy + nz * dz) / l;
          if (c > 0 && ball(p[0], p[1], p[2], dx / l, dy / l, dz / l) === Infinity) v = power * area * c * (dy / l) / (Math.PI * rr);
        } else {
          const q = Math.sqrt(r1), g = TAU * r2, a1 = q * Math.cos(g), b1 = q * Math.sin(g), c = Math.sqrt(1 - r1), dx = ux * a1 + vx * b1 + nx * c, dy = uy * a1 + vy * b1 + ny * c, dz = uz * a1 + vz * b1 + nz * c;
          if (dy > 1e-6) { const t = (LAMP - p[1]) / dy; if (Math.abs(p[0] + dx * t) <= half && Math.abs(p[2] + dz * t) <= half && ball(p[0], p[1], p[2], dx, dy, dz) === Infinity) v = power; }
        }
        a += v; aa += v * v;
      }
      const m = a / n;
      light[i] = m; sum += m; spread += (aa / n - m * m) / (n - 1);
    });
    noise = Math.sqrt(spread / asked) / (sum / asked); // how far a pixel is off, on average, compared with the mean light
    return true;
  }

  const svg = stage.svg(W, H, 'A picture of a ball on a floor under a square lamp, with grains');
  const picture = svg.add('image', { x: 0, y: 0, width: W, height: H, preserveAspectRatio: 'none', style: 'image-rendering:pixelated' }), still = make('canvas'), pen = still.getContext('2d');
  [still.width, still.height] = [PW, PH];
  const cells = pen.createImageData(PW, PH);
  const place = (p) => { const z = p[2] - EYE[2]; return [W * (0.5 + (p[0] - EYE[0]) / z * F * H / W), H * (0.5 - (p[1] - EYE[1]) / z * F)]; };
  const lamp = svg.add('path', { style: 'fill:#fff6dc;stroke:none' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => place([half, LAMP, -half]);
  stage.drawn(() => {
    if (work()) {
      spots.forEach(({ own }, i) => { for (let c = 0; c < 3; c++) cells.data[i * 4 + c] = 255 * (1 - Math.exp(-1.7 * light[i] * own[c])) ** (1 / 2.2); cells.data[i * 4 + 3] = 255; });
      pen.putImageData(cells, 0, 0);
      svg.set(picture, { href: still.toDataURL() });
    }
    svg.set(lamp, { d: `M${[[-half, -half], [half, -half], [half, half], [-half, half]].map(([x, z]) => place([x, LAMP, z]).map((v) => v.toFixed(1)).join(' ')).join('L')}Z` });
    const [x, y] = at();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  });
  stage.handle({
    at, way: 'sideways', to: (x) => { let best = Infinity; for (let h = 0.1; h < 0.72; h += 0.05) { const d = Math.abs(place([h, LAMP, -h])[0] - x); if (d < best) { best = d; half = round(h); } } },
    axes: [{ label: 'The size of the lamp', min: 0.1, max: 0.7, step: 0.05, get: () => half, set: (v) => { half = round(v); }, say: (v) => `${round(v * 2, 1)} m wide` }],
  });
  stage.choice({ label: 'Where the rays go', options: ['Anywhere', 'At the lamp'], get: () => aimed, set: (v) => { aimed = v; } });
  stage.choice({ label: 'Rays for each pixel', options: COUNTS.map((n) => `${n} rays`), get: () => count, set: (v) => { count = v; } });
  stage.numbers(() => `Lamp: ${round(half * 2, 1)} m | Noise: **${Math.round(noise * 100)}%**`);
  return {
    checks: { small: () => !stage.held && !aimed && count === 1 && half <= 0.2, aim: () => !stage.held && aimed === 1 && count === 1 && half <= 0.2, more: () => !stage.held && aimed === 1 && count === 2 },
    solve: { small: () => { half = 0.15; aimed = 0; count = 1; stage.update(); }, aim: () => { half = Math.min(half, 0.2); aimed = 1; count = 1; stage.update(); }, more: () => { aimed = 1; count = 2; stage.update(); } },
  };
});
