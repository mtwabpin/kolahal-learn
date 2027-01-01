// PageRank: six pages that link to each other, each as large as the share of time that somebody spends on it who clicks on links by chance, and now and then
// starts again anywhere. A link is drawn or taken away by pulling from one page to another, or by tapping both.
visual('statistics-chain-pages', (stage) => {
  const W = 360, H = 322, STAY = 0.85, NAMES = 'ABCDEF', N = 6, ASK = 26;
  const PLACE = [[184, 72], [44, 142], [116, 176], [312, 206], [312, 64], [196, 262]], FIRST = 'BA CA DA FA EA AE BF CF DF FD';
  let links = [], from = null; // from: the page that was tapped first
  const has = (a, b) => links.some(([x, y]) => x === a && y === b), key = (s) => s.split(' ').map((p) => [NAMES.indexOf(p[0]), NAMES.indexOf(p[1])]);
  links = key(FIRST);
  /** The share of each page: what it gets by links, and a little from everywhere. From a page without links the next click goes anywhere. */
  function shares() {
    let r = Array(N).fill(1 / N);
    for (let k = 0; k < 200; k++) {
      const next = Array(N).fill((1 - STAY) / N);
      r.forEach((v, a) => { const to = links.filter((l) => l[0] === a); if (to.length) for (const l of to) next[l[1]] += STAY * v / to.length; else for (let b = 0; b < N; b++) next[b] += STAY * v / N; });
      r = next;
    }
    return r;
  }
  const turn = (a, b) => { if (a !== b) links = has(a, b) ? links.filter((l) => l[0] !== a || l[1] !== b) : [...links, [a, b]]; };

  const svg = stage.svg(W, H, 'Six pages as circles, as large as their share of the clicks, with arrows for the links between them');
  const ring = svg.add('circle', { class: 'b bold dashed' });
  const arrows = Array.from({ length: N * (N - 1) }, () => [svg.add('path', { class: 'f', style: 'stroke-width:2;stroke-opacity:.8' }), svg.add('path', { class: 'f solid', style: 'stroke-width:1' })]);
  const pulled = svg.arrow('b bold');
  const pages = PLACE.map(([x, y], i) => ({ disk: svg.add('circle', { cx: x, cy: y, class: `${i === 4 ? 'c' : i === 5 ? 'e' : 'a'} solid`, style: 'stroke:none' }), name: svg.add('text', { x, y: y + 5, class: 'on middle', style: 'font-size:16px' }, NAMES[i]), word: svg.add('text', { x, class: `${i === 4 ? 'c' : i === 5 ? 'e' : 'a'} strong middle` }) }));
  const radius = (share) => 13 + 40 * Math.sqrt(share);
  let pull = null; // where the finger is that pulls a link

  function draw() {
    const r = shares();
    pages.forEach((p, i) => { const [x, y] = PLACE[i]; svg.set(p.disk, { r: radius(r[i]) }); const large = radius(r[i]) > 27, tone = ['a', 'a', 'a', 'a', 'c', 'e'][i]; svg.set(p.name, { y: y + (large ? -1 : 5) }); svg.set(p.word, { y: large ? y + 16 : y + radius(r[i]) + 15, class: large ? 'on middle' : `${tone} strong middle` }, `${say(r[i] * 100, 0)}%`); buttons[i].setAttribute('aria-label', `Page ${NAMES[i]}, ${say(r[i] * 100, 0)}%, links to ${links.filter((l) => l[0] === i).map((l) => NAMES[l[1]]).join(', ') || 'no page'}`); buttons[i].setAttribute('aria-pressed', from === i); });
    arrows.forEach((pair, k) => {
      const l = links[k];
      for (const e of pair) svg.show(e, !!l);
      if (!l) return;
      // A little bent, so that a link and the one back don't lie on each other.
      const [p, q] = [PLACE[l[0]], PLACE[l[1]]], far = Math.hypot(q[0] - p[0], q[1] - p[1]), [ux, uy] = [(q[0] - p[0]) / far, (q[1] - p[1]) / far], bend = 0.13 * far;
      const c = [(p[0] + q[0]) / 2 - uy * bend, (p[1] + q[1]) / 2 + ux * bend];
      const near = (o, rad) => { const d = Math.hypot(c[0] - o[0], c[1] - o[1]); return [o[0] + (c[0] - o[0]) / d * rad, o[1] + (c[1] - o[1]) / d * rad]; };
      const s = near(p, radius(r[l[0]]) + 2), e = near(q, radius(r[l[1]]) + 3), g = Math.hypot(e[0] - c[0], e[1] - c[1]), [vx, vy] = [(e[0] - c[0]) / g, (e[1] - c[1]) / g];
      const pt = (a, b) => `${round(e[0] - vx * a - vy * b, 1)} ${round(e[1] - vy * a + vx * b, 1)}`;
      svg.set(pair[0], { d: `M${round(s[0], 1)} ${round(s[1], 1)}Q${round(c[0], 1)} ${round(c[1], 1)} ${pt(8, 0)}` });
      svg.set(pair[1], { d: `M${pt(0, 0)}L${pt(11, 5)}L${pt(11, -5)}Z` });
    });
    svg.show(ring, from !== null);
    if (from !== null) svg.set(ring, { cx: PLACE[from][0], cy: PLACE[from][1], r: radius(r[from]) + 6 });
    pulled.show(false);
    if (pull && from !== null) pulled.to(...PLACE[from], ...pull);
  }
  /** The page at a place, if there is one within a finger's width. */
  const page = ([x, y]) => { const d = PLACE.map((p) => Math.hypot(p[0] - x, p[1] - y)), i = d.indexOf(Math.min(...d)); return d[i] < ASK + 8 ? i : null; };
  const tap = (i) => { if (from === null) from = i; else { turn(from, i); from = null; } };
  const buttons = PLACE.map(([x, y], i) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:50%;transform:translate(-50%,-50%);touch-action:none;left:${x / W * 100}%;top:${y / H * 100}%;width:${ASK * 2 / W * 100}%;min-width:48px;aspect-ratio:1`;
    let finger = null, start, before;
    b.addEventListener('pointerdown', (e) => { if (finger !== null) return; finger = e.pointerId; try { b.setPointerCapture(finger); } catch { /* a finger that is gone already */ } start = stage.place(e); before = from; stage.held = true; });
    b.addEventListener('pointermove', (e) => {
      if (e.pointerId !== finger) return;
      const at = stage.place(e);
      if (pull || Math.hypot(at[0] - start[0], at[1] - start[1]) > 12) { from = i; pull = at; stage.update(); }
    });
    b.addEventListener('pointerup', (e) => {
      if (e.pointerId !== finger) return;
      finger = null;
      stage.held = false;
      if (pull) { const to = page(stage.place(e)); if (to !== null) turn(i, to); from = pull = null; } else { from = before; tap(i); }
      stage.update();
    });
    b.addEventListener('pointercancel', (e) => { if (e.pointerId === finger) { finger = from = pull = null; stage.held = false; stage.update(); } });
    b.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); tap(i); stage.update(); } });
    stage.box.append(b);
    return b;
  });
  stage.drawn(draw);
  stage.numbers(() => `links to [c:E]: ${links.filter((l) => l[1] === 4).length} | links to [e:F]: ${links.filter((l) => l[1] === 5).length}${from === null || pull ? '' : ` | from ${NAMES[from]} to …`}`);
  stage.buttons([['As at the start', () => { links = key(FIRST); from = null; }]]);
  const to = (a) => links.filter((l) => l[0] === a).length, top = () => { const r = shares(); return r.indexOf(Math.max(...r)); }, go = (s) => () => { links = key(s); from = null; stage.update(); };
  const drag = (...list) => async (film) => { for (const p of list) { const [a, b] = key(p)[0]; await film.move(PLACE[a], PLACE[b], list.length > 2 ? 0.7 : 1.1); } };
  return {
    checks: {
      off: () => !stage.held && !links.some((l) => l[1] === 4),
      moved: () => !stage.held && has(0, 5) && to(0) === 1 && top() === 5,
      shared: () => !stage.held && to(0) === N - 1 && top() !== 5,
    },
    solve: { off: go('BA CA DA FA EA BF CF DF FD'), moved: go('BA CA DA FA EA AF BF CF DF FD'), shared: go('BA CA DA FA EA AB AC AD AE AF BF CF DF FD') },
    film: { off: drag('AE'), moved: drag('AF'), shared: drag('AB', 'AC', 'AD', 'AE') },
  };
});
