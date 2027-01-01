// A weight on a spring, and a circuit of a coil, a capacitor and a resistor. The weight is changed, and the circuit is brought in step with it, part by part.
visual('engineering-physics-damping-circuit', (stage) => {
  // Mass in kg, spring in N/m, friction in kg/s. Each setup changes one thing of the one before.
  const SETUPS = [['Light', 0.5, 20, 0.5], ['Heavy', 1, 20, 0.5], ['Stiff', 1, 40, 0.5], ['In oil', 1, 40, 16]];
  const L = [25, 50, 100, 200], C = [0.125, 0.25, 0.5, 1], R = [50, 100, 200, 400, 800, 1600], END = 4; // mH, µF, Ω
  const has = { l: 1, c: 2, r: 0 };
  let setup = 0, t = 0.3;
  /** [damping, frequency squared] of each: x'' + g·x' + w·x = 0. Of the weight in 1/s, of the circuit in 1/ms: it does the same 1000 times as fast. */
  const weight = () => { const [, m, k, b] = SETUPS[setup]; return [b / m, k / m]; };
  const circuit = () => [R[has.r] / L[has.l], 1000 / (L[has.l] * C[has.c])];
  /** x at the time s, let go at rest from 1. */
  function swing([g, w], s) {
    const h = g / 2, d = h * h - w, k = Math.sqrt(Math.abs(d)), fade = Math.exp(-h * s);
    if (k < 1e-4) return fade * (1 + h * s);
    return d < 0 ? fade * (Math.cos(k * s) + h / k * Math.sin(k * s)) : ((h + k) * Math.exp((k - h) * s) - (h - k) * Math.exp((-k - h) * s)) / (2 * k);
  }
  const same = () => { const [a, b] = [weight(), circuit()]; return a.every((v, i) => Math.abs(v - b[i]) < v * 0.01); };

  const W = 360, H = 306, X = 62, REST = 104, PULL = 26, svg = stage.svg(W, H, 'On the left a weight on a spring, on the right a circuit with a coil, a capacitor and a resistor. Below, both over time');
  const bath = svg.add('rect', { x: 20, y: 66, width: 84, height: 98, rx: 6, class: 'b area plain' });
  svg.add('path', { d: 'M20 60V158Q20 164 26 164H98Q104 164 104 158V60', class: 'f bold' });
  svg.add('path', { d: 'M28 8H96', class: 'f heavy' });
  const spring = svg.add('path', { class: 'f' }), box = svg.add('rect', { rx: 5, class: 'a dot' });
  // The circuit: the capacitor on the left, the coil on top, the resistor at the foot.
  const [x1, x2, y1, y2, MID] = [178, 330, 34, 142, 88];
  svg.add('path', { d: `M${x1} ${MID - 7}V${y1}H218M290 ${y1}H${x2}V${y2}H284M228 ${y2}H${x1}V${MID + 7}`, class: 'f bold' });
  let coil = `M218 ${y1}`;
  for (let i = 0; i < 6; i++) coil += 'a6 9 0 0 1 12 0';
  svg.add('path', { d: coil, class: 'f bold' });
  svg.add('rect', { x: 228, y: y2 - 8, width: 56, height: 16, rx: 2, class: 'f bold' });
  const plates = [-7, 7].map((dy) => svg.add('path', { d: `M${x1 - 20} ${MID + dy}H${x1 + 20}`, class: 'heavy' })), signs = [-1, 1].map((s) => svg.add('text', { x: x1 - 30, y: MID + s * 12 + 5, class: 'strong middle' }));
  const flow = svg.arrow('c bold');
  const names = { l: svg.add('text', { x: 254, y: y1 + 22, class: 'middle' }), c: svg.add('text', { x: x1 + 28, y: MID + 5 }), r: svg.add('text', { x: 256, y: y2 + 24, class: 'middle' }) };
  const plot = stage.plot({ svg, x: [0, END], y: [-1, 1], box: [14, 192, 350, 282], xStep: 1, yStep: 1, numbers: false });
  for (let s = 1; s <= END; s++) svg.add('text', { x: plot.X(s) + (s === END ? 8 : 0), y: 299, class: s === END ? 'end' : 'middle' }, s === END ? '4 s, or 4 ms' : s);
  const lines = [plot.curve(() => 0, 'a heavy'), plot.curve(() => 0, 'c bold')], dots = ['a', 'c'].map((c) => plot.inside.add('circle', { r: 5, class: `${c} dot` }));

  function move() {
    const at = swing(weight(), t), q = swing(circuit(), t), i = -(swing(circuit(), t + 0.01) - swing(circuit(), t - 0.01)) / 0.02;
    const y = REST - 12 - PULL * at, size = setup ? 36 : 26;
    svg.set(box, { x: X - size / 2, y, width: size, height: size });
    let d = `M${X} 8V14`;
    for (let k = 0; k < 10; k++) d += `L${X + (k % 2 ? -10 : 10)} ${round(14 + (y - 20) * (k + 0.5) / 10, 1)}`;
    svg.set(spring, { d: `${d}L${X} ${round(y - 6, 1)}V${round(y, 1)}` });
    // The charge: the plates get fuller, and their signs change when it does.
    plates.forEach((p, k) => { const plus = (q > 0) === !k; svg.set(p, { class: `heavy ${Math.abs(q) < 0.04 ? 'f' : plus ? 'c' : 'a'}`, style: `stroke-width:${round(3 + 5 * Math.abs(q), 1)}` }); svg.set(signs[k], {}, Math.abs(q) < 0.04 ? '' : plus ? '+' : '−'); });
    // The current leaves the upper plate when the charge falls.
    const long = limit(i * 6, -34, 34);
    flow.to(x2 - 20, 88 - long / 2, x2 - 20, 88 + long / 2);
    [at, q].forEach((v, k) => svg.set(dots[k], { cx: plot.X(t), cy: plot.Y(v) }));
  }
  function draw() {
    svg.show(bath, setup === 3);
    svg.set(spring, { class: setup > 1 ? 'f heavy' : 'f bold' });
    lines[0].redo((s) => swing(weight(), s));
    lines[1].redo((s) => swing(circuit(), s));
    svg.set(names.l, {}, `L = ${L[has.l]} mH`);
    svg.set(names.c, {}, `C = ${C[has.c]} µF`);
    svg.set(names.r, {}, `R = ${R[has.r]} Ω`);
    move();
  }
  stage.drawn(draw);
  let wait = 0;
  stage.motion((s) => { if (t < END) t = Math.min(END, t + s); else if ((wait += s) > 0.8) [t, wait] = [0, 0]; move(); });
  stage.numbers(() => { const [, m, k, b] = SETUPS[setup]; return `[a:Weight] ${m} kg, ${k} N/m, ${b} kg/s | [c:charge]: ${same() ? '**in step**' : 'not in step'}`; });
  stage.choice({ label: 'The weight', options: SETUPS.map(([n]) => n), get: () => setup, set: (i) => { setup = i; } });
  for (const [key, label, list, unit] of [['l', 'Coil L', L, 'mH'], ['c', 'Capacitor C', C, 'µF'], ['r', 'Resistor R', R, 'Ω']]) {
    stage.stepper({ label, color: 'c', min: 0, max: list.length - 1, get: () => has[key], set: (v) => { has[key] = v; }, say: (v) => `${list[v]} ${unit}` });
  }
  const solve = (n, l, c, r) => () => { setup = n; Object.assign(has, { l, c, r }); stage.update(); };
  return {
    checks: { heavy: () => setup === 1 && same(), stiff: () => setup === 2 && same(), oil: () => setup === 3 && same() },
    solve: { heavy: solve(1, 2, 2, 0), stiff: solve(2, 2, 1, 0), oil: solve(3, 2, 1, 5) },
  };
});
