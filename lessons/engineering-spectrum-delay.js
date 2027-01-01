// A pulse is pulled to a later time. For seven frequencies, an arrow shows its spectrum there: the length stays, and the delay turns each by its own angle.
visual('engineering-spectrum-delay', (stage) => {
  let late = 1, echo = 0; // ms
  const WIDE = 0.5, F = [0, 100, 200, 300, 400, 500, 600]; // the bell's width in ms; Hz
  /** The strength of the bell alone at a frequency in Hz, as a part of that at 0. */
  const own = (f) => Math.exp(-Math.PI * (f * WIDE / 1000) ** 2);
  const turn = (f) => TAU * f * late / 1000; // clockwise
  /** With an echo, one half comes at once and the other half late. */
  const strength = (f) => own(f) * (echo ? Math.abs(Math.cos(turn(f) / 2)) : 1);

  const svg = stage.svg(360, 320, 'Above a pulse over time. In the middle an arrow for each of seven frequencies. Below the strength at each frequency');
  const time = stage.plot({ svg, x: [-1.2, 11], y: [0, 1.12], box: [16, 18, 346, 88], xStep: 2, yStep: 5, grid: false, numbers: false });
  for (const v of [0, 2, 4, 6, 8, 10]) svg.add('text', { x: time.X(v), y: 104, class: 'middle' }, v === 10 ? '10 ms' : v);
  const bell = (mid, tall) => (t) => tall * Math.exp(-Math.PI * ((t - mid) / WIDE) ** 2);
  const home = time.curve(bell(0, 1), 'f dashed'), still = time.area(bell(0, 0.5), -1.2, 11, 'a area bold'), moved = time.area(bell(1, 1), -1.2, 11, 'e area bold');
  const X = (f) => 36 + f * 0.48, CY = 142, R = 20;
  const clocks = F.map((f) => {
    svg.add('circle', { cx: X(f), cy: CY, r: R + 1.5, class: 'grid' });
    return { one: svg.arrow('a heavy'), two: svg.arrow('e bold') };
  });
  F.forEach((f) => svg.add('text', { x: X(f), y: CY + 40, class: 'middle' }, f === 600 ? '600 Hz' : f));
  const power = stage.plot({ svg, x: [0, 600], y: [0, 1.1], box: [X(0), 204, X(600), 304], xStep: 100, yStep: 1, numbers: false });
  const area = power.area(strength, 0, 600, 'd area plain'), curve = power.curve(strength, 'd bold');
  const dots = F.map(() => svg.add('circle', { r: 4.5, class: 'd dot' }));
  svg.add('text', { x: X(600) + 8, y: 220, class: 'd end' }, 'strength');
  const grips = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })], at = () => [time.X(late), time.Y(echo ? 0.5 : 1)];

  stage.drawn(() => {
    const part = echo ? 0.5 : 1;
    svg.show(home.e, !echo);
    svg.show(still.e, echo);
    moved.redo(bell(late, part), -1.2, 11);
    F.forEach((f, i) => {
      // With an echo each half has an arrow of its own, drawn twice as long, so that it can be seen.
      const l = own(f) * R, x = X(f), a = turn(f);
      if (echo) clocks[i].one.to(x, CY, x + l, CY, 10); else clocks[i].one.show(false);
      clocks[i].two.to(x, CY, x + l * Math.cos(a), CY + l * Math.sin(a), 9);
      svg.set(dots[i], { cx: X(f), cy: power.Y(strength(f)) });
    });
    area.redo(strength, 0, 600);
    curve.redo(strength, 0, 600);
    for (const g of grips) svg.set(g, { cx: at()[0], cy: at()[1] });
  });
  stage.numbers(() => `[e:Delay] ${say(late)} ms | the arrow at 100 Hz has turned ${say(late * 36, 0)}°`);
  const set = (v) => { late = snap(limit(v, 0, 10), 0.25); };
  stage.handle({ at, way: 'sideways', to: (x) => set(time.xAt(x)), axes: [{ label: 'Delay', min: 0, max: 10, step: 0.25, get: () => late, set, say: (v) => `${say(v)} ms` }] });
  stage.choice({ label: 'One pulse, or two halves', options: ['One pulse', 'With an echo'], get: () => echo, set: (v) => { echo = v; } });
  const put = (t, e) => () => { echo = e; set(t); stage.update(); }, near = (v) => !stage.held && Math.abs(late - v) < 0.01;
  return {
    checks: { quarter: () => !echo && near(2.5), whole: () => !echo && near(10), gone: () => echo === 1 && (near(2.5) || near(7.5)) },
    solve: { quarter: put(2.5, 0), whole: put(10, 0), gone: put(7.5, 1) },
    test: { strength },
  };
});
