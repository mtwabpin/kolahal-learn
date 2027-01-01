// Sunlight taken up and heat sent out from the equator to the pole, and the temperature that follows. The finger pulls the pole's end of the temperature: how much heat air and sea carry there.
// A model with one number for the carrying (North 1975, and others): each latitude takes up Q s(x) (1 − albedo), sends out 210 + 2 T, and passes heat on by the slope of T.
visual('earth-sun-carry', (stage) => {
  const W = 360, H = 320, Q = 341.3, A = 210, B = 2, S2 = -0.48, TAKEN = [0.68, -0.25], MOST = 6;
  let carry = 0.25; // W/m² for each °C

  // ---- The numbers ---- x is the sine of the latitude; everything is a sum of three shapes, which don't disturb each other
  const P2 = (x) => (3 * x * x - 1) / 2, P4 = (x) => (35 * x ** 4 - 30 * x * x + 3) / 8, sin = (l) => Math.sin(l / 360 * TAU);
  const SUN = [Q * (TAKEN[0] + TAKEN[1] * S2 / 5), Q * (TAKEN[0] * S2 + TAKEN[1] + 2 / 7 * TAKEN[1] * S2), Q * 18 / 35 * TAKEN[1] * S2];
  const warmth = (l, d = carry) => (SUN[0] - A) / B + SUN[1] * P2(sin(l)) / (B + 6 * d) + SUN[2] * P4(sin(l)) / (B + 20 * d);
  const comes = (l) => SUN[0] + SUN[1] * P2(sin(l)) + SUN[2] * P4(sin(l)), goes = (l) => A + B * warmth(l);
  /** What crosses a circle of latitude toward the pole, in petawatts. */
  const crosses = (l) => { const x = sin(l), n = 60; let s = 0; for (let i = 0; i < n; i++) { const y = Math.asin(x + (1 - x) * (i + 0.5) / n) / TAU * 360; s += (goes(y) - comes(y)) * (1 - x) / n; } return s * TAU * 6.371e6 ** 2 / 1e15; };
  /** How much has to be carried for this temperature at the pole. */
  const carriedFor = (t) => { let a = 0, b = MOST; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (warmth(90, m) < t) a = m; else b = m; } return (a + b) / 2; };

  const svg = stage.svg(W, H, 'Two diagrams from the equator to the pole: the temperature, and below it the sunlight that is taken up and the heat that is sent out');
  const LAT = (v) => (v === 0 ? 'equator' : v === 90 ? 'pole' : `${v}°`);
  const upper = stage.plot({ svg, x: [0, 90], y: [-80, 80], box: [44, 10, 334, 150], xStep: 30, yStep: 40, xSay: () => '', ySay: (v) => `${say(v)}°` });
  const lower = stage.plot({ svg, x: [0, 90], y: [0, 400], box: [44, 176, 334, 296], xStep: 30, yStep: 200, xSay: LAT });
  svg.add('text', { x: 50, y: 170, style: 'fill:var(--text)' }, 'W for each m²');
  const LATS = Array.from({ length: 46 }, (_, i) => i * 2);
  upper.curve((l) => warmth(l, 0), 'f dashed');
  const heat = upper.curve((l) => warmth(l), 'e heavy');
  const more = lower.inside.add('path', { class: 'b area plain', style: 'fill-opacity:.45' }), less = lower.inside.add('path', { class: 'c area plain', style: 'fill-opacity:.35' });
  lower.curve(comes, 'b heavy');
  const out = lower.curve(goes, 'c heavy');
  const flow = svg.arrow('e heavy'), halo = svg.add('circle', { cx: 334, r: 15, class: 'e halo' }), grip = svg.add('circle', { cx: 334, r: 8, class: 'e grip' });
  function draw() {
    heat.redo((l) => warmth(l));
    out.redo(goes);
    const zone = (sign) => { const list = LATS.filter((l) => (comes(l) - goes(l)) * sign >= 0); if (list.length < 2 || carry < 0.002) return ''; return `${list.map((l, i) => `${i ? 'L' : 'M'}${lower.X(l).toFixed(1)} ${lower.Y(comes(l)).toFixed(1)}`).join('')}${[...list].reverse().map((l) => `L${lower.X(l).toFixed(1)} ${lower.Y(goes(l)).toFixed(1)}`).join('')}Z`; };
    svg.set(more, { d: zone(1) });
    svg.set(less, { d: zone(-1) });
    const c = crosses(35);
    flow.show(false);
    if (c > 0.1) flow.to(lower.X(35) - c * 7, 284, lower.X(35) + c * 7, 284, 14);
    for (const e of [halo, grip]) svg.set(e, { cy: upper.Y(warmth(90)) });
  }
  stage.drawn(draw);
  const deg = (v) => say(v, 0);
  stage.numbers(() => `Equator **${deg(warmth(0))} °C** | Pole **${deg(warmth(90))} °C** | [e:Carried]: **${say(Math.abs(crosses(35)), 1)} PW**`);
  const set = (t) => { carry = t <= warmth(90, 0) + 0.5 ? 0 : t >= warmth(90, MOST) ? MOST : carriedFor(t); };
  stage.handle({
    at: () => [334, upper.Y(warmth(90))], way: 'upright', to: (_, y) => set(upper.yAt(y)),
    axes: [{ label: 'Temperature at the pole', min: -67, max: 10, step: 1, get: () => Math.round(warmth(90)), set, say: (v) => `${v} degrees, at the equator ${deg(warmth(0))}` }],
  });
  const solve = (d) => () => { carry = d; stage.update(); };
  const apart = () => warmth(0) - warmth(90);
  return {
    checks: { still: () => !stage.held && carry < 0.005, today: () => !stage.held && apart() >= 40 && apart() <= 50, mild: () => !stage.held && warmth(90) >= 0 },
    solve: { still: solve(0), today: solve(0.65), mild: solve(2) },
  };
});
