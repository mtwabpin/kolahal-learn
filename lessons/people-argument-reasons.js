// An argument with two reasons. Pip is pulled between the owls, the other birds and the animals that are no birds: where both reasons are true, is the conclusion true as well?
visual('people-argument-reasons', (stage) => {
  const BIRDS = { x: 178, y: 118, r: 100 }, OWLS = { x: 140, y: 134, r: 50 }, WORDS = ['a bird', 'an owl', 'no bird', 'no owl'];
  // What the second reason says, and what the argument makes of it.
  const SAYS = [(p) => p.bird, (p) => p.owl, (p) => !p.bird, (p) => !p.owl], ENDS = [1, 0, 3, 2];
  let form = 0, pip = [46, 48];
  const within = (c, [x, y]) => Math.hypot(x - c.x, y - c.y) < c.r, kind = () => ({ bird: within(BIRDS, pip), owl: within(OWLS, pip) });
  const reason = () => SAYS[form](kind()), ends = () => SAYS[ENDS[form]](kind());
  const svg = stage.svg(360, 318, 'A circle for all birds, in it a circle for all owls, and Pip, an animal that can be moved');
  const ring = ({ x, y, r }) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, ALL = 'M20 6H340Q352 6 352 18V218Q352 230 340 230H20Q8 230 8 218V18Q8 6 20 6Z';
  const where = svg.add('path', { class: 'e area plain', 'fill-rule': 'evenodd' });
  svg.add('path', { d: ALL, class: 'f' });
  svg.add('path', { d: ring(BIRDS), class: 'a bold' });
  svg.add('path', { d: ring(OWLS), class: 'b bold' });
  svg.add('text', { x: 198, y: 40, class: 'a strong middle' }, 'birds');
  svg.add('text', { x: 140, y: 104, class: 'b strong middle' }, 'owls');
  svg.add('text', { x: 342, y: 220, class: 'end' }, 'all animals');
  const rows = [0, 1, 2].map((i) => [svg.add('text', { x: 14, y: 258 + i * 25, class: 'strong' }), svg.add('text', { x: 346, y: 258 + i * 25, class: 'strong end' })]), pet = svg.group();
  /** Pip as it looks there: an owl, another bird, or a cat. */
  function draw([x, y], { bird, owl }) {
    pet.clear();
    const g = pet.group({ transform: `translate(${x} ${y})` }), dot = (cx, cy, r, style) => g.add('circle', { cx, cy, r, style: `stroke:none;fill:${style}` });
    if (owl) {
      g.add('path', { d: 'M-15 -16L-7 -12H7L15 -16V6Q13 18 0 18Q-13 18 -15 6Z', class: 'b solid', style: 'stroke:var(--card);stroke-width:2' });
      for (const s of [-6, 6]) { dot(s, -3, 5.5, 'var(--card)'); dot(s, -3, 2.5, 'var(--text)'); }
      g.add('path', { d: 'M-3 3H3L0 8Z', style: 'stroke:none;fill:var(--card)' });
    } else if (bird) {
      g.add('path', { d: 'M12 -6L23 -2L12 2Z', class: 'b solid plain' });
      g.add('path', { d: 'M-24 -6L-12 0Q-8 14 4 14Q16 12 16 -4Q14 -14 6 -14Q-2 -14 -3 -5L-10 -3Z', class: 'a solid', style: 'stroke:var(--card);stroke-width:2' });
      dot(8, -6, 2, 'var(--card)');
    } else {
      g.add('path', { d: 'M-15 -16L-5 -11H5L15 -16V4Q13 16 0 16Q-13 16 -15 4Z', class: 'f solid', style: 'stroke:var(--card);stroke-width:2' });
      for (const s of [-6, 6]) dot(s, -1, 2.2, 'var(--card)');
      g.add('path', { d: 'M-6 8L-20 5M-6 10L-20 11M6 8L20 5M6 10L20 11', class: 'f' });
    }
    g.add('circle', { r: 25, class: 'e halo' });
  }
  stage.drawn(() => {
    svg.set(where, { d: [ring(BIRDS), ring(OWLS), ALL + ring(BIRDS), ALL + ring(OWLS)][form] });
    const truth = [true, reason(), ends()], words = ['Every owl is a bird.', `Pip is ${WORDS[form]}.`, `So Pip is ${WORDS[ENDS[form]]}.`];
    rows.forEach(([a, b], i) => { svg.set(a, {}, words[i]); svg.set(b, { class: `${truth[i] ? 'd' : 'c'} strong end` }, truth[i] ? 'true' : 'not true'); });
    draw(pip, kind());
  });
  stage.choice({ label: 'The second reason', options: WORDS.map((w) => `Pip is ${w}`), get: () => form, set: (v) => { form = v; } });
  // Never on a line, where it isn't clear what Pip is.
  function put(x, y) {
    pip = [limit(x, 34, 326), limit(y, 32, 204)];
    for (const c of [OWLS, BIRDS]) {
      const d = Math.hypot(pip[0] - c.x, pip[1] - c.y), far = d < c.r ? Math.min(d, c.r - 7) : Math.max(d, c.r + 7);
      if (d > 1 && far !== d) pip = [c.x + (pip[0] - c.x) * far / d, c.y + (pip[1] - c.y) * far / d];
    }
  }
  const name = () => { const k = kind(); return k.owl ? 'an owl' : k.bird ? 'a bird, no owl' : 'no bird'; };
  stage.handle({ at: () => pip, to: put, axes: [{ label: 'Pip, across', min: 34, max: 326, step: 1, get: () => pip[0], set: (v) => put(v, pip[1]), say: name }, { label: 'Pip, up and down', min: 32, max: 204, step: 1, get: () => pip[1], set: (v) => put(pip[0], v), say: name }] });
  const is = (f, end) => () => !stage.held && form === f && reason() && ends() === end, set = (f, at) => () => { form = f; put(...at); stage.update(); };
  return {
    checks: { breaks: is(0, false), holds: is(1, true), no: is(3, false) },
    solve: { breaks: set(0, [224, 120]), holds: set(1, [140, 146]), no: set(3, [224, 120]) },
  };
});
