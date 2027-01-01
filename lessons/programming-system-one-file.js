// A system from one description: a line is pulled out of the file, and in again. One computer is what the file says, the other what was done to it.
visual('programming-system-one-file', (stage) => {
  const W = 360, H = 330, TOP = 20, ROW = 60, LOW = 30, INK = 'stroke:none;fill:var(--text)';
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const LINES = { ssh: 'services.openssh.enable = true;', nginx: 'services.nginx.enable = true;', git: 'programs.git.enable = true;', end: '}' };
  // What a line brings, and what taking it away by hand leaves behind.
  const THINGS = [['ssh', 'sshd and port 22', 'port 22 is still open'], ['nginx', 'nginx and its user', 'a user for nginx'], ['git', 'git', '']];
  const HASH = { '': ['r5k1', 'f'], ssh: ['m2c9', 'b'], nginx: ['h8w3', 'c'], git: ['x6d7', 'e'], 'nginx,ssh': ['p4z2', 'd'], 'git,ssh': ['v9j5', 'b'], 'git,nginx': ['l3q6', 'c'], 'git,nginx,ssh': ['k7f4', 'a'] };
  let order = ['ssh', 'nginx', 'git', 'end'], held = null, last = 'nginx', steps = 3, was = false; // was: a line has been out of the file
  const on = (key) => order.indexOf(key) < order.indexOf('end');
  /** Where a line begins: each is as tall as a finger needs, the bracket is lower. */
  const rowY = (i, list = order) => list.slice(0, i).reduce((y, k) => y + tall(k), TOP), tall = (key) => (key === 'end' ? LOW : ROW);
  const moved = (key, to) => { const rest = order.filter((k) => k !== key); rest.splice(limit(to, 0, 3), 0, key); return rest; };
  /** The place among the lines that is nearest to y for this one. */
  const near = (key, y) => [0, 1, 2, 3].map((i) => [Math.abs(rowY(i, moved(key, i)) - y), i]).sort((a, b) => a[0] - b[0])[0][1];
  function move(key, to) {
    const before = on(key);
    order = moved(key, to);
    last = key;
    if (on(key) !== before) { steps++; if (before) was = true; }
  }
  const svg = stage.svg(W, H, 'The lines of a configuration file on top, and two computers below: one was set up by steps, the other from the file');
  stage.view.root.setAttribute('role', 'group');
  const under = svg.group(), over = svg.group();
  const text = (x, y, words, c = '', style = null) => under.add('text', { x, y, class: c, style }, words);
  function draw() {
    under.clear();
    over.clear();
    const end = order.indexOf('end');
    under.add('rect', { x: 6, y: 3, width: 300, height: rowY(end) + LOW - 5, rx: 10, class: 'e' });
    text(14, 17, '{', '', `${MONO};fill:var(--text)`);
    for (const key of [...order.filter((k) => k !== held?.key), ...(held ? [held.key] : [])]) {
      const i = order.indexOf(key), y = held?.key === key ? held.y : rowY(i);
      if (key === 'end') { over.add('text', { x: 14, y: y + 19, style: `${MONO};fill:var(--text)` }, '}'); continue; }
      const inFile = on(key);
      over.add('rect', { x: 24, y: y + 3, width: 272, height: ROW - 6, rx: 8, style: 'fill:var(--card);stroke:none' });
      over.add('rect', { x: 24, y: y + 3, width: 272, height: ROW - 6, rx: 8, class: held?.key === key ? 'e bold' : inFile ? 'e area plain' : 'f dashed' });
      over.add('text', { x: 54, y: y + 34, style: `${MONO};fill:var(--text)` }, LINES[key]);
      for (const k of [-4, 0, 4]) over.add('path', { d: `M34 ${y + ROW / 2 + k}H44`, class: 'e' });
      if (!inFile && held?.key !== key) text(352, y + 34, 'out', 'end');
    }
    const set = ['git', 'nginx', 'ssh'].filter(on), [hash, hue] = HASH[set.join()];
    ['By steps', 'From the file'].forEach((name, c) => {
      const x = c ? 184 : 6;
      under.add('rect', { x, y: 236, width: 170, height: 92, rx: 10, class: c ? 'd' : 'f' });
      text(x + 10, 255, name, 'strong');
      if (c) text(x + 160, 255, hash, `${hue === 'f' ? '' : hue} end`, `${MONO};font-weight:700${hue === 'f' ? ';fill:var(--text)' : ''}`);
      else text(x + 160, 255, `${steps} steps`, 'end');
      THINGS.forEach(([key, words, left], k) => {
        const y = 277 + k * 21, there = on(key), rest = !c && !there && left;
        if (!there && !rest) return;
        under.add('circle', { cx: x + 17, cy: y - 4, r: 4.5, class: rest ? 'c' : 'd solid plain' });
        text(x + 29, y, rest ? left : words, rest ? 'c' : '', rest ? 'font-weight:600' : INK);
      });
    });
    pad.setAttribute('aria-label', `The lines: ${order.map((k) => LINES[k]).join(' ')} What comes after the bracket is out of the file. Arrow keys choose a line, Shift and an arrow key move it.`);
  }
  // The finger's part: the lines. Beside them the page scrolls.
  const pad = document.createElement('div');
  pad.style.cssText = `position:absolute;touch-action:none;cursor:grab;border-radius:8px;left:0;width:${306 / W * 100}%;top:${TOP / H * 100}%;height:${(3 * ROW + LOW) / H * 100}%`;
  pad.tabIndex = 0;
  pad.setAttribute('role', 'group');
  stage.box.append(pad);
  pad.addEventListener('pointerdown', (e) => {
    if (held) return;
    const y = stage.place(e)[1], i = [1, 2, 3].filter((k) => y >= rowY(k)).length;
    if (order[i] === 'end') return;
    try { pad.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ }
    held = { key: order[i], y: rowY(i), grab: y - rowY(i), finger: e.pointerId };
    last = held.key;
    stage.held = true;
    stage.update();
  });
  pad.addEventListener('pointermove', (e) => {
    if (held?.finger !== e.pointerId) return;
    held.y = limit(stage.place(e)[1] - held.grab, TOP - 4, TOP + 2 * ROW + LOW + 4);
    move(held.key, near(held.key, held.y));
    stage.update();
  });
  for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => {
    if (held?.finger !== e.pointerId) return;
    held = null;
    stage.held = false;
    stage.update();
  });
  pad.addEventListener('keydown', (e) => {
    const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!by) return;
    e.preventDefault();
    if (e.shiftKey) move(last, order.indexOf(last) + by);
    else { const list = order.filter((k) => k !== 'end'); last = list[limit(list.indexOf(last) + by, 0, 2)]; }
    stage.update();
  });
  stage.drawn(draw);
  const set = (...keys) => () => { held = null; order = keys; was = true; steps = on('nginx') ? 5 : 4; stage.update(); };
  const pull = (film, key, to) => film.move([150, rowY(order.indexOf(key)) + ROW / 2], [150, rowY(to, moved(key, to)) + ROW / 2], 1.3);
  return {
    checks: { out: () => !held && !on('nginx'), back: () => !held && was && order[3] === 'end' && order.join() !== 'ssh,nginx,git,end' },
    solve: { out: set('ssh', 'git', 'end', 'nginx'), back: set('nginx', 'ssh', 'git', 'end') },
    film: {
      out: async (film) => { await pull(film, 'nginx', 3); await film.wait(0.5); },
      back: async (film) => { await pull(film, 'nginx', 0); await film.wait(0.4); },
    },
  };
});
