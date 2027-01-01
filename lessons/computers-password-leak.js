// Six accounts of one person. A finger brings the leak to one of them, and everything that opens with it turns red: the same password elsewhere, and by the email all others.
visual('computers-password-leak', (stage) => {
  const AT = [{ name: 'Forum', x: 58, y: 78 }, { name: 'Shop', x: 180, y: 78 }, { name: 'Photos', x: 302, y: 78 }, { name: 'Email', x: 180, y: 184, mail: true }, { name: 'School', x: 96, y: 286 }, { name: 'Music', x: 264, y: 286 }];
  const FIRST = [1, 1, 2, 1, 2, 3], WIDE = 100, HIGH = 44, MAIL = 3, HOME = [32, 184];
  let keys = [...FIRST], leak = -1, second = 0, finger = null;
  /** What is open when the password of account [from] is known: 'same' for the same password, 'reset' for what the email opens. */
  function spread(from) {
    const open = AT.map(() => null);
    if (from < 0) return open;
    keys.forEach((k, i) => { if (k === keys[from] && !(i === MAIL && second)) open[i] = 'same'; });
    if (open[MAIL]) open.forEach((o, i) => { if (!o) open[i] = 'reset'; });
    return open;
  }
  const count = (from) => spread(from).filter(Boolean).length, place = (i) => (i < 0 ? HOME : i === MAIL ? [AT[i].x - WIDE / 2 - 24, AT[i].y] : [AT[i].x, AT[i].y - HIGH / 2 - 17]);
  const svg = stage.svg(360, 314, 'Six accounts with their passwords, and a drop that stands for a stolen password');
  const wires = svg.group(), resets = AT.map(() => svg.arrow('c bold')), boxes = svg.group(), drop = svg.group();

  stage.drawn(() => {
    if (!stage.held) finger = null;
    const open = spread(leak);
    wires.clear();
    boxes.clear();
    AT.forEach((a, i) => {
      // From the edge of the email to the edge of the other.
      const m = AT[MAIL], dx = a.x - m.x, up = a.y < m.y ? -1 : 1;
      if (i !== MAIL) {
        const from = [m.x + dx * 0.33, m.y + up * (HIGH / 2 + 4)], to = [a.x - dx * 0.25, a.y - up * (HIGH / 2 + 5)], lit = open[i] === 'reset' && open[MAIL];
        resets[i].show(false);
        if (lit) resets[i].to(...from, ...to); else wires.add('path', { d: `M${from.join(' ')}L${to.join(' ')}`, class: 'f dashed' });
      }
      const c = open[i] ? 'c' : 'd', safe = leak >= 0 && !open[i];
      boxes.add('rect', { x: a.x - WIDE / 2, y: a.y - HIGH / 2, width: WIDE, height: HIGH, rx: 12, style: 'fill:var(--card);stroke:none' });
      boxes.add('rect', { x: a.x - WIDE / 2, y: a.y - HIGH / 2, width: WIDE, height: HIGH, rx: 12, class: leak < 0 ? 'f' : `${c} area bold`, style: safe ? 'fill-opacity:.1' : null });
      boxes.add('text', { x: a.x, y: a.y - 4, class: 'middle strong', style: 'stroke:none;fill:var(--text)' }, a.name);
      boxes.add('text', { x: a.x, y: a.y + 14, class: 'middle', style: 'stroke:none;fill:var(--text)' }, i === MAIL && second ? `${keys[i]} + second step` : `password ${keys[i]}`);
    });
    drop.clear();
    const [x, y] = finger ?? place(leak);
    drop.add('circle', { cx: x, cy: y, r: 14, class: 'c halo', style: 'fill:var(--card)' });
    drop.add('path', { d: `M${x} ${y - 11}C${x + 3} ${y - 5} ${x + 8} ${y - 1} ${x + 8} ${y + 3}A8 8 0 0 1 ${x - 8} ${y + 3}C${x - 8} ${y - 1} ${x - 3} ${y - 5} ${x} ${y - 11}Z`, class: 'c solid plain' });
    if (leak < 0 && !finger) drop.add('text', { x: x - 20, y: y + 31, class: 'c', style: 'font-weight:600' }, 'leak');
  });
  const near = (x, y) => { let best = -1, far = Math.hypot(x - HOME[0], y - HOME[1]); AT.forEach((a, i) => { const [px, py] = place(i), d = Math.min(Math.hypot(px - x, py - y), Math.hypot(a.x - x, a.y - y)); if (d < far) [best, far] = [i, d]; }); return best; };
  stage.handle({
    at: () => finger ?? place(leak), to: (x, y) => { finger = [limit(x, 16, 344), limit(y, 16, 300)]; leak = near(...finger); },
    axes: [{ label: 'The leak is at', min: -1, max: 5, step: 1, get: () => leak, set: (v) => { finger = null; leak = Math.round(v); }, say: (v) => (v < 0 ? 'no account' : AT[v].name) }],
  });
  const fresh = (i) => { let k = 1; while (keys.includes(k)) k++; keys[i] = k; };
  const hit = (x, y) => AT.findIndex((a) => Math.abs(a.x - x) < WIDE / 2 + 2 && Math.abs(a.y - y) < HIGH / 2 + 4);
  stage.tap((x, y) => { const i = hit(x, y); if (i >= 0) { fresh(i); stage.update(); } });
  stage.numbers(() => {
    const n = count(leak);
    return leak < 0 ? 'nothing is stolen yet' : n ? `stolen at: ${AT[leak].name} | [c:open]: **${n} of 6**` : `stolen at: ${AT[leak].name} | known, but **nothing opens**`;
  });
  stage.choice({ label: 'The email', options: ['Email: 1 step', 'Email: 2 steps'], get: () => second, set: (i) => { second = i; } });
  // For a keyboard too: a tap on the drawing has no key.
  stage.buttons([['Change a shared one', () => { const i = keys.findIndex((k, j) => keys.indexOf(k) < j); if (i >= 0) fresh(i); }], ['As before', () => { keys = [...FIRST]; }]]);
  const apart = () => AT.every((_, i) => i === MAIL || (keys.filter((k) => k === keys[i]).length === 1)), free = () => !stage.held;
  const tap = (film, i) => film.tap(AT[i].x, AT[i].y + 12);
  return {
    checks: { forum: () => free() && leak === 0 && count(0) === 6, own: () => free() && apart(), mail: () => free() && leak === MAIL && second === 1 && count(MAIL) === 0 },
    solve: {
      forum: () => { keys = [...FIRST]; second = 0; leak = 0; stage.update(); }, own: () => { keys = [4, 5, 6, 1, 2, 3]; stage.update(); },
      mail: () => { if (!apart()) keys = [4, 5, 6, 1, 2, 3]; leak = MAIL; second = 1; stage.update(); },
    },
    film: {
      forum: (film) => film.move(place(-1), place(0), 1.2), own: async (film) => { for (const i of [0, 1, 2]) { await tap(film, i); await film.wait(0.4); } },
      mail: async (film) => { await film.move(place(leak), place(MAIL), 1); await film.wait(0.8); await film.press('Email: 2 steps'); },
    },
  };
});
