// Core A writes x and then ready. Time goes down. When each of the two arrives at core B is pulled, and B reads x as soon as it sees ready.
visual('computers-memory-two-see', (stage) => {
  const W = 360, H = 326, TOP = 58, U = 27, END = 9.4, A = 52, XL = 184, RL = 246, B = 318, WX = 1, WR = 2, LAST_X = 7.5, LAST_R = 8, INK = 'stroke:none;fill:var(--text)';
  let x = 2, ready = 4, order = 0, wrong = null; // when x and ready arrive at core B, and when x did as B last read it too soon

  // ---- What happens ----

  const sees = () => (order ? Math.max(ready, x + 0.5) : ready); // in order, ready never arrives before x
  /** B looks at ready once in each step. When it is 1, it reads x half a step later. */
  function work() {
    const at = sees(), found = Math.ceil(at - 0.5) + 0.5, read = found + 0.5;
    return { found, read, got: x <= read ? 42 : 0 };
  }

  // ---- The picture ----

  const Y = (t) => TOP + t * U, svg = stage.svg(W, H, 'Two cores. Time goes down. Core A writes x and then ready. In the middle what core B sees of both, and at the right what B does');
  const g = svg.group(), arrows = ['a bold', 'b bold'].map((c) => svg.arrow(c)), down = svg.arrow('f'), top = svg.group();
  const box = (to, cx, y, wide, words, c, bold) => { to.add('rect', { x: cx - wide / 2, y: y - 12, width: wide, height: 24, rx: 6, class: `${c} area${bold ? ' bold' : ''}` }); to.add('text', { x: cx, y: y + 5, class: `middle${bold ? ' strong' : ''}`, style: INK }, words); };
  stage.drawn(() => {
    g.clear();
    top.clear();
    const { found, read, got } = work(), r = sees(), good = got === 42;
    if (!good) wrong = x;
    g.add('text', { x: A, y: 16, class: 'strong middle' }, 'Core A');
    g.add('text', { x: (XL + RL) / 2, y: 16, class: 'middle' }, 'what B sees');
    g.add('text', { x: B, y: 16, class: 'strong middle' }, 'Core B');
    g.add('text', { x: XL, y: 40, class: 'a strong middle' }, 'x');
    g.add('text', { x: RL, y: 40, class: 'b strong middle' }, 'ready');
    down.to(6, TOP - 6, 6, Y(END), 9);
    [[XL, x, 'a', '42'], [RL, r, 'b', '1']].forEach(([cx, t, c, value]) => {
      g.add('rect', { x: cx - 14, y: TOP - 10, width: 28, height: Y(t) - TOP + 10, class: 'f' });
      g.add('rect', { x: cx - 14, y: Y(t), width: 28, height: Y(END) - Y(t), class: `${c} area` });
      g.add('text', { x: cx, y: TOP + 6, class: 'middle' }, '0');
      g.add('text', { x: cx, y: Y(END) - 7, class: 'middle strong', style: INK }, value);
    });
    box(g, A + 2, Y(WX), 76, 'x = 42', 'a');
    box(g, A + 2, Y(WR), 76, 'ready = 1', 'b');
    arrows[0].to(A + 41, Y(WX), XL - 15, Y(x), 9);
    arrows[1].to(A + 41, Y(WR), RL - 15, Y(r), 9);
    for (let t = 0.5; t < found; t++) {
      g.add('path', { d: `M${RL + 16} ${Y(t)}H${B - 22}`, class: 'f', style: 'stroke-opacity:.6' });
      g.add('text', { x: B, y: Y(t) + 5, class: 'middle' }, 'not yet');
    }
    g.add('path', { d: `M${RL + 16} ${Y(found)}H${B - 32}`, class: 'b bold' });
    g.add('text', { x: B, y: Y(found) + 1, class: 'b middle strong' }, 'ready');
    box(g, B, Y(read) + 6, 68, `x is ${got}`, good ? 'd' : 'c', true);
    [[XL, x, 'a'], [RL, r, 'b']].forEach(([cx, t, c]) => {
      top.add('circle', { cx, cy: Y(t), r: 14, class: `${c} halo` });
      top.add('circle', { cx, cy: Y(t), r: 8, class: `${c} grip` });
    });
  });

  // ---- What can be moved ----

  const half = (v) => Math.round(v * 2) / 2, setX = (v) => { x = limit(half(v), 1.5, LAST_X); }, setR = (v) => { ready = limit(half(v), 2.5, LAST_R); };
  // In order, x pushes ready before it, and ready stays there when x goes back.
  const push = () => { if (order) ready = sees(); };
  stage.handle({
    at: () => [XL, Y(x)], way: 'upright', to: (_, y) => { setX((y - TOP) / U); push(); },
    axes: [{ label: 'When x arrives at core B', min: 1.5, max: LAST_X, step: 0.5, get: () => x, set: (v) => { setX(v); push(); } }],
  });
  stage.handle({
    at: () => [RL, Y(sees())], way: 'upright', to: (_, y) => { setR((y - TOP) / U); push(); },
    axes: [{ label: 'When ready arrives at core B', min: 2.5, max: LAST_R, step: 0.5, get: sees, set: (v) => { setR(v); push(); } }],
  });
  stage.choice({ label: 'Order of the two writes', options: ['Any order', 'In order'], get: () => order, set: (v) => { order = v; push(); } });
  const go = (a, b, o) => () => { [x, ready, order] = [a, b, o]; stage.update(); };
  return {
    checks: { early: () => !order && work().got === 0, luck: () => !order && wrong !== null && x >= wrong && work().got === 42, order: () => order === 1 && x === LAST_X },
    solve: { early: go(6, 4, 0), luck: () => { go(6, 4, 0)(); go(6, 7, 0)(); }, order: go(LAST_X, LAST_R, 1) },
    film: {
      early: async (film) => { await film.set(0, 6.5); await film.wait(0.6); },
      luck: async (film) => { await film.set(1, 7); await film.wait(0.6); },
      order: async (film) => { await film.press('In order', 0.4); await film.set(0, 3); await film.set(0, LAST_X); await film.wait(0.5); },
    },
  };
});
