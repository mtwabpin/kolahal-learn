// A router's lines as shelves, the longest on top. A packet falls on the first one under it, which is the longest that fits. A finger moves the packet, and one shelf.
visual('computers-addresses-longest-match', (stage) => {
  const START = [20, 96]; // the third number of the address, and where the shelf for the tunnel begins
  let [at, tunnel] = START;
  // Lines for 10.20.x.0: where each begins, and how many of its bits count. Its width follows from that.
  const routes = () => [
    { to: 'tunnel', color: 'c', from: tunnel, bits: 20 }, { to: 'lab', color: 'd', from: 64, bits: 18 },
    { to: 'office', color: 'b', from: 0, bits: 17 }, { to: 'provider', color: 'a', from: 0, bits: 0 },
  ];
  const wide = (r) => (r.bits < 16 ? 256 : 2 ** (24 - r.bits));
  /** Compared bit by bit: the first `bits` bits of both are the same. */
  const fits = (r) => r.bits < 16 || (at >> (24 - r.bits)) === (r.from >> (24 - r.bits));
  const best = () => routes().filter(fits).reduce((a, b) => (b.bits > a.bits ? b : a));
  const line = (r) => (r.bits ? `10.20.${r.from}.0/${r.bits}` : '0.0.0.0/0');

  const W = 360, H = 318, L = 20, R = 340, X = (v) => L + v / 256 * (R - L), Y = [92, 160, 217, 274], TOP = 36, GRIP = 118;
  const svg = stage.svg(W, H, 'Four lines of a router\'s table as shelves over a row of addresses, and a packet that falls on one of them');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const all = routes(), x = X(at + 0.5), win = all.find((r) => r.to === best().to);
    const level = all.indexOf(win);
    // The way down: to the shelf that catches it, and where it would have landed without that one.
    shapes.add('path', { d: `M${x} ${TOP + 12}V${Y[level] - 14}`, class: 'e bold' });
    shapes.add('path', { d: `M${x - 5} ${Y[level] - 20}l5 7l5 -7`, class: 'e bold' });
    all.forEach((r, k) => {
      const a = X(r.from), b = X(r.from + wide(r)), on = r === win, y = Y[k];
      const full = !r.bits;
      shapes.add('rect', { x: full ? 2 : a, y: y - 7, width: full ? W - 4 : b - a, height: 14, rx: 5, class: `${r.color} ${on ? 'solid' : 'area'} bold`, style: on ? '' : `fill-opacity:${fits(r) ? 0.35 : 0.14}` });
      // Its words stand beside the shelf, or under a wide one, and never where the packet falls.
      const beside = k === 0, WORDS = 96, room = b + 12 + WORDS < W;
      let left = false, tx = full ? 4 : a + 2;
      if (beside) {
        const hit = (from) => level > 0 && x > from - 8 && x < from + WORDS + 8;
        if (room && !hit(b + 12)) tx = b + 12;
        else if (a - 12 > WORDS && !hit(a - 12 - WORDS)) [left, tx] = [true, a - 12];
        else if (room) tx = Math.max(b + 12, x + 10);
        else [left, tx] = [true, Math.min(a - 12, x - 10)];
      } else if (!full && x > b) [left, tx] = [true, b - 2];
      const ty = beside ? y + 5 : y + 24;
      shapes.add('text', { x: tx, y: ty, class: `${left ? 'end ' : ''}${r.color}`, style: on ? 'font-weight:700' : '' }, beside ? line(r) : `${line(r)} to the ${r.to}`);
      if (beside) shapes.add('text', { x: tx, y: ty + 17, class: `${left ? 'end ' : ''}${r.color}`, style: on ? 'font-weight:700' : '' }, `to the ${r.to}`);
    });
    shapes.add('text', { x: limit(x, 60, 300), y: 12, class: 'middle e strong' }, `10.20.${at}.7`);
    shapes.add('circle', { cx: x, cy: TOP, r: 14, class: 'e halo' });
    shapes.add('rect', { x: x - 9, y: TOP - 7, width: 18, height: 14, rx: 3, class: 'e grip' });
    const mid = X(tunnel + 8);
    shapes.add('path', { d: `M${mid} ${Y[0] + 7}V${GRIP}`, class: 'c bold' });
    shapes.add('circle', { cx: mid, cy: GRIP, r: 14, class: 'c halo' });
    shapes.add('circle', { cx: mid, cy: GRIP, r: 8, class: 'c grip' });
  }
  stage.drawn(draw);
  const setAt = (v) => { at = limit(Math.floor(v), 0, 255); }, setTunnel = (v) => { tunnel = limit(Math.round(v / 16) * 16, 0, 240); };
  stage.handle({ at: () => [X(at + 0.5), TOP], way: 'sideways', to: (x) => setAt((x - L) / (R - L) * 256), axes: [{ label: 'The third number of the packet\'s address', min: 0, max: 255, step: 1, get: () => at, set: setAt, say: (v) => `10.20.${v}.7` }] });
  stage.handle({ at: () => [X(tunnel + 8), GRIP], way: 'sideways', to: (x) => setTunnel((x - L) / (R - L) * 256 - 8), axes: [{ label: 'Where the block for the tunnel begins', min: 0, max: 240, step: 16, get: () => tunnel, set: setTunnel, say: (v) => `10.20.${v}.0` }] });
  stage.numbers(() => { const list = routes().filter(fits), win = best(); return `**${list.length}** of 4 lines fit | the longest, /${win.bits}, sends it to the [${win.color}:${win.to}]`; });
  const put = (p, t) => () => { [at, tunnel] = [p, t]; stage.update(); };
  const goes = (to) => () => !stage.held && best().to === to;
  return {
    checks: { lab: goes('lab'), tunnel: goes('tunnel'), rest: () => !stage.held && best().to === 'provider' },
    solve: { lab: put(80, 96), tunnel: put(80, 80), rest: put(170, 80) },
  };
});
