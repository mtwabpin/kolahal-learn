// A glass 25 cm in front of the eye. Lift it past the eye, and each ring closes to a line and opens again. Then draw the bottom of one by hand.
visual('pictures-draw-ellipse', (stage) => {
  const W = 360, H = 322, MID = 180, SKY = 146, FAR = 25, R = 4, TALL = 10, VIEW = 280, LEVELS = [0, 2.5, 5, 7.5, 10], HAND = 1.5; // centimeters; 11 units each at the glass's middle
  let show = 0, down = -1.6, open = 0.06;
  /** How a lying circle looks that is [v] cm lower than the eye: the exact ellipse. Its middle, half its width and half its height. */
  const ring = (v) => { const d = FAR * FAR - R * R; return { y: SKY + VIEW * v * FAR / d, rx: VIEW * R / Math.sqrt(d), ry: VIEW * Math.abs(v) * R / d }; };
  const ratio = (v) => { const r = ring(v); return r.ry / r.rx; };
  const svg = stage.svg(W, H, 'A glass with rings around it, and a line at the height of the eye');
  svg.add('line', { x1: 8, x2: W - 8, y1: SKY, y2: SKY, class: 'e dashed bold' });
  svg.add('text', { x: 10, y: SKY - 8, class: 'e' }, 'eye level');
  const glass = svg.add('path', { class: 'plain', style: 'fill:var(--info);fill-opacity:.1' }), sides = svg.add('path', { class: 'a bold' });
  const backs = LEVELS.map(() => svg.add('path', { class: 'a', style: 'stroke-opacity:.55' })), fronts = LEVELS.map((v) => svg.add('path', { class: v === 0 || v === TALL ? 'a bold' : 'a' }));
  const drawn = svg.add('path', { class: 'b', style: 'stroke-width:3.5' }), behind = svg.add('path', { class: 'b', style: 'stroke-opacity:.5' });
  const right = svg.add('path', { class: 'd dashed', style: 'stroke-width:2.5' });
  const word = svg.add('text', { x: MID + 64, class: 'strong' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const half = ({ y, rx, ry }, lower) => `M${round(MID - rx, 1)} ${round(y, 1)}A${round(rx, 2)} ${round(Math.max(ry, 0.01), 2)} 0 0 ${lower ? 0 : 1} ${round(MID + rx, 1)} ${round(y, 1)}`;
  const fits = () => Math.abs(open - ratio(HAND + TALL)) < 0.071;
  const held = () => { if (!show) { const r = ring(down + TALL / 2); return [MID + r.rx, r.y]; } const r = ring(HAND + TALL); return [MID, r.y + open * r.rx]; };
  function draw() {
    const v = show ? HAND : down, rings = LEVELS.map((l) => ring(v + l)), [a, z] = [rings[0], rings[4]];
    LEVELS.forEach((l, i) => {
      const on = !show || i === 0;
      svg.show(backs[i], on);
      svg.show(fronts[i], on);
      // The half of a ring that is nearer hangs down below the eye, and bulges up above it.
      svg.set(fronts[i], { d: half(rings[i], v + l >= 0) });
      svg.set(backs[i], { d: half(rings[i], v + l < 0) });
    });
    svg.set(sides, { d: `M${MID - a.rx} ${a.y}L${MID - z.rx} ${z.y}M${MID + a.rx} ${a.y}L${MID + z.rx} ${z.y}` });
    svg.set(glass, { d: `M${MID - a.rx} ${a.y}L${MID - z.rx} ${z.y}L${MID + z.rx} ${z.y}L${MID + a.rx} ${a.y}Z` });
    const mine = { ...z, ry: open * z.rx };
    svg.set(drawn, { d: half(mine, true) });
    svg.set(behind, { d: half(mine, false) });
    svg.set(right, { d: half(z, true) });
    svg.set(word, { y: z.y + 6, class: `${fits() ? 'd' : 'b'} strong` }, fits() ? 'it stands' : open < ratio(HAND + TALL) ? 'too flat' : 'too round');
    for (const e of [drawn, behind, word]) svg.show(e, show === 1);
    svg.show(right, show === 1 && fits() && !stage.held);
    const [x, y] = held();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  stage.drawn(draw);
  const put = (y) => { if (show) open = limit(snap(y, 0.02), 0, 1); else down = limit(snap(y, 0.2), -10.6, 2.8); };
  stage.handle({
    at: held, way: 'upright', to: (_, y) => { if (show) { const r = ring(HAND + TALL); put((y - r.y) / r.rx); } else put((y - SKY) * (FAR * FAR - R * R) / VIEW / FAR - TALL / 2); },
    axes: [{ label: 'The glass, or the bottom that you draw', min: 0, max: 100, step: 1, get: () => (show ? open * 100 : (down + 10.6) / 13.4 * 100), set: (v) => put(show ? v / 100 : v / 100 * 13.4 - 10.6), say: () => (show ? `${say(round(open, 2))} times as high as wide` : `the rim ${say(Math.abs(down))} centimeters ${down < 0 ? 'above' : 'below'} the eye`) }],
  });
  const part = (v) => `${is(ratio(v), 2).replace('= ', '')} × width`;
  stage.numbers(() => (show ? `[a:Rim: height ${part(HAND)}] | [b:Your bottom: ${say(round(open, 2))} × width]` : `[a:Rim: height ${part(down)}] | [a:Bottom: height ${part(down + TALL)}]`));
  stage.choice({ label: 'What to do', options: ['Lift a glass', 'Draw its bottom'], get: () => show, set: (v) => { show = v; } });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { line: () => !stage.held && !show && Math.abs(down) < 0.11, under: () => !stage.held && !show && down < -10.1, deep: () => !stage.held && !show && ratio(down + TALL) >= 0.495, bottom: () => !stage.held && show === 1 && fits() },
    solve: { line: go(() => { show = 0; down = 0; }), under: go(() => { show = 0; down = -10.6; }), deep: go(() => { show = 0; down = 2.8; }), bottom: go(() => { show = 1; open = 0.46; }) },
  };
});
