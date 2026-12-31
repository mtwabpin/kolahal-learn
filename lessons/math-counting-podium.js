// Some of them, in order: runners are pulled onto a podium. Each step says how many runners are left to choose from.
visual('math-counting-podium', (stage) => {
  const STEPS = [{ x: 180, y: 76, name: '1st' }, { x: 92, y: 100, name: '2nd' }, { x: 268, y: 120, name: '3rd' }], FLOOR = 184, WIDE = 84, R = 17, MOST = 7, NAMES = 'ABCDEFG';
  let n = 5, on = [null, null, null], drag = null; // who is on each step; the runner under a finger: { i, x, y }
  const results = () => n * (n - 1) * (n - 2);
  const stepOf = (i) => on.indexOf(i);
  const home = (i) => [180 + (i - (n - 1) / 2) * 49, 230];
  const place = (i) => { if (drag?.i === i) return [drag.x, drag.y]; const s = stepOf(i); return s < 0 ? home(i) : [STEPS[s].x, STEPS[s].y - R - 3]; };
  /** Puts runner i on step s, or back to the others with -1. Who was there goes where i came from. */
  function put(i, s) {
    const from = stepOf(i);
    if (from === s) return;
    const other = s < 0 ? null : on[s];
    if (from >= 0) on[from] = other;
    if (s >= 0) on[s] = i;
  }

  const svg = stage.svg(360, 256, 'A podium with three steps, and runners who wait in front of it');
  STEPS.forEach(({ x, y, name }) => {
    svg.add('path', { d: `M${x - WIDE / 2} ${FLOOR}V${y + 6}q0 -6 6 -6h${WIDE - 12}q6 0 6 6V${FLOOR}Z`, class: 'b area' });
    svg.add('text', { x, y: FLOOR - 9, class: 'middle', style: 'stroke:none' }, name);
  });
  const choices = STEPS.map(({ x, y }) => svg.add('text', { x, y: y + 24, class: 'strong middle', style: 'stroke:none' }));
  const empty = STEPS.map(({ x, y }) => svg.add('circle', { cx: x, cy: y - R - 3, r: R, class: 'f dashed' }));
  const seats = Array.from({ length: MOST }, () => svg.add('circle', { r: R, class: 'grid' }));
  const runners = Array.from({ length: MOST }, (_, i) => {
    const g = svg.group();
    g.add('circle', { r: R, style: 'fill:var(--card)' });
    g.add('circle', { r: R, class: 'a area bold' });
    g.add('text', { y: 5, class: 'strong middle', style: 'stroke:none' }, NAMES[i]);
    return g;
  });
  /** A finger has let go: the runner goes to the step it is over, or back. */
  function settle() {
    if (!drag || stage.held) return;
    const { i, x, y } = drag, near = STEPS.findIndex((s) => Math.abs(s.x - x) < WIDE / 2 && y < FLOOR + 12);
    drag = null;
    put(i, near);
  }
  function draw() {
    settle();
    choices.forEach((t, s) => svg.set(t, {}, `${n - s} choices`));
    empty.forEach((e, s) => svg.show(e, on[s] === null));
    runners.forEach((g, i) => {
      svg.show(g, i < n);
      svg.show(seats[i], i < n);
      const [x, y] = place(i), [cx, cy] = home(i);
      svg.set(g.root, { transform: `translate(${round(x)} ${round(y)})` });
      svg.set(seats[i], { cx, cy });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Podium: ${on.map((i) => (i === null ? '?' : NAMES[i])).join(' ')} | ${n} · ${n - 1} · ${n - 2} = **${results()}** results`);
  const handles = runners.map((_, i) => stage.handle({
    at: () => place(i), to: (x, y) => { drag = { i, x: limit(x, 18, 342), y: limit(y, 20, 238) }; },
    axes: [{ label: `Runner ${NAMES[i]}`, min: 0, max: 3, step: 1, get: () => stepOf(i) + 1, set: (v) => put(i, Math.round(v) - 1), say: (v) => ['waits', '1st', '2nd', '3rd'][v] }],
  }));
  const some = (v) => { n = v; on = on.map((i) => (i !== null && i >= n ? null : i)); handles.forEach((h, i) => h.show(i < n)); };
  some(n);
  stage.stepper({ label: 'Runners', color: 'a', min: 4, max: MOST, get: () => n, set: some });
  // The first full podium, so that the next task can ask for the same three in another order.
  let first = null;
  const full = () => !stage.held && on.every((i) => i !== null), key = (list) => [...list].sort().join();
  return {
    checks: {
      full: () => { if (full()) first = [...on]; return full(); },
      other: () => full() && first !== null && key(first) === key(on) && first.join() !== on.join(),
      many: () => results() > 200,
    },
    solve: {
      full: () => { on = [1, 4, 0]; stage.update(); },
      other: () => { on = [first[1], first[0], first[2]]; stage.update(); },
      many: () => { some(7); stage.update(); },
    },
  };
});
