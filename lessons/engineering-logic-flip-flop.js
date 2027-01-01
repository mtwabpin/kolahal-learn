// A circuit that remembers: two gates, each fed by the other's output. And two such latches in a row, which take in a new value only at the edge of a clock.
visual('engineering-logic-flip-flop', (stage) => {
  const nor = (a, b) => (a || b ? 0 : 1);
  /** Two NOR gates in a loop, worked out again and again until nothing changes. */
  function loop(s, r, q, p) { for (let i = 0; i < 6; i++) [q, p] = [nor(r, p), nor(s, q)]; return [q, p]; }
  /** A latch with a door: what is at d goes in only while it is open. */
  const door = (d, open, [q, p]) => loop(d && open, !d && open, q, p);
  let mode = 0, s = 0, r = 0, pair = [0, 1];
  let d = 0, clock = 0, first = [0, 1], second = [0, 1];
  const STEPS = 16, past = [[], []];
  function settle(write = true) {
    if (mode) { first = door(d, !clock, first); second = door(first[0], clock, second); } else pair = loop(s, r, ...pair);
    if (write) { past[mode].push(mode ? [d, clock, second[0]] : [s, r, pair[0]]); if (past[mode].length > STEPS) past[mode].shift(); }
  }
  // What happened before, so that there is something to see: one edge with D at 1, and one with D at 0.
  mode = 1;
  for (const [a, b] of [[0, 0], [1, 0], [1, 1], [1, 1], [1, 0], [0, 0], [0, 1], [0, 0]]) { [d, clock] = [a, b]; settle(); }
  mode = 0;
  for (const [a, b] of [[0, 0], [1, 0], [0, 0], [0, 0], [0, 1], [0, 0], [1, 0], [0, 0], [0, 1], [0, 0]]) { [s, r] = [a, b]; settle(); }

  const W = 360, H = 312, svg = stage.svg(W, H, 'A circuit that holds a bit, and below it the values of its wires over time'), shapes = svg.group();
  const wire = (path, on) => shapes.add('path', { d: path, class: on ? 'b heavy' : 'f' });
  const lamp = (x, y, on, color, name, side = -26) => {
    shapes.add('circle', { cx: x, cy: y, r: 16, class: `${color} ${on ? 'solid' : 'bold'}`, style: on ? '' : 'fill:var(--card)' });
    shapes.add('text', { x, y: y + 5, class: `middle strong ${on ? 'on' : ''}` }, on ? 1 : 0);
    shapes.add('text', { x, y: y + side, class: `middle strong ${color}` }, name);
  };
  const box = (x, y, w, h, title) => { shapes.add('rect', { x, y, width: w, height: h, rx: 10, class: 'e bold', style: 'fill:var(--card)' }); if (title) shapes.add('text', { x: x + w / 2, y: y + h / 2 + 5, class: 'middle strong' }, title); };
  stage.drawn(() => {
    shapes.clear();
    if (!mode) {
      const [q, p] = pair;
      wire('M32 40H150', r); wire('M32 128H150', s);
      wire('M214 50H322', q); wire('M214 118H322', p);
      // The two ways back, which cross.
      wire('M250 50V74L116 94V108H150', q); wire('M250 118V94L116 74V60H150', p);
      for (const [x, y, on] of [[250, 50, q], [250, 118, p]]) shapes.add('circle', { cx: x, cy: y, r: 4, class: `${on ? 'b' : 'f'} solid plain` });
      box(150, 28, 64, 44, 'NOR'); box(150, 96, 64, 44, 'NOR');
      lamp(30, 40, r, 'a', 'R'); lamp(30, 128, s, 'a', 'S');
      lamp(326, 50, q, 'd', 'Q'); lamp(326, 118, p, 'f', 'not Q', 33);
    } else {
      wire('M32 56H92', d); wire('M164 56H212', first[0]); wire('M284 56H322', second[0]);
      wire('M32 128H248V86M128 128V100', clock);
      box(92, 26, 72, 60, ''); box(212, 26, 72, 60, '');
      shapes.add('circle', { cx: 128, cy: 93, r: 6, class: 'e bold', style: 'fill:var(--card)' });
      [[128, first[0], !clock, 'first latch'], [248, second[0], clock, 'second latch']].forEach(([x, v, open, name]) => {
        shapes.add('text', { x, y: 16, class: 'middle' }, name);
        shapes.add('text', { x, y: 56, class: 'middle strong', style: 'font-size:22px' }, v);
        shapes.add('text', { x, y: 76, class: open ? 'middle d strong' : 'middle' }, open ? 'open' : 'closed');
      });
      lamp(30, 56, d, 'a', 'D'); lamp(30, 128, clock, 'c', 'Clock'); lamp(326, 56, second[0], 'd', 'Q');
    }
    // The timing diagram: each change is a step to the right.
    const list = past[mode], X = (i) => 46 + i * 19, names = mode ? ['D', 'Clock', 'Q'] : ['S', 'R', 'Q'];
    if (mode) list.forEach(([, c], i) => { if (i && c && !list[i - 1][1]) shapes.add('path', { d: `M${X(i)} 174V304`, class: 'c dashed' }); });
    names.forEach((n, k) => {
      const foot = 204 + k * 46, c = k === 2 ? 'd' : mode && k ? 'c' : 'a';
      shapes.add('text', { x: 40, y: foot - 7, class: `${c} strong end` }, n);
      let path = '';
      list.forEach((v, i) => { const y = foot - v[k] * 26; path += `${i ? 'L' : 'M'}${X(i)} ${y}H${X(i + 1)}`; });
      shapes.add('path', { d: path.replace(/H([\d.]+)L[\d.]+ /g, 'H$1V'), class: `${c} bold` });
    });
  });
  const flip = { S: () => { s = 1 - s; }, R: () => { r = 1 - r; }, D: () => { d = 1 - d; }, Clock: () => { clock = 1 - clock; } };
  const act = (name) => { flip[name](); settle(); };
  stage.tap((x, y) => {
    if (x > 64 || y > 156) return;
    act(mode ? (y < 92 ? 'D' : 'Clock') : (y < 84 ? 'R' : 'S'));
    stage.update();
  });
  stage.numbers(() => (mode ? `D ${d} | clock ${clock} | [d:Q = ${second[0]}]` : s && r ? 'Both at once: Q and not Q are both 0' : `S ${s} | R ${r} | [d:Q = ${pair[0]}], ${s ? 'set' : r ? 'reset' : 'held'}`));
  stage.choice({ label: 'The circuit', options: ['Latch', 'Flip-flop'], get: () => mode, set: (i) => { mode = i; which(); } });
  const keys = [['S', 'R'], ['D', 'Clock']].map((names) => stage.buttons(names.map((n) => [`Switch ${n}`, () => act(n)])));
  function which() { keys.forEach((k, i) => k.show(mode === i)); }
  which();
  const go = (m, names) => () => { mode = m; which(); for (const n of names()) act(n); stage.update(); };
  return {
    checks: { set: () => !mode && !s && !r && pair[0] === 1, edge: () => mode === 1 && second[0] === 1 && clock === 1, hold: () => mode === 1 && second[0] === 1 && clock === 1 && d === 0 },
    solve: { set: go(0, () => [...(r ? ['R'] : []), ...(s ? [] : ['S']), 'S']), edge: go(1, () => [...(clock ? ['Clock'] : []), ...(d ? [] : ['D']), 'Clock']), hold: go(1, () => (d ? ['D'] : [])) },
    film: {
      set: async (film) => { await film.press('Switch S', 0.8); await film.press('Switch S', 0.6); },
      edge: async (film) => { await film.set(0, 1); await film.press('Switch D', 0.7); await film.press('Switch Clock', 0.6); },
      hold: async (film) => { await film.press('Switch D', 0.6); },
    },
  };
});
