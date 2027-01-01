// 14 divided by 4 leaves 2, and the story says what happens to them: they need one more boat, they stay, or they are cut.
visual('primary-dividing-rest', (stage) => {
  const HOME = [180, 148], ZONE = [202, 100], WIDE = 112, zoneX = (i) => 4 + i * 120, SPOT = ZONE[0] + 44;
  const STORIES = [
    { groups: 3, each: 4, zones: ['One more boat', 'Stay here'], says: ['**4 boats.** Everybody can cross', '**3 boats.** But 2 children stay behind'] },
    { groups: 3, each: 4, zones: ['One more tube', 'Stay here', 'Cut in half'], says: ['4 tubes, but one of them isn\'t full', '**3 full tubes.** 2 balls stay', 'Half a ball doesn\'t bounce'] },
    { groups: 4, each: 3, zones: ['One more plate', 'Stay here', 'Cut in half'], says: ['One more plate, but no child to eat from it', '3 for each child, but 2 are left', '**3 and a half** for each child'] },
  ];
  const MORE = 0, STAY = 1, CUT = 2;
  let story = 0, put = null, at = HOME; // put: the place where the two were let go
  const now = () => STORIES[story], x0 = (i) => zoneX(i) + (now().zones.length === 2 ? 60 : 0);
  const start = (i) => { [story, put, at] = [i, null, HOME]; };
  const under = ([x, y]) => { const i = now().zones.findIndex((_, k) => x >= x0(k) - 4 && x < x0(k) + WIDE + 4); return y > ZONE[0] - 14 && i >= 0 ? i : null; };
  const spot = (i) => [x0(i) + WIDE / 2, SPOT];

  const svg = stage.svg(360, 308, 'Full groups at the top, two that are left over in the middle, and below them the places where they can go');
  const zones = svg.group(), groups = svg.group(), pair = svg.group();

  function child(g, x, y, color) {
    g.add('path', { d: `M${x - 9} ${y + 22}Q${x - 9} ${y + 9} ${x} ${y + 9}T${x + 9} ${y + 22}Z`, class: `${color} dot` });
    g.add('circle', { cx: x, cy: y, r: 9, class: `${color} dot` });
    for (const e of [-3, 3]) g.add('circle', { cx: x + e, cy: y - 1, r: 1.3, class: 'plain', style: 'fill:var(--card)' });
  }
  /** A boat with its bottom middle at x, y. It covers the feet of those who sit in it. */
  function boat(g, x, y, className = 'a dot') {
    g.add('path', { d: `M${x - 52} ${y - 20}H${x + 52}L${x + 40} ${y}H${x - 40}Z`, class: className });
  }
  function ball(g, x, y, color) {
    g.add('circle', { cx: x, cy: y, r: 11, class: `${color} dot` });
    g.add('path', { d: `M${x - 7} ${y - 7}Q${x} ${y} ${x - 7} ${y + 7}M${x + 7} ${y - 7}Q${x} ${y} ${x + 7} ${y + 7}`, style: 'stroke:var(--card);stroke-width:1.5' });
  }
  const tube = (g, x, y, className = 'a area bold') => g.add('rect', { x: x - 52, y: y - 15, width: 104, height: 30, rx: 9, class: className });
  const pancake = (g, x, y, color) => g.add('circle', { cx: x, cy: y, r: 14, class: `${color === 'd' ? 'b' : color} dot` });
  const half = (g, x, y, color) => g.add('path', { d: `M${x - 14} ${y}a14 14 0 0 0 28 0Z`, class: `${color} dot` });
  const plate = (g, x, y, r, className = 'a area bold') => g.add('circle', { cx: x, cy: y, r, class: className });

  /** A group with [many] in it, its middle at x, y. */
  function group(g, x, y, many, color = 'd') {
    const seat = (k) => x - 36 + k * 24;
    if (story === 0) { for (let k = 0; k < many; k++) child(g, seat(k), y - 8, color); boat(g, x, y + 26); return; }
    if (story === 1) { tube(g, x, y); for (let k = 0; k < many; k++) ball(g, seat(k), y, color); return; }
    plate(g, x, y, 41);
    for (let k = 0; k < many; k++) pancake(g, x + [-15, 15, -15][k], y + [-15, -15, 15][k], color);
  }
  /** The two that are left. */
  function two(g, x, y) {
    if (story === 0) for (const d of [-13, 13]) child(g, x + d, y - 6, 'c');
    else if (story === 1) for (const d of [-13, 13]) ball(g, x + d, y, 'c');
    else for (const d of [-16, 16]) pancake(g, x + d, y, 'c');
  }
  /** What a place looks like before anybody is there. */
  function sign(i, [x, y]) {
    if (i === MORE) {
      if (story === 0) boat(zones, x, y + 26, 'a dashed bold');
      else if (story === 1) tube(zones, x, y, 'a dashed bold');
      else plate(zones, x, y, 34, 'a dashed bold');
    } else if (i === CUT) {
      zones.add('path', { d: `M${x} ${y - 30}V${y + 30}`, class: 'f dashed bold' });
    } else zones.add('path', { d: `M${x - 34} ${y + 26}H${x + 34}`, class: 'f bold' });
  }

  stage.drawn(() => {
    put = stage.held ? null : under(at);
    if (!stage.held) at = put === null ? HOME : spot(put);
    const { groups: count, each, zones: names } = now(), over = under(at), y = 54;
    for (const g of [zones, groups, pair]) g.clear();
    names.forEach((name, i) => {
      zones.add('rect', { x: x0(i), y: ZONE[0], width: WIDE, height: ZONE[1], rx: 14, class: over === i ? 'e bold' : 'f', style: over === i ? '' : 'stroke-opacity:.5' });
      zones.add('text', { x: x0(i) + WIDE / 2, y: ZONE[0] + ZONE[1] - 9, class: 'middle', style: `--c:var(--text);${over === i ? 'font-weight:600' : ''}` }, name);
      if (put !== i || i === STAY) sign(i, spot(i));
    });
    for (let i = 0; i < count; i++) {
      const x = 360 * (i + 0.5) / count;
      group(groups, x, y, each);
      if (put === CUT && story === 2) half(groups, x + 15, y + 8, 'c');
    }
    const [x, h] = at;
    if (put === null) pair.add('circle', { cx: x, cy: h, r: 34, class: 'e halo', style: 'fill:var(--card);fill-opacity:.6' });
    if (put === MORE) {
      const seats = story === 2 ? [-15, 15] : [-36, -12];
      if (story === 0) { for (const d of seats) child(pair, x + d, h - 8, 'c'); boat(pair, x, h + 26); }
      else if (story === 1) { tube(pair, x, h); for (const d of seats) ball(pair, x + d, h, 'c'); }
      else { plate(pair, x, h, 34); for (const d of seats) pancake(pair, x + d, h, 'c'); }
    } else if (put === CUT && story === 1) {
      for (const d of [-15, 15]) { half(pair, x + d, h + 3, 'c'); pair.add('path', { d: `M${x + d - 14} ${h - 3}a14 14 0 0 1 28 0Z`, class: 'c dot' }); }
    } else if (put === CUT) {
      for (const d of [-15, 15]) for (const s of [0, 1]) pair.add('path', { d: `M${x + d - 14} ${h + (s ? 3 : -3)}a14 14 0 0 ${s ? 0 : 1} 28 0Z`, class: 'c dashed' });
    } else two(pair, x, h);
  });
  stage.numbers(() => (put === null ? '$14 \\div 4 = 3 \\text{ R } \\c{2}$ | [c:2 are left]' : now().says[put]));
  stage.handle({
    at: () => at, to: (x, y) => { at = [limit(x, 40, 320), limit(y, 130, 262)]; },
    axes: [{ label: 'Where the two go', min: 0, max: 3, step: 1, get: () => (put === null ? 0 : put + 1), set: (v) => { at = v ? spot(Math.min(v, now().zones.length) - 1) : HOME; },
      say: () => (put === null ? 'in the middle' : now().zones[put]) }],
  });
  stage.choice({ label: 'The story', options: ['Boats', 'Balls', 'Pancakes'], get: () => story, set: start });
  const to = (i, zone) => () => { start(i); at = spot(zone); stage.update(); };
  const pull = (name, zone) => async (film) => { if (name) await film.press(name, 0.5); await film.move(HOME, spot(zone), 1.5); await film.wait(0.5); };
  return {
    checks: { boats: () => story === 0 && put === MORE, balls: () => story === 1 && put === STAY, pancakes: () => story === 2 && put === CUT },
    solve: { boats: to(0, MORE), balls: to(1, STAY), pancakes: to(2, CUT) },
    film: { boats: pull('', MORE), balls: pull('Balls', STAY), pancakes: pull('Pancakes', CUT) },
  };
});
