// A piece of a company: what the company has is a pillar. The lenders' part stands at the bottom and is filled first, the owners get what is over it, cut into ten shares.
// One share stands beside it, ten times as wide, so its height is the owners' part too. Pull what the company has, or what it has borrowed.
visual('economy-shares-owners', (stage) => {
  const SHARES = 10, BEFORE = 100, MOST = 160, GROUND = 270, UNIT = 1.4, [L, R] = [72, 172], [SL, SR] = [256, 316];
  let has = BEFORE, owes = 50;
  const over = (h = has) => Math.max(0, h - owes), each = (h = has) => over(h) / SHARES, lenders = () => Math.min(has, owes);
  const change = (now, before) => round((now / before - 1) * 100, 1);
  const Y = (v) => GROUND - v * UNIT;

  const svg = stage.svg(360, 292, 'A pillar for what a company has, with the part of the lenders below and the part of the owners above, and one share beside it');
  svg.add('text', { x: (L + R) / 2, y: 14, class: 'strong middle' }, 'the company');
  svg.add('text', { x: (SL + SR) / 2, y: 14, class: 'strong middle' }, 'one share');
  const lent = svg.add('rect', { x: L, width: R - L, class: 'b area', style: 'fill-opacity:.45' }), own = svg.add('rect', { x: L, width: R - L, class: 'd area' });
  const slice = svg.add('rect', { x: R - 10, width: 10, class: 'd solid', style: 'fill-opacity:.75' }), cuts = svg.add('path', { class: 'd', style: 'stroke-width:1;stroke-opacity:.5' });
  const hole = svg.add('rect', { x: L, width: R - L, class: 'c dashed' });
  const ghost = svg.add('rect', { x: SL, width: SR - SL, class: 'f dashed' }), share = svg.add('rect', { x: SL, width: SR - SL, class: 'd solid', style: 'fill-opacity:.75' });
  svg.add('line', { x1: 8, x2: 352, y1: GROUND, y2: GROUND, class: 'axis' });
  const debt = svg.add('line', { x1: 46, x2: R, class: 'b bold' }), top = svg.add('line', { x1: L, x2: 196, class: 'a bold' });
  const words = ['b', 'd', 'c'].map((c) => svg.add('text', { x: (L + R) / 2, class: `${c} middle` }));
  const hasTag = svg.add('text', { x: 214, class: 'a strong' }), owesTag = svg.add('text', { x: 28, class: 'b strong end' }), eachTag = svg.add('text', { x: (SL + SR) / 2, class: 'd strong middle' });
  svg.add('text', { x: (SL + SR) / 2, y: 287, class: 'middle' }, 'dashed: before');
  const grips = ['b', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const at = [() => [46, Y(owes)], () => [196, Y(has)]];

  /** A word in the middle of a part, if the part is tall enough for it. */
  const inside = (t, from, to, text) => { svg.show(t, (to - from) * UNIT >= 20); svg.set(t, { y: Y((from + to) / 2) + 5 }, text); };
  stage.drawn(() => {
    const low = lenders(), up = over();
    svg.set(lent, { y: Y(low), height: low * UNIT });
    for (const r of [own, slice]) { svg.set(r, { y: Y(has), height: up * UNIT }); svg.show(r, up > 0); }
    svg.set(cuts, { d: up ? Array.from({ length: SHARES - 1 }, (_, i) => `M${L + 10 * (i + 1)} ${Y(has)}V${Y(has - up)}`).join('') : '' });
    svg.set(hole, { y: Y(owes), height: (owes - low) * UNIT });
    svg.show(hole, owes > low);
    svg.set(ghost, { y: Y(over(BEFORE)), height: over(BEFORE) * UNIT });
    svg.set(share, { y: Y(up), height: up * UNIT });
    svg.show(share, up > 0);
    svg.set(debt, { y1: Y(owes), y2: Y(owes) });
    svg.set(top, { y1: Y(has), y2: Y(has) });
    inside(words[0], 0, low, 'the lenders');
    inside(words[1], has - up, has, 'the owners');
    inside(words[2], low, owes, 'missing');
    svg.set(hasTag, { y: Y(has) + 5 }, say(has));
    svg.set(owesTag, { y: Y(owes) + 5 }, say(owes));
    svg.set(eachTag, { y: Y(up) - 8 }, say(each(), 1));
    grips.forEach((g, i) => { const [x, y] = at[i](); g.forEach((c) => svg.set(c, { cx: x, cy: y })); });
  });
  const signed = (v) => `${v > 0 ? '+' : ''}${say(v, 1)}%`, near = (v) => (exact(v, 1) ? '' : '≈ ');
  stage.numbers(() => {
    const c = (has / BEFORE - 1) * 100, s = (each() / each(BEFORE) - 1) * 100;
    return `[a:The company ${signed(change(has, BEFORE))}] | [d:one share ${near(s)}${signed(round(s, 1))}]`;
  });
  const setOwes = (v) => { owes = limit(snap(v, 10), 0, 90); }, setHas = (v) => { has = limit(snap(v, 5), 0, MOST); };
  stage.handle({ at: at[0], way: 'upright', to: (x, y) => setOwes((GROUND - y) / UNIT), axes: [{ label: 'What the company has borrowed', min: 0, max: 90, step: 10, get: () => owes, set: setOwes }] });
  stage.handle({ at: at[1], way: 'upright', to: (x, y) => setHas((GROUND - y) / UNIT), axes: [{ label: 'What the company has', min: 0, max: MOST, step: 5, get: () => has, set: setHas }] });
  const put = (h, o) => () => { [has, owes] = [h, o]; stage.update(); };
  return {
    checks: { rise: () => !stage.held && has === 120 && owes === 50, gone: () => !stage.held && owes > 0 && has <= owes, free: () => !stage.held && owes === 0 && has === 80 },
    solve: { rise: put(120, 50), gone: put(40, 50), free: put(80, 0) },
  };
});
