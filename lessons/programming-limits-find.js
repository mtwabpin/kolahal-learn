// Easy to check, hard to find: switches and rules of three words. One look says which rules are broken. To find a setting that keeps all of them, the
// machine tries every setting in turn, always with the same speed.
visual('programming-limits-find', (stage) => {
  const W = 360, H = 306, CELL = 59, ROW = 59, LETTERS = 'ABCDEFGHIJKLMNOPQR', SPEED = 32768; // settings in a second
  const chance = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /** [count] rules for [n] switches, which a hidden setting keeps. The seeds were picked so that it is the only one. */
  function puzzle(n, count, seed) {
    const next = chance(seed), hidden = Array.from({ length: n }, () => next() < 0.5), rules = [];
    while (rules.length < count) {
      const own = [];
      while (own.length < 3) { const v = Math.floor(next() * n); if (!own.includes(v)) own.push(v); }
      const rule = own.sort((a, b) => a - b).map((v) => [v, next() < 0.5]);
      if (rule.some(([v, on]) => hidden[v] === on) && !rules.some((r) => String(r) === String(rule))) rules.push(rule);
    }
    return { n, rules };
  }
  const PUZZLES = [puzzle(6, 14, 130), puzzle(12, 45, 706), puzzle(18, 72, 2104)];
  let which = 0, setting = 0, tried = 0, found = false, own = false, due = 0; // the setting as one number: its first bit is switch A. own: a finger has changed it since the search
  const now = () => PUZZLES[which], on = (v) => ((setting >> v) & 1) === 1;
  const kept = (rule, s = setting) => rule.some(([v, want]) => (((s >> v) & 1) === 1) === want);
  const count = () => now().rules.filter((r) => kept(r)).length, whole = () => count() === now().rules.length;

  const svg = stage.svg(W, H, 'A row of switches, and below them rules that are kept or broken'), shapes = svg.group();
  const INK = 'stroke:none;fill:var(--text);font-weight:600';
  const at = (v) => [3 + (v % 6) * CELL, Math.floor(v / 6) * ROW];
  stage.drawn(() => {
    shapes.clear();
    const { n, rules } = now();
    for (let v = 0; v < n; v++) {
      const [x, y] = at(v);
      shapes.add('rect', { x: x + 2, y: y + 2, width: CELL - 4, height: ROW - 4, rx: 12, class: on(v) ? 'b area bold' : 'f', style: on(v) ? null : 'stroke-opacity:.6' });
      shapes.add('text', { x: x + CELL / 2, y: y + 26, class: 'middle', style: `${INK};font-size:16px` }, LETTERS[v]);
      shapes.add('text', { x: x + CELL / 2, y: y + 45, class: `middle ${on(v) ? 'b' : ''}`, style: 'stroke:none' }, on(v) ? 'on' : 'off');
    }
    const top = n / 6 * ROW + 10;
    const mark = (x, y, ok) => shapes.add('path', { d: ok ? `M${x - 5} ${y}l4 4l7 -8` : `M${x - 4} ${y - 4}l8 8m0 -8l-8 8`, class: ok ? 'd bold' : 'c bold' });
    if (n === 6) rules.forEach((rule, i) => {
      const x = 4 + (i % 2) * 180, y = top + Math.floor(i / 2) * 33, ok = kept(rule);
      if (!ok) shapes.add('rect', { x, y, width: 172, height: 29, rx: 8, class: 'c area bold' });
      mark(x + 15, y + 15, ok);
      shapes.add('text', { x: x + 29, y: y + 19, style: 'stroke:none;fill:var(--text)' }, rule.map(([v, want]) => `${LETTERS[v]} ${want ? 'on' : 'off'}`).join(' or '));
    });
    else {
      const across = n === 12 ? 9 : 12, w = (W - 8) / across, h = (H - top - 30) / Math.ceil(rules.length / across), broken = rules.find((r) => !kept(r));
      rules.forEach((rule, i) => {
        const ok = kept(rule), x = 4 + (i % across) * w, y = top + Math.floor(i / across) * h;
        shapes.add('rect', { x: x + 1.5, y: y + 1.5, width: w - 3, height: h - 3, rx: 5, class: ok ? 'd area plain' : 'c solid plain', style: ok ? 'fill-opacity:.35' : null });
      });
      shapes.add('text', { x: W / 2, y: H - 8, class: `middle ${broken ? 'c' : 'd'}` }, broken ? `broken: ${broken.map(([v, want]) => `${LETTERS[v]} ${want ? 'on' : 'off'}`).join(' or ')}` : `all ${rules.length} rules are kept`);
    }
  });
  const motion = stage.motion((seconds) => {
    due += seconds * SPEED;
    const { n, rules } = now();
    for (; due >= 1 && !found; due--) {
      if (tried >= 2 ** n) break;
      setting = tried++;
      found = rules.every((r) => kept(r));
    }
    if (found) motion.rest();
    stage.update();
  }, { go: false });
  const clean = () => { motion.rest(); [tried, found, own, due] = [0, false, false, 0]; };
  const turn = (v) => { if (motion.on) motion.rest(); setting ^= 1 << v; own = true; };
  const zones = Array.from({ length: 18 }, (_, v) => {
    const [x, y] = at(v), b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:12px;left:${x / W * 100}%;top:${y / H * 100}%;width:${CELL / W * 100}%;height:${ROW / H * 100}%`;
    b.setAttribute('aria-label', `Switch ${LETTERS[v]}`);
    press(b, () => { turn(v); stage.update(); });
    stage.box.append(b);
    return b;
  });
  const again = () => zones.forEach((b, v) => { b.style.display = v < now().n ? '' : 'none'; b.setAttribute('aria-pressed', on(v)); });
  stage.again.push(again);
  again();
  const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, n > 9999 ? '\u00a0' : '');
  stage.numbers(() => `[d:${count()} of ${now().rules.length} rules kept] | ${tried ? `machine: [e:${big(tried)} tried]` : `${big(2 ** now().n)} settings`}`);
  stage.choice({ label: 'How many switches', options: ['6 switches', '12', '18'], get: () => which, set: (k) => { if (k !== which) { which = k; setting = 0; clean(); } } });
  const search = () => { if (motion.on) { motion.rest(); return; } clean(); setting = 0; motion.go(); };
  stage.buttons([[() => (motion.on ? 'Stop' : 'Let the machine try'), search]]);
  /** The machine's search all at once, for the tests. */
  const jump = (k) => { which = k; clean(); const { rules } = now(); while (!found) { setting = tried++; found = rules.every((r) => kept(r)); } stage.update(); };
  const FIRST = 57; // the one setting of the 6 switches: 1 + 8 + 16 + 32
  return {
    checks: {
      hand: () => which === 0 && whole() && own && !motion.on,
      machine: () => which === 2 && found && !motion.on,
      one: () => which === 2 && found && own && !whole() && !motion.on,
    },
    solve: { hand: () => { which = 0; clean(); setting = FIRST; own = true; stage.update(); }, machine: () => jump(2), one: () => { if (!found || which !== 2) jump(2); if (whole()) turn(3); stage.update(); } },
    film: {
      hand: async (film) => { if (which) await film.press('6 switches'); for (let v = 0; v < 6; v++) if (((FIRST ^ setting) >> v) & 1) await film.press(`Switch ${LETTERS[v]}`, 0.1); },
      machine: async (film) => { await film.press('18', 0.1); await film.press('Let the machine try', 5.4); },
      one: async (film) => { await film.press('Switch D', 0.6); },
    },
  };
});
