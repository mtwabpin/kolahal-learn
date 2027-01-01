// A ruler at the edge of a table: pulled out it swings slowly and sounds low, pushed in it swings fast and sounds high. Below, its swings in a tenth of a second.
visual('primary-sound-ruler', (stage) => {
  const W = 360, H = 292, EDGE = 104, TABLE = 96, CM = 12, LONG = 30, LEAST = 5, MOST = 20, SLOWER = 40;
  let out = 12, turn = 0.2;
  // A strip of steel, 1 mm thick: twice as long swings a quarter as often. About 20 times a second at 20 cm.
  const swings = (l = out) => 8000 / (l * l), wide = () => 8 + out * 1.3;
  const LEFT = 20, RIGHT = 340, WAVE = 206, TONE = 268;
  const svg = stage.svg(W, H, 'A ruler lies on a table and sticks out over the edge. It swings up and down. Below, a line shows its swings');
  const id = `ruler${Stage.rulers = (Stage.rulers ?? 0) + 1}`, cut = svg.add('clipPath', { id });
  cut.append(svg.add('rect', { x: 2, y: 0, width: W - 2, height: 180 }));
  svg.add('rect', { x: 2, y: TABLE, width: EDGE - 2, height: 14, rx: 3, class: 'f solid plain' });
  svg.add('path', { d: `M22 ${TABLE + 14}V166M86 ${TABLE + 14}V166`, class: 'f', style: 'stroke-width:8' });
  const inside = svg.group({ 'clip-path': `url(#${id})` });
  const ghosts = [-1, 1].map(() => inside.add('path', { class: 'a', style: 'stroke-width:6;stroke-opacity:.28' })), still = inside.add('path', { class: 'a', style: 'stroke-width:7;stroke-linecap:butt' }), ruler = inside.add('path', { class: 'a', style: 'stroke-width:7;stroke-linecap:butt' });
  const marks = inside.add('path', { style: 'stroke:var(--card)' });
  // A book holds it down.
  svg.add('rect', { x: 40, y: TABLE - 36, width: 54, height: 28, rx: 3, class: 'd solid plain' });
  svg.add('path', { d: `M46 ${TABLE - 15}H94`, style: 'stroke:var(--card);stroke-width:2' });
  const span = svg.add('path', { class: 'a' }), length = svg.add('text', { y: 24, class: 'a strong middle' });
  const grip = svg.add('circle', { r: 8, class: 'a grip' }), halo = svg.add('circle', { r: 14, class: 'a halo' });
  svg.add('line', { x1: LEFT, x2: RIGHT, y1: WAVE, y2: WAVE, class: 'grid' });
  const wave = svg.add('path', { class: 'e bold' });
  svg.add('path', { d: `M${LEFT + 32} ${TONE}H${RIGHT - 38}`, class: 'f', style: 'stroke-width:3;stroke-opacity:.5' });
  svg.add('text', { x: LEFT - 8, y: TONE + 5, class: 'strong' }, 'low');
  svg.add('text', { x: RIGHT + 8, y: TONE + 5, class: 'strong end' }, 'high');
  const tone = svg.group();
  tone.add('ellipse', { rx: 9, ry: 7, transform: 'rotate(-20)', class: 'e solid plain' });
  tone.add('path', { d: 'M8 -2V-28q9 3 10 12', class: 'e bold' });

  /** The ruler past the edge, bent so that its tip is [by] lower. */
  const bent = (by) => `M${EDGE} ${TABLE - 4}Q${EDGE + out * CM * 0.45} ${TABLE - 4} ${EDGE + out * CM - Math.abs(by) * 0.1} ${round(TABLE - 4 + by)}`;
  const tip = () => [EDGE + out * CM, TABLE - 4 + wide()];
  function draw() {
    const by = wide() * (stage.calm ? 0.45 : Math.cos(turn * TAU)), end = EDGE + out * CM;
    svg.set(still, { d: `M${EDGE - (LONG - out) * CM} ${TABLE - 4}H${EDGE}` });
    svg.set(ruler, { d: bent(by) });
    ghosts.forEach((e, i) => svg.set(e, { d: bent(i ? wide() : -wide()) }));
    let d = '';
    for (let k = 1; k < out; k++) { const u = k / out, y = TABLE - 4 + by * u * u; d += `M${round(EDGE + k * CM)} ${round(y - 3.5)}v${k % 5 ? 3 : 6}`; }
    svg.set(marks, { d });
    svg.set(span, { d: `M${EDGE + 1} 34v8M${end - 1} 34v8M${EDGE + 1} 38H${end - 1}` });
    svg.set(length, { x: limit((EDGE + end) / 2, EDGE + 26, W - 40) }, `${out} cm`);
    for (const e of [grip, halo]) svg.set(e, { cx: tip()[0], cy: tip()[1] });
    // A tenth of a second: each swing is a piece with two bends.
    const count = swings() / 10, step = (RIGHT - LEFT) / count;
    let w = `M${LEFT} ${WAVE}`;
    for (let x = LEFT, k = 0; k < Math.floor(count * 2 + 1e-6); k++, x += step / 2) w += `q${round(step / 4)} ${k % 2 ? 48 : -48} ${round(step / 2)} 0`;
    svg.set(wave, { d: w });
    // Twice as many swings is always the same way to the right.
    const at = Math.log(swings() / swings(MOST)) / Math.log(swings(LEAST) / swings(MOST));
    svg.set(tone.root, { transform: `translate(${round(LEFT + 46 + at * (RIGHT - LEFT - 104))} ${TONE})` });
  }
  stage.motion((s) => { turn = (turn + s * swings() / SLOWER) % 1; stage.update(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `In 1 second it swings ${exact(swings(), 0) ? '' : 'about '}**${Math.round(swings())} times**`);
  const pull = (l) => { out = limit(Math.round(l), LEAST, MOST); };
  stage.handle({
    at: tip, way: 'sideways', to: (x) => pull((x - EDGE) / CM),
    axes: [{ label: 'How far the ruler sticks out', min: LEAST, max: MOST, step: 1, get: () => out, set: pull, say: (n) => `${n} cm` }],
  });
  const solve = (l) => () => { pull(l); stage.update(); };
  return { checks: { low: () => out === MOST, high: () => out === LEAST, eighty: () => !stage.held && out === 10 }, solve: { low: solve(MOST), high: solve(LEAST), eighty: solve(10) } };
});
