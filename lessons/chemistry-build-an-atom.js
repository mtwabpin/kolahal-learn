// What atoms are made of: a nucleus of protons and neutrons, and electrons in their shells, with a stepper for each.
visual('chemistry-build-an-atom', (stage) => {
  const NAMES = ['', 'Hydrogen', 'Helium', 'Lithium', 'Beryllium', 'Boron', 'Carbon', 'Nitrogen', 'Oxygen', 'Fluorine', 'Neon'];
  const SHELLS = [2, 8, 2], RADII = [62, 96, 126], W = 360, H = 270, X = W / 2, Y = H / 2;
  const has = { protons: 1, neutrons: 0, electrons: 1 };
  const svg = stage.svg(W, H, 'An atom: its nucleus in the middle, and electrons in rings around it');
  const rings = RADII.map((r) => svg.add('circle', { cx: X, cy: Y, r, class: 'grid' }));
  const nucleus = svg.group(), cloud = svg.group();
  let angle = 0, balls = '';

  /** The nucleus: protons and neutrons mixed, packed from the middle out. */
  function pack() {
    const { protons, neutrons } = has, all = protons + neutrons, key = `${protons} ${neutrons}`;
    if (key === balls) return;
    balls = key;
    nucleus.clear();
    const places = Array.from({ length: all }, (_, i) => {
      const r = all < 2 ? 0 : 8.6 * Math.sqrt(i + 0.6), a = i * 2.39996;
      return [X + r * Math.cos(a), Y + r * Math.sin(a), i];
    });
    for (const [x, y, i] of places.reverse()) {
      // Spread evenly, so that neither kind is all on one side.
      const proton = Math.floor((i + 1) * protons / all) > Math.floor(i * protons / all);
      nucleus.add('circle', { cx: x, cy: y, r: 10, class: `${proton ? 'c' : 'f'} dot` });
      if (proton) nucleus.add('path', { d: `M${x - 4} ${y}h8M${x} ${y - 4}v8`, style: 'stroke:var(--card);stroke-width:2' });
    }
  }
  function draw() {
    pack();
    cloud.clear();
    let rest = has.electrons;
    SHELLS.forEach((room, s) => {
      const count = Math.min(rest, room);
      rest -= count;
      svg.show(rings[s], count > 0);
      for (let i = 0; i < count; i++) {
        const a = (s % 2 ? -1 : 1) * angle * (1 - s * 0.25) + i / count * TAU - Math.PI / 2, x = X + RADII[s] * Math.cos(a), y = Y + RADII[s] * Math.sin(a);
        cloud.add('circle', { cx: x, cy: y, r: 7, class: 'a dot' });
        cloud.add('path', { d: `M${x - 3} ${y}h6`, style: 'stroke:var(--card);stroke-width:2' });
      }
    });
  }
  const charge = () => has.protons - has.electrons;
  stage.drawn(draw);
  stage.numbers(() => {
    const { protons, neutrons } = has, c = charge();
    if (!protons) return 'No protons: not an atom';
    return `**${NAMES[protons]}-${protons + neutrons}** | ${c === 0 ? 'no charge' : `charge ${c > 0 ? '+' : '−'}${Math.abs(c)}`}`;
  });
  for (const [key, label, color, max] of [['protons', 'Protons', 'c', 10], ['neutrons', 'Neutrons', 'f', 12], ['electrons', 'Electrons', 'a', 12]]) {
    stage.stepper({ label, color, max, min: key === 'protons' ? 1 : 0, get: () => has[key], set: (v) => { has[key] = v; } });
  }
  stage.motion((s) => { angle += s * 0.5; draw(); });
  const set = (protons, neutrons, electrons) => () => { Object.assign(has, { protons, neutrons, electrons }); stage.update(); };
  return {
    checks: {
      helium: () => has.protons === 2 && has.neutrons === 2 && has.electrons === 2,
      carbon: () => has.protons === 6 && has.neutrons === 6 && has.electrons === 6,
      heavier: () => has.protons === 6 && has.neutrons > 6,
    },
    solve: { helium: set(2, 2, 2), carbon: set(6, 6, 6), heavier: set(6, 8, 6) },
  };
});
