// From a flower to a seed, with a finger doing each step: a bee brings pollen, the pollen grows a tube down to the egg cell,
// the fruit swells around the seed, and at last the seed gets away from the tree in one of three ways.
visual('biology-flower-to-seed', (stage) => {
  const W = 360, H = 322, MID = 150, STIGMA = 82, EGG = 232, HIVE = [306, 50];
  // The step: 0 pollen, 1 tube, 2 fruit, 3 journey. A step ends when the finger lets go.
  let step = 0, bee = [...HIVE], tube = 0, ripe = 0, way = 0;

  const svg = stage.svg(W, H, 'A cherry flower cut open, with a bee beside it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const flower = svg.group(), trip = svg.group(), top = svg.group();

  // ---- The flower ----

  const petals = [[-1, 126, 62], [1, 126, 62], [-1, 84, 28], [1, 84, 28]].map(([s, out, y], i) => ({
    s, i, e: flower.add('path', { d: `M0 0C${s * 34} -20 ${s * (out + 20)} ${y - 196} ${s * out} ${y - 236}C${s * (out - 34)} ${y - 246} ${s * 20} -90 0 0Z`, class: 'e', style: mix(i < 2 ? 22 : 32) }),
  }));
  flower.add('path', { d: `M${MID} 262C${MID} 284 ${MID + 6} 300 ${MID + 2} 320`, class: 'd', style: 'stroke-width:7' });
  const threads = flower.group();
  for (const [x, y] of [[-58, 128], [-36, 104], [38, 106], [60, 130]]) {
    threads.add('path', { d: `M${MID + x * 0.3} 250Q${MID + x * 0.5} 180 ${MID + x} ${y}`, class: 'b' });
    threads.add('ellipse', { cx: MID + x, cy: y - 4, rx: 6.5, ry: 9, class: 'b', style: mix(65) });
  }
  const style = flower.add('path', { d: `M${MID - 9} ${STIGMA}Q${MID} ${STIGMA - 7} ${MID + 9} ${STIGMA}Q${MID + 5} ${STIGMA + 8} ${MID + 5} ${STIGMA + 16}V204H${MID - 5}V${STIGMA + 16}Q${MID - 5} ${STIGMA + 8} ${MID - 9} ${STIGMA}Z`, class: 'd', style: mix(34) });
  const skin = flower.add('ellipse', { cx: MID, class: 'd', style: mix(34) }), red = flower.add('ellipse', { cx: MID, class: 'c' });
  const seed = flower.add('ellipse', { cx: MID, class: 'b', style: `${mix(24)};stroke-width:2.2` }), egg = flower.add('circle', { cx: MID, class: 'c solid' });
  const sprout = flower.add('path', { class: 'd', style: `${mix(60)};stroke-width:1.6` });
  const pipe = flower.add('path', { class: 'b', style: 'stroke-width:4' }), grain = flower.add('circle', { cx: MID, cy: STIGMA - 8, r: 6, class: 'b solid' });
  const notes = [
    ['stigma', 236, 92, MID + 10, STIGMA + 1], ['anther, with pollen', 236, 132, MID + 68, 128], ['ovary', 236, 214, MID + 22, 218], ['ovule, with the', 236, 240, MID + 13, 234],
  ].map(([t, x, y, tx, ty]) => ({ text: flower.add('text', { x, y }, t), line: flower.add('path', { d: `M${x - 4} ${y - 4}L${tx} ${ty}`, class: 'f', style: 'stroke-dasharray:2 4' }) }));
  const second = flower.add('text', { x: 236, y: 256 }, 'egg cell');
  const names = [['fruit', 206], ['seed, with a', 230], ['tiny plant in it', 246]].map(([t, y]) => flower.add('text', { x: 254, y }, t));

  const insect = top.group();
  insect.add('ellipse', { cx: -3, cy: -13, rx: 8, ry: 13, class: 'f', style: `${mix(14)}`, transform: 'rotate(-24)' });
  insect.add('ellipse', { cx: 9, cy: -13, rx: 8, ry: 13, class: 'f', style: `${mix(14)}`, transform: 'rotate(18)' });
  insect.add('ellipse', { cx: 0, cy: 0, rx: 20, ry: 12, class: 'b', style: mix(60) });
  for (const x of [-6, 3, 12]) insect.add('path', { d: `M${x} ${-11 + Math.abs(x) * 0.2}V${11 - Math.abs(x) * 0.2}`, style: 'stroke:var(--text);stroke-width:4;stroke-linecap:butt' });
  insect.add('circle', { cx: -19, cy: -2, r: 7, style: 'fill:var(--text);stroke:none' });
  for (const [x, y] of [[-12, 13], [-3, 15], [7, 14]]) insect.add('circle', { cx: x, cy: y, r: 3.6, class: 'b solid' });
  const from = top.add('text', { x: 306, y: 22, class: 'middle' }, 'from another tree');
  const halo = top.add('circle', { r: 14, class: 'e halo' }), grip = top.add('circle', { r: 8, class: 'e grip' });

  // ---- The journey ----

  const xOf = (m) => 84 + Math.log10(m) * 86;
  const WAYS = [
    { m: 2, name: 'A cherry drops', words: ['It lands in the shade of its tree,', 'which takes most of the light and water.'] },
    { m: 50, name: 'A maple\'s seed with a wing', words: ['It turns as it falls. The wind has', 'more time to carry it off.'] },
    { m: 500, name: 'A cherry eaten by a bird', words: ['The flesh is the bird\'s food. The seed', 'comes out again, far away.'] },
  ];
  const GROUND = 214;
  trip.add('rect', { x: 4, y: GROUND, width: 352, height: 10, rx: 3, class: 'b plain', style: mix(26) });
  trip.add('path', { d: `M4 ${GROUND}H356`, class: 'axis' });
  trip.add('path', { d: `M46 ${GROUND}V110`, class: 'b', style: 'stroke-width:9' });
  for (const [x, y, r] of [[34, 92, 26], [62, 92, 24], [48, 66, 26]]) trip.add('circle', { cx: x, cy: y, r, class: 'd plain', style: mix(50) });
  for (const m of [1, 10, 100, 1000]) { trip.add('path', { d: `M${xOf(m)} ${GROUND}v8`, class: 'axis' }); trip.add('text', { x: xOf(m) - (m === 1000 ? 6 : 0), y: GROUND + 25, class: 'middle' }, `${m === 1000 ? '1000' : m} m`); }
  const arc = trip.add('path', { class: 'e dashed', style: 'stroke-width:2.5' }), rider = trip.group(), what = trip.add('text', { x: 8, y: 268, class: 'strong' }), lines = [0, 1].map((n) => trip.add('text', { x: 8, y: 288 + n * 18, style: 'fill:var(--text)' }));

  let handles = [], pick;
  function draw() {
    if (!stage.held) {
      if (step === 0) { if (Math.hypot(bee[0] - MID, bee[1] + 12 - STIGMA) < 34) step = 1; else bee = [...HIVE]; }
      if (step === 1 && tube > 0.96) { step = 2; tube = 1; }
      if (step === 2 && ripe > 0.95) { step = 3; ripe = 1; }
    }
    svg.show(flower, step < 3);
    svg.show(trip, step === 3);
    svg.show(insect, step === 0);
    svg.show(from, step === 0);
    for (const e of [halo, grip]) svg.show(e, step < 3);
    handles.forEach((h, i) => h.show(step === i));
    pick?.show(step === 3);
    if (step === 3) {
      const w = WAYS[way], x = xOf(w.m), high = [150, 40, 26][way];
      svg.set(arc, { d: `M62 100C${way ? 100 : x - 12} ${high} ${way ? x - 40 : x} ${high} ${x} ${GROUND - 10}` });
      rider.clear();
      if (way === 1) rider.add('path', { d: `M${x} ${GROUND - 8}q10 -26 34 -24q-10 20 -34 24Z`, class: 'b', style: mix(40) });
      rider.add('circle', { cx: x, cy: GROUND - 7, r: way === 1 ? 5 : 7, class: way === 0 ? 'c solid' : 'b solid' });
      if (way === 2) {
        const b = [218, 52];
        rider.add('path', { d: `M${b[0] - 30} ${b[1] + 4}l16 -8q16 -10 30 -2q6 -8 14 -2l8 4l-8 3q-6 16 -26 14q-18 0 -34 -9Z`, class: 'a', style: mix(50) });
        rider.add('path', { d: `M${b[0] - 4} ${b[1] - 2}q-14 -26 -26 -26q0 20 18 30Z`, class: 'a', style: mix(34) });
      }
      svg.set(what, {}, w.name);
      lines.forEach((l, n) => svg.set(l, {}, w.words[n]));
      return;
    }
    // The petals fall while the fruit swells.
    for (const { s, i, e } of petals) {
      const f = limit(ripe * 2 - (i % 4) * 0.2, 0, 1);
      svg.set(e, { transform: `translate(${MID} ${256 + f * 54}) rotate(${s * f * 9})`, opacity: 1 - f });
    }
    svg.set(threads.root, { opacity: 1 - limit(ripe * 1.6, 0, 1) });
    svg.set(style, { opacity: 1 - limit(ripe * 1.3, 0, 1) });
    const rx = 23 + 47 * ripe, ry = 32 + 34 * ripe, cy = 230 - 30 * ripe;
    for (const e of [skin, red]) svg.set(e, { cy, rx, ry });
    svg.set(red, { style: `fill:color-mix(in srgb, var(--bad) 45%, var(--card));opacity:${ripe}` });
    svg.set(seed, { cy: cy + 3, rx: 12 + 14 * ripe, ry: 17 + 14 * ripe });
    svg.set(egg, { cy: cy + 8, r: 5 });
    svg.show(egg, ripe < 0.3);
    svg.show(sprout, ripe >= 0.3);
    svg.set(sprout, { d: `M${MID} ${cy + 20}V${cy}q-13 0 -13 -13q13 0 13 13q0 -13 13 -13q0 13 -13 13` });
    const end = STIGMA - 6 + tube * (EGG - STIGMA + 4);
    svg.show(grain, step > 0 && ripe < 0.4);
    svg.show(pipe, step > 0 && ripe < 0.4);
    svg.set(pipe, { d: `M${MID} ${STIGMA - 6}V${end}` });
    for (const n of notes) { svg.show(n.text, ripe === 0); svg.show(n.line, ripe === 0); }
    svg.show(second, ripe === 0);
    for (const n of names) svg.show(n, ripe > 0.5);
    svg.set(insect.root, { transform: `translate(${bee[0]} ${bee[1]})` });
    const [hx, hy] = [bee, [MID, end], [MID + rx, cy]][step];
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
  }
  stage.drawn(draw);
  const SAY = ['1. Bring the pollen', '2. Pull the pollen tube down', '3. Pull the fruit larger', ''];
  stage.numbers(() => (step < 3 ? `**${SAY[step]}**` : `From the tree to the seed: about **${WAYS[way].m} m**`));
  const fly = (x, y) => { bee = [limit(x, 28, 336), limit(y, 28, 296)]; }, grow = (v) => { tube = limit(v, 0, 1); }, swell = (v) => { ripe = limit(v, 0, 1); };
  handles = [
    stage.handle({
      at: () => bee, to: fly,
      axes: [
        { label: 'The bee, across', min: 28, max: 336, step: 12, get: () => bee[0], set: (v) => { bee[0] = v; if (Math.abs(v - MID) < 14) bee[1] = STIGMA - 12; } },
        { label: 'The bee, down', min: 28, max: 296, step: 12, get: () => bee[1], set: (v) => { bee[1] = v; } },
      ],
    }),
    stage.handle({
      at: () => [MID, STIGMA - 6 + tube * (EGG - STIGMA + 4)], to: (x, y) => grow((y - STIGMA + 6) / (EGG - STIGMA + 4)), way: 'upright',
      axes: [{ label: 'The pollen tube, down', min: 0, max: 1, step: 0.1, get: () => tube, set: grow, say: (v) => `${say(v * 100, 0)}%` }],
    }),
    stage.handle({
      at: () => [MID + 23 + 47 * ripe, 230 - 30 * ripe], to: (x) => swell((x - MID - 23) / 47), way: 'sideways',
      axes: [{ label: 'The size of the fruit', min: 0, max: 1, step: 0.1, get: () => ripe, set: swell, say: (v) => `${say(v * 100, 0)}%` }],
    }),
  ];
  pick = stage.choice({ label: 'How the seed gets away', options: ['It drops', 'Wind', 'A bird'], get: () => way, set: (i) => { way = i; } });
  const start = () => { [step, tube, ripe, way] = [0, 0, 0, 0]; bee = [...HIVE]; };
  stage.buttons([['Start again', start]]);
  draw();
  return {
    checks: { pollen: () => step > 0, tube: () => step > 1, fruit: () => step > 2, far: () => step === 3 && way === 2 },
    solve: {
      pollen: () => { bee = [MID, STIGMA - 12]; stage.update(); },
      tube: () => { step = 1; tube = 1; stage.update(); },
      fruit: () => { step = 2; ripe = 1; stage.update(); },
      far: () => { step = 3; way = 2; stage.update(); },
    },
  };
});
