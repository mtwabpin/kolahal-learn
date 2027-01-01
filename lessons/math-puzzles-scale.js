// One coin of several is heavier. A finger chooses how many go on each side of a scale. The scale always gives the answer that leaves the most coins, so that what works here works for every coin.
visual('math-puzzles-scale', (stage) => {
  const W = 360, H = 318, MID = 180, BEAM = 44, ARM = 104, ROW = 206, R = 9;
  let n = 9, rest = [...Array(9).keys()], k = 1, log = [], tip = 0, pans = null; // coins; those that can still be the heavy one; how many on each side; the weighings so far; which side is down; what lies on the pans
  const most = () => Math.floor(rest.length / 2);
  const gap = () => Math.min(36, 328 / n), X = (i) => MID + (i - (n - 1) / 2) * gap();
  /** The coins of the two sides and those beside the scale, when k of them go on each. */
  const parts = () => [rest.slice(0, k), rest.slice(k, 2 * k), rest.slice(2 * k)];
  const fresh = (m = n) => { n = m; rest = [...Array(m).keys()]; k = 1; log = []; tip = 0; pans = null; };
  function weigh() {
    if (rest.length < 2) return;
    const [a, b, c] = parts(), before = rest.length;
    pans = [a, b];
    if (a.length >= c.length) { rest = a; tip = -1; } else { rest = c; tip = 0; }
    log.push([a.length, c.length, before, rest.length]);
    k = Math.min(k, Math.max(1, most()));
  }
  /** The fewest weighings that are always enough, tried for every way to split. */
  const memo = [0, 0];
  const need = (m) => (memo[m] ??= 1 + Math.min(...Array.from({ length: Math.floor(m / 2) }, (_, i) => Math.max(need(i + 1), need(m - 2 * (i + 1))))));

  const svg = stage.svg(W, H, 'A scale with two pans, a row of coins under it, and how many coins are left after each weighing');
  svg.add('path', { d: `M${MID} ${BEAM}V158M${MID - 30} 160H${MID + 30}`, class: 'f heavy' });
  const beam = svg.add('path', { class: 'bold', style: 'stroke:var(--text);stroke-width:4;stroke-linecap:round' });
  svg.add('circle', { cx: MID, cy: BEAM, r: 5, style: 'fill:var(--text);stroke:none' });
  const sides = ['a', 'b'].map((c) => ({ c, ropes: svg.add('path', { class: 'f' }), pan: svg.add('path', { class: `${c} heavy`, style: 'stroke-linecap:round' }), coins: Array.from({ length: 6 }, () => svg.add('circle', { r: R, class: `${c} solid` })) }));
  const verdict = svg.add('text', { x: MID, y: 22, class: 'middle strong' });
  const coins = Array.from({ length: 12 }, () => svg.add('circle', { cy: ROW, r: R + 1 }));
  const box = ['a', 'b'].map((c) => svg.add('rect', { y: ROW - 17, height: 34, rx: 10, class: `${c} bold` })), words = ['a', 'b', 'f'].map((c) => svg.add('text', { y: ROW - 24, class: `${c} middle` }));
  const gripLine = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const rows = Array.from({ length: 4 }, () => svg.add('text', { x: 18 }));

  const gripX = () => (X(rest[0]) + (2 * k - 0.5) * gap()), gripY = ROW + 38;
  stage.drawn(() => {
    const over = rest.length === 1, dy = tip ? 13 : 0, ends = [[MID - ARM, BEAM + dy], [MID + ARM, BEAM - dy]];
    svg.set(beam, { d: `M${ends[0].join(' ')}L${ends[1].join(' ')}` });
    const [a, b, c] = parts(), lying = pans ?? [[], []];
    sides.forEach((s, i) => {
      const [x, y] = ends[i], py = y + 76;
      svg.set(s.ropes, { d: `M${x} ${y}L${x - 42} ${py}M${x} ${y}L${x + 42} ${py}` });
      svg.set(s.pan, { d: `M${x - 46} ${py}H${x + 46}` });
      s.coins.forEach((e, j) => { const m = lying[i].length, low = Math.min(4, m), up = j >= 4; svg.show(e, j < m); svg.set(e, { cx: x + ((up ? j - 4 : j) - ((up ? m - 4 : low) - 1) / 2) * 20, cy: py - 12 - (up ? 18 : 0) }); });
    });
    svg.set(verdict, {}, !pans ? 'one coin is heavier' : tip ? 'the left side goes down' : 'both sides are level');
    coins.forEach((e, i) => {
      svg.show(e, i < n);
      const open = rest.includes(i), cls = over && open ? 'd' : a.includes(i) ? 'a' : b.includes(i) ? 'b' : 'f';
      svg.set(e, { cx: X(i), class: open ? `${cls} solid` : 'f dashed', style: open ? null : 'stroke-opacity:.6' });
    });
    box.forEach((r, i) => { svg.show(r, !over); if (!over) { const l = i ? b : a; svg.set(r, { x: X(l[0]) - gap() / 2 + 1, width: gap() * k - 2 }); } });
    const at = [a, b, c];
    words.forEach((t, i) => { const l = at[i]; svg.show(t, !over && l.length > 0); if (!over && l.length) svg.set(t, { x: (X(l[0]) + X(l.at(-1))) / 2 }, l.length); });
    for (const e of [gripLine, halo, grip]) svg.show(e, most() > 1);
    svg.set(gripLine, { d: `M${round(gripX(), 1)} ${ROW - 18}V${gripY}` });
    for (const e of [halo, grip]) svg.set(e, { cx: gripX(), cy: gripY });
    rows.forEach((t, i) => { const l = log[i]; svg.set(t, { y: 268 + (i % 2) * 22, x: i < 2 ? 18 : 190 }, l ? `${i + 1}:  ${l[2]} coins → ${l[3]} left` : ''); });
  });
  stage.numbers(() => `weighings: **${log.length}** | ${rest.length === 1 ? 'the [d:heavy coin] is found' : `${rest.length} coins can be the heavy one`}`);
  const set = (v) => { k = limit(Math.round(v), 1, Math.max(1, most())); };
  const hand = stage.handle({
    at: () => [gripX(), gripY], way: 'sideways', to: (x) => set(((x - X(rest[0])) / gap() + 0.5) / 2),
    axes: [{ label: 'Coins on each side', min: 1, max: 6, step: 1, get: () => k, set, say: (v) => `${v} on each side` }],
  });
  stage.again.push(() => hand.show(most() > 1));
  stage.buttons([['Weigh', weigh], ['Start over', () => fresh()]]);
  stage.stepper({ label: 'Coins', min: 3, max: 12, get: () => n, set: fresh });
  const SPLIT = { first: [9, 4], nine: [9, 3, 1], ten: [10, 3, 1, 1] };
  const play = (name) => () => { const [m, ...ks] = SPLIT[name]; fresh(m); for (const v of ks) { set(v); weigh(); } stage.update(); };
  const film = (name) => async (film) => {
    const [m, ...ks] = SPLIT[name];
    if (m !== n) await film.set(2, m); else if (log.length) await film.press('Start over', 0.2);
    for (const v of ks) { if (v !== k) await film.set(0, v); await film.press('Weigh', 0.7); }
  };
  return {
    checks: { first: () => n === 9 && log.length === 1 && log[0][0] === 4, nine: () => n === 9 && rest.length === 1 && log.length === need(9), ten: () => n === 10 && rest.length === 1 && log.length === need(10) },
    solve: { first: play('first'), nine: play('nine'), ten: play('ten') },
    film: { first: film('first'), nine: film('nine'), ten: film('ten') },
  };
});
