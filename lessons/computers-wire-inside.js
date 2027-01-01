// A computer, cut open: two containers and two bridges in it, and virtual cables whose plugs a finger pulls. Who hears a question for all follows from the plugs alone.
visual('computers-wire-inside', (stage) => {
  // Each plug: whose cable it is, where it hangs loose, and the bridges it reaches with the place of the port.
  const PLUGS = [
    { of: 'web', name: 'first cable of web', from: [148, 72], loose: [136, 98], ports: { left: [140, 152] } },
    { of: 'web', name: 'second cable of web', from: [192, 72], loose: [214, 92], ports: { right: [262, 152] } },
    { of: 'db', name: 'cable of db', from: [310, 72], loose: [322, 98], ports: { left: [200, 152], right: [322, 152] } },
    { of: 'card', name: 'cable of the network card', from: [88, 226], loose: [122, 230], ports: { left: [170, 208] } },
  ];
  let at = [null, null, null, null], pull = null, who = 0; // at: the bridge that each plug is in, or null. pull: { i, at } while a finger holds one
  const ASKS = ['phone', 'web', 'db'];
  /** Whom a question for all reaches from [who]: a bridge passes it on to all its ports. Web gets it, but doesn't pass it on from one of its cables to the other. */
  function reach(from) {
    const mine = from === 'phone' ? 'card' : from, hot = new Set(PLUGS.filter((p, i) => p.of === mine && at[i]).map((p) => at[PLUGS.indexOf(p)])), got = new Set();
    PLUGS.forEach((p, i) => { if (hot.has(at[i]) && p.of !== mine) got.add(p.of === 'card' ? 'phone' : p.of); });
    return { hot, got };
  }
  const hears = (a, b) => reach(a).got.has(b);
  const svg = stage.svg(360, 262, 'A computer with two containers, two bridges and a network card, and a phone outside'), shapes = svg.group(), plugs = svg.group();
  function draw() {
    if (pull && !stage.held) {
      const { i, at: [x, y] } = pull, list = Object.entries(PLUGS[i].ports).map(([b, q]) => [b, Math.hypot(q[0] - x, q[1] - y)]).sort((a, b) => a[1] - b[1]);
      const [px, py] = PLUGS[i].loose, far = Math.hypot(px - x, py - y);
      at[i] = list[0][1] < 44 && list[0][1] < far ? list[0][0] : null;
      pull = null;
    }
    shapes.clear(); plugs.clear();
    const { hot, got } = reach(ASKS[who]), c = (name) => (ASKS[who] === name ? 'b' : got.has(name) ? 'd' : 'f'), outside = ASKS[who] === 'phone' || got.has('phone');
    // The computer.
    shapes.add('rect', { x: 88, y: 4, width: 268, height: 250, rx: 16, class: 'f bold', style: 'fill:none' });
    shapes.add('text', { x: 346, y: 245, class: 'end' }, 'one computer');
    // Outside: the phone, the switch of the house, and the real cable to the network card.
    shapes.add('path', { d: 'M36 152V226H88', class: `${outside ? 'b' : 'f'} heavy` });
    shapes.add('rect', { x: 20, y: 92, width: 32, height: 58, rx: 7, class: `${c('phone')} bold`, style: 'fill:var(--card)' });
    shapes.add('rect', { x: 20, y: 92, width: 32, height: 58, rx: 7, class: `${c('phone')} area plain` });
    shapes.add('text', { x: 36, y: 84, class: `middle ${c('phone') === 'f' ? '' : c('phone')}` }, 'phone');
    shapes.add('rect', { x: 12, y: 212, width: 48, height: 28, rx: 6, class: 'f bold', style: 'fill:var(--card)' });
    shapes.add('text', { x: 36, y: 231, class: 'middle', style: 'stroke:none' }, 'switch');
    for (const [name, x, w] of [['web', 170, 84], ['db', 310, 60]]) {
      shapes.add('rect', { x: x - w / 2, y: 30, width: w, height: 40, rx: 9, class: `${c(name)} bold`, style: 'fill:var(--card)' });
      shapes.add('rect', { x: x - w / 2, y: 30, width: w, height: 40, rx: 9, class: `${c(name)} area plain` });
      shapes.add('text', { x, y: 55, class: `middle strong ${c(name) === 'f' ? '' : c(name)}`, style: 'stroke:none' }, name);
    }
    shapes.add('text', { x: 240, y: 22, class: 'middle' }, 'containers');
    for (const [b, x] of [['left', 108], ['right', 238]]) {
      const lit = hot.has(b);
      shapes.add('rect', { x, y: 152, width: 110, height: 50, rx: 10, class: `${lit ? 'b' : 'f'} bold`, style: 'fill:var(--card)' });
      if (lit) shapes.add('rect', { x, y: 152, width: 110, height: 50, rx: 10, class: 'b area plain' });
      shapes.add('text', { x: x + 55, y: 185, class: `middle ${lit ? 'b' : ''}`, style: 'stroke:none' }, b === 'left' ? 'bridge 1' : 'bridge 2');
    }
    shapes.add('rect', { x: 78, y: 210, width: 20, height: 32, rx: 4, class: `${outside ? 'b' : 'f'} bold`, style: 'fill:var(--card)' });
    // Empty ports, then the cables with their plugs.
    PLUGS.forEach((p, i) => Object.entries(p.ports).forEach(([b, [x, y]]) => { if (at[i] !== b) plugs.add('rect', { x: x - 7, y: y - 5, width: 14, height: 10, rx: 2, class: 'f', style: 'fill:var(--card)' }); }));
    PLUGS.forEach((p, i) => {
      const [x, y] = place(i), [a, b] = p.from, on = at[i] && hot.has(at[i]) && pull?.i !== i, side = p.of === 'card';
      plugs.add('path', { d: side ? `M${a + 10} ${b}C${a + 40} ${b} ${x} ${y + 24} ${x} ${y}` : `M${a} ${b - 2}C${a} ${b + 24} ${x} ${y - 24} ${x} ${y}`, class: `${on ? 'b' : 'e'} bold` });
      plugs.add('circle', { cx: x, cy: y, r: 14, class: `${on ? 'b' : 'e'} halo` });
      plugs.add('rect', { x: x - 7, y: y - 8, width: 14, height: 16, rx: 4, class: `${on ? 'b' : 'e'} grip` });
    });
  }
  const place = (i) => (pull?.i === i ? pull.at : at[i] ? PLUGS[i].ports[at[i]] : PLUGS[i].loose);
  stage.drawn(draw);
  PLUGS.forEach((p, i) => {
    const all = [null, ...Object.keys(p.ports)];
    stage.handle({
      at: () => place(i), to: (x, y) => { pull = { i, at: [limit(x, 104, 346), limit(y, 84, 240)] }; },
      axes: [{ label: `The ${p.name}`, min: 0, max: all.length - 1, step: 1, get: () => all.indexOf(at[i]), set: (v) => { at[i] = all[v]; }, say: (v) => (v ? `in bridge ${all[v] === 'left' ? 1 : 2}` : 'loose') }],
    });
  });
  stage.numbers(() => { const { got } = reach(ASKS[who]), list = [...got].sort().reverse(); return `[b:${ASKS[who]} asks all] | ${list.length ? `[d:heard by ${list.join(' and ')}]` : 'nobody hears it'}`; });
  stage.choice({ label: 'Who asks', options: ['phone asks', 'web asks', 'db asks'], get: () => who, set: (v) => { who = v; } });
  const put = (w, ...list) => () => { at = list; who = w; pull = null; stage.update(); };
  const plug = async (film, i, b) => { await film.move(place(i), PLUGS[i].ports[b], 0.9); await film.wait(0.2); };
  return {
    checks: {
      pair: () => !stage.held && hears('web', 'db') && !hears('phone', 'web') && !hears('phone', 'db'), phone: () => !stage.held && hears('phone', 'web'),
      shield: () => !stage.held && hears('phone', 'web') && hears('web', 'db') && !hears('phone', 'db'),
    },
    solve: { pair: put(1, null, 'right', 'right', null), phone: put(0, 'left', null, 'left', 'left'), shield: put(0, 'left', 'right', 'right', 'left') },
    film: {
      pair: async (film) => { await film.press('web asks', 0.2); await plug(film, 0, 'left'); await plug(film, 2, 'left'); await film.wait(0.5); },
      phone: async (film) => { await film.press('phone asks', 0.2); await plug(film, 3, 'left'); await film.wait(0.7); },
      shield: async (film) => { if (who) await film.press('phone asks', 0.2); for (const [i, b] of [[0, 'left'], [3, 'left'], [2, 'right'], [1, 'right']]) if (at[i] !== b) await plug(film, i, b); await film.wait(0.8); },
    },
  };
});
