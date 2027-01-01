// How a wound closes: a finger brings platelets into a cut, where each that sticks calls more. Then it pulls threads across, which catch red cells, and then the days on.
visual('biology-clot-net', (stage) => {
  const W = 360, H = 318, ROOF = 152, FLOOR = 262, FULL = 13, NETS = 3, DAYS = 10, HOME = [60, 208], HOLE = [180, 140], LEFT = [112, 92], RIGHT = [248, 92];
  let stuck = 0, nets = 0, day = 0, hand = [...HOME];

  // ---- What happens ----

  /** One more platelet sticks, and each that stuck before calls two more: 1, 4, 13. */
  const stick = () => { stuck = Math.min(FULL, 3 * stuck + 1); };
  const plugged = () => stuck >= FULL, netted = () => nets >= NETS;
  const home = () => (plugged() ? LEFT : HOME), goal = () => (plugged() ? RIGHT : HOLE);
  /** How much runs out, from 1 to 0: the plug holds back most of it, and the net the rest. */
  const leak = () => (netted() ? 0 : plugged() ? 0.22 * (1 - nets / NETS) : 1 - 0.7 * stuck / FULL);

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A vessel under the skin with a cut in it, and blood that runs out');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 0, y: ROOF - 20, width: W, height: FLOOR - ROOF + 40, class: 'c plain', style: mix(38) });
  svg.add('rect', { x: 0, y: ROOF, width: W, height: FLOOR - ROOF, class: 'b plain', style: mix(18) });
  svg.add('text', { x: 10, y: 24 }, 'outside');
  const tissue = ['', ''].map(() => svg.add('path', { class: 'f', style: `${mix(26)};stroke-width:2` }));
  const walls = ['', ''].map(() => svg.add('path', { class: 'c', style: mix(60) }));
  svg.add('text', { x: 10, y: 66, style: 'fill:var(--text);stroke:none' }, 'skin');
  svg.add('text', { x: 10, y: ROOF - 5, style: 'fill:var(--text);stroke:none' }, 'wall of the vessel');
  // Once it has healed, no line is left between the two sides.
  const healed = [[41.5, ROOF - 21.5, 'f', 26], [ROOF - 19, ROOF - 1, 'c', 60]].map(([y, to, c, much]) => svg.add('rect', { x: 175, y, width: 10, height: to - y, class: `${c} plain`, style: mix(much) }));
  const inside = svg.group(), drops = svg.group(), clot = svg.group(), threads = svg.group(), top = svg.add('path', { class: 'c', style: mix(75) });
  const arrow = svg.arrow('f bold');
  arrow.to(268, 300, 318, 300);
  svg.add('text', { x: 258, y: 304, class: 'end' }, 'the blood flows');
  const loose = svg.group();
  const redCell = (into, x, y, r = 11) => { into.add('ellipse', { cx: x, cy: y, rx: r, ry: r * 0.86, class: 'c', style: mix(62) }); into.add('ellipse', { cx: x, cy: y, rx: r * 0.45, ry: r * 0.38, class: 'c plain', style: mix(36) }); };
  /** A platelet: smooth while it drifts, and with arms once it sticks. */
  function platelet(into, x, y, arms, r = 7) {
    if (arms) for (let i = 0; i < 7; i++) into.add('path', { d: `M${x} ${y}l${(r + 5) * Math.cos(i * TAU / 7 + x)} ${(r + 5) * Math.sin(i * TAU / 7 + x)}`, class: 'a', style: 'stroke-width:2.5' });
    into.add('circle', { cx: x, cy: y, r, class: 'a', style: mix(arms ? 75 : 45) });
  }
  // From the edges of the cut to its middle, where they come to stick.
  const PLUG = [[147, 143], [213, 143], [163, 145], [197, 145], [180, 146], [150, 126], [210, 126], [168, 129], [192, 129], [158, 111], [202, 111], [172, 113], [188, 112]];
  const CAUGHT = [[150, 88], [207, 86], [180, 97], [166, 72], [196, 68], [136, 68], [224, 66], [180, 52], [152, 50], [210, 48]];
  const CELLS = [[26, 176], [104, 180], [150, 196], [214, 190], [262, 176], [318, 186], [30, 240], [100, 238], [146, 236], [198, 232], [246, 226], [292, 238], [338, 228]];

  const handleShown = () => !netted();
  let handle, slider;
  stage.drawn(() => {
    // What was let go of: near the cut a platelet sticks, and at the other side a thread holds.
    if (!stage.held) {
      if (!netted() && Math.hypot(hand[0] - goal()[0], hand[1] - goal()[1]) < (plugged() ? 44 : 50)) { if (plugged()) nets++; else stick(); }
      hand = [...home()];
    }
    // The cut gets narrower from below as the days go on.
    const close = limit(day / 8, 0, 1), low = 42 * (1 - close), high = 62 * (1 - limit((day - 2) / 7, 0, 1));
    [-1, 1].forEach((s, i) => {
      const edge = s < 0 ? -4 : W + 4;
      svg.set(tissue[i], { d: `M${edge} 40H${180 + s * high}L${180 + s * low} ${ROOF - 20}H${edge}Z` });
      svg.set(walls[i], { d: `M${edge} ${ROOF - 20}H${180 + s * low}V${ROOF}H${edge}Z` });
    });
    for (const e of healed) svg.show(e, netted() && day >= DAYS);
    inside.clear();
    CELLS.forEach(([x, y]) => redCell(inside, x, y));
    for (const [x, y] of [[184, 212], [286, 206], [128, 216], [330, 256 - 50]]) platelet(inside, x, y, false, 5);
    drops.clear();
    for (let i = 0; i < Math.round(leak() * 12); i++) redCell(drops, 180 + [0, -16, 18, -32, 34, -6, 12, -58, 62, -84, 92, 2][i], [30, 58, 74, 32, 34, 92, 112, 30, 30, 32, 31, 130][i], 9);
    const fade = 1 - limit((day - 1) / 8, 0, 1);
    clot.clear();
    svg.set(clot.root, { opacity: fade });
    svg.set(threads.root, { opacity: fade });
    PLUG.slice(0, stuck).forEach(([x, y]) => platelet(clot, x, y, true));
    CAUGHT.slice(0, [0, 3, 7, 10][nets]).forEach(([x, y]) => redCell(clot, x, y, 10));
    threads.clear();
    for (let i = 0; i < nets * 4; i++) {
      const a = 46 + (i * 29) % 84, b = 46 + (i * 47 + 20) % 84, at = (y) => 62 - (y - 40) / 92 * 20;
      threads.add('path', { d: `M${180 - at(a) - 5} ${a}Q180 ${(a + b) / 2 + (i % 2 ? 12 : -12)} ${180 + at(b) + 5} ${b}`, class: 'b', style: 'stroke-width:2.5' });
    }
    // The scab: what dries at the top. It falls off when the skin under it is closed.
    svg.show(top, netted() && day < DAYS);
    svg.set(top, { d: `M${176 - high} 40C${150 - high * 0.3} 26 ${210 + high * 0.3} 26 ${184 + high} 40Q180 54 ${176 - high} 40Z` });
    loose.clear();
    if (handleShown()) {
      if (plugged()) {
        loose.add('path', { d: `M${LEFT[0]} ${LEFT[1]}Q${(LEFT[0] + hand[0]) / 2} ${(LEFT[1] + hand[1]) / 2 + 14} ${hand[0]} ${hand[1]}`, class: 'b', style: 'stroke-width:3' });
        loose.add('circle', { cx: RIGHT[0], cy: RIGHT[1], r: 12, class: 'b dashed' });
        loose.add('circle', { cx: hand[0], cy: hand[1], r: 8, class: 'b grip' });
      } else platelet(loose, ...hand, false, 9);
      loose.add('circle', { cx: hand[0], cy: hand[1], r: 15, class: `${plugged() ? 'b' : 'a'} halo` });
    }
    handle?.show(handleShown());
    slider?.show(netted());
  });
  stage.numbers(() => {
    if (netted()) return day >= DAYS ? 'The skin is closed, and the clot is gone' : 'The clot holds: **no blood** runs out';
    return `[a:platelets] that stick: **${stuck}** | [b:threads]: **${nets * 4}** | blood runs out: **${stuck < 1 ? 'a lot' : plugged() ? 'a little' : 'less'}**`;
  });
  handle = stage.handle({
    at: () => hand, to: (x, y) => { hand = [limit(x, 16, W - 16), limit(y, 16, FLOOR - 10)]; },
    axes: [{ label: 'The platelet, or the thread', min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) hand = [...goal()]; }, say: () => '1 brings it to its place' }],
  });
  slider = stage.slider({ label: 'Days after the cut', max: DAYS, min: 0, color: 'e', get: () => day, set: (v) => { day = v; } });
  stage.draw();
  stage.buttons([['Start again', () => { [stuck, nets, day, hand] = [0, 0, 0, [...HOME]]; }]]);
  const go = (s, n, d) => () => { [stuck, nets, day] = [s, n, d]; hand = [...home()]; stage.update(); };
  const thrice = (from, to) => async (film) => { for (let i = 0; i < 3; i++) { await film.move(from, to, 0.9); await film.wait(0.3); } };
  return {
    checks: { plug: plugged, net: netted, healed: () => netted() && day >= DAYS },
    solve: { plug: go(FULL, 0, 0), net: go(FULL, NETS, 0), healed: go(FULL, NETS, DAYS) },
    film: { plug: thrice(HOME, HOLE), net: thrice(LEFT, RIGHT), healed: (film) => film.set(1, DAYS) },
  };
});
