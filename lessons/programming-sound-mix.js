// Three waves are added to one. A finger pulls how loud each of them is, and what goes past the largest number is cut off. The last control makes the finished mix quieter.
visual('programming-sound-mix', (stage) => {
  const W = 360, H = 322, L = 6, R = 354, MID = 80, AMP = 34, OUT = 190, LOW = 296, HIGH = 242, POINTS = 240;
  const TRACKS = [{ name: 'bass', color: 'a', f: 1.5, p: 0.2 }, { name: 'voice', color: 'b', f: 5, p: 0.9 }, { name: 'bell', color: 'd', f: 13, p: 2 }];
  const loud = [0.3, 0.3, 0.2, 1]; // the three tracks, and the finished mix
  const places = Array.from({ length: POINTS + 1 }, (_, k) => k / POINTS), part = (i, t) => loud[i] * Math.sin(2 * Math.PI * TRACKS[i].f * t + TRACKS[i].p);
  const sum = (t) => part(0, t) + part(1, t) + part(2, t), kept = (t) => limit(sum(t), -1, 1);
  const peak = () => Math.max(...places.map((t) => Math.abs(sum(t)))), cut = () => peak() > 1 + 1e-9, flat = () => places.filter((t) => Math.abs(sum(t)) > 1).length / places.length, comes = () => Math.min(1, peak()) * loud[3];
  const svg = stage.svg(W, H, 'Above, three waves added up, cut at the largest number. In the middle, what comes out. Below, four controls for how loud each is');
  const X = (t) => L + t * (R - L), path = (f, y) => places.map((t, k) => `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${(y - f(t) * AMP).toFixed(1)}`).join('');
  svg.add('text', { x: L, y: 13 }, 'all three added up');
  const state = svg.add('text', { x: R, y: 13, class: 'end strong' });
  svg.add('rect', { x: L, y: MID - AMP, width: R - L, height: 2 * AMP, class: 'e area plain', style: 'fill-opacity:.1' });
  // A sum that is much too large runs out of this part of the drawing.
  svg.add('clipPath', { id: 'mix-part' }).append(svg.add('rect', { x: L, y: 21, width: R - L, height: 2 * (MID - 21) }));
  const high = svg.group({ 'clip-path': 'url(#mix-part)' }), over = high.add('path', { class: 'c dashed' }), lost = high.add('path', { class: 'c area plain', style: 'fill-opacity:.55' });
  svg.add('path', { d: `M${L} ${MID}H${R}`, class: 'grid' });
  const mix = svg.add('path', { class: 'e bold' });
  svg.add('path', { d: `M${L} ${MID - AMP}H${R}M${L} ${MID + AMP}H${R}`, class: 'c' });
  svg.add('text', { x: L, y: OUT - AMP - 6 }, 'what comes out');
  svg.add('path', { d: `M${L} ${OUT - AMP}H${R}M${L} ${OUT + AMP}H${R}`, class: 'c', style: 'stroke-opacity:.45' });
  svg.add('path', { d: `M${L} ${OUT}H${R}`, class: 'grid' });
  const out = svg.add('path', { class: 'e bold' });
  const FX = [42, 128, 214, 316], Y = (v) => LOW - v * (LOW - HIGH), names = [...TRACKS, { name: 'the whole', color: 'e' }];
  const faders = names.map(({ name, color }, i) => {
    svg.add('path', { d: `M${FX[i]} ${HIGH}V${LOW}`, class: 'f heavy', style: 'stroke-opacity:.4' });
    svg.add('text', { x: FX[i], y: H - 4, class: `${color} middle` }, name);
    return [svg.add('path', { class: `${color} heavy` }), svg.add('circle', { cx: FX[i], r: 14, class: `${color} halo` }), svg.add('circle', { cx: FX[i], r: 8, class: `${color} grip` })];
  });
  svg.add('path', { d: `M265 ${HIGH}V${H - 4}`, class: 'grid' });
  function draw() {
    svg.set(over, { d: path(sum, MID) });
    // Only what lies past the lines: down to the line at every other place.
    let d = '';
    for (const s of [1, -1]) d += `M${X(0)} ${MID - s * AMP}${places.map((t) => `L${X(t).toFixed(1)} ${(MID - s * Math.max(1, s * sum(t)) * AMP).toFixed(1)}`).join('')}L${X(1)} ${MID - s * AMP}Z`;
    svg.set(lost, { d });
    svg.set(mix, { d: path(kept, MID) });
    svg.set(out, { d: path((t) => loud[3] * kept(t), OUT) });
    svg.set(state, { class: `end strong ${cut() ? 'c' : 'd'}` }, cut() ? 'cut off' : 'fits');
    faders.forEach(([bar, halo, grip], i) => { const y = Y(loud[i]); svg.set(bar, { d: `M${FX[i]} ${LOW}V${y}` }); for (const e of [halo, grip]) svg.set(e, { cy: y }); });
  }
  stage.drawn(draw);
  const set = (i) => (v) => { loud[i] = limit(snap(v, 0.05), 0, i < 3 ? 0.9 : 1); };
  names.forEach(({ name }, i) => stage.handle({ at: () => [FX[i], Y(loud[i])], way: 'upright', to: (x, y) => set(i)((LOW - y) / (LOW - HIGH)), axes: [{ label: `How loud: ${name}`, min: 0, max: i < 3 ? 0.9 : 1, step: 0.05, get: () => loud[i], set: set(i), say: (v) => `${Math.round(v * 100)}%` }] }));
  stage.numbers(() => `highest point of the three ${is(peak(), 2).replace(/^[=≈] /, '')} | what fits: 1`);
  const go = (...v) => () => { v.forEach((x, i) => { loud[i] = x; }); stage.update(); };
  return {
    checks: { cut: () => !stage.held && flat() > 0.08 && loud[3] === 1, later: () => !stage.held && flat() > 0.08 && loud[3] <= 0.5, whole: () => !stage.held && !cut() && comes() >= 0.8 && loud.slice(0, 3).every((v) => v >= 0.1) },
    solve: { cut: go(0.8, 0.7, 0.3, 1), later: go(0.8, 0.7, 0.3, 0.5), whole: go(0.4, 0.35, 0.15, 1) },
    test: { peak, flat, comes, go },
  };
});
