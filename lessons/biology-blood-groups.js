// Blood groups: a finger pulls one of eight bags of red cells into the blood of a person. The antibodies there hold onto marks they don't know, and then the cells clump.
visual('biology-blood-groups', (stage) => {
  const W = 360, H = 330, GROUPS = ['A', 'B', 'AB', 'O'], LINE = 118, MARKS = ['A', 'B', 'D'], COLOR = { A: 'a', B: 'b', D: 'd' };
  let group = 0, rh = 0, given = -1, tried = new Set(), pulled = null; // pulled: the bag under a finger, { i, x, y }

  // ---- Who fits whom ----

  /** The marks on the red cells of a group. D is the one that makes blood Rh positive. */
  const marks = (g, minus) => MARKS.filter((m) => (m === 'D' ? !minus : GROUPS[g].includes(m)));
  const BAGS = [0, 1].flatMap((minus) => GROUPS.map((name, g) => ({ name: `${name}${minus ? '−' : '+'}`, has: marks(g, minus) })));
  const own = () => marks(group, rh), strange = (i) => BAGS[i].has.filter((m) => !own().includes(m)), fits = (i) => !strange(i).length;
  const person = () => `${GROUPS[group]}${rh ? '−' : '+'}`;
  const give = (i) => { given = i; tried.add(i); };
  const another = () => { given = -1; tried = new Set(); };

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Eight bags of blood, and below them the blood of a person with red cells and antibodies');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const home = (i) => [48 + (i % 4) * 88, 25 + Math.floor(i / 4) * 58];
  const vessel = svg.add('rect', { x: 3, y: LINE, width: W - 6, height: 180, rx: 18, class: 'b', style: mix(12) });
  const scene = svg.group(), title = svg.add('text', { x: 16, y: LINE + 20, class: 'strong', style: 'stroke:none' }), bags = svg.group(), legend = svg.group();
  /** A mark on a cell, which points up from 0 0: a point for A, a ball for B, a bar for D. */
  const mark = (into, m, more) => into.add('path', { d: { A: 'M-4.5 0L0 -9L4.5 0Z', B: 'M0 0m-4 -4.5a4 4 0 1 0 8 0a4 4 0 1 0 -8 0', D: 'M-5 -1.5V-6H5V-1.5Z' }[m], class: `${COLOR[m]} solid`, style: 'stroke-width:1', ...more });
  function cell(x, y, has, strong) {
    const g = scene.group({ transform: `translate(${x} ${y})` });
    if (has.length) for (let i = 0; i < 9; i++) mark(g, has[i % has.length], { transform: `rotate(${i * 40}) translate(0 -16)` });
    g.add('circle', { cx: 0, cy: 0, r: 16, class: 'c', style: `${mix(strong ? 62 : 24)};stroke-width:${strong ? 2.5 : 1.5}` });
    g.add('circle', { cx: 0, cy: 0, r: 7, class: 'c plain', style: mix(strong ? 40 : 12) });
  }
  /** An antibody: a Y whose two ends have the shape that goes round one mark. */
  function antibody(into, x, y, m, turn) {
    const g = into.group({ transform: `translate(${x} ${y}) rotate(${turn})` }), tip = { A: 'm-5 -7l5 7l5 -7', B: 'm-5 -6a5 5 0 1 0 10 0', D: 'm-5 -6v6h10v-6' }[m];
    g.add('path', { d: `M0 13V3L-9 -6M0 3L9 -6M-10 -7${tip}M10 -7${tip}`, class: COLOR[m], style: 'stroke-width:2.5' });
  }
  const OWN = [[42, 172], [92, 218], [40, 268], [318, 160], [322, 262]], LOOSE = [[92, 170], [22, 220], [104, 270], [286, 206], [278, 272], [272, 158]];
  const SPREAD = [[154, 174], [212, 192], [156, 228], [242, 250], [196, 270]], CLUMP = [[162, 180], [212, 180], [137, 224], [187, 224], [237, 224]];
  const BETWEEN = [[187, 180, 0], [149, 202, 30], [175, 202, -30], [199, 202, 30], [225, 202, -30], [162, 226, 180], [212, 226, 180]];
  legend.add('text', { x: 14, y: 320 }, 'marks:');
  ['A', 'B', 'D'].forEach((m, i) => { mark(legend, m, { transform: `translate(${70 + i * 42} 320)` }); legend.add('text', { x: 79 + i * 42, y: 320, class: COLOR[m] }, m === 'D' ? 'Rh' : m); });
  antibody(legend, 222, 317, 'D', 0);
  legend.add('text', { x: 248, y: 320 }, 'an antibody');

  function bag(x, y, i, held) {
    bags.add('path', { d: `M${x - 5} ${y - 17}v-5h10v5`, class: 'f' });
    bags.add('rect', { x: x - 27, y: y - 17, width: 54, height: 36, rx: 9, class: 'c', style: `${mix(held ? 50 : 30)};stroke-width:${held || i === given ? 3 : 1.5}` });
    bags.add('text', { x, y: y + 6, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, BAGS[i].name);
  }
  stage.drawn(() => {
    // Let go over the blood of the person, the bag is given. Anywhere else it goes back.
    if (pulled && !stage.held) { if (pulled.y > LINE - 8) give(pulled.i); pulled = null; }
    svg.set(vessel, { style: `${mix(12)};stroke-width:${pulled && pulled.y > LINE - 8 ? 3.5 : 1.5}` });
    svg.set(title, {}, `Blood of a person: ${person()}`);
    scene.clear();
    bags.clear();
    for (const [x, y] of OWN) cell(x, y, own());
    const clumps = given >= 0 && !fits(given), against = MARKS.filter((m) => !own().includes(m));
    if (given >= 0) for (const [x, y] of clumps ? CLUMP : SPREAD) cell(x, y, BAGS[given].has, true);
    if (clumps) BETWEEN.forEach(([x, y, turn], i) => antibody(scene, x, y, strange(given)[i % strange(given).length], turn));
    LOOSE.forEach(([x, y], i) => { if (against.length) antibody(scene, x, y, against[i % against.length], i * 70); });
    BAGS.forEach((_, i) => {
      const [x, y] = pulled?.i === i ? [pulled.x, pulled.y] : home(i);
      bag(x, y, i, pulled?.i === i);
      if (tried.has(i) && pulled?.i !== i) {
        bags.add('circle', { cx: x + 27, cy: y - 15, r: 9, class: fits(i) ? 'd solid' : 'c solid', style: 'stroke:var(--card);stroke-width:2' });
        bags.add('path', { d: fits(i) ? `M${x + 23} ${y - 15}l3 3.5l5.5 -6.5` : `M${x + 23.5} ${y - 18.5}l7 7m0 -7l-7 7`, style: 'stroke:var(--card);stroke-width:2.2' });
      }
    });
  });
  stage.numbers(() => {
    if (given < 0) return 'No bag given yet';
    const s = strange(given).map((m) => (m === 'D' ? 'Rh' : m));
    return `${BAGS[given].name} for ${person()}: ${s.length ? `**it clumps**, the mark ${s.join(' and ')} is strange here` : '**it fits**, no strange mark'}`;
  });
  BAGS.forEach(({ name }, i) => stage.handle({
    at: () => (pulled?.i === i ? [pulled.x, pulled.y] : home(i)),
    to: (x, y) => { pulled = { i, x: limit(x, 30, W - 30), y: limit(y, 25, 290) }; },
    axes: [{ label: `Bag of ${name}: 1 gives it`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) give(i); } }],
  }));
  stage.choice({ label: 'Blood group of the person', options: GROUPS, get: () => group, set: (i) => { group = i; another(); } });
  stage.choice({ label: 'Rh of the person', options: ['Rh positive, +', 'Rh negative, −'], get: () => rh, set: (i) => { rh = i; another(); } });
  const go = (g, r, ...list) => () => { [group, rh] = [g, r]; another(); list.forEach(give); stage.update(); };
  const pull = (film, i) => film.move(home(i), [190, 200], 0.6);
  return {
    checks: {
      clump: () => given >= 0 && !fits(given),
      four: () => person() === 'A+' && BAGS.every((_, i) => !fits(i) || tried.has(i)),
      any: () => person() === 'AB+' && tried.size >= 2,
      one: () => person() === 'O−' && given === 7,
    },
    solve: { clump: go(0, 0, 1), four: go(0, 0, 0, 4, 3, 7), any: go(2, 0, 5, 3), one: go(3, 1, 7) },
    film: {
      clump: (film) => pull(film, 1),
      four: async (film) => { for (const i of [0, 3, 4, 7]) await pull(film, i); },
      any: async (film) => { await film.press('AB', 0.2); await pull(film, 5); await pull(film, 3); },
      one: async (film) => { await film.press('O', 0.1); await film.press('Rh negative, −', 0.2); await pull(film, 7); },
    },
  };
});
