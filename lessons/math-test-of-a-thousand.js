// Bayes with people instead of a formula: 1000 dots, a few of them ill, and a test that is wrong for some. All with a
// positive test stand together below, the ill ones first.
visual('math-test-of-a-thousand', (stage) => {
  const ALL = 1000, IN_ROW = 40, STEP = 8.6, LEFT = 12.3, TOP = 28;
  let ill = 1, good = 90; // both in percent
  const illCount = () => ALL * ill / 100;
  /** How many of the ill and of the healthy get a positive test, in whole people. */
  const found = () => Math.round(illCount() * good / 100), alarms = () => Math.round((ALL - illCount()) * (100 - good) / 100);
  // Everyone has a place, mixed once and always in the same way, so that a change moves nobody.
  const places = Array.from({ length: ALL }, (_, i) => i);
  for (let i = ALL - 1, seed = 7; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const k = seed % (i + 1);
    [places[i], places[k]] = [places[k], places[i]];
  }
  const spot = (i) => { const k = places[i]; return [LEFT + (k % IN_ROW) * STEP, TOP + Math.floor(k / IN_ROW) * STEP]; };

  const svg = stage.svg(360, 328, '1000 people as dots, the ill ones in red, and below them all who have a positive test');
  svg.add('text', { x: 8, y: 14, class: 'strong' }, '1000 people');
  const legend = svg.add('text', { x: 352, y: 14, class: 'c strong end' });
  const people = Array.from({ length: ALL }, (_, i) => { const [cx, cy] = spot(i); return svg.add('circle', { cx, cy }); });
  const LOW = TOP + 24 * STEP + 28, title = svg.add('text', { x: 8, y: LOW, class: 'strong' }), rest = svg.add('text', { x: 352, y: LOW, class: 'b strong end' });
  const below = svg.group();

  function draw() {
    const n = illCount(), t = found(), f = alarms();
    // The ill are the first ones of the list, and the healthy with a positive test the last.
    people.forEach((e, i) => {
      const isIll = i < n, positive = isIll ? i < t : i >= ALL - f;
      svg.set(e, { r: isIll || positive ? 3.4 : 2, class: isIll ? (positive ? 'c solid plain' : 'c') : positive ? 'b solid plain' : 'f solid plain', style: isIll || positive ? '' : 'fill-opacity:.4' });
    });
    below.clear();
    for (let i = 0; i < t + f; i++) below.add('circle', { cx: LEFT + (i % IN_ROW) * STEP, cy: LOW + 15 + Math.floor(i / IN_ROW) * STEP, r: 3.4, class: `${i < t ? 'c' : 'b'} solid plain` });
    svg.set(legend, {}, `${say(n)} ill`);
    svg.set(title, {}, `Positive test: ${t + f}`);
    svg.set(rest, {}, `${f} healthy`);
  }
  stage.drawn(draw);
  stage.numbers(() => { const t = found(), n = t + alarms(); return `[c:Ill] among the positive: ${t} of ${n} ${is(t / n * 100, 0)}%`; });
  stage.slider({ label: 'How many are ill', color: 'c', min: 1, max: 20, get: () => ill, set: (v) => { ill = v; }, say: (v) => `${v} of 100` });
  stage.slider({ label: 'The test is right for', color: 'e', min: 80, max: 99, get: () => good, set: (v) => { good = v; }, say: (v) => `${v} of 100` });
  const go = (i, g) => () => { [ill, good] = [i, g]; stage.update(); };
  return {
    checks: { common: () => good === 90 && found() > alarms(), better: () => ill === 1 && found() >= alarms() },
    solve: { common: go(12, 90), better: go(1, 99) },
  };
});
