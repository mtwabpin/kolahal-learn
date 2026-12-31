// Balancing an equation: each substance is a stack of molecules that a finger pulls taller, and a beam for each element
// shows whether there are as many of its atoms on both sides.
visual('chemistry-balance-stacks', (stage) => {
  // Small pictures of the molecules: [element, x, y] for each atom.
  const row = (e, xs, y = 0) => xs.map((x) => [e, x, y]);
  const PICTURES = {
    'N₂': row('N', [-6, 6]), 'H₂': row('H', [-4.5, 4.5]), 'O₂': row('O', [-6, 6]), Fe: row('Fe', [0]),
    'NH₃': [['H', 0, -8], ['H', -9, 4], ['H', 9, 4], ['N', 0, 0]],
    'Fe₂O₃': [...row('O', [-20, 0, 20], 3), ...row('Fe', [-10, 10], -2)],
    'C₃H₈': [...row('H', [-12, 0, 12], -7), ...row('H', [-12, 0, 12], 7), ...row('H', [-21, 21]), ...row('C', [-12, 0, 12])],
    'CO₂': [...row('O', [-12, 12]), ['C', 0, 0]], 'H₂O': [...row('H', [-8, 8], 4), ['O', 0, -2]],
  };
  const LOOKS = { H: ['c', 4], O: ['a', 6.5], C: ['f', 6.5], N: ['d', 6.5], Fe: ['b', 7.5] };
  const SCENES = [
    { before: ['N₂', 'H₂'], after: ['NH₃'], start: [1, 1, 1] },
    { before: ['Fe', 'O₂'], after: ['Fe₂O₃'], start: [1, 1, 1] },
    { before: ['C₃H₈', 'O₂'], after: ['CO₂', 'H₂O'], start: [1, 1, 1, 1] },
  ];
  const W = 360, H = 316, BASE = 160, STEP = 21, MOST = 6;
  let scene = 0, numbers = [1, 1, 1];

  const names = () => [...SCENES[scene].before, ...SCENES[scene].after];
  const has = (name, element) => PICTURES[name].filter(([e]) => e === element).length;
  const elements = () => [...new Set(names().flatMap((n) => PICTURES[n].map(([e]) => e)))].sort();
  /** How many atoms of an element are before and after the arrow. */
  function sides(element) {
    const n = SCENES[scene].before.length, sum = (from, to) => names().slice(from, to).reduce((s, name, i) => s + has(name, element) * numbers[from + i], 0);
    return [sum(0, n), sum(n, 9)];
  }
  const even = (e) => { const [l, r] = sides(e); return l === r; };
  const balanced = () => elements().every(even);
  /** The largest number that divides all of them. */
  const shared = () => [6, 5, 4, 3, 2, 1].find((d) => numbers.every((n) => n % d === 0));

  const svg = stage.svg(W, H, 'Stacks of molecules before and after a reaction, and a beam for each element');
  const picture = svg.group();
  const X = (i) => (names().length === 4 ? 46 + i * 89 : 62 + i * 118);
  const top = (i) => [X(i), BASE - numbers[i] * STEP - 14];
  function draw() {
    picture.clear();
    const n = SCENES[scene].before.length;
    names().forEach((name, i) => {
      const x = X(i);
      picture.add('line', { x1: x - 32, x2: x + 32, y1: BASE, y2: BASE, class: 'axis' });
      for (let k = 0; k < numbers[i]; k++) {
        for (const [e, dx, dy] of PICTURES[name]) picture.add('circle', { cx: x + dx, cy: BASE - 12 - k * STEP + dy, r: LOOKS[e][1], class: `${LOOKS[e][0]} dot`, style: 'stroke-width:1' });
      }
      picture.add('text', { x, y: BASE + 21, class: 'strong middle' }, `${numbers[i] > 1 ? `${numbers[i]} ` : ''}${name}`);
      if (i) picture.add('text', { x: (X(i - 1) + x) / 2, y: BASE + 21, class: 'strong middle' }, i === n ? '→' : '+');
      const [cx, cy] = top(i);
      picture.add('circle', { cx, cy, r: 13, class: 'e halo' });
      picture.add('circle', { cx, cy, r: 8, class: 'e grip' });
    });
    const list = elements(), Y = 248;
    list.forEach((e, k) => {
      const x = W * (k + 0.5) / list.length, [l, r] = sides(e), tip = limit((l - r) * 3, -15, 15), color = even(e) ? 'e' : 'f';
      picture.add('path', { d: `M${x} ${Y}L${x - 16} ${Y + 34}H${x + 16}Z`, class: `${LOOKS[e][0]} area` });
      picture.add('line', { x1: x - 42, x2: x + 42, y1: Y + tip, y2: Y - tip, class: `${color} heavy` });
      picture.add('text', { x: x - 42, y: Y + tip - 9, class: 'strong middle' }, l);
      picture.add('text', { x: x + 42, y: Y - tip - 9, class: 'strong middle' }, r);
      picture.add('text', { x, y: Y + 54, class: `${LOOKS[e][0]} strong middle` }, e);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    if (!balanced()) return `Not the same on both sides: **${elements().filter((e) => !even(e)).join(', ')}**`;
    return shared() > 1 ? `Balanced, but every number can be divided by ${shared()}` : '**Balanced**';
  });
  const handles = [0, 1, 2, 3].map((i) => stage.handle({
    at: () => (i < numbers.length ? top(i) : [0, 0]), way: 'upright',
    to: (x, y) => { numbers[i] = limit(Math.round((BASE - 14 - y) / STEP), 1, MOST); },
    axes: [{ label: `Number of molecules, stack ${i + 1}`, min: 1, max: MOST, step: 1, get: () => numbers[i] ?? 1, set: (v) => { if (i < numbers.length) numbers[i] = v; }, say: (v) => `${v} ${names()[i] ?? ''}` }],
  }));
  const shown = () => handles.forEach((h, i) => h.show(i < numbers.length));
  stage.again.push(shown);
  shown();
  const choose = (k) => { scene = k; numbers = [...SCENES[k].start]; };
  stage.choice({ label: 'Which reaction', options: ['Ammonia', 'Rust', 'Propane'], get: () => scene, set: choose });
  const done = (k) => () => scene === k && balanced() && shared() === 1;
  const put = (k, list) => () => { if (scene !== k) choose(k); numbers = [...list]; stage.update(); };
  return { checks: { ammonia: done(0), rust: done(1), propane: done(2) }, solve: { ammonia: put(0, [1, 3, 2]), rust: put(1, [4, 3, 2]), propane: put(2, [1, 5, 3, 4]) } };
});
