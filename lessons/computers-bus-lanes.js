// Sixteen letters are dealt out over one, two or four lanes. Each lane is late by its own time, so a finger holds the early ones back until the marks stand in line.
visual('computers-bus-lanes', (stage) => {
  const WORDS = 'LANESRUNTOGETHER', LATE = [0, 2, 1, 3], MOST = 6, KINDS = [1, 2, 4];
  let kind = 0;
  const at = [...LATE]; // the step at which each lane's mark is let through: never before it has come
  const lanes = () => KINDS[kind], each = (l) => [...WORDS].filter((_, i) => i % lanes() === l), place = (l) => (kind ? at[l] : Math.min(at[0], 1)), used = () => at.slice(0, lanes()).map((_, l) => place(l)); // one lane with all 16 letters has room for one step
  const steps = () => Math.max(...used()) + 1 + WORDS.length / lanes(), lined = () => new Set(used()).size === 1;
  /** What is read: column by column, from the step after the first mark. A lane that has nothing there gives a gap. */
  function read() {
    const first = Math.min(...used()) + 1, out = [];
    for (let s = first; s < steps(); s++) for (let l = 0; l < lanes(); l++) { const k = s - place(l) - 1; out.push(k < 0 ? (k === -1 ? '|' : '·') : each(l)[k] ?? '·'); }
    return out.join('');
  }
  const good = () => read() === WORDS;

  const W = 360, H = 318, X0 = 14, CELL = 18.4, GAP = 58, Y = (l) => 42 + l * GAP, X = (s) => X0 + s * CELL;
  const svg = stage.svg(W, H, 'Letters in boxes on up to four lanes, a mark before each, and what the receiver reads'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    for (let l = 0; l < 4; l++) {
      if (l >= lanes()) { g.add('path', { d: `M${X0} ${Y(l)}H${W - 14}`, class: 'f dashed', style: 'stroke-opacity:.5' }); continue; }
      g.add('text', { x: X0, y: Y(l) - 18 }, `lane ${l + 1}`);
      g.add('path', { d: `M${X0} ${Y(l)}H${W - 14}`, class: 'f', style: 'stroke-opacity:.5' });
      each(l).forEach((c, k) => {
        const x = X(place(l) + 1 + k);
        g.add('rect', { x: x + 1, y: Y(l) - 12, width: CELL - 2, height: 24, rx: 4, class: 'a area plain', style: 'fill-opacity:.35' });
        g.add('text', { x: x + CELL / 2, y: Y(l) + 5, class: 'middle strong' }, c);
      });
      const x = X(place(l)) + CELL / 2;
      g.add('circle', { cx: x, cy: Y(l), r: 14, class: 'e halo' });
      g.add('circle', { cx: x, cy: Y(l), r: 8, class: 'e grip' });
    }
    // The marks' columns, so that one sees whether they stand in line.
    if (lanes() > 1) g.add('path', { d: `M${X(Math.max(...used())) + CELL / 2} 18V${Y(lanes() - 1) + 24}`, class: `${lined() ? 'd' : 'c'} dashed` });
    g.add('text', { x: X0, y: 262, class: 'strong' }, 'Read, step by step');
    const text = read(), size = Math.min(13.4, 332 / text.length);
    [...text].forEach((c, i) => g.add('text', { x: X0 + size * (i + 0.5), y: 288, class: `middle strong ${good() ? 'd' : 'c'}`, style: size < 12 ? 'font-size:11px' : '' }, c));
  });
  stage.numbers(() => `16 letters in **${steps()}** steps | ${good() ? '[d:read right]' : '[c:mixed up]'}`);
  for (let l = 0; l < 4; l++) {
    const set = (v) => { at[l] = limit(Math.round(v), LATE[l], kind ? MOST : 1); };
    const h = stage.handle({ at: () => [X(place(l)) + CELL / 2, Y(l)], to: (x) => set((x - X0) / CELL - 0.5), way: 'sideways', axes: [{ label: `Step of the mark on lane ${l + 1}`, min: LATE[l], max: MOST, step: 1, get: () => place(l), set }] });
    const again = () => h.show(l < lanes());
    stage.again.push(again);
    again();
  }
  stage.choice({ label: 'Lanes', options: ['1 lane', '2 lanes', '4 lanes'], get: () => kind, set: (v) => { kind = v; } });
  const go = (k, list) => () => { kind = k; if (list) list.forEach((v, l) => { at[l] = v; }); stage.update(); };
  return {
    checks: { deal: () => kind === 2, line: () => !stage.held && kind === 2 && good(), two: () => !stage.held && kind === 1 && good() },
    solve: { deal: go(2), line: go(2, [3, 3, 3, 3]), two: go(1, [3, 3, 3, 3]) },
  };
});
