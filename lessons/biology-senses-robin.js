// The line of a magnetic field through a robin. A finger turns it, as coils around a cage do. A needle follows the arrow's tip, and the robins go to the side on which the
// line runs down into the ground, whichever end the tip is at. On a level line they find no direction.
visual('biology-senses-robin', (stage) => {
  let dip = 65; // where the tip points, in degrees: 0 level to the north, 90 down, −90 up, 180 level to the south
  const north = () => Math.cos(dip * Math.PI / 180), down = () => Math.sin(dip * Math.PI / 180);
  const lost = () => Math.abs(down()) < 0.1 || Math.abs(north()) < 0.1;
  /** 1 when robins take the north for poleward, −1 for the south: the side on which the line makes the smaller angle with straight down. */
  const poleward = () => (lost() ? 0 : Math.sign(north() * down()));
  // How each of twelve birds strays from the mean, and where it goes without one: chosen once.
  const STRAY = [-38, -24, -17, -11, -6, -2, 3, 7, 12, 19, 27, 36], ANY = STRAY.map((_, i) => i * 137.5 % 360);

  const W = 360, H = 306, C = [180, 96], REACH = 78, LOW = 254;
  const svg = stage.svg(W, H, 'A robin from the side with the line of the magnetic field through it, and from above a compass needle and the ways twelve robins take');
  svg.add('rect', { x: 2, y: 2, width: 356, height: 190, rx: 14, style: 'stroke:none;fill:color-mix(in srgb, var(--info) 8%, var(--card))' });
  svg.add('path', { d: 'M2 158Q60 150 120 158T250 157T358 155V178Q358 192 344 192H16Q2 192 2 178Z', style: 'stroke:none;fill:color-mix(in srgb, var(--good) 22%, var(--card))' });
  svg.add('text', { x: 14, y: C[1] + 5, class: 'strong' }, 'south');
  svg.add('text', { x: 346, y: C[1] + 5, class: 'strong end' }, 'north');
  svg.add('path', { d: `M${C[0]} ${C[1]}V186`, class: 'f dashed' });
  const wedge = svg.add('path', { class: 'd area plain' }), axis = svg.add('path', { class: 'a dashed bold' }), arrow = svg.arrow('a heavy');
  const bird = svg.group();
  bird.add('path', { d: 'M-34 6L-17 0C-12 -9 0 -14 11 -13C16 -19 27 -18 29 -10L36 -7L29 -5C29 6 18 14 4 13C-6 12 -13 9 -18 6L-33 11Z', style: 'fill:color-mix(in srgb, var(--text) 52%, var(--card));stroke:var(--card);stroke-width:2' });
  bird.add('path', { d: 'M15 -13C21 -14 27 -10 27 -4C26 5 20 11 12 12C16 4 13 -5 15 -13Z', style: 'stroke:none;fill:color-mix(in srgb, var(--bad) 75%, var(--warn))' });
  const wing = bird.add('path', { d: 'M8 -4C0 -14 -8 -30 -24 -36C-20 -22 -18 -6 -6 4C0 7 7 3 8 -4Z', style: 'fill:color-mix(in srgb, var(--text) 68%, var(--card));stroke:var(--card);stroke-width:1.5' });
  void wing;
  bird.add('circle', { cx: 23, cy: -11, r: 1.8, style: 'fill:var(--card);stroke:none' });
  const grip = [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })];

  const RING = 36, NEEDLE = [92, LOW], CAGE = [268, LOW];
  for (const [[x, y], name] of [[NEEDLE, 'a needle'], [CAGE, '12 robins, a model']]) {
    svg.add('circle', { cx: x, cy: y, r: RING, class: 'f' });
    svg.add('text', { x: x - RING - 9, y: y + 5, class: 'end' }, 'S');
    svg.add('text', { x: x + RING + 9, y: y + 5 }, 'N');
    svg.add('text', { x, y: LOW - RING - 9, class: 'strong middle' }, name);
  }
  const needle = svg.group();
  needle.add('path', { d: 'M28 0L0 -6V6Z', class: 'a solid plain' });
  needle.add('path', { d: 'M-28 0L0 -6V6Z', class: 'f solid plain' });
  const ways = STRAY.map(() => svg.add('circle', { r: 3.5, class: 'd solid plain' })), mean = svg.arrow('d heavy');

  const tip = (r = REACH, turn = 0) => [C[0] + r * Math.cos((dip + turn) * Math.PI / 180), C[1] + r * Math.sin((dip + turn) * Math.PI / 180)];
  function draw() {
    const [x, y] = tip(), [bx, by] = tip(REACH, 180), p = poleward();
    svg.set(axis, { d: `M${bx} ${by}L${x} ${y}` });
    arrow.to(C[0], C[1], ...tip(REACH - 8), 12);
    for (const g of grip) svg.set(g, { cx: x, cy: y });
    // The smaller angle between the line and straight down.
    svg.show(wedge, p !== 0);
    const end = down() > 0 ? tip(50) : tip(50, 180);
    svg.set(wedge, { d: `M${C[0]} ${C[1]}L${C[0]} ${C[1] + 50}A50 50 0 0 ${end[0] > C[0] ? 0 : 1} ${round(end[0], 1)} ${round(end[1], 1)}Z` });
    svg.set(bird.root, { transform: `translate(${C[0]} ${C[1]})${p < 0 ? ' scale(-1 1)' : ''}`, opacity: p ? 1 : 0.55 });
    const flat = Math.abs(north()) < 0.02 ? 90 : north() > 0 ? 0 : 180;
    svg.set(needle.root, { transform: `translate(${NEEDLE[0]} ${NEEDLE[1]}) rotate(${flat})` });
    ways.forEach((w, i) => { const a = (p ? STRAY[i] + (p < 0 ? 180 : 0) : ANY[i]) * Math.PI / 180; svg.set(w, { cx: CAGE[0] + RING * Math.cos(a), cy: CAGE[1] + RING * Math.sin(a) }); });
    mean.to(CAGE[0] - p * 14, CAGE[1], CAGE[0] + p * 24, CAGE[1], 10);
  }
  stage.drawn(draw);
  const points = () => `${Math.abs(down()) < 0.01 ? 'level' : Math.abs(north()) < 0.01 ? 'straight' : `${say(Math.round(Math.asin(Math.abs(down())) * 180 / Math.PI))}°`}${Math.abs(down()) < 0.01 ? '' : down() > 0 ? ' down' : ' up'}${Math.abs(north()) < 0.01 ? '' : north() > 0 ? ' to the north' : ' to the south'}`;
  stage.numbers(() => `[a:The tip] points **${points()}** | the robins go **${['south', 'every way', 'north'][poleward() + 1]}**`);
  const turn = (v) => { dip = ((snap(v, 5) + 540) % 360) - 180; };
  stage.handle({ at: tip, to: (x, y) => turn(Math.atan2(y - C[1], x - C[0]) * 180 / Math.PI), axes: [{ label: 'The tip of the magnetic field', min: -180, max: 175, step: 5, get: () => dip, set: turn, say: points }] });
  const near = (v) => !stage.held && Math.abs(((dip - v + 540) % 360) - 180) <= 5, go = (v) => () => { dip = v; stage.update(); };
  return { checks: { half: () => near(-115), up: () => near(-65), level: () => !stage.held && Math.abs(down()) < 0.05 }, solve: { half: go(-115), up: go(-65), level: go(0) } };
});
