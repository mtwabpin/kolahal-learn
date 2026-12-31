// A trait on the X chromosome: a family of three generations. A finger moves a child to the left or right, and it gets the
// other one of its mother's two X chromosomes. Who is color-blind follows from that.
visual('biology-color-blind-family', (stage) => {
  // male: has X and Y. from: mother and father.
  const WHO = {
    grandmother: { name: 'Grandmother', x: 108, y: 32 }, grandfather: { name: 'Grandfather', x: 236, y: 32, male: true },
    uncle: { name: 'Uncle', x: 58, y: 146, male: true, from: ['grandmother', 'grandfather'] }, mother: { name: 'Mother', x: 178, y: 146, from: ['grandmother', 'grandfather'] },
    father: { name: 'Father', x: 294, y: 146, male: true },
    girl: { name: 'Girl', x: 136, y: 262, from: ['mother', 'father'] }, boy: { name: 'Boy', x: 256, y: 262, male: true, from: ['mother', 'father'] },
  };
  const got = { uncle: 1, mother: 1, girl: 1, boy: 1 }; // which of the mother's two X: 0 is her left one
  let fatherHas = false;

  /** The two chromosomes of a person: true for an X with the changed gene, false for one without, null for a Y. */
  function genes(id) {
    const p = WHO[id];
    if (id === 'grandmother') return [true, false];
    if (!p.from) return [id === 'father' && fatherHas, null];
    return [genes(p.from[0])[got[id]], p.male ? null : genes(p.from[1])[0]];
  }
  /** 2 for color-blind, 1 for a carrier, 0 for neither. */
  const state = (id) => { const [a, b] = genes(id); return b === null ? (a ? 2 : 0) : a + b; };
  const place = (id) => { const p = WHO[id]; return [p.x + (p.from ? 24 * got[id] - 12 : 0), p.y]; };

  const svg = stage.svg(360, 302, 'A family tree: grandparents, their two children, and two grandchildren');
  const all = svg.group();
  const color = (g) => (g === null ? 'f' : g ? 'c' : 'a'), slot = (id, k) => { const [x, y] = place(id); return [x + 30 + 17 * k, y]; };
  function chromosome(g, x, y) {
    const d = g === null ? `M${x - 5} ${y - 6}Q${x} ${y} ${x} ${y + 1}M${x + 5} ${y - 6}Q${x} ${y} ${x} ${y + 1}V${y + 7}` : `M${x - 5} ${y - 11}Q${x + 2} ${y} ${x - 5} ${y + 11}M${x + 5} ${y - 11}Q${x - 2} ${y} ${x + 5} ${y + 11}`;
    all.add('path', { d, class: color(g), style: 'stroke-width:4.5' });
    if (g) all.add('path', { d: `M${x - 6} ${y - 6}H${x + 6}`, style: 'stroke:var(--text);stroke-width:3;stroke-linecap:butt' });
  }
  function draw() {
    all.clear();
    for (const [mother, father] of [['grandmother', 'grandfather'], ['mother', 'father']]) all.add('path', { d: `M${slot(mother, 1)[0] + 9} ${WHO[mother].y}H${place(father)[0] - 18}`, class: 'f' });
    // Which chromosome comes from where.
    for (const [id, p] of Object.entries(WHO)) {
      if (!p.from) continue;
      genes(id).forEach((g, k) => {
        const [x1, y1] = k ? slot(p.from[1], p.male ? 1 : 0) : slot(p.from[0], got[id]), [x2, y2] = slot(id, k);
        all.add('path', { d: `M${x1} ${y1 + 14}C${x1} ${y1 + 62} ${x2} ${y2 - 62} ${x2} ${y2 - 14}`, class: color(g), style: k ? 'stroke-width:1.3;stroke-opacity:.45' : 'stroke-width:2.5' });
      });
    }
    for (const [id, p] of Object.entries(WHO)) {
      const [x, y] = place(id), s = state(id), look = s === 2 ? 'c solid' : 'f', style = `stroke:var(--text);stroke-width:2;${s === 2 ? '' : 'fill:var(--card)'}`;
      if (p.from) all.add('rect', { x: x - 22, y: y - 22, width: 44, height: 44, rx: p.male ? 11 : 22, class: 'halo' });
      if (p.male) all.add('rect', { x: x - 16, y: y - 16, width: 32, height: 32, rx: 5, class: look, style });
      else all.add('circle', { cx: x, cy: y, r: 17, class: look, style });
      if (s === 1) all.add('circle', { cx: x, cy: y, r: 6, class: 'c solid', style: 'stroke:none' });
      genes(id).forEach((g, k) => chromosome(g, ...slot(id, k)));
      all.add('text', { x: x + 18, y: y + 36, class: 'end', style: 'fill:var(--text)' }, p.name);
    }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const blind = Object.keys(WHO).filter((id) => state(id) === 2).map((id) => WHO[id].name.toLowerCase());
    return blind.length ? `Color-blind: **${blind.join(', ')}**` : 'Nobody is color-blind';
  });
  for (const id of Object.keys(got)) {
    stage.handle({
      at: () => place(id), to: (x) => { got[id] = x > WHO[id].x ? 1 : 0; }, way: 'sideways',
      axes: [{ label: `${WHO[id].name}: which X of the mother`, min: 0, max: 1, step: 1, get: () => got[id], set: (v) => { got[id] = v; }, say: (v) => (v ? 'the right one' : 'the left one') }],
    });
  }
  stage.choice({ label: 'The father', options: ['Father not color-blind', 'Father color-blind'], get: () => Number(fatherHas), set: (i) => { fatherHas = i === 1; } });
  const set = (values, father = false) => () => { Object.assign(got, values); fatherHas = father; stage.update(); };
  return {
    checks: { uncle: () => state('uncle') === 2, skip: () => state('boy') === 2 && !fatherHas, girl: () => state('girl') === 2 },
    solve: { uncle: set({ uncle: 0 }), skip: set({ mother: 0, boy: 0 }), girl: set({ mother: 0, girl: 0 }, true) },
  };
});
