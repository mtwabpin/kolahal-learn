// Flame colors: a wire that is dipped into a salt and held into a flame, and the light of it spread out into its lines. The colors
// are the subject here, so the flame has the theme's red, yellow, violet and green, and each line its number.
visual('chemistry-flame-lines', (stage) => {
  const VIOLET = 'var(--link, var(--accent))', RED = 'var(--bad)', YELLOW = 'var(--warn)', GREEN = 'var(--good)';
  const SALTS = [
    { symbol: 'Li', name: 'Lithium', flame: 'red', color: RED, lines: [610, 671] }, { symbol: 'Na', name: 'Sodium', flame: 'yellow', color: YELLOW, lines: [589] },
    { symbol: 'K', name: 'Potassium', flame: 'lilac', color: VIOLET, lines: [404, 766] }, { symbol: 'Cu', name: 'Copper', flame: 'green', color: GREEN, lines: [511, 515, 522] },
    { symbol: '?', name: 'The unknown salt', flame: 'yellow', color: YELLOW, lines: [404, 589, 766] },
  ];
  const hue = (nm) => (nm < 450 ? VIOLET : nm < 560 ? GREEN : nm < 600 ? YELLOW : nm < 640 ? `color-mix(in srgb, ${YELLOW} 45%, ${RED})` : RED);
  const BOWL = (i) => [30 + i * 54, 286], FLAME = [314, 186], START = [170, 196], XS = (nm) => 38 + (nm - 390) / 400 * 312;
  let tip = [...START], salt = null, seen = false;
  const burns = () => salt !== null && Math.hypot(tip[0] - FLAME[0], tip[1] - FLAME[1]) < 36;
  function to(x, y) {
    tip = [limit(x, 14, 346), limit(y, 150, 290)];
    // Only down in a bowl, so that on the straight way to the flame the wire doesn't get the salt of the next one.
    const i = SALTS.findIndex((_, k) => Math.abs(tip[0] - BOWL(k)[0]) < 20 && tip[1] > 274);
    if (i >= 0) salt = i;
    if (burns() && salt === 4) seen = true;
  }

  const svg = stage.svg(360, 312, 'Two strips for the lines of light, a gas flame, and five bowls of salt');
  const rows = [20, 62].map((y, i) => {
    svg.add('rect', { x: 38, y, width: 312, height: 28, rx: 5, class: 'plain', style: 'fill:var(--text);fill-opacity:.08' });
    return { lines: svg.group(), word: svg.add('text', { x: 30, y: y + 19, class: 'end strong' }, i ? '' : '?'), y };
  });
  for (const nm of [400, 500, 600, 700]) svg.add('text', { x: XS(nm), y: 108, class: 'middle' }, nm === 700 ? '700 nm' : String(nm));
  const empty = svg.add('text', { x: 194, y: 39, class: 'middle' }, 'the lines of the unknown salt');
  // The burner and its flame.
  svg.add('rect', { x: FLAME[0] - 9, y: 234, width: 18, height: 58, style: 'fill:var(--muted);stroke:none' });
  svg.add('path', { d: `M${FLAME[0] - 30} 300h60l-10 -12h-40Z`, style: 'fill:var(--muted);stroke:none' });
  const shape = (w, h) => `M${FLAME[0] - 9} 232C${FLAME[0] - w * 1.25} 206 ${FLAME[0] - w * 0.7} ${232 - h * 0.6} ${FLAME[0]} ${232 - h}C${FLAME[0] + w * 0.7} ${232 - h * 0.6} ${FLAME[0] + w * 1.25} 206 ${FLAME[0] + 9} 232Z`;
  const outer = svg.add('path', { d: shape(26, 108), class: 'plain' }), inner = svg.add('path', { d: shape(11, 40), class: 'a area plain' });
  SALTS.forEach((s, i) => {
    const [x, y] = BOWL(i);
    svg.add('path', { d: `M${x - 17} ${y - 7}Q${x} ${y - 21} ${x + 17} ${y - 7}Z`, class: 'plain', style: 'fill:var(--text);fill-opacity:.75' });
    svg.add('path', { d: `M${x - 22} ${y - 8}H${x + 22}Q${x + 18} ${y + 16} ${x} ${y + 16}T${x - 22} ${y - 8}Z`, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
    svg.add('text', { x, y: y + 8, class: 'middle strong', style: 'stroke:none' }, s.symbol);
  });
  const rod = svg.add('path', { class: 'bold', style: 'stroke:var(--text)' }), grain = svg.add('circle', { r: 5, style: 'fill:var(--text);stroke:none' }), loop = svg.add('circle', { r: 8, class: 'bold', style: 'stroke:var(--text)' }), ring = svg.add('circle', { r: 17, class: 'e halo' });
  const put = (row, s) => { row.lines.clear(); for (const nm of s?.lines ?? []) row.lines.add('line', { x1: XS(nm), x2: XS(nm), y1: row.y + 3, y2: row.y + 25, style: `stroke:${hue(nm)};stroke-width:3.5;stroke-linecap:butt` }); };
  function draw() {
    const s = burns() ? SALTS[salt] : null;
    svg.set(outer, { style: s ? `fill:${s.color};fill-opacity:.8` : 'fill:var(--info);fill-opacity:.25' });
    svg.set(inner, { style: 'fill-opacity:.7' });
    put(rows[0], seen ? SALTS[4] : null);
    put(rows[1], s);
    svg.set(rows[1].word, {}, s ? s.symbol : '');
    svg.show(empty, !seen);
    const [x, y] = tip;
    // The handle of the wire points up to the left, and from the left edge straight up.
    const lean = limit((x - 14) / 60, 0, 1) * 46;
    svg.set(rod, { d: `M${x - lean * 0.17} ${y - 8}L${x - lean} ${y - 52}` });
    for (const e of [grain, loop, ring]) svg.set(e, { cx: x, cy: y });
    svg.show(grain, salt !== null);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => tip, to,
    axes: [
      { label: 'Dip the wire into a bowl', min: 0, max: 5, step: 1, get: () => (salt ?? -1) + 1, set: (v) => { if (v >= 1) to(...BOWL(Math.round(v) - 1)); }, say: (v) => (v ? SALTS[v - 1].name : 'none') },
      { label: 'Hold the wire into the flame', min: 0, max: 1, step: 1, get: () => Number(burns()), set: (v) => to(...(v ? FLAME : START)), say: (v) => (v ? 'in the flame' : 'outside') },
    ],
  });
  stage.numbers(() => {
    if (salt === null) return 'The wire is clean';
    const s = SALTS[salt];
    return burns() ? `**${s.name}**: a **${s.flame}** flame` : `${s.name} is on the wire`;
  });
  const show = (i) => () => { to(...BOWL(i)); to(...FLAME); stage.update(); }, lit = (i) => () => burns() && salt === i;
  const film = (i) => async (film) => { await film.move([...tip], BOWL(i), 0.8); await film.move(BOWL(i), FLAME, 1); await film.wait(0.5); };
  return {
    checks: { green: lit(3), unknown: lit(4), hidden: () => seen && lit(2)() },
    solve: { green: show(3), unknown: show(4), hidden: () => { seen = true; show(2)(); } },
    film: { green: film(3), unknown: film(4), hidden: film(2) },
  };
});
