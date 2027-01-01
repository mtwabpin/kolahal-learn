// One arrow switches: an update puts a generation beside the others and moves the arrow, and a finger pulls it back.
visual('programming-system-generations', (stage) => {
  const W = 360, H = 326, INK = 'stroke:none;fill:var(--text)', TALL = 74, GAP = 82, X = 162;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:12px';
  const LINUX = [['g6m3', 'a', 'linux 6.12'], ['z1v8', 'c', 'linux 6.18']], FOX = [['d4s8', 'b', 'firefox 160'], ['n9x1', 'd', 'firefox 161'], ['y3r7', 'e', 'firefox 162']];
  // The one with the other Linux shows nothing on this screen.
  const GENS = [[41, 0, 0], [42, 0, 1], [43, 1, 2], [44, 0, 2]];
  let count, at, pull = null; // count: how many generations there are. at: the one in use. pull: the arrow's end under a finger
  const start = () => { [count, at] = [2, 1]; };
  start();
  const bad = () => GENS[at][1] === 1;
  const Y = (i) => 4 + i * GAP + TALL / 2, near = (y) => limit(Math.round((y - 4 - TALL / 2) / GAP), 0, count - 1);
  const svg = stage.svg(W, H, 'A computer with a screen, and an arrow from the name system to one of its generations');
  const g = svg.group(), arrow = svg.arrow('e bold'), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function draw() {
    if (pull !== null && !stage.held) { at = near(pull); pull = null; }
    g.clear();
    over.clear();
    GENS.forEach(([n, l, f], i) => {
      const y = 4 + i * GAP, live = i === at;
      if (i >= count) { g.add('rect', { x: X, y, width: 192, height: TALL, rx: 10, class: 'f dashed' }); return; }
      g.add('rect', { x: X, y, width: 192, height: TALL, rx: 10, class: live ? 'e area bold' : 'f' });
      text(X + 12, y + 31, n, 'strong', live ? INK : null);
      [LINUX[l], FOX[f]].forEach(([hash, hue, name], k) => {
        const by = y + 7 + k * 31;
        g.add('rect', { x: X + 48, y: by, width: 138, height: 28, rx: 10, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x: X + 48, y: by, width: 138, height: 28, rx: 10, class: `${hue} area` });
        text(X + 56, by + 18, hash, hue, `${MONO};font-weight:700`);
        text(X + 91, by + 19, name, '', INK);
      });
      if (live) text(X + 9, y + 54, 'in use', 'e', 'font-size:11px;font-weight:600;fill:var(--text);stroke:none');
    });
    // The computer.
    g.add('rect', { x: 8, y: 16, width: 104, height: 70, rx: 8, class: 'f bold', style: bad() ? 'fill:#000' : null });
    g.add('path', { d: 'M60 87V98M40 99H80', class: 'f bold' });
    if (!bad()) {
      g.add('path', { d: 'M14 78L42 46L60 66L76 52L106 78Z', class: 'd area plain' });
      g.add('circle', { cx: 86, cy: 36, r: 8, class: 'b solid plain' });
    }
    text(60, 120, bad() ? 'black screen' : 'works', `middle ${bad() ? 'c' : 'd'}`, 'font-weight:600');
    g.add('rect', { x: 8, y: 166, width: 92, height: 34, rx: 8, class: 'e area' });
    text(54, 188, 'system', 'middle', INK);
    text(54, 218, 'a link', 'middle');
    const y = pull ?? Y(at);
    arrow.to(100, 183, X - 3, y);
    const [hx, hy] = [132, 183 + (y - 183) * 32 / (X - 103)];
    over.add('circle', { cx: hx, cy: hy, r: 13, class: 'e halo' });
    over.add('circle', { cx: hx, cy: hy, r: 7, class: 'e grip' });
  }
  const grip = () => [132, 183 + ((pull ?? Y(at)) - 183) * 32 / (X - 103)];
  const full = (y) => 183 + (y - 183) * (X - 103) / 32;
  stage.drawn(draw);
  stage.handle({
    way: 'upright', at: grip, to: (x, y) => { pull = limit(full(y), 20, Y(count - 1) + 16); },
    axes: [{ label: 'The generation in use', min: 0, max: 3, step: 1, get: () => at, set: (v) => { at = limit(v, 0, count - 1); }, say: (v) => `generation ${GENS[v][0]}` }],
  });
  stage.buttons([[() => (count < 4 ? 'Update' : 'Start again'), () => { if (count < 4) { count++; at = count - 1; } else start(); }]]);
  const go = (c, a) => () => { pull = null; [count, at] = [c, a]; stage.update(); };
  return {
    checks: { update: () => pull === null && count === 3 && at === 2, back: () => pull === null && count === 3 && at < 2, again: () => pull === null && count === 4 && at === 3 },
    solve: { update: go(3, 2), back: go(3, 1), again: go(4, 3) },
    film: {
      update: (film) => film.press('Update', 0.9),
      back: async (film) => { const from = grip(); await film.move(from, [132, 183 + (Y(1) - 183) * 32 / (X - 103)], 1.3); await film.wait(0.4); },
      again: (film) => film.press('Update', 0.9),
    },
  };
});
