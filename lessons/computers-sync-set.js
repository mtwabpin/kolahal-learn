// A shopping list on two phones. Cards are pulled off the list and back on, then the phones sync. Either they compare only what is there, or each card that was put on has a mark of its own, and the marks of those taken off are kept.
visual('computers-sync-set', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', THINGS = ['Milk', 'Bread', 'Rice'], C = ['a', 'b'], ON = [132, 228], OFF = [44, 316], W = 76, H = 46, Y = (k) => 82 + 62 * k;
  let marks = 0, phones, next, drag = null, before, last = null; // marks: the rule. before: the lists at the last sync. last: what the last sync did to each thing
  const fresh = () => ({ on: [true, true, true], put: THINGS.map((_, k) => `s${k}`), gone: [] });
  const reset = () => { phones = [fresh(), fresh()]; next = 1; before = [true, true, true]; last = null; };
  /** The marks of thing k that phone p knows and that aren't crossed out. */
  const live = (p, k) => phones[p].put.filter((m) => m.endsWith(k) && !phones[p].gone.includes(m));
  const is = (p, k) => (marks ? live(p, k).length > 0 : phones[p].on[k]);
  const turn = (p, k, on) => {
    if (is(p, k) === on) return;
    last = null;
    if (!marks) phones[p].on[k] = on;
    else if (on) phones[p].put.push(`${C[p]}${next++}-${k}`); // a mark that no other card has
    else phones[p].gone.push(...live(p, k)); // only marks that this phone has seen
  };
  const sync = () => {
    const was = THINGS.map((_, k) => [is(0, k), is(1, k)]), news = THINGS.map((_, k) => [0, 1].map((p) => live(p, k).some((m) => !phones[1 - p].put.includes(m)))), [a, b] = phones;
    const both = (x, y) => [...new Set([...x, ...y])].sort();
    if (marks) for (const p of phones) p.next = [both(a.put, b.put), both(a.gone, b.gone)];
    else for (const p of phones) p.next = THINGS.map((_, k) => a.on[k] || b.on[k]);
    for (const p of phones) { if (marks) [p.put, p.gone] = p.next; else p.on = p.next; }
    last = THINGS.map((_, k) => ({ was: was[k], start: before[k], now: is(0, k), news: news[k] }));
    before = THINGS.map((_, k) => is(0, k));
  };
  reset();
  const svg = stage.svg(360, 244, 'Two phones with the same shopping list. Cards lie on the list or beside it'), g = svg.group();
  const text = (x, y, words, c = 'middle', style = null) => g.add('text', { x, y, class: c, style }, words);
  const card = (x, k, p, on) => {
    const y = Y(k);
    g.add('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 12, class: on ? `${C[p]} area bold` : 'f dashed' });
    text(x, marks ? y - 2 : y + 5, THINGS[k], 'middle strong', on ? INK : 'stroke:none;fill:var(--muted)');
    if (!marks) return;
    // At most five fit: those that count, and of the others the newest.
    const mine = phones[p].put.filter((m) => m.endsWith(k)).sort((m, n) => m.startsWith('s') ? -1 : n.startsWith('s') ? 1 : parseInt(m.slice(1), 10) - parseInt(n.slice(1), 10));
    while (mine.length > 5) mine.splice(Math.max(0, mine.findIndex((m) => phones[p].gone.includes(m))), 1);
    mine.forEach((m, i) => {
      const u = x + (i - (mine.length - 1) / 2) * 14, dead = phones[p].gone.includes(m), c = m.startsWith('s') ? 'f' : m[0];
      g.add('circle', { cx: u, cy: y + 12, r: 4.5, class: dead ? 'f' : `${c} solid` });
      if (dead) g.add('path', { d: `M${u - 5} ${y + 17}l10 -10`, class: 'c bold' });
    });
  };
  stage.drawn(() => {
    if (drag && !stage.held) { const mid = (ON[drag.p] + OFF[drag.p]) / 2; turn(drag.p, drag.k, (drag.x > mid) === (ON[drag.p] > mid)); drag = null; }
    g.clear();
    ['Ana', 'Ben'].forEach((name, p) => {
      g.add('rect', { x: ON[p] - W / 2 - 6, y: 32, width: W + 12, height: 204, rx: 16, class: `${C[p]}` });
      text(ON[p], 49, 'On the list', 'middle');
      text(OFF[p], 49, 'Off', 'middle');
      text(p ? 272 : 88, 20, `${name}'s phone`, `${C[p]} strong middle`);
      THINGS.forEach((_, k) => card(drag?.p === p && drag.k === k ? drag.x : (is(p, k) ? ON : OFF)[p], k, p, is(p, k)));
    });
  });
  for (const p of [0, 1]) THINGS.forEach((name, k) => stage.handle({
    at: () => [drag?.p === p && drag.k === k ? drag.x : (is(p, k) ? ON : OFF)[p], Y(k)], way: 'sideways', to: (x) => { drag = { p, k, x: limit(x, Math.min(ON[p], OFF[p]), Math.max(ON[p], OFF[p])) }; },
    axes: [{ label: `${name} on ${['Ana', 'Ben'][p]}'s list`, min: 0, max: 1, step: 1, get: () => (is(p, k) ? 1 : 0), set: (v) => turn(p, k, v >= 0.5), say: (v) => (v ? 'on the list' : 'off') }],
  }));
  const same = () => THINGS.every((_, k) => is(0, k) === is(1, k));
  stage.numbers(() => `The two lists: **${same() ? 'the same' : 'different'}**${last ? ' | synced' : ''}`);
  stage.buttons([['Sync', sync]]);
  stage.choice({ label: 'What is sent', options: ['Only the list', 'With marks'], get: () => marks, set: (v) => { marks = v; reset(); } });
  const run = (rule, list) => () => { marks = rule; reset(); for (const [p, k, on] of list) turn(p, k, on); sync(); stage.update(); };
  const part = (p, k) => p * 3 + k;
  return {
    checks: {
      back: () => !stage.held && !marks && !!last?.some((t) => t.start && t.was[0] !== t.was[1] && t.now),
      stays: () => !stage.held && marks === 1 && !!last?.some((t) => t.start && t.was[0] !== t.was[1] && !t.now),
      anew: () => !stage.held && marks === 1 && !!last?.some((t) => t.start && t.now && ((!t.was[0] && t.news[1]) || (!t.was[1] && t.news[0]))),
    },
    solve: { back: run(0, [[0, 0, false]]), stays: run(1, [[0, 0, false]]), anew: run(1, [[0, 1, false], [1, 1, false], [1, 1, true]]) },
    film: {
      back: async (film) => { await film.set(part(0, 0), 0); await film.wait(0.3); await film.press('Sync', 0.5); },
      stays: async (film) => { await film.press('With marks', 0.3); await film.set(part(0, 0), 0); await film.wait(0.3); await film.press('Sync', 0.5); },
      anew: async (film) => { await film.press('With marks', 0.3); await film.set(part(0, 1), 0); await film.set(part(1, 1), 0); await film.set(part(1, 1), 1); await film.wait(0.3); await film.press('Sync', 0.5); },
    },
  };
});
