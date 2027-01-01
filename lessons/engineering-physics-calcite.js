// A crystal of calcite on a sheet of paper: under it everything is there twice. It is turned at a corner, and a filter on top shows that the two
// images swing at a right angle to each other.
visual('engineering-physics-calcite', (stage) => {
  const W = 360, H = 268, X = 180, Y = 132, SIDE = 122, HALF = 51 * Math.PI / 180, MM = 8, WALK = Math.tan(6.22 * Math.PI / 180), DEG = Math.PI / 180;
  // The direction in which one image is moved, in degrees from the right and upward; the thickness in mm; the filter: none, upright or level.
  let turned = 25, thick = 15, filter = 0;
  const apart = () => thick * WALK;
  /** What the filter lets through of the image that is moved, which swings along its shift, and of the one that stays, which swings across. */
  const seen = () => {
    if (!filter) return { moved: 1, still: 1 };
    const c = Math.cos((turned - (filter === 1 ? 90 : 0)) * DEG) ** 2;
    return { moved: c, still: 1 - c };
  };
  const INK = '#2b2740', PAPER = '#f4efe2', [SHORT, LONG] = [SIDE * Math.cos(HALF), SIDE * Math.sin(HALF)];
  const svg = stage.svg(W, H, 'A crystal lies on paper with two letters and a dot. Through the crystal each of them is seen twice');
  svg.add('rect', { x: 10, y: 6, width: 340, height: 252, rx: 14, style: `fill:${PAPER};stroke:none` });
  /** What is on the paper: letters as strokes, and a dot in the middle. */
  const print = (g) => {
    g.add('path', { d: 'M-54 18L-38 -22L-22 18M-48 5H-28M25 18V-22H37A10 10 0 0 1 37 -2H25M37 -2A10 10 0 0 1 37 18H25', style: `stroke:${INK};stroke-width:6` });
    g.add('circle', { cx: 0, cy: 0, r: 6, style: `fill:${INK};stroke:none` });
    g.add('path', { d: 'M-150 62H-96M96 62H150M-150 84H150M-150 106H150M-150 -62H-96M96 -62H150M-150 -84H150M-150 -106H150', style: `stroke:${INK};stroke-width:4;stroke-opacity:.35` });
  };
  print(svg.group({ transform: `translate(${X} ${Y})` }));
  const shape = `M${round(SHORT)} 0L0 ${round(LONG)}L${round(-SHORT)} 0L0 ${round(-LONG)}Z`;
  const clip = svg.add('clipPath', { id: 'crystal' }), hole = svg.add('path', { d: shape });
  clip.append(hole);
  const body = svg.add('path', { d: shape, style: `fill:${PAPER};stroke:none` }), under = svg.group({ 'clip-path': 'url(#crystal)' });
  const images = [0, 1].map(() => under.group());
  images.forEach(print);
  const glass = svg.add('path', { d: shape, style: 'fill:#7fb6d8;fill-opacity:.2;stroke:#5b86a6;stroke-width:2.5' });
  // How each image swings, at the dot: along the shift and across it.
  const marks = ['#1f6fb0', '#b3283f'].map((c) => svg.add('path', { style: `stroke:${c};stroke-width:3.5` }));
  const cover = svg.group();
  cover.add('rect', { x: 62, y: 12, width: 236, height: 240, rx: 12, style: 'fill:#4b4862;fill-opacity:.22;stroke:#4b4862;stroke-width:2' });
  const hatch = [0, 1].map((k) => { let d = ''; for (let i = 0; i < 9; i++) d += k ? `M70 ${20 + i * 28}H290` : `M${68 + i * 28} 20V244`; return cover.add('path', { d, style: 'stroke:#4b4862;stroke-width:1;stroke-opacity:.45' }); });
  const grip = [svg.add('circle', { r: 8, class: 'grip', style: `fill:${INK};stroke:${PAPER};stroke-width:3` }), svg.add('circle', { r: 14, style: `stroke:${INK};stroke-opacity:.5` })];

  const corner = () => [X + (SHORT + 16) * Math.cos(turned * DEG), Y - (SHORT + 16) * Math.sin(turned * DEG)];
  stage.drawn(() => {
    const [c, s] = [Math.cos(turned * DEG), Math.sin(turned * DEG)], off = apart() * MM, { moved, still } = seen();
    for (const e of [hole, body, glass]) e.setAttribute('transform', `translate(${X} ${Y}) rotate(${-turned})`);
    images[0].root.setAttribute('transform', `translate(${X} ${Y})`);
    images[1].root.setAttribute('transform', `translate(${round(X + off * c)} ${round(Y - off * s)})`);
    [still, moved].forEach((v, i) => {
      images[i].root.style.opacity = round(v * 0.62, 3);
      // Short strokes through the two dots.
      const [x, y] = i ? [X + off * c, Y - off * s] : [X, Y], [p, q] = i ? [c, -s] : [s, c];
      svg.set(marks[i], { d: `M${round(x - 13 * p, 1)} ${round(y - 13 * q, 1)}L${round(x + 13 * p, 1)} ${round(y + 13 * q, 1)}` });
      marks[i].style.opacity = v < 0.02 ? 0 : 0.35 + 0.65 * v;
    });
    svg.show(cover, filter > 0);
    hatch.forEach((h, k) => svg.show(h, filter === k + 1));
    const [x, y] = corner();
    for (const e of grip) svg.set(e, { cx: x, cy: y });
  });
  stage.numbers(() => `The images are **${say(apart(), 2)} mm** apart${filter ? ` | Through the filter: still ${say(100 * seen().still, 0)}%, moved ${say(100 * seen().moved, 0)}%` : ''}`);
  const turn = (a) => { turned = ((Math.round(a) % 360) + 360) % 360; };
  stage.handle({
    at: corner,
    // The last degrees go by themselves, to a quarter turn.
    to: (x, y) => { const a = Math.atan2(Y - y, x - X) / DEG, q = Math.round(a / 90) * 90; turn(Math.abs(a - q) < 4 ? q : a); },
    axes: [{ label: 'How far the crystal is turned, in degrees', min: 0, max: 359, step: 1, get: () => turned, set: turn }],
  });
  stage.slider({ label: 'Thickness of the crystal', min: 5, max: 40, step: 0.5, get: () => thick, set: (v) => { thick = v; }, say: (v) => `${say(v, 1)} mm` });
  stage.choice({ label: 'The filter on top', options: ['No filter', 'Upright', 'Level'], get: () => filter, set: (i) => { filter = i; } });
  return {
    checks: {
      above: () => !stage.held && Math.abs(turned - 90) <= 3,
      thick: () => Math.abs(apart() - 3) < 0.085,
      still: () => !stage.held && filter > 0 && seen().moved < 0.005,
    },
    solve: {
      above: () => { turn(90); stage.update(); },
      thick: () => { thick = 27.5; stage.update(); },
      still: () => { filter = 1; turn(0); stage.update(); },
    },
  };
});
