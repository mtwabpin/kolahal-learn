// A list of requests, and a cache with room for three. Whenever a fourth one is needed, the person says which one leaves. At the end: how well the usual rules do with the same list.
visual('computers-cache-leave', (stage) => {
  const W = 360, H = 232, LEFT = 14, STEP = 20.75, ROOM = 3, LIST = [...'CABECABDABCABABE'];
  const COLOR = { A: 'a', B: 'b', C: 'c', D: 'd', E: 'e' }, INK = 'stroke:none;fill:var(--text)';
  const next = (x, from) => { const k = LIST.indexOf(x, from); return k < 0 ? 99 : k; }, most = (list, f) => list.reduce((b, e, k) => (f(e) > f(list[b]) ? k : b), 0);
  /** Goes through the list. pick(cache, at) says which place is emptied, or nothing to stop there. An entry has its letter, when it came in and when it was used last. */
  function play(pick) {
    const cache = [], marks = [];
    for (let at = 0; at < LIST.length; at++) {
      const x = LIST[at], there = cache.find((e) => e.x === x);
      if (there) { there.used = at; marks.push(true); continue; }
      if (cache.length < ROOM) cache.push({ x, came: at, used: at });
      else {
        const k = pick(cache, at);
        if (k === undefined) return { cache, marks, at };
        cache[k] = { x, came: at, used: at };
      }
      marks.push(false);
    }
    return { cache, marks, at: LIST.length };
  }
  const RULES = { first: (c, at) => most(c, (e) => at - e.came), unused: (c, at) => most(c, (e) => at - e.used), best: (c, at) => most(c, (e) => next(e.x, at)) };
  const hits = (run) => run.marks.filter(Boolean).length, by = Object.fromEntries(Object.entries(RULES).map(([name, rule]) => [name, hits(play(rule))]));
  let chosen = [], now, asRule, leave;
  function again() {
    let k = 0;
    asRule = true;
    now = play((cache, at) => { const c = chosen[k++]; if (c !== undefined && c !== RULES.unused(cache, at)) asRule = false; return c; });
    leave?.show(now.at < LIST.length);
  }
  again();
  const over = () => now.at >= LIST.length;

  const svg = stage.svg(W, H, 'A list of 16 requests by letter, and a cache with three places'), g = svg.group(), cx = (k) => 66 + k * 114;
  stage.drawn(() => {
    g.clear();
    g.add('text', { x: LEFT, y: 16, class: 'strong' }, 'What is asked for, from left to right');
    LIST.forEach((x, k) => {
      const mid = LEFT + (k + 0.5) * STEP, past = k < now.at;
      if (k === now.at) g.add('rect', { x: mid - 12, y: 22, width: 24, height: 34, rx: 6, class: 'e bold' });
      g.add('rect', { x: mid - 9, y: 27, width: 18, height: 24, rx: 4, class: `${COLOR[x]} area plain`, style: past ? 'fill-opacity:.15' : 'fill-opacity:.4' });
      g.add('text', { x: mid, y: 44, class: 'middle', style: `${INK};font-weight:600${past ? ';fill-opacity:.55' : ''}` }, x);
      if (past) g.add('circle', { cx: mid, cy: 66, r: 4.5, class: now.marks[k] ? 'd solid plain' : 'c' });
    });
    g.add('circle', { cx: LEFT + 6, cy: 90, r: 4.5, class: 'd solid plain' });
    g.add('text', { x: LEFT + 17, y: 94 }, 'was there');
    g.add('circle', { cx: LEFT + 106, cy: 90, r: 4.5, class: 'c' });
    g.add('text', { x: LEFT + 117, y: 94 }, 'had to be fetched');
    g.add('rect', { x: LEFT, y: 108, width: W - 2 * LEFT, height: 116, rx: 10, class: 'f' });
    g.add('text', { x: LEFT + 10, y: 126, class: 'strong' }, 'Cache');
    g.add('text', { x: W - LEFT - 10, y: 126, class: over() ? 'end' : 'end e', style: 'stroke:none' }, over() ? 'the list is through' : `${LIST[now.at]} needs a place`);
    now.cache.forEach((e, k) => {
      g.add('rect', { x: cx(k) - 32, y: 136, width: 64, height: 54, rx: 8, class: `${COLOR[e.x]} area bold` });
      g.add('text', { x: cx(k), y: 171, class: 'middle', style: `${INK};font-size:24px;font-weight:600` }, e.x);
      const ago = now.at - e.used;
      g.add('text', { x: cx(k), y: 210, class: 'middle' }, `used ${ago} ago`);
    });
  });
  const out = (k) => { if (!over()) { chosen.push(k); again(); } };
  stage.tap((x, y) => { if (y > 130 && y < 218 && Math.abs(x - cx(limit(Math.round((x - 66) / 114), 0, 2))) < 48) { out(limit(Math.round((x - 66) / 114), 0, 2)); stage.update(); } });
  stage.numbers(() => `Hits: **${hits(now)}** | ${over() ? `longest unused leaves: **${by.unused}** | first in leaves: **${by.first}** | at best: **${by.best}**` : `fetched: **${now.marks.length - hits(now)}** | tap what should leave`}`);
  const names = [0, 1, 2].map((k) => () => `${now.cache[k].x} leaves`);
  leave = stage.buttons(names.map((name, k) => [name, () => out(k)]));
  stage.buttons([['One step back', () => { chosen.pop(); again(); }], ['Start again', () => { chosen = []; again(); }]]);
  /** Plays to the end by a rule, for the tests and the film. */
  const ways = (rule) => { const list = []; play((c, at) => { const k = rule(c, at); list.push(k); return k; }); return list; };
  const PLAN = { end: ways(RULES.first), best: ways(RULES.best), unused: ways(RULES.unused) };
  const go = (name) => () => { chosen = [...PLAN[name]]; again(); stage.update(); };
  const show = (name) => async (film) => {
    if (chosen.length) await film.press('Start again', 0.3);
    for (const k of PLAN[name]) await film.press(names[k](), 0.15);
    await film.wait(0.5);
  };
  return {
    checks: { end: () => over(), best: () => over() && hits(now) >= 7, unused: () => over() && asRule },
    solve: { end: go('end'), best: go('best'), unused: go('unused') },
    film: { end: show('end'), best: show('best'), unused: show('unused') },
  };
});
