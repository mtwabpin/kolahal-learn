// Two threads add 1 to the same number. Time goes down the picture; the work of thread B is pulled up and down in it, and a lock can be switched on.
visual('programming-process-lost-update', (stage) => {
  const W = 360, H = 322, TOP = 28, SLOT = 29, A = 68, MEM = 180, B = 292, FIRST = 40, INK = 'stroke:none;fill:var(--text)';
  let start = 6, lock = 0; // start: when B begins, in steps from the top. A begins at 3

  // ---- What happens ----

  /** When each of the two reads, adds and writes, and what it has in its hands then. B is half a step off, so no two things happen at once. */
  function work() {
    let a = 3, b = start + 0.5;
    if (lock) { if (b < a) a = Math.max(a, start + 3); else b = Math.max(b, 5.5); }
    const at = [a, b], got = [0, 0], changes = [{ t: -0.5, value: FIRST, by: -1 }];
    const events = [0, 1].flatMap((i) => [0, 2].map((k) => ({ i, k, t: at[i] + k }))).sort((p, q) => p.t - q.t);
    for (const { i, k, t } of events) if (k) changes.push({ t, value: got[i] + 1, by: i }); else got[i] = changes.at(-1).value;
    return { at, got, changes, end: changes.at(-1).value };
  }

  // ---- The picture ----

  const Y = (t) => TOP + (t + 0.5) * SLOT, svg = stage.svg(W, H, 'Two threads at the sides, each reads a number, adds one and writes it. In the middle the number in the memory as time goes down');
  const g = svg.group(), arrows = [0, 1, 2, 3].map((k) => svg.arrow(k < 2 ? 'a bold' : 'b bold')), down = svg.arrow('f'), top = svg.group();
  stage.drawn(() => {
    g.clear();
    top.clear();
    const { at, got, changes, end } = work(), last = Y(9);
    g.add('text', { x: A, y: 16, class: 'a strong middle' }, 'Thread A');
    g.add('text', { x: MEM, y: 16, class: 'strong middle' }, 'Memory');
    g.add('text', { x: B, y: 16, class: 'b strong middle' }, 'Thread B');
    down.to(7, TOP + 2, 7, last, 9);
    changes.forEach(({ t, value, by }, k) => {
      const y = k ? Y(t) : TOP, to = changes[k + 1] ? Y(changes[k + 1].t) : last, c = by < 0 ? 'f' : 'ab'[by];
      g.add('rect', { x: MEM - 25, y, width: 50, height: to - y, class: `${c} area` });
      if (to - y > 16) g.add('text', { x: MEM, y: (y + to) / 2 + 6, class: 'middle', style: `${INK};font-size:17px;font-weight:600` }, value);
    });
    [A, B].forEach((x, i) => {
      const c = 'ab'[i], wanted = i ? start + 0.5 : 3, left = x - 46;
      if (at[i] > wanted) {
        g.add('rect', { x: left, y: Y(wanted) - 12, width: 92, height: (at[i] - wanted) * SLOT - 5, rx: 6, class: 'f dashed' });
        g.add('text', { x, y: Y(wanted) + 5, class: 'middle' }, 'waits');
      }
      if (lock) g.add('rect', { x: left - 5, y: Y(at[i]) - 17, width: 102, height: 2 * SLOT + 34, rx: 9, class: 'e bold' });
      [`read ${got[i]}`, `${got[i]} + 1`, `write ${got[i] + 1}`].forEach((words, k) => {
        g.add('rect', { x: left, y: Y(at[i] + k) - 12, width: 92, height: 24, rx: 6, class: `${c} area` });
        g.add('text', { x: i ? x - 6 : x, y: Y(at[i] + k) + 5, class: 'middle', style: INK }, words);
      });
      const near = i ? left : left + 92, far = i ? MEM + 25 : MEM - 25;
      arrows[i * 2].to(far, Y(at[i]), near, Y(at[i]), 9);
      arrows[i * 2 + 1].to(near, Y(at[i] + 2), far, Y(at[i] + 2), 9);
    });
    top.add('circle', { cx: B + 46, cy: Y(start + 1.5), r: 14, class: 'b halo' });
    top.add('circle', { cx: B + 46, cy: Y(start + 1.5), r: 8, class: 'b grip' });
    top.add('text', { x: MEM, y: 319, class: `strong middle ${end === FIRST + 2 ? 'd' : 'c'}` }, `in the end ${end}`);
  });
  const set = (v) => { start = limit(Math.round(v), 0, 6); };
  stage.handle({
    at: () => [B + 46, Y(start + 1.5)], way: 'upright', to: (x, y) => set((y - TOP) / SLOT - 2),
    axes: [{ label: 'When thread B begins', min: 0, max: 6, step: 1, get: () => start, set }],
  });
  stage.choice({ label: 'Lock', options: ['No lock', 'With a lock'], get: () => lock, set: (v) => { lock = v; } });
  const go = (s, l) => () => { [start, lock] = [s, l]; stage.update(); };
  return {
    checks: { lost: () => !lock && work().end === FIRST + 1, before: () => !lock && start === 0, lock: () => lock === 1 && (start === 3 || start === 4) },
    solve: { lost: go(4, 0), before: go(0, 0), lock: go(3, 1) },
  };
});
