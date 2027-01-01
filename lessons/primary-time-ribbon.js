// Minutes as a ribbon that is wound around a clock: after 60 of them a second round begins.
visual('primary-time-ribbon', (stage) => {
  const CX = 180, CY = 148, FACE = 62, FIRST = 78, WIDE = 20, READ = 45, MOST = 180; // the clock, where the ribbon begins, from one round to the next, minutes that are there already
  let all = 50;
  const far = (m) => FIRST + m / 60 * WIDE, at = (m, r = far(m)) => [CX + r * Math.sin(m / 60 * TAU), CY - r * Math.cos(m / 60 * TAU)];
  const put = (m) => { all = limit(snap(m, 5), READ, MOST); };
  const long = (m) => [m >= 60 ? `${Math.floor(m / 60)} h` : '', m % 60 ? `${m % 60} min` : ''].filter(Boolean).join(' ');
  /** The ribbon from minute a to minute b. */
  const ribbon = (a, b) => { let d = ''; for (let m = a; m < b + 1e-6; m += 1) d += `${d ? 'L' : 'M'}${at(m).map((v) => round(v, 1)).join(' ')}`; return d; };

  const svg = stage.svg(360, 296, 'A clock with a ribbon of minutes around it');
  svg.add('circle', { cx: CX, cy: CY, r: FACE, class: 'f bold' });
  let marks = '';
  for (let m = 0; m < 60; m += 5) marks += `M${at(m, FACE - (m % 15 ? 5 : 9)).map((v) => round(v, 1)).join(' ')}L${at(m, FACE).map((v) => round(v, 1)).join(' ')}`;
  svg.add('path', { d: marks, class: 'axis bold' });
  for (const m of [15, 30, 45, 60]) { const [x, y] = at(m, FACE - 20); svg.add('text', { x, y: y + 5, class: 'strong middle' }, m); }
  const FLAT = `stroke-width:${WIDE - 5};stroke-linecap:butt`;
  svg.add('path', { d: ribbon(0, READ), class: 'a', style: FLAT });
  const more = svg.add('path', { class: 'b', style: FLAT }), fives = svg.add('path', { style: 'stroke:var(--card);stroke-width:1.5;stroke-linecap:butt' });
  // Where a round is full.
  svg.add('path', { d: `M${CX} ${CY - FACE - 6}V12`, style: 'stroke:var(--text);stroke-width:2.5' });
  const rounds = [1, 2, 3].map((n) => svg.add('text', { x: 8, y: 20, class: 'strong' }, `${n} ${n > 1 ? 'rounds' : 'round'}: ${n} h`));
  const hand = svg.add('path', { class: 'e heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: 6, class: 'e dot' });
  const grip = svg.group();
  grip.add('circle', { r: 17, class: 'e halo', style: 'fill:var(--card);fill-opacity:.4' });
  grip.add('circle', { r: 12, class: 'e grip' });
  stage.drawn(() => {
    svg.set(more, { d: ribbon(READ, all) });
    svg.show(more, all > READ);
    let d = '';
    for (let m = 5; m < all; m += 5) { const r = far(m), h = m % 15 ? 3 : (WIDE - 5) / 2; d += `M${at(m, r - h).map((v) => round(v, 1)).join(' ')}L${at(m, r + h).map((v) => round(v, 1)).join(' ')}`; }
    svg.set(fives, { d });
    const [x, y] = at(all), [hx, hy] = at(all, FACE - 30);
    svg.set(hand, { d: `M${CX} ${CY}L${round(hx, 1)} ${round(hy, 1)}` });
    svg.set(grip.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    rounds.forEach((t, i) => svg.show(t, Math.floor(all / 60) === i + 1));
  });
  stage.numbers(() => `[a:${READ}] + [b:${all - READ}] = ${all} min${all >= 60 ? ` = **${long(all)}**` : ''}`);
  stage.handle({
    at: () => at(all),
    // The finger's minute on the clock, in the round that is nearest.
    to: (x, y) => { const m = Math.atan2(x - CX, CY - y) / TAU * 60, turn = (((m - all) % 60) + 90) % 60 - 30; put(all + turn); },
    axes: [{ label: 'Minutes in all', min: READ, max: MOST, step: 5, get: () => all, set: put, say: (m) => `${m} minutes, ${long(m)}` }],
  });
  const set = (m) => () => { put(m); stage.update(); };
  return { checks: { more: () => !stage.held && all === 75, two: () => !stage.held && all === 120, fifty: () => !stage.held && all === 110 }, solve: { more: set(75), two: set(120), fifty: set(110) } };
});
