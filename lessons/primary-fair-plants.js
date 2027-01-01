// From a table to a picture: five plants on a scale, above the table with their heights. A finger pulls each one as high as its number says,
// guesses the week that nobody measured, and finds where the line is steepest.
visual('primary-fair-plants', (stage) => {
  const TRUE = [5, 10, 30, null, 50], X = (i) => 74 + i * 62, FLOOR = 232, CM = 3.5, Y = (cm) => FLOOR - cm * CM, LOW = 302;
  const high = [5, 0, 0, 0, 0];
  let gap = 3; // the piece of the line that is looked at: from week gap + 1 to the next
  const measured = () => TRUE.every((v, i) => v === null || v === high[i]), between = () => high[3] >= 35 && high[3] <= 45, grown = (i) => high[i + 1] - high[i];

  const svg = stage.svg(360, 322, 'Five plants in a row on a scale from 0 to 60 cm, and under each the week and its height');
  for (let cm = 0; cm <= 60; cm += 10) {
    svg.add('line', { x1: 44, x2: 352, y1: Y(cm), y2: Y(cm), class: cm ? 'grid' : 'axis' });
    svg.add('text', { x: 36, y: Y(cm) + 5, class: 'end' }, cm);
  }
  svg.add('text', { x: 36, y: 11, class: 'end' }, 'cm');
  svg.add('text', { x: 36, y: 258, class: 'end' }, 'week');
  svg.add('text', { x: 36, y: 280, class: 'end' }, 'cm');
  const band = svg.add('rect', { y: 16, height: 272, width: 62, rx: 8, class: 'e area plain', style: 'fill-opacity:.18' });
  TRUE.forEach((v, i) => {
    svg.add('text', { x: X(i), y: 258, class: 'middle' }, i + 1);
    svg.add('text', { x: X(i), y: 281, class: 'strong middle' }, v ?? '?');
  });
  const stems = svg.add('path', { class: 'd heavy' }), leaves = svg.add('path', { class: 'd solid plain' }), line = svg.add('path', { class: 'e bold' }), more = svg.add('text', { y: 30, class: 'strong middle e' });
  const heads = TRUE.map(() => {
    const g = svg.group();
    for (let k = 0; k < 8; k++) g.add('ellipse', { cx: 0, cy: -10, rx: 3.6, ry: 6, class: 'b solid plain', transform: `rotate(${k * 45})` });
    g.add('circle', { r: 7, style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
    return g;
  });
  const look = svg.group();
  look.add('path', { d: 'M-31 0H31', class: 'e heavy', style: 'stroke-opacity:.5' });
  look.add('circle', { r: 14, class: 'e halo' });
  look.add('circle', { r: 8, class: 'e grip' });
  const leaf = (x, y, s) => `M${x} ${y}q${s * 8} -12 ${s * 18} -8q${-s * 6} 10 ${-s * 18} 8Z`;
  function draw() {
    svg.set(stems, { d: high.map((cm, i) => `M${X(i)} ${FLOOR}V${Y(cm) + 1}`).join('') });
    // A pair of leaves for each 10 cm.
    svg.set(leaves, { d: high.map((cm, i) => Array.from({ length: Math.floor((cm - 1) / 10) + (cm > 0) }, (_, k) => [-1, 1].map((s) => leaf(X(i), FLOOR - 4 - k * 10 * CM, s)).join('')).join('')).join('') });
    high.forEach((cm, i) => svg.set(heads[i].root, { transform: `translate(${X(i)} ${Y(cm)})`, style: TRUE[i] === null ? 'opacity:.65' : null }));
    const on = measured();
    for (const e of [band, more, look]) svg.show(e, on && between());
    svg.show(line, on);
    // Until week 4 has a guess, the line goes from week 3 to week 5.
    svg.set(line, { d: high.map((cm, i) => [X(i), Y(cm), i]).filter(([, , i]) => i !== 3 || between()).map(([x, y], k) => `${k ? 'L' : 'M'}${x} ${y}`).join(''), 'stroke-dasharray': between() ? null : '3 6' });
    const middle = (X(gap) + X(gap + 1)) / 2;
    svg.set(band, { x: X(gap) });
    svg.set(more, { x: middle }, `+${grown(gap)} cm`);
    svg.set(look.root, { transform: `translate(${middle} ${LOW})` });
  }
  stage.drawn(draw);
  TRUE.forEach((_, i) => stage.handle({
    at: () => [X(i), Y(high[i])], way: 'upright', to: (x, y) => { high[i] = limit(snap((FLOOR - y) / CM, 5), 0, 60); },
    axes: [{ label: `Height in week ${i + 1}`, min: 0, max: 60, step: 5, get: () => high[i], set: (v) => { high[i] = v; }, say: (v) => `${v} cm` }],
  }));
  const at = stage.handle({
    at: () => [(X(gap) + X(gap + 1)) / 2, LOW], way: 'sideways', to: (x) => { gap = limit(Math.round((x - X(0)) / 62 - 0.5), 0, 3); },
    axes: [{ label: 'Part of the line', min: 0, max: 3, step: 1, get: () => gap, set: (v) => { gap = v; }, say: (v) => `week ${v + 1} to ${v + 2}` }],
  });
  const both = () => at.show(measured() && between());
  stage.again.push(both);
  both();
  const go = (fourth, g) => () => { TRUE.forEach((v, i) => { if (v !== null) high[i] = v; }); if (fourth !== null) high[3] = fourth; if (g !== undefined) gap = g; stage.update(); };
  return {
    checks: { up: () => !stage.held && measured(), guess: () => !stage.held && measured() && between(), steep: () => !stage.held && measured() && between() && gap === 1 },
    solve: { up: go(null), guess: go(40), steep: go(40, 1) },
  };
});
