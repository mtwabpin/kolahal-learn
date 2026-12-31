// From sugar to ATP: a finger takes one sugar down four steps. At each its carbon chain is cut further, and energy is caught: a little
// in ATP at once, most of it first in carriers, which pay out on the last step, where the oxygen is.
visual('biology-sugar-stairs', (stage) => {
  const W = 360, H = 322, X = [34, 104, 174, 244, 314], Y = [96, 142, 188, 234, 280], WIDE = 70;
  let at = 0;

  // ---- What there is after each step ----

  const ATP = [0, 2, 2, 4, 30], LOADED = [0, 2, 4, 12, 0], CO2 = [0, 0, 2, 6, 6];
  // The chains of carbon that are left.
  const CHAINS = [[6], [3, 3], [2, 2], [], []];
  const NAMES = [['One sugar', 'with 6 carbon atoms'], ['1: cut in half', 'glycolysis'], ['2: one carbon off each', 'on the way in'], ['3: the last carbon goes', 'citric acid cycle'], ['4: the carriers pay out', 'respiratory chain']];
  const step = () => Math.floor(at + 0.001);

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A staircase with four steps down, and a tray for the ATP that is made');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  let d = `M${X[0] - 34} ${Y[0] + 18}`;
  X.forEach((x, i) => { d += `V${Y[i] + 18}H${Math.min(354, x + 36)}`; });
  svg.add('path', { d: `M${X[2] - 34} ${Y[2] + 18}${d.slice(d.indexOf(`V${Y[2] + 18}`))}V314Q354 320 346 320H146Q140 320 140 314Z`, class: 'c plain', style: mix(15) });
  svg.add('path', { d, style: 'stroke:var(--text);stroke-width:2.5' });
  svg.add('text', { x: 148, y: 312, class: 'c' }, 'in the mitochondrion');
  // The ATP: 30 places in a tray at the top right.
  svg.add('text', { x: 354, y: 14, class: 'e end' }, 'ATP');
  const cells = Array.from({ length: 30 }, (_, i) => svg.add('rect', { x: 218 + (i % 10) * 13.8, y: 22 + Math.floor(i / 10) * 17, width: 11, height: 13, rx: 3, class: 'e' }));
  // The carriers: 12, at the bottom left, full or empty.
  svg.add('text', { x: 6, y: 246, class: 'a' }, 'carriers');
  const carriers = Array.from({ length: 12 }, (_, i) => svg.add('path', { d: 'M-8 -5V5H8V-5', transform: `translate(${16 + (i % 6) * 21} ${264 + Math.floor(i / 6) * 24})`, class: 'a', style: 'stroke-width:2' }));
  const loads = carriers.map((c, i) => svg.add('circle', { cx: 16 + (i % 6) * 21, cy: 262 + Math.floor(i / 6) * 24, r: 5, class: 'a solid plain' }));
  const words = [svg.add('text', { x: 6, y: 18, class: 'strong' }), svg.add('text', { x: 6, y: 36 })];
  const halo = svg.add('rect', { height: 34, rx: 17, class: 'b halo' }), sugar = svg.group(), gas = svg.group();
  X.forEach((x, i) => { if (i) svg.add('text', { x: x - 28, y: Y[i] + 34, class: 'strong' }, i); });

  /** Where the sugar is: along a step, then down to the next. */
  function place(t) {
    const i = Math.min(3, Math.floor(t)), k = t - i, over = limit(k / 0.75, 0, 1), down = limit((k - 0.55) / 0.45, 0, 1);
    return [X[i] + (X[i + 1] - X[i]) * over, Y[i] + (Y[i + 1] - Y[i]) * down * down];
  }
  function draw() {
    if (!stage.held) at = Math.round(at);
    const s = step(), [x, y] = place(at), atp = ATP[s], full = LOADED[s];
    cells.forEach((c, i) => svg.set(c, { class: i < atp ? 'e solid' : 'e', style: i < atp ? null : 'stroke-opacity:.45' }));
    loads.forEach((c, i) => svg.show(c, i < full));
    NAMES[s].forEach((t, i) => svg.set(words[i], {}, t));
    sugar.clear();
    const list = CHAINS[s], all = list.flat().reduce((a, b) => a + b, 0), gap = 9.4;
    if (all) {
      let u = x - (all - 1) * gap / 2 - (list.length - 1) * 4;
      for (const n of list) {
        sugar.add('path', { d: `M${u} ${y}h${(n - 1) * gap}`, class: 'b bold' });
        for (let k = 0; k < n; k++) sugar.add('circle', { cx: u + k * gap, cy: y, r: 4.4, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' });
        u += n * gap + 8;
      }
    } else if (s === 3) sugar.add('text', { x, y: y + 5, class: 'a middle' }, 'carriers');
    else sugar.add('text', { x, y: y + 5, class: 'a middle' }, 'water');
    svg.set(halo, { x: x - 33, y: y - 17, width: 66 });
    // Carbon dioxide leaves at steps 2 and 3, and oxygen comes in at 4.
    gas.clear();
    const puff = (u, v, n) => { for (let i = 0; i < n; i++) { const p = u + (i % 2) * 34, q = v - Math.floor(i / 2) * 13; gas.add('circle', { cx: p - 7, cy: q, r: 3.5, class: 'c solid plain' }); gas.add('circle', { cx: p + 7, cy: q, r: 3.5, class: 'c solid plain' }); gas.add('circle', { cx: p, cy: q, r: 4.4, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' }); } };
    if (s >= 2) puff(X[2] - 20, Y[2] - 38, 2);
    if (s >= 3) puff(X[3] - 14, Y[3] - 46, 4);
    if (s === 2) gas.add('text', { x: X[2] + 34, y: Y[2] - 33 }, 'CO₂ leaves');
    if (s >= 3) gas.add('text', { x: X[3] - 26, y: Y[3] - 74 }, 'CO₂ leaves');
    if (s === 4) gas.add('text', { x: 352, y: Y[4] - 44, class: 'c end' }, 'oxygen');
    if (s === 4) gas.add('path', { d: `M${X[4]} ${Y[4] - 40}v16m-5 -6l5 6l5 -6`, class: 'c bold' });
  }
  stage.drawn(draw);
  stage.numbers(() => { const s = step(); return `[e:ATP]: **${s === 4 ? '≈ ' : ''}${ATP[s]}** | loaded [a:carriers]: **${LOADED[s]}** | CO₂ given off: **${CO2[s]}**`; });
  const near = (x, y) => { let best = 0, least = Infinity; for (let t = 0; t <= 4.001; t += 0.02) { const [u, v] = place(t), l = Math.hypot(u - x, v - y); if (l < least) [best, least] = [t, l]; } at = snap(best, 0.02); };
  stage.handle({ at: () => place(at), to: near, axes: [{ label: 'The step', min: 0, max: 4, step: 1, get: () => Math.round(at), set: (v) => { at = v; }, say: (v) => NAMES[v].join(', ') }] });
  const go = (v) => () => { at = v; stage.update(); };
  return {
    checks: { half: () => step() === 1, gone: () => step() === 3, all: () => step() === 4 },
    solve: { half: go(1), gone: go(3), all: go(4) },
  };
});
