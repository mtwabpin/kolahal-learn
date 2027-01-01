// A concrete beam under an even load, held in three ways. A finger moves its one layer of steel up and down: it holds where the steel lies in the side that is stretched.
visual('engineering-concrete-where', (stage) => {
  // 200 by 400 mm, 3 bars of 16 mm. Load 28 kN/m. Strengths without any safety: concrete 30 MPa, in tension 2.9 MPa, steel 500 MPa. Meters and kN·m, M > 0 stretches the lower side.
  const B = 200, HIGH = 400, AS = 3 * Math.PI * 64, FC = 30, FY = 500, Q = 28, CRACK = 2.9 * B * HIGH ** 2 / 6 / 1e6;
  const CASES = [
    { name: 'Two supports', long: 5, m: (x) => Q * x * (5 - x) / 2, sag: (x) => x * (125 - 10 * x * x + x ** 3) / 24 },
    { name: 'Balcony', long: 2.5, m: (x) => -Q * (2.5 - x) ** 2 / 2, sag: (x) => x * x * (37.5 - 10 * x + x * x) / 24 },
    { name: 'Three supports', long: 10, m: (x) => { const s = x > 5 ? 10 - x : x; return Q * (3 * 5 * s / 8 - s * s / 2); }, sag: (x) => { const s = x > 5 ? 10 - x : x; return s * (125 - 15 * s * s + 2 * s ** 3) / 48; } },
  ];
  let second = null; // the handle over the middle support
  // Of three supports the bar starts too high in the spans, so that both points have to move.
  let which = 0, low = [200, 200, 100], over = 200; // depth of the bar from the top in mm, in each case, and over the middle support
  /** The moment a section bears with its steel [d] mm from the pressed edge: the section in balance, with the stress block of EN 1992-1-1, 3.1.7. */
  function bears(d) {
    let a = 0, b = d;
    for (let k = 0; k < 40; k++) { const x = (a + b) / 2; if (0.8 * x * B * FC > AS * Math.min(FY, 700 * (d - x) / x)) b = x; else a = x; }
    return 0.8 * a * B * FC * (d - 0.4 * a) / 1e6;
  }
  /** The bar's depth along the beam. Over the middle support of three it goes to another height. */
  function bar(x) {
    if (which < 2) return low[which];
    const s = Math.abs(5 - x) / 5, k = s > 0.5 ? 0 : (1 + Math.cos(TAU * s)) / 2;
    return low[2] + (over - low[2]) * k;
  }
  const strong = (x) => { const m = CASES[which].m(x); return Math.max(CRACK, bears(m >= 0 ? bar(x) : HIGH - bar(x))); };
  const places = () => Array.from({ length: 21 }, (_, k) => CASES[which].long * k / 20);
  const fails = (x) => Math.abs(CASES[which].m(x)) > strong(x) + 1e-9, holds = () => !places().some(fails);

  const W = 360, H = 262, LEFT = 40, LONG = 284, TOP = 92, MM = 0.24, svg = stage.svg(W, H, 'A concrete beam from the side, with its load, its supports and a steel bar inside');
  const shapes = svg.group(), X = (x) => LEFT + x / CASES[which].long * LONG;
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })]);
  const SAG = [0.4, 0.6, 0.85], drop = (x) => CASES[which].sag(x) * SAG[which] * (holds() ? 1.5 : 2.4), y = (x, mm) => TOP + mm * MM + drop(x);
  const spots = () => [which === 1 ? 1.25 : which === 2 ? 1.5 : 2.5, 5];
  stage.drawn(() => {
    shapes.clear();
    const c = CASES[which], all = Array.from({ length: 61 }, (_, k) => c.long * k / 60), p = (x, mm) => `${round(X(x), 1)} ${round(y(x, mm), 1)}`, ok = holds();
    for (let k = 0; k <= 12; k++) { const x = c.long * k / 12; shapes.arrow('f bold').to(X(x), 54, X(x), y(x, 0) - 4, 7); }
    shapes.add('path', { d: `M${LEFT} 54H${LEFT + LONG}`, class: 'f bold' });
    shapes.add('text', { x: LEFT + LONG / 2, y: 44, class: 'middle' }, `${Q} kN on each meter`);
    shapes.add('path', { d: `M${all.map((x) => p(x, 0)).join('L')}L${[...all].reverse().map((x) => p(x, HIGH)).join('L')}Z`, class: 'f area' });
    // The stretched side: as deep as the bending moment is large there.
    for (const side of [1, -1]) {
      const edge = side > 0 ? HIGH : 0, deep = (x) => edge - side * Math.max(0, side * c.m(x)) / 87.5 * 150;
      shapes.add('path', { d: `M${all.map((x) => p(x, edge)).join('L')}L${[...all].reverse().map((x) => p(x, deep(x))).join('L')}Z`, class: 'c area plain' });
    }
    // Cracks: fine ones where the steel holds them, and wide ones where nothing does.
    const worst = places().filter(fails).sort((a, b) => Math.abs(c.m(b)) - strong(b) - Math.abs(c.m(a)) + strong(a))[0];
    for (const x of places()) {
      const m = c.m(x), bad = x === worst || (which === 2 && worst !== undefined && Math.abs(x - (10 - worst)) < 0.01);
      if (Math.abs(m) <= CRACK || (!bad && fails(x))) continue;
      const [a, b] = m > 0 ? [HIGH, bad ? 60 : HIGH - 180] : [0, bad ? HIGH - 60 : 180], w = bad ? 7 : 0, at = limit(X(x), LEFT + 3, LEFT + LONG - 3), h = (mm) => round(y(x, mm), 1);
      if (bad) shapes.add('path', { d: `M${at - w} ${h(a)}L${at - 2} ${h((a + b) / 2)}L${at + 1} ${h(b)}L${at + 3} ${h((a + b) / 2)}L${at + w} ${h(a)}Z`, class: 'c solid' });
      else shapes.add('path', { d: `M${at} ${h(a)}L${at + 2} ${h((a * 2 + b) / 3)}L${at} ${h(b)}`, class: 'c', style: 'fill:none' });
    }
    shapes.add('path', { d: `M${all.map((x) => p(x, bar(x))).join('L')}`, class: 'e heavy', style: 'fill:none' });
    const foot = (x) => { const a = X(x), b = TOP + HIGH * MM + 2; shapes.add('path', { d: `M${a} ${b}L${a - 11} ${b + 20}H${a + 11}Z`, class: 'd area' }); };
    if (which === 1) { shapes.add('path', { d: `M${LEFT} ${TOP - 26}V${TOP + HIGH * MM + 26}`, class: 'd heavy' }); for (let k = 0; k < 10; k++) shapes.add('path', { d: `M${LEFT} ${TOP - 22 + k * 15}l-12 12`, class: 'd' }); } else for (const x of which ? [0, 5, 10] : [0, 5]) foot(x);
    shapes.add('text', { x: W / 2, y: 250, class: `middle strong ${ok ? 'd' : 'c'}` }, ok ? 'It holds' : 'It breaks');
    const at = spots();
    grips.forEach((g, i) => { for (const e of g) { svg.show(e, !i || which === 2); svg.set(e, { cx: X(at[i]), cy: y(at[i], bar(at[i])) }); } });
    second?.show(which === 2);
  });
  const need = (x) => `${say(Math.abs(CASES[which].m(x)), 0)} of ${say(strong(x), 0)} kN·m`;
  stage.numbers(() => (which === 2 ? `[e:in the span] ${need(1.875)} | [e:over the support] ${need(5)}` : `[c:needed] ${say(87.5)} kN·m | [e:it bears] ${say(strong(which ? 0 : 2.5), 0)} kN·m`));
  const clip = (v) => limit(snap(v, 10), 40, 360);
  const say2 = (v) => `${v} mm from the top`;
  stage.handle({ at: () => { const x = spots()[0]; return [X(x), y(x, bar(x))]; }, to: (x, py) => { low[which] = clip((py - TOP - drop(spots()[0])) / MM); }, way: 'upright', axes: [{ label: 'Depth of the steel', min: 40, max: 360, step: 10, get: () => low[which], set: (v) => { low[which] = clip(v); }, say: say2 }] });
  second = stage.handle({ at: () => [X(5), y(5, over)], to: (x, py) => { over = clip((py - TOP - drop(5)) / MM); }, way: 'upright', axes: [{ label: 'Depth of the steel over the middle support', min: 40, max: 360, step: 10, get: () => over, set: (v) => { over = clip(v); }, say: say2 }] });
  second.show(false);
  stage.choice({ label: 'How the beam is held', options: CASES.map((c) => c.name), get: () => which, set: (i) => { which = i; } });
  const solve = (i, a, b) => () => { which = i; low[i] = a; if (b) over = b; stage.update(); }, done = (i) => () => !stage.held && which === i && holds();
  return {
    checks: { span: done(0), balcony: done(1), three: done(2) },
    solve: { span: solve(0, 350), balcony: solve(1, 50), three: solve(2, 350, 50) },
    film: {
      balcony: async (f) => { await f.set(2, 1); await f.set(0, 50); await f.wait(0.8); },
      three: async (f) => { await f.set(2, 2); await f.set(0, 350); await f.set(1, 50); await f.wait(1); },
    },
  };
});
