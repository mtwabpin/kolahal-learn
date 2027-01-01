// A fraction of a number: muffins are shared out on plates, and some of the plates are taken.
visual('primary-fraction-share-muffins', (stage) => {
  const X0 = 14, WIDE = 332, FOOT = 168, SIZE = 30, MOST = 6, NUMBERS = [12, 20, 24];
  let all = 12, plates = 2, taken = 1;
  const each = () => Math.floor(all / plates), rest = () => all % plates, width = () => WIDE / plates;
  /** Where muffin [i] lies: they are dealt out one by one, and what is left over lies at the top. */
  function place(i) {
    if (i >= each() * plates) return [X0 + 104 + (i - each() * plates) * SIZE, 20];
    const row = Math.max(1, Math.floor((width() - 6) / SIZE)), k = Math.floor(i / plates), here = Math.min(row, each() - Math.floor(k / row) * row);
    return [X0 + width() * (i % plates + 0.5) + (k % row - (here - 1) / 2) * SIZE, FOOT - 17 - Math.floor(k / row) * SIZE];
  }
  const setPlates = (n) => { plates = limit(Math.round(n), 2, MOST); taken = Math.min(taken, plates); }, setTaken = (n) => { taken = limit(Math.round(n), 1, plates); };

  const svg = stage.svg(360, 204, 'Muffins shared out on plates, and a frame around the plates that are taken');
  const frame = svg.add('rect', { y: 38, height: 160, rx: 14, class: 'b area bold', style: 'fill-opacity:.14' });
  const dishes = svg.group(), food = svg.group(), over = svg.add('text', { x: X0, y: 25, class: 'strong' }, 'Left over:');
  const muffins = Array.from({ length: 24 }, () => {
    const g = food.group();
    g.add('path', { d: 'M-7 1h14l-2.4 9h-9.2z', class: 'solid' });
    g.add('path', { d: 'M-9.5 1a4.5 4.5 0 0 1 0 -6a10 8 0 0 1 19 0a4.5 4.5 0 0 1 0 6z', style: 'fill:var(--card);stroke:none' });
    g.add('path', { d: 'M-9.5 1a4.5 4.5 0 0 1 0 -6a10 8 0 0 1 19 0a4.5 4.5 0 0 1 0 6z', class: 'area' });
    return g.root;
  });
  const grip = svg.group({ class: 'b' });
  grip.add('circle', { r: 14, class: 'halo' });
  grip.add('circle', { r: 8, class: 'grip' });
  const at = muffins.map((_, i) => place(Math.min(i, 11))); // where each is seen, on its way to its place
  function draw() {
    const w = width();
    svg.set(frame, { x: X0 + 2, width: w * taken - 4 });
    grip.root.setAttribute('transform', `translate(${round(X0 + w * taken - 2, 1)} 120)`);
    dishes.clear();
    for (let p = 0; p < plates; p++) {
      const x = X0 + w * p;
      dishes.add('path', { d: `M${x + 7} ${FOOT - 4}H${x + w - 7}q-4 9 -14 9H${x + 21}q-10 0 -14 -9Z`, class: p < taken ? 'b area' : 'f area' });
      dishes.add('text', { x: x + w / 2, y: FOOT + 23, class: `${p < taken ? 'b' : ''} strong middle` }, each());
    }
    svg.show(over, rest() > 0);
    muffins.forEach((m, i) => {
      svg.show(m, i < all);
      if (i >= all) return;
      if (stage.calm) at[i] = place(i);
      const on = i < each() * plates;
      m.setAttribute('class', !on ? 'c' : i % plates < taken ? 'b' : 'a');
      m.setAttribute('transform', `translate(${round(at[i][0], 1)} ${round(at[i][1], 1)}) scale(1.15)`);
    });
  }
  const run = stage.motion((s) => {
    let far = 0;
    for (let i = 0; i < all; i++) { const to = place(i), k = 1 - Math.exp(-s * 9); at[i] = at[i].map((v, n) => v + (to[n] - v) * k); far = Math.max(far, Math.hypot(at[i][0] - to[0], at[i][1] - to[1])); }
    if (far < 0.3) { for (let i = 0; i < all; i++) at[i] = place(i); run.rest(); }
    draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  const go = () => { if (!stage.calm) run.go(); };
  const line = stage.numbers(() => (rest() ? `${all} on ${plates} plates: ${rest()} left over` : `$\\b{\\frac{${taken}}{${plates}}}$ of ${all} is [b:${taken * each()}]`));
  line.style.cssText += 'font-size:20px;line-height:52px';
  stage.handle({ at: () => [X0 + width() * taken - 2, 120], to: (x) => setTaken((x + 2 - X0) / width()), way: 'sideways',
    axes: [{ label: 'Plates that are taken', min: 1, max: MOST, step: 1, get: () => taken, set: setTaken, say: () => `${taken} of ${plates} plates` }] });
  stage.stepper({ label: 'Plates', min: 2, max: MOST, get: () => plates, set: (n) => { setPlates(n); go(); } });
  stage.choice({ label: 'Muffins', options: NUMBERS.map((n) => `${n} muffins`), get: () => NUMBERS.indexOf(all), set: (i) => { if (NUMBERS[i] === all) return; const before = all; all = NUMBERS[i]; for (let k = before; k < all; k++) at[k] = [180, 20]; go(); } });
  const set = (n, p, t) => () => { all = n; plates = p; taken = t; go(); stage.update(); };
  return {
    checks: { quarter: () => all === 12 && plates === 4 && taken === 1, three: () => all === 12 && plates === 4 && taken === 3, fifths: () => all === 20 && plates === 5 && taken === 2 },
    solve: { quarter: set(12, 4, 1), three: set(12, 4, 3), fifths: set(20, 5, 2) },
    film: { fifths: async (film) => { await film.press('20 muffins'); await film.set(1, 5); await film.set(0, 2); await film.wait(0.4); } },
  };
});
