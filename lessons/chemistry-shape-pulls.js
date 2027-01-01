// When a molecule has a plus and a minus side: two atoms pull at the electrons of the one between them. A finger bends the molecule, and
// the two pulls, added as arrows, cancel or don't.
visual('chemistry-shape-pulls', (stage) => {
  // The atoms left, middle and right with their electronegativity (Pauling), and the measured angle between the bonds.
  const PULL = { C: 2.55, O: 3.44, S: 2.58, H: 2.2 }, COLOR = { C: 'f', O: 'a', S: 'b', H: 'c' };
  const KINDS = [['O', 'C', 'O', 180, 'carbon dioxide'], ['H', 'O', 'H', 104.5, 'water'], ['S', 'C', 'O', 180, 'carbonyl sulfide']];
  let kind = 0, angle = 120;
  const now = () => KINDS[kind], real = () => angle === now()[3];
  const bend = (v) => { angle = Math.abs(v - now()[3]) < 3 ? now()[3] : limit(snap(v, 0.5), 80, 180); };
  /** The way from the middle atom to the left (-1) or right (1) one. */
  const way = (side) => { const a = angle / 720 * TAU; return [side * Math.sin(a), Math.cos(a)]; };
  /** How hard the electrons of a bond are pulled outward; under 0 it is toward the middle. */
  const pull = (side) => PULL[now()[side + 1]] - PULL[now()[1]];
  const sum = () => [0, 1].map((k) => way(-1)[k] * pull(-1) + way(1)[k] * pull(1));

  const X = 180, Y = 96, LONG = 98, PX = 40, svg = stage.svg(360, 282, 'A molecule of three atoms that can be bent, with an arrow for the pull in each bond, and one for both together');
  const bonds = [-1, 1].map(() => svg.add('path', { class: 'f heavy' })), pulls = [-1, 1].map(() => svg.arrow('d bold'));
  const atoms = [-1, 0, 1].map((side) => ({ halo: side ? svg.add('circle', { r: 27, class: 'halo' }) : null, ball: svg.add('circle', { r: side ? 22 : 24 }), name: svg.add('text', { class: 'middle on', style: 'font-size:17px' }), sign: svg.add('text', { class: 'strong middle' }) }));
  const both = svg.arrow('e heavy'), none = svg.add('circle', { cx: X, cy: 214, r: 5, class: 'e solid' });
  svg.add('text', { x: X, y: 275, class: 'e middle' }, 'both pulls together');
  function draw() {
    const tiny = (v) => Math.abs(v) < 0.1;
    [-1, 1].forEach((side, k) => {
      const [x, y] = way(side), p = pull(side), long = Math.abs(p) * PX, mid = 50, from = mid - Math.sign(p) * long / 2, to = mid + Math.sign(p) * long / 2;
      // Beside the bond, on the outer side.
      const n = [side * y * 17, -side * x * 17], at = (t) => [X + x * t + n[0], Y + y * t + n[1]];
      svg.set(bonds[k], { d: `M${X} ${Y}L${X + x * LONG} ${Y + y * LONG}` });
      if (tiny(p)) pulls[k].show(false); else pulls[k].to(...at(from), ...at(to), 9);
    });
    atoms.forEach(({ halo, ball, name, sign }, i) => {
      const side = i - 1, [x, y] = side ? way(side) : [0, 0], c = COLOR[now()[i]], cx = X + x * LONG, cy = Y + y * LONG;
      const p = side ? pull(side) : -(pull(-1) + pull(1));
      if (halo) svg.set(halo, { cx, cy, class: `${c} halo` });
      svg.set(ball, { cx, cy, class: `${c} dot` });
      svg.set(name, { x: cx, y: cy + 6 }, now()[i]);
      svg.set(sign, side ? { x: cx + side * 40, y: cy + 5 } : { x: cx, y: cy - 34 }, tiny(p) ? '' : p > 0 ? 'δ−' : 'δ+');
    });
    const s = sum(), long = Math.hypot(...s) * PX, [x, y] = s.map((v) => v * PX / 2);
    svg.show(none, long < 2);
    if (long < 2) both.show(false); else both.to(X - x, 214 - y, X + x, 214 + y, 13);
  }
  stage.drawn(draw);
  stage.numbers(() => `${say(angle, 1)}° | ${real() ? `**${now()[4]}**` : 'bent by hand'} | [e:together] ${is(Math.hypot(...sum()))}`);
  // Both ends move alike, so that the molecule stays upright.
  for (const side of [-1, 1]) {
    stage.handle({
      at: () => [X + way(side)[0] * LONG, Y + way(side)[1] * LONG], to: (x, y) => bend(Math.atan2(Math.max(0, (x - X) * side), Math.max(0, y - Y)) * 720 / TAU),
      axes: side < 0 ? [{ label: 'The angle between the bonds', min: 80, max: 180, step: 0.5, get: () => angle, set: bend, say: (v) => `${round(v, 1)} degrees` }] : [],
    });
  }
  stage.choice({ label: 'The atoms', options: KINDS.map((k) => k.slice(0, 3).join(' ')), get: () => kind, set: (v) => { kind = v; angle = v === 1 ? 150 : 120; } });
  const set = (k) => () => { kind = k; angle = now()[3]; stage.update(); };
  return { checks: { cancel: () => kind === 0 && real(), water: () => kind === 1 && real(), uneven: () => kind === 2 && real() }, solve: { cancel: set(0), water: set(1), uneven: set(2) } };
});
