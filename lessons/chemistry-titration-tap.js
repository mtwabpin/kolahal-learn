// A titration by hand: a finger opens the tap of a burette, and it shuts when let go. Beside it, c · V is the area of a rectangle: the acid's area is as large
// as the base's that it took, and so its height is the concentration that was looked for.
visual('chemistry-titration-tap', (stage) => {
  const BASE = 0.1, DROP = 0.05, KW = 1e-14, END = 25, FAST = 3;
  // How much acid is in the flask (mL), what it is in truth (mol/L), and where the level in the burette stands at the start.
  const ACIDS = [{ name: 'A', mL: 20, c: 0.08, from: 1 }, { name: 'B', mL: 10, c: 0.18, from: 3 }];
  let which = 0, run = 0, open = 0, byFinger = false;
  const acid = () => ACIDS[which], needs = () => acid().c * acid().mL / BASE, used = () => round(Math.floor(run / DROP + 1e-6) * DROP, 2);
  /** What the strong base leaves over of a strong acid gives the pH, and the pH the share of phenolphthalein that is pink. */
  function pink() {
    const d = (acid().c * acid().mL - used() * BASE) / (acid().mL + used()), h = (d + Math.sqrt(d * d + 4 * KW)) / 2;
    return 1 / (1 + 10 ** (9.4 + Math.log10(d < 0 ? KW / ((-d + Math.sqrt(d * d + 4 * KW)) / 2) : h)));
  }
  const isPink = () => pink() > 0.3;

  const W = 360, H = 322, BX = 52, TOP = 14, PX = 6.6, Y = (v) => TOP + v * PX, TAP = 206, LONG = 42, UP = 4.9, HIGH = 420, LEFT = 190;
  const svg = stage.svg(W, H, 'A burette with a tap over a flask, and two rectangles of the same area');
  const full = svg.add('rect', { x: BX - 12, width: 24, class: 'b area plain' });
  svg.add('path', { d: `M${BX - 12} 6V${Y(END) + 6}L${BX - 3} ${TAP - 12}V${TAP + 30}M${BX + 12} 6V${Y(END) + 6}L${BX + 3} ${TAP - 12}V${TAP + 30}`, class: 'f' });
  for (let v = 0; v <= END; v++) svg.add('line', { x1: BX + 12 - (v % 5 ? 5 : 10), x2: BX + 12, y1: Y(v), y2: Y(v), class: 'f' });
  for (let v = 0; v <= END; v += 5) svg.add('text', { x: BX - 17, y: Y(v) + 4, class: 'end' }, v);
  const began = svg.add('path', { class: 'f dashed' });
  const level = svg.add('path', { class: 'b solid' }), reading = svg.add('text', { x: BX + 29, class: 'b strong' });
  // The flask.
  const flask = `M${BX - 11} 244V262L${BX - 42} 302Q${BX - 46} 314 ${BX - 34} 314H${BX + 34}Q${BX + 46} 314 ${BX + 42} 302L${BX + 11} 262V244`;
  const wet = svg.add('path', { d: `M${BX - 28} 284L${BX - 42} 302Q${BX - 46} 314 ${BX - 34} 314H${BX + 34}Q${BX + 46} 314 ${BX + 42} 302L${BX + 28} 284Z`, class: 'plain' });
  const cloud = svg.add('ellipse', { cx: BX, cy: 290, class: 'plain', style: 'fill:var(--bad);fill-opacity:.45' });
  const stream = svg.add('line', { x1: BX, x2: BX, y1: TAP + 32, y2: 286, class: 'b' });
  svg.add('path', { d: flask, class: 'f' });
  svg.add('circle', { cx: BX, cy: TAP, r: 8, class: 'f solid' });
  const lever = svg.add('line', { x1: BX, y1: TAP, class: 'e heavy' }), halo = svg.add('circle', { r: 16, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  // The two rectangles: 1 mL is UP wide, and 1 mol/L is HIGH tall.
  const FIRST = 92, SECOND = 262;
  svg.add('text', { x: LEFT, y: 22, class: 'b strong' }, 'base');
  svg.add('text', { x: LEFT, y: 156, class: 'c strong' }, 'acid');
  const base = svg.add('rect', { x: LEFT, y: FIRST - BASE * HIGH, height: BASE * HIGH, class: 'b area' }), baseWide = svg.add('text', { y: FIRST + 17 });
  const bar = svg.add('rect', { x: LEFT, class: 'c area' }), open2 = svg.add('path', { class: 'c dashed' }), barWide = svg.add('text', { x: LEFT, y: SECOND + 17 }), tall = svg.add('text', { class: 'c strong' });
  svg.add('text', { x: LEFT - 6, y: FIRST - BASE * HIGH / 2 + 4, class: 'end' }, '0.1');
  const same = svg.add('text', { x: LEFT, y: 306, class: 'strong' });
  const at = () => { const a = open * Math.PI / 2; return [BX + LONG * Math.cos(a), TAP + LONG * Math.sin(a)]; };

  function draw() {
    if (byFinger && !stage.held) open = 0; // the spring of the tap
    const v = used(), now = acid().from + v, p = pink(), a = acid(), c = v * BASE / a.mL, [x, y] = at();
    svg.set(full, { y: Y(now), height: Y(END) + 6 - Y(now) });
    svg.set(began, { d: `M${BX - 12} ${Y(a.from)}h24` });
    svg.set(level, { d: `M${BX + 15} ${Y(now)}l10 -5v10Z` });
    svg.set(reading, { y: Y(now) + 5 }, now.toFixed(2));
    svg.set(wet, { style: `fill:color-mix(in srgb, var(--bad) ${Math.round(p * 100)}%, var(--muted));fill-opacity:${round(0.12 + 0.33 * p, 3)}` });
    // Where the drops fall in it is pink for a moment, the longer the less acid is left.
    const near = limit(v / needs(), 0, 1);
    svg.show(cloud, open > 0 && p < 0.3);
    svg.set(cloud, { rx: 4 + 20 * near ** 3, ry: 3 + 9 * near ** 3, cy: 290 + 6 * near ** 3 });
    svg.show(stream, open > 0);
    svg.set(stream, { style: open < 0.35 ? 'stroke-width:3;stroke-dasharray:1 12' : `stroke-width:${round(1 + open * 2.5, 2)}` });
    svg.set(lever, { x2: x, y2: y });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(base, { width: v * UP });
    svg.set(baseWide, { x: LEFT }, `${v.toFixed(2)} mL wide`);
    svg.set(bar, { y: SECOND - c * HIGH, width: a.mL * UP, height: c * HIGH });
    svg.set(open2, { d: isPink() ? '' : `M${LEFT} ${SECOND - c * HIGH}V176M${LEFT + a.mL * UP} ${SECOND - c * HIGH}V176` });
    svg.set(barWide, {}, `${a.mL} mL wide`);
    svg.set(tall, { x: LEFT + a.mL * UP + 7, y: limit(SECOND - c * HIGH / 2 + 5, 180, SECOND - 2) }, isPink() ? c.toFixed(3) : '?');
    svg.set(same, {}, `both areas: ${(v * BASE).toFixed(2)} mmol`);
  }
  stage.drawn(draw);
  stage.numbers(() => (isPink() ? `**pink** | ${used().toFixed(2)} mL × 0.1 ÷ ${acid().mL} mL = [c:${(used() * BASE / acid().mL).toFixed(3)} mol/L]` : `no color yet | used: [b:${(acid().from + used()).toFixed(2)} − ${acid().from.toFixed(2)} = ${used().toFixed(2)} mL]`));
  const more = (v) => { run = limit(run + v, 0, END - acid().from); };
  const flow = stage.motion((s) => {
    if (!open) return flow.rest();
    more(FAST * open * open * s);
    if (run >= END - acid().from) open = 0;
    stage.update();
  }, { go: false, held: false });
  const turn = (v) => { open = limit(v, 0, 1); if (open) flow.go(); };
  stage.handle({
    at,
    to: (x, y) => { byFinger = true; const a = Math.atan2(y - TAP, x - BX) / (Math.PI / 2); turn(a < 0.06 ? 0 : a > 1 ? (a > 1.6 ? 0 : 1) : a); },
    axes: [{ label: 'How far the tap is open', min: 0, max: 1, step: 0.1, get: () => open, set: (v) => { byFinger = false; turn(v); }, say: (v) => `${Math.round(v * 100)}%` }],
  });
  const empty = () => { run = 0; open = 0; };
  stage.buttons([['One drop', () => { open = 0; more(DROP); run = used(); }], ['Start again', empty]]);
  const choose = (i) => { if (which !== i) { which = i; empty(); } };
  stage.choice({ label: 'Which acid', options: ['Acid A', 'Acid B'], get: () => which, set: choose });
  const put = (i, v) => () => { choose(i); open = 0; run = v; stage.update(); };
  const closed = () => !stage.held && !open, first = (i) => () => closed() && which === i && isPink() && used() <= needs() + 3.01 * DROP;
  /** For the film: the tap is pulled open, the base runs, and the last of it comes in drops. */
  const pour = (i, goal) => async (film) => {
    if (which !== i) { await film.press(i ? 'Acid B' : 'Acid A'); }
    const from = run, slow = Math.max(goal - 3 * DROP, from);
    await film.move([BX + LONG, TAP], [BX + LONG * 0.5, TAP + LONG * 0.87], 2, (x, y) => {
      const a = limit(Math.atan2(y - TAP, x - BX) / (Math.PI / 2), 0, 1);
      byFinger = false; flow.rest(); open = a; run = from + (slow - from) * limit(a / 0.66, 0, 1); stage.update();
    });
    open = 0; run = slow; stage.update();
    while (used() < goal - 1e-6) await film.press('One drop');
  };
  return {
    checks: { first: first(0), over: () => closed() && which === 0 && used() >= 18, second: first(1) },
    solve: { first: put(0, 16.05), over: put(0, 18.5), second: put(1, 18.05) },
    film: { first: pour(0, 16.05), over: pour(0, 18.5), second: pour(1, 18.05) },
  };
});
