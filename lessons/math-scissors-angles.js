// A pair of scissors: two straight lines that cross, and the four angles between them.
visual('math-scissors-angles', (stage) => {
  const X = 180, Y = 132, BLADE = 142, GRIP = 118, R = 32, FAR = 54;
  let open = 30; // between the blades, in degrees
  const at = (d, r) => [X + r * Math.cos(d * Math.PI / 180), Y - r * Math.sin(d * Math.PI / 180)], n = (p) => p.map((v) => round(v, 1)).join(' ');
  const wedge = (from, to) => `M${X} ${Y}L${n(at(from, R))}A${R} ${R} 0 0 0 ${n(at(to, R))}Z`;

  const svg = stage.svg(360, 266, 'Scissors, with the four angles around their screw');
  const wedges = ['a', 'b', 'a', 'b'].map((c) => svg.add('path', { class: `${c} area` }));
  const arms = [0, 1].map(() => ({ line: svg.add('path', { class: 'f heavy' }), ring: svg.add('circle', { r: 20, class: 'f heavy' }) }));
  svg.add('circle', { cx: X, cy: Y, r: 5, class: 'dot' });
  const words = ['a', 'b', 'a', 'b'].map((c) => svg.add('text', { class: `${c} strong middle` }));
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const h = open / 2, edges = [-h, h, 180 - h, 180 + h, 360 - h];
    wedges.forEach((w, i) => svg.set(w, { d: wedge(edges[i], edges[i + 1]) }));
    words.forEach((t, i) => { const [x, y] = at((edges[i] + edges[i + 1]) / 2, i % 2 ? FAR - 4 : FAR + 4); svg.set(t, { x, y: y + 5 }, `${i % 2 ? 180 - open : open}°`); });
    arms.forEach(({ line, ring }, i) => {
      const d = i ? -h : h, [cx, cy] = at(d + 180, GRIP);
      svg.set(line, { d: `M${n(at(d, BLADE))}L${n(at(d + 180, GRIP - 20))}` });
      svg.set(ring, { cx, cy });
    });
    svg.set(grip.root, { transform: `translate(${n(at(180 - h, GRIP))})` });
  });
  stage.numbers(() => `[a:${open}°] + [b:${180 - open}°] = **180°**`);
  const setOpen = (d) => { open = limit(Math.round(d / 5) * 5, 25, 130); };
  stage.handle({ at: () => at(180 - open / 2, GRIP), to: (x, y) => setOpen(2 * Math.atan2(Y - y, X - x) * 180 / Math.PI),
    axes: [{ label: 'The angle between the blades', min: 25, max: 130, step: 5, get: () => open, set: setOpen, say: (v) => `${v} degrees` }] });
  const set = (d) => () => { setOpen(d); stage.update(); };
  return { checks: { fifty: () => open === 50, twice: () => open === 60, equal: () => open === 90 }, solve: { fifty: set(50), twice: set(60), equal: set(90) } };
});
