// Two stars in a telescope: a wider opening makes the spot of each star smaller, until the two can be told apart.
visual('engineering-physics-two-stars', (stage) => {
  const W = 360, H = 316, LENS = [80, 92], SKY = [274, 92], R = 78, CM = 2.15, OUT = 15, PAIRS = [5, 2, 1], ARC = 206265, WAVE = 550e-9;
  // The opening in cm, and which pair. Angles are in arc seconds.
  let open = 2, pair = 0;
  /** From the middle of a star's spot to its first dark ring. */
  const ring = () => 1.22 * WAVE / (open / 100) * ARC;
  // The brightness of the spot of a round opening, (2 J₁(x) ÷ x)², once for all places.
  const FINE = 10, spot = new Float32Array(60 * FINE);
  for (let i = 0; i < spot.length; i++) {
    const x = i / FINE;
    let j = 0;
    for (let k = 0; k < 96; k++) { const t = Math.PI * (k + 0.5) / 96; j += Math.cos(t - x * Math.sin(t)) / 96; }
    spot[i] = x ? (2 * j / x) ** 2 : 1;
  }
  const bright = (angle) => { const x = Math.PI * open / 100 * Math.abs(angle) / ARC / WAVE * FINE, i = Math.floor(x); return i + 1 < spot.length ? spot[i] + (spot[i + 1] - spot[i]) * (x - i) : 0; };

  const g = stage.canvas(W, H), N = 78, small = document.createElement('canvas');
  g.canvas.setAttribute('aria-hidden', 'true');
  small.width = small.height = N;
  const pen = small.getContext('2d'), cells = pen.createImageData(N, N);
  const svg = stage.svg(W, H, 'The opening of a telescope on the left, on the right two stars as seen through it, and below the brightness along a line through both');
  svg.root.style.cssText = 'position:absolute;inset:0;height:100%';
  const blind = svg.add('path', { class: 'f area', style: 'fill-rule:evenodd' });
  svg.add('circle', { cx: LENS[0], cy: LENS[1], r: 72, class: 'f bold' });
  const size = svg.add('path', { class: 'e bold' }), grip = [svg.add('circle', { cy: LENS[1], r: 8, class: 'e grip' }), svg.add('circle', { cy: LENS[1], r: 14, class: 'e halo' })];
  const X = (angle) => 180 + angle * 32, Y = (b) => 302 - b * 56;
  svg.add('line', { x1: 12, x2: 348, y1: 302, y2: 302, class: 'axis' });
  const one = ['a', 'd'].map((c) => svg.add('path', { class: `${c} dashed` })), both = svg.add('path', { class: 'b bold' });
  const text = svg.add('text', { x: 180, y: 192, class: 'middle' });

  stage.drawn(() => {
    const apart = PAIRS[pair], r = open * CM, stars = [-apart / 2, apart / 2];
    for (let j = 0, k = 0; j < N; j++) {
      for (let i = 0; i < N; i++, k += 4) {
        const x = (i - (N - 1) / 2) * 10 / N, y = (j - (N - 1) / 2) * 10 / N, b = bright(Math.hypot(x - stars[0], y)) + bright(Math.hypot(x - stars[1], y));
        // The faint rings are shown a little brighter than they are.
        const v = Math.min(1, b) ** 0.6;
        cells.data[k] = 255 * v;
        cells.data[k + 1] = 250 * v;
        cells.data[k + 2] = 215 * v;
        cells.data[k + 3] = 255;
      }
    }
    pen.putImageData(cells, 0, 0);
    g.clear();
    g.save();
    g.beginPath();
    g.arc(...SKY, R, 0, TAU);
    g.clip();
    g.drawImage(small, SKY[0] - R, SKY[1] - R, 2 * R, 2 * R);
    g.restore();
    const circle = (q) => `M${LENS[0] - q} ${LENS[1]}a${q} ${q} 0 1 0 ${2 * q} 0a${q} ${q} 0 1 0 ${-2 * q} 0Z`;
    svg.set(blind, { d: circle(72) + circle(round(r, 1)) });
    svg.set(size, { d: `M${LENS[0] - r} ${LENS[1]}H${LENS[0] + r}` });
    for (const e of grip) svg.set(e, { cx: LENS[0] + r + OUT });
    const line = (f) => { let d = ''; for (let x = 12; x <= 348; x += 3) d += `${d ? 'L' : 'M'}${x} ${round(Y(f((x - 180) / 32)), 1)}`; return d; };
    one.forEach((e, i) => svg.set(e, { d: line((v) => bright(v - stars[i])) }));
    svg.set(both, { d: line((v) => bright(v - stars[0]) + bright(v - stars[1])) });
    svg.set(text, {}, 'Brightness along the line through both');
  });
  stage.numbers(() => `Opening $D$ = **${say(open, 1)} cm** | First dark ring: **${say(ring(), 2)}″** from the middle`);
  const set = (n) => { open = limit(snap(n, 0.1), 2, 32); };
  stage.handle({
    at: () => [LENS[0] + open * CM + OUT, LENS[1]], way: 'sideways', to: (x) => set((x - OUT - LENS[0]) / CM),
    axes: [{ label: 'The opening in centimeters', min: 2, max: 32, step: 0.1, get: () => open, set }],
  });
  stage.choice({ label: 'How far apart the stars are', options: PAIRS.map((p) => `${p}″ apart`), get: () => pair, set: (i) => { pair = i; } });
  const limitAt = (i, by) => () => !stage.held && pair === i && Math.abs(ring() / PAIRS[i] - 1) < by;
  return {
    checks: { two: () => !stage.held && pair === 0 && ring() <= 5, middle: limitAt(1, 0.05), half: limitAt(2, 0.05) },
    solve: {
      two: () => { pair = 0; set(4); stage.update(); },
      middle: () => { pair = 1; set(6.9); stage.update(); },
      half: () => { pair = 2; set(13.8); stage.update(); },
    },
  };
});
