// Which metal reacts with acid: five tubes with the same acid, each with a metal in it and a balloon on top that catches the gas,
// as they are after one minute. A finger puts them in order, and a card for hydrogen where it belongs between them.
visual('chemistry-acid-row', (stage) => {
  // gas: milliliters of hydrogen after a minute. The order of this list is the one to be found.
  const THINGS = { Mg: { name: 'Magnesium', gas: 60 }, Zn: { name: 'Zinc', gas: 24 }, Fe: { name: 'Iron', gas: 10 }, Sn: { name: 'Tin', gas: 3 }, H: { name: 'Hydrogen' }, Cu: { name: 'Copper', gas: 0 } };
  const METALS = Object.keys(THINGS).filter((k) => k !== 'H');
  const X = (i) => 30 + i * 60, TOP = 136, FLOOR = 252;
  let order = ['Zn', 'Cu', 'Mg', 'Fe', 'H', 'Sn'], held = null, at = 0;
  const move = (k, to) => { const from = order.indexOf(k); if (from === to) return; order.splice(from, 1); order.splice(to, 0, k); };
  const metals = () => order.filter((k) => k !== 'H');

  const svg = stage.svg(360, 306, 'Five tubes of acid with a metal in each and a balloon on top, and a card for hydrogen');
  svg.add('line', { x1: 4, x2: 356, y1: FLOOR + 6, y2: FLOOR + 6, class: 'axis' });
  const all = Object.entries(THINGS).map(([k, t]) => {
    const g = svg.group(), hydrogen = k === 'H';
    if (hydrogen) {
      g.add('rect', { x: -21, y: TOP - 2, width: 42, height: FLOOR - TOP + 2, rx: 8, class: 'd area', style: 'stroke-dasharray:4 5;fill-opacity:.15' });
      g.add('text', { y: TOP + 26, class: 'middle d strong' }, 'H');
    } else {
      // A balloon holds as much as its size says: twice as wide is eight times as much.
      const r = 25 * Math.cbrt(t.gas / 60), y = TOP - 10 - r;
      if (r) g.add('path', { d: `M-6 ${TOP}L-4 ${TOP - 9}C${-r * 1.35} ${y + r * 0.5} ${-r * 1.15} ${y - r} 0 ${y - r}S${r * 1.35} ${y + r * 0.5} 4 ${TOP - 9}L6 ${TOP}Z`, class: 'd area' });
      else g.add('path', { d: `M-6 ${TOP}L-4 ${TOP - 9}Q-3 ${TOP - 22} 8 ${TOP - 20}Q17 ${TOP - 18} 15 ${TOP - 10}Q8 ${TOP - 14} 4 ${TOP - 9}L6 ${TOP}Z`, class: 'd area' });
      g.add('path', { d: `M-17 ${TOP + 22}H17V${FLOOR - 16}a17 17 0 0 1 -34 0Z`, class: 'a area plain' });
      g.add('path', { d: `M-8 ${TOP}Q-18 ${TOP + 4} -18 ${TOP + 14}V${FLOOR - 16}a18 18 0 0 0 36 0V${TOP + 14}Q18 ${TOP + 4} 8 ${TOP}`, class: 'bold', style: 'stroke:var(--text);stroke-opacity:.7' });
      for (let i = 0; i < Math.round(t.gas / 4); i++) g.add('circle', { cx: -12 + (i * 0.755 + 0.3) % 1 * 24, cy: TOP + 28 + (i * 0.57 + 0.5) % 1 * 42, r: 2.6, class: 'd' });
      g.add('text', { y: FLOOR + 46, class: 'middle' }, `${t.gas} mL`);
    }
    if (!hydrogen) {
      g.add('rect', { x: -14, y: FLOOR - 27, width: 28, height: 20, rx: 4, class: 'f solid plain' });
      g.add('text', { y: FLOOR - 12, class: 'middle on' }, k);
    }
    g.add('text', { y: FLOOR + 26, class: 'middle strong' }, hydrogen ? 'card' : k);
    g.add('circle', { cy: 196, r: 14, class: 'e halo', style: 'fill:var(--card)' });
    g.add('path', { d: 'M-8 196h16M-5 192.500l-3.500 3.500l3.500 3.500M5 192.500l3.500 3.500l-3.500 3.500', class: 'e bold' });
    return { k, g };
  });
  function draw() {
    if (!stage.held) held = null;
    for (const { k, g } of all) svg.set(g.root, { transform: `translate(${round(k === held ? at : X(order.indexOf(k)), 1)} ${k === held ? -4 : 0})` });
    if (held) svg.root.append(all.find((a) => a.k === held).g.root); // over the others
  }
  stage.drawn(draw);
  for (const k of ['Zn', 'Cu', 'Mg', 'Fe', 'H', 'Sn']) {
    stage.handle({
      at: () => [k === held ? at : X(order.indexOf(k)), 196], way: 'sideways',
      to: (x) => { held = k; at = limit(x, 24, 336); move(k, limit(Math.round((at - 30) / 60), 0, 5)); },
      axes: [{ label: k === 'H' ? 'The card for hydrogen: its place' : `The tube with ${THINGS[k].name.toLowerCase()}: its place`, min: 1, max: 6, step: 1, get: () => order.indexOf(k) + 1, set: (v) => move(k, Math.round(v) - 1) }],
    });
  }
  const sorted = () => metals().join() === METALS.join();
  stage.numbers(() => `${metals().join(', ')}: ${sorted() ? '**in order**' : 'not in order yet'}`);
  const go = (list) => () => { order = list.split(' '); stage.update(); };
  const bring = async (film, k, to) => { const from = order.indexOf(k); if (from !== to) await film.move([X(from), 196], [X(to), 196], 0.9); };
  return {
    checks: { most: () => order[0] === 'Mg' && !stage.held, sorted: () => sorted() && !stage.held, hydrogen: () => order.join() === Object.keys(THINGS).join() && !stage.held },
    solve: { most: go('Mg Zn Cu Fe H Sn'), sorted: go('Mg Zn Fe H Sn Cu'), hydrogen: go('Mg Zn Fe Sn H Cu') },
    film: {
      most: (film) => bring(film, 'Mg', 0),
      sorted: async (film) => { await bring(film, 'Mg', 0); await bring(film, 'Cu', 5); },
      hydrogen: async (film) => { if (!sorted()) { order = 'Mg Zn Fe H Sn Cu'.split(' '); stage.update(); } await bring(film, 'H', 4); },
    },
  };
});
