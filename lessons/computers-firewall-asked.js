// A wall between a home and the internet that remembers who was asked from inside. A finger pulls packets across, from either side, and lets time pass.
visual('computers-firewall-asked', (stage) => {
  const KEPT = 30, NAMES = ['site', 'stranger'];
  const W = 360, H = 268, HOME = [52, 104], OUT = [[306, 50], [306, 158]], WALL = [166, 190], CALM = 'stroke:none;fill:var(--text)';
  // age: for each one outside, the seconds since a packet went either way, or null if nobody here has asked. last: what the last packet did.
  let age = [null, null], wait = 0, held = -1, pull = null, hit = false, last = null;
  const old = (i) => (age[i] === null ? null : age[i] + wait), noted = (i) => old(i) !== null && old(i) <= KEPT;
  const place = (i) => (held === i && pull ? pull : i < 0 ? HOME : i === 2 ? HOME : OUT[i]);
  /** A packet with one outside has gone through: the time starts again for this one. */
  function passed(i) { age = [0, 1].map((k) => (k === i ? 0 : old(k))); wait = 0; }
  const send = (i) => { passed(i); last = { who: i, out: true, ok: true }; };
  const come = (i) => { const ok = noted(i), late = !ok && age[i] !== null; if (ok) passed(i); last = { who: i, out: false, ok, late, site: noted(0) }; };
  /** The finger has let go of a packet. */
  function drop() {
    if (held === 2 && pull[0] > WALL[1]) send(pull[1] < 104 ? 0 : 1);
    else if (held >= 0 && held < 2 && (hit || pull[0] < WALL[0])) come(held);
    [held, pull, hit] = [-1, null, false];
  }
  const svg = stage.svg(W, H, 'A phone at home, a wall with a list, and outside a site and a stranger. Each has a packet to send');
  const g = svg.group();
  function packet(x, y, c, hot) {
    g.add('rect', { x: x - 15, y: y - 11, width: 30, height: 22, rx: 4, class: `${c} bold`, style: 'fill:var(--card)' });
    g.add('path', { d: `M${x - 13} ${y - 9}L${x} ${y + 2}L${x + 13} ${y - 9}`, class: `${c} bold` });
    if (hot) g.add('rect', { x: x - 21, y: y - 17, width: 42, height: 34, rx: 10, class: 'e halo' });
  }
  function draw() {
    if (!stage.held && held >= 0) drop();
    g.clear();
    g.add('rect', { x: 4, y: 4, width: WALL[0] - 4, height: 200, rx: 16, class: 'a area plain', style: 'fill-opacity:.1' });
    g.add('text', { x: 14, y: 24, class: 'strong' }, 'Home');
    g.add('text', { x: HOME[0], y: HOME[1] + 62, class: 'middle a strong' }, 'phone');
    g.add('rect', { x: HOME[0] - 30, y: HOME[1] - 44, width: 60, height: 88, rx: 11, class: 'a bold', style: 'fill:var(--card)' });
    OUT.forEach(([x, y], i) => {
      const c = i ? 'f' : 'b';
      g.add('rect', { x: x - 46, y: y - 28, width: 92, height: 56, rx: 12, class: `${c} area`, style: 'fill-opacity:.14' });
      g.add('text', { x, y: y + 44, class: `middle strong ${i ? '' : 'b'}` }, NAMES[i]);
    });
    // The wall, with a gap toward each one that is on the list.
    g.add('rect', { x: WALL[0], y: 4, width: WALL[1] - WALL[0], height: 200, class: 'f solid plain' });
    for (const [i, y] of [[0, 64], [1, 144]]) {
      if (!noted(i)) continue;
      g.add('rect', { x: WALL[0] - 1, y: y - 17, width: WALL[1] - WALL[0] + 2, height: 34, style: 'fill:var(--card);stroke:none' });
      for (const x of WALL) g.add('line', { x1: x, x2: x, y1: y - 15, y2: y + 15, class: 'd dashed bold' });
    }
    // What the last packet did.
    if (last && held < 0) {
      const c = last.ok ? 'd' : 'c', y = last.who ? 144 : 64, [ox, oy] = OUT[last.who], outside = [ox - 50, oy], inside = [HOME[0] + 34, HOME[1]];
      const a = g.arrow(`${c} bold`), [p, q] = last.out ? [inside, outside] : [outside, inside], mid = [last.out ? WALL[0] : WALL[1], y];
      g.add('path', { d: `M${p[0]} ${p[1]}L${mid[0]} ${mid[1]}${last.ok ? `L${last.out ? WALL[1] : WALL[0]} ${y}` : ''}`, class: `${c} bold` });
      if (last.ok) a.to(last.out ? WALL[1] : WALL[0], y, ...q);
      else {
        g.add('circle', { cx: WALL[1] + 3, cy: y, r: 11, class: 'c solid plain' });
        g.add('path', { d: `M${WALL[1] - 1} ${y - 4}l8 8m0 -8l-8 8`, style: 'stroke:var(--card);stroke-width:2.5' });
      }
    }
    // The list.
    g.add('rect', { x: 4, y: 214, width: 352, height: 50, rx: 12, class: 'd area', style: 'fill-opacity:.12' });
    g.add('text', { x: 16, y: 234, style: `${CALM};font-weight:600` }, 'The wall\'s list');
    const rows = [0, 1].filter((i) => age[i] !== null);
    g.add('text', { x: 16, y: 254, style: CALM }, rows.length ? '' : 'empty: nobody here has asked');
    // One entry stands below the heading, two stand at the right, one over the other.
    rows.forEach((i, k) => g.add('text', { x: rows.length > 1 ? 346 : 16, y: rows.length > 1 ? 234 + k * 20 : 254, class: rows.length > 1 ? 'end' : '', style: noted(i) ? CALM : 'stroke:none' },
      `phone and ${NAMES[i]}, ${noted(i) ? `${KEPT - old(i)} s left` : 'run out'}`));
    for (const i of [0, 1, 2]) packet(...place(i), i === 2 ? 'a' : i ? 'f' : 'b', true);
  }
  stage.drawn(draw);
  const go = (i, x, y) => {
    held = i;
    const through = i === 2 || noted(i);
    if (!through && x < WALL[1] + 20) { hit = true; x = WALL[1] + 20; }
    pull = [limit(x, 24, W - 24), limit(y, 24, 190)];
  };
  const packetOf = [['The site sends a packet to the phone', () => come(0)], ['The stranger sends a packet to the phone', () => come(1)], ['The phone sends a packet to the site', () => send(0)]];
  packetOf.forEach(([label, act], i) => stage.handle({
    at: () => place(i), to: (x, y) => go(i, x, y),
    axes: [{ label, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { held = -1; pull = null; if (v > 0.5) act(); }, say: () => 'waits' }],
  }));
  stage.slider({ label: 'Time since the last packet', color: 'e', min: 0, max: 60, step: 5, get: () => wait, set: (v) => { wait = v; }, say: (v) => `${v} s` });
  const rest = () => !stage.held && last && !last.out;
  return {
    checks: {
      none: () => rest() && last.who === 0 && !last.ok, answer: () => rest() && last.who === 0 && last.ok,
      stranger: () => rest() && last.who === 1 && !last.ok && last.site, late: () => rest() && last.who === 0 && last.late,
    },
    solve: {
      none: () => { age = [null, null]; come(0); stage.update(); }, answer: () => { send(0); come(0); stage.update(); },
      stranger: () => { age[1] = null; send(0); come(1); stage.update(); }, late: () => { send(0); wait = 40; come(0); stage.update(); },
    },
    film: {
      none: async (film) => { await film.move(OUT[0], [200, 70], 1); },
      answer: async (film) => { await film.move(HOME, [290, 60], 1); await film.move(OUT[0], [70, 104], 1); },
      stranger: async (film) => { await film.move(OUT[1], [200, 140], 1); },
      late: async (film) => { await film.set(3, 40); await film.move(OUT[0], [200, 70], 1); },
    },
  };
});
