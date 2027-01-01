// A door from above. A finger chooses where to push it and how hard: the door opens when the push times its distance from the hinge is at least 12.
// The smallest push that opened it leaves a mark at its place, so that the marks show how the two belong together.
visual('primary-push-door', (stage) => {
  const W = 360, H = 322, HINGE = 36, DOOR = 112, PLACE = 50, ONE = 14, NEED = 12, MOST = 12, TIP = DOOR + 9, OPEN = 13;
  let place = 3, push = 1, turn = 0;
  const least = Array(7).fill(0);
  const opens = () => place * push >= NEED;

  const svg = stage.svg(W, H, 'A door seen from above, with its hinge on the left. An arrow shows where it is pushed and how hard');
  svg.add('path', { d: `M4 ${DOOR}H${HINGE - 10}M${HINGE + 6 * PLACE + 14} ${DOOR}H${W - 4}`, class: 'f', style: 'stroke-width:16;stroke-linecap:butt' });
  const closedDoor = svg.add('rect', { x: HINGE, y: DOOR - 6, width: 6 * PLACE + 12, height: 12, rx: 3, class: 'f dashed' });
  const door = svg.group();
  door.add('rect', { x: HINGE, y: DOOR - 6, width: 6 * PLACE + 12, height: 12, rx: 3, style: 'fill:var(--card)' });
  door.add('rect', { x: HINGE, y: DOOR - 6, width: 6 * PLACE + 12, height: 12, rx: 3, class: 'b area bold', style: 'fill-opacity:.5' });
  door.add('path', { d: `M${HINGE + 6 * PLACE} ${DOOR - 6}v-12h-20`, class: 'b heavy' });
  svg.add('circle', { cx: HINGE, cy: DOOR, r: 9, class: 'f dot' });
  svg.add('text', { x: HINGE - 30, y: DOOR - 20 }, 'hinge');
  const state = svg.add('text', { x: W / 2 + 16, y: 22, class: 'strong middle' });
  const marks = least.map((_, p) => (p ? [svg.add('path', { class: 'd heavy' }), svg.add('text', { class: 'd strong' })] : null));
  for (let p = 1; p <= 6; p++) svg.add('text', { x: HINGE + p * PLACE, y: 316, class: 'middle' }, p);
  svg.add('path', { d: `M${HINGE} 300H${HINGE + 6 * PLACE + 12}${[0, 1, 2, 3, 4, 5, 6].map((p) => `M${HINGE + p * PLACE} 296v8`).join('')}`, class: 'f' });
  const arm = svg.add('path', { class: 'a', style: 'stroke-width:5' });
  const arrow = svg.arrow('e'), cuts = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' });
  const grips = [svg.add('circle', { r: 20, class: 'e halo' }), svg.add('circle', { r: 12, class: 'e grip' })], word = svg.add('text', { class: 'e strong' });
  const at = () => [HINGE + place * PLACE, TIP + 8 + push * ONE - 6];

  function draw() {
    const [x, y] = at(), on = opens();
    svg.set(door.root, { transform: `rotate(${round(-turn, 2)} ${HINGE} ${DOOR})` });
    svg.show(closedDoor, turn > 0.5);
    svg.set(state, { class: `${on ? 'd ' : ''}strong middle` }, on ? 'The door opens' : 'The door stays shut');
    svg.set(arm, { d: `M${HINGE} 300H${x}` });
    svg.set(arrow.line, { style: 'stroke-width:9;stroke-linecap:butt' });
    arrow.to(x, y, x, TIP, 15);
    svg.set(cuts, { d: Array.from({ length: push }, (_, k) => y - 12 - k * ONE).filter((v) => v > TIP + 16).map((v) => `M${x - 6} ${v}h12`).join('') });
    for (const g of grips) svg.set(g, { cx: x, cy: y });
    // The name of the push stands at the side where no mark is. With one on each side, the mark keeps its line and loses its number.
    const line = y + (push > 10 ? -12 : 5);
    const meets = (p) => least[p] > 0 && p !== place && TIP + 2 + least[p] * ONE > line - 14 && TIP + 2 + least[p] * ONE < line + 26;
    const left = place > 4 || (meets(place + 1) && !meets(place - 1)), beside = left ? place - 1 : place + 1;
    svg.set(word, { x: left ? x - 25 : x + 25, y: line, class: `e strong${left ? ' end' : ''}` }, `push ${push}`);
    marks.forEach((m, p) => {
      if (!m) return;
      const has = least[p] > 0 && p !== place, my = TIP + 2 + least[p] * ONE, mx = HINGE + p * PLACE;
      svg.show(m[0], has);
      svg.show(m[1], has && !(p === beside && meets(p)));
      if (!has) return;
      svg.set(m[0], { d: `M${mx - 11} ${my}h22` });
      svg.set(m[1], { x: mx, y: my - 8, class: 'd strong middle' }, least[p]);
    });
  }
  const motion = stage.motion((s) => {
    const to = opens() ? OPEN : 0;
    turn = turn < to ? Math.min(to, turn + 40 * s) : Math.max(to, turn - 40 * s);
    if (turn === to) motion.rest();
    draw();
  }, { go: false, held: false });
  function shove(p, n) {
    p = limit(Math.round(p), 1, 6);
    n = limit(Math.round(n), 1, MOST);
    if (p === place && n === push) return;
    [place, push] = [p, n];
    if (opens()) least[p] = least[p] ? Math.min(least[p], n) : n;
    if (stage.calm) turn = opens() ? OPEN : 0; else motion.go();
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:Place ${place}] times [e:push ${push}] is ${place * push}`);
  stage.handle({
    at, to: (x, y) => shove((x - HINGE) / PLACE, (y - TIP - 2) / ONE),
    axes: [
      { label: 'Place on the door, counted from the hinge', min: 1, max: 6, step: 1, get: () => place, set: (v) => shove(v, push) },
      { label: 'Push', min: 1, max: MOST, step: 1, get: () => push, set: (v) => shove(place, v) },
    ],
  });
  const set = (p, n) => () => { shove(p, n); stage.update(); };
  return {
    checks: { open: opens, little: () => opens() && push === 2, near: () => opens() && place === 1 },
    solve: { open: set(3, 4), little: set(6, 2), near: set(1, 12) },
  };
});
