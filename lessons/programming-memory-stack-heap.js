// Stack and heap: a finger pulls a small program along its run. Calls pile up and go again, and the pictures they made stay as long as a name leads to them.
visual('programming-memory-stack-heap', (stage) => {
  const W = 360, H = 330, ROUNDS = 4, EACH = 6, END = ROUNDS * EACH, RAIL = 314, FROM = 18, TO = 342, INK = 'stroke:none;fill:var(--text)';
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const CODE = (all) => ['def load(n):', '    pic = Picture(n)', '    return pic', 'def show(n):', '    p = load(n)', all ? '    shelf.append(p)' : '    shelf[0] = p', 'for n in 1, 2, 3, 4: show(n)'];
  let all = 0, at = 0;

  /**
   * After [at] steps: the calls on the stack with the picture that each leads to, the pictures that main keeps, and the line that ran last.
   * The six steps of a round: show begins, load begins, the picture is made, load is done, it is kept, show is done.
   */
  function run() {
    const calls = [], kept = [], done = at === 0 ? 0 : Math.floor((at - 1) / EACH), step = at === 0 ? 0 : (at - 1) % EACH + 1, n = done + 1;
    const keep = (k) => { if (!all) kept.length = 0; kept.push(k); };
    for (let k = 1; k <= done; k++) keep(k);
    if (step >= 5) keep(n);
    if (step >= 1 && step < 6) calls.push({ name: 'show', n, holds: step >= 4 ? n : 0, as: 'p' });
    if (step === 2 || step === 3) calls.push({ name: 'load', n, holds: step === 3 ? n : 0, as: 'pic' });
    const heap = [...new Set([...kept, ...calls.map((c) => c.holds)])].filter(Boolean);
    return { calls, kept, heap, line: [6, 3, 0, 1, 2, 5, 6][step] };
  }

  const svg = stage.svg(W, H, 'A program of seven lines, the stack of its calls, the heap with the pictures it made, and a rail for the time');
  const g = svg.group(), arrows = Array.from({ length: 6 }, () => svg.arrow('bold')), top = svg.group();
  const BOX = (n) => [[214, 168], [290, 168], [214, 234], [290, 234]][n - 1];
  stage.drawn(() => {
    g.clear();
    top.clear();
    const { calls, kept, heap, line } = run();
    CODE(all).forEach((code, i) => {
      if (at && i === line) g.add('rect', { x: 2, y: 2 + i * 18, width: 236, height: 18, rx: 5, class: 'e area plain' });
      g.add('text', { x: 8, y: 16 + i * 18, style: MONO }, code);
    });
    g.add('text', { x: 72, y: 151, class: 'strong middle' }, 'Stack');
    g.add('text', { x: 282, y: 151, class: 'strong middle' }, 'Heap');
    g.add('path', { d: 'M8 160V294H136V160', class: 'bold' });
    g.add('rect', { x: 202, y: 158, width: 156, height: 136, rx: 8, class: 'bold' });
    [{ name: 'main', as: 'shelf' }, ...calls].forEach((c, i) => {
      const y = 252 - i * 42, color = i ? 'a' : 'f';
      g.add('rect', { x: 13, y, width: 118, height: 38, rx: 6, class: `${color} area${i === calls.length ? ' bold' : ''}` });
      g.add('text', { x: 20, y: y + 24, style: INK }, i ? `${c.name}(${c.n})` : 'main');
      g.add('text', { x: 124, y: y + 24, class: 'end', style: `${MONO}` }, c.as);
    });
    for (let n = 1; n <= ROUNDS; n++) {
      const [x, y] = BOX(n), here = heap.includes(n);
      g.add('rect', { x, y, width: 60, height: 54, rx: 6, class: here ? 'd area bold' : 'f dashed', style: here ? null : 'stroke-opacity:.6' });
      if (here) {
        g.add('path', { d: `M${x + 7} ${y + 46}l15 -19 10 11 7 -8 14 16Z`, class: 'd solid plain' });
        g.add('text', { x: x + 46, y: y + 20, class: 'middle strong', style: INK }, n);
      } else g.add('text', { x: x + 30, y: y + 32, class: 'middle' }, 'free');
    }
    const lines = [...kept.map((n) => [271, n, 'f bold']), ...calls.map((c, i) => [252 - (i + 1) * 42 + 19, c.holds, 'a bold'])].filter((l) => l[1]);
    arrows.forEach((a, k) => {
      if (!lines[k]) return a.show(false);
      const [y, n, c] = lines[k], [bx, by] = BOX(n);
      a.line.setAttribute('class', c);
      a.head.setAttribute('class', `${c} solid`);
      // To the second column the arrow goes through the gap between the rows.
      a.to(133, y, bx + (bx > 250 ? 6 : -2), bx > 250 ? by + 50 : by + 30, 10);
    });
    top.add('path', { d: `M${FROM} ${RAIL}H${TO}`, class: 'grid', style: 'stroke-width:6' });
    const x = FROM + (TO - FROM) * at / END;
    top.add('path', { d: `M${FROM} ${RAIL}H${x}`, class: 'e', style: 'stroke-width:6' });
    top.add('circle', { cx: x, cy: RAIL, r: 14, class: 'e halo' });
    top.add('circle', { cx: x, cy: RAIL, r: 8, class: 'e grip' });
  });
  const set = (v) => { at = limit(Math.round(v), 0, END); };
  stage.handle({
    at: () => [FROM + (TO - FROM) * at / END, RAIL], way: 'sideways', to: (x) => set((x - FROM) / (TO - FROM) * END),
    axes: [{ label: 'Steps of the program', min: 0, max: END, step: 1, get: () => at, set }],
  });
  stage.numbers(() => { const { calls, heap } = run(); return `Calls on the stack **${calls.length + 1}** | pictures on the heap **${heap.length}**`; });
  stage.choice({ label: 'What is kept', options: ['Keep the last', 'Keep all'], get: () => all, set: (v) => { if (v !== all) at = 0; all = v; } });
  const go = (a, v) => () => { [all, at] = [a, v]; stage.update(); };
  return {
    checks: { deep: () => !all && run().calls.length === 2 && run().calls[1].holds > 0, last: () => !all && at === END, leak: () => all === 1 && at === END },
    solve: { deep: go(0, 3), last: go(0, END), leak: go(1, END) },
  };
});
