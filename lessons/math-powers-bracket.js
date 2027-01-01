// An opening bracket that a finger moves through an expression. What stands inside is copied by the exponent, what stands before it isn't.
visual('math-powers-bracket', (stage) => {
  const KINDS = [['−', 3], ['−', 2, 3]], Y = 62, GAP = 46, KNOB = 118, ROW = 176, TILE = 24, MOST = 4;
  let kind = 0, open = 1, power = 2; // open: the place of the first thing inside the bracket
  const parts = () => KINDS[kind], X = (i) => 180 - (parts().length * GAP + 20) / 2 + (i + 0.5) * GAP, edge = (i) => X(i) - GAP / 2;
  const number = (list) => list.reduce((a, p) => (p === '−' ? -a : a * p), 1);
  const inside = () => parts().slice(open), before = () => parts().slice(0, open), result = () => number(before()) * number(inside()) ** power;
  const signs = () => before().concat(...Array(power).fill(inside())).filter((p) => p === '−').length;

  const svg = stage.svg(360, 262, 'An expression with a bracket that can be moved, and under it everything written out');
  const words = svg.group(), long = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const BIG = 'font-size:40px;font-weight:600;stroke:none', bracket = (x, way) => `M${x + way * 5} ${Y - 34}q${-way * 13} 21 0 42`;
  stage.drawn(() => {
    words.clear();
    long.clear();
    const list = parts(), last = edge(list.length);
    words.add('rect', { x: edge(open), y: Y - 38, width: last - edge(open), height: 50, rx: 10, class: 'b area plain' });
    list.forEach((p, i) => {
      words.add('text', { x: X(i), y: Y, class: `${i >= open ? 'b' : 'a'} middle`, style: BIG }, p);
      if (i && p !== '−' && list[i - 1] !== '−') words.add('text', { x: edge(i), y: Y, class: 'middle', style: `${BIG};font-size:30px;fill:var(--text)` }, i === open ? '' : '·');
    });
    words.add('path', { d: bracket(edge(open), 1), class: 'e', style: 'stroke-width:4' });
    words.add('path', { d: bracket(last, -1), class: 'e', style: 'stroke-width:4' });
    words.add('text', { x: last + 15, y: Y - 20, class: 'b middle', style: 'font-size:24px;font-weight:600;stroke:none' }, power);
    words.add('line', { x1: edge(open), x2: edge(open), y1: Y + 14, y2: KNOB, class: 'e bold' });
    svg.set(grip.root, { transform: `translate(${edge(open)} ${KNOB})` });

    // Written out: what is before the bracket once, and the inside as often as the exponent says.
    const groups = [before(), ...Array.from({ length: power }, inside)].filter((g) => g.length), all = groups.reduce((n, g) => n + g.length * TILE + 12, -12), minus = [];
    let x = 180 - all / 2;
    groups.forEach((g, k) => {
      const own = before().length && !k, c = own ? 'a' : 'b', from = x;
      long.add('rect', { x: from - 2, y: ROW - 17, width: g.length * TILE + 4, height: 34, rx: 8, class: `${c} area` });
      // A dot between factors, and none after a minus.
      const dot = (at) => long.add('text', { x: at, y: ROW + 5, class: 'middle', style: 'font-size:18px;font-weight:600;stroke:none;fill:var(--text)' }, '·');
      if (k && !(k === 1 && before().at(-1) === '−')) dot(from - 6);
      g.forEach((p, i) => {
        if (i && g[i - 1] !== '−') dot(x);
        long.add('text', { x: x + TILE / 2, y: ROW + 6, class: `${c} middle`, style: 'font-size:18px;font-weight:600;stroke:none' }, p);
        if (p === '−') minus.push(x + TILE / 2);
        x += TILE;
      });
      x += 12;
    });
    // Two minus signs cancel: an arc joins them. One that is left over is ringed.
    for (let i = 0; i + 1 < minus.length; i += 2) {
      const [a, b] = [minus[i], minus[i + 1]];
      long.add('path', { d: `M${a} ${ROW + 21}q0 14 ${Math.min(14, (b - a) / 2)} 14H${b - Math.min(14, (b - a) / 2)}q14 0 14 -14`, class: 'd bold' });
      long.add('text', { x: (a + b) / 2, y: ROW + 40, class: 'd strong middle' }, '+');
    }
    if (minus.length % 2) long.add('circle', { cx: minus.at(-1), cy: ROW, r: 11, class: 'c bold' });
    long.add('text', { x: 180, y: 250, class: `${result() < 0 ? 'c' : 'd'} middle`, style: 'font-size:24px;font-weight:600' }, `= ${say(result())}`);
  });
  stage.numbers(() => { const n = signs(); return `${n} minus ${n === 1 ? 'sign' : 'signs'}: the result is ${n % 2 ? '[c:negative]' : '[d:positive]'}`; });
  const set = (i) => { open = limit(Math.round(i), 0, parts().length - 1); };
  stage.handle({ at: () => [edge(open), KNOB], to: (x) => set((x - edge(0)) / GAP), way: 'sideways', axes: [{ label: 'Where the bracket opens', min: 0, max: 2, step: 1, get: () => open, set, say: () => `before ${parts()[open] === '−' ? 'the minus' : parts()[open]}` }] });
  stage.stepper({ label: 'Exponent', color: 'b', min: 2, max: MOST, get: () => power, set: (v) => { power = v; } });
  stage.choice({ label: 'The expression', options: ['Minus 3', 'Minus 2 · 3'], get: () => kind, set: (v) => { if (v === kind) return; kind = v; open = parts().length - 1; power = 2; } });
  const go = (k, o, p) => () => { kind = k; open = o; power = p; stage.update(); }, still = () => !stage.held;
  return {
    checks: { nine: () => still() && kind === 0 && open === 0 && power === 2, odd: () => still() && kind === 0 && open === 0 && result() < 0, six: () => still() && kind === 1 && result() === -36 },
    solve: { nine: go(0, 0, 2), odd: go(0, 0, 3), six: go(1, 1, 2) },
  };
});
