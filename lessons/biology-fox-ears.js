// Built for the place: a fox whose ears and fur a finger pulls, in the desert and in the snow, and the heat it makes and loses.
visual('biology-fox-ears', (stage) => {
  const PLACES = [{ name: 'Desert, 28 °C', air: 28 }, { name: 'Snow, −30 °C', air: -30 }], BODY = 38, MADE = 100;
  const CM = 6, LEAN = 0.44, X = 128, EAR = [143, 128], SIDE = [168, 236];
  const fox = { ear: 8, fur: 3 };
  let place = 0;
  /** A model with made-up numbers, in which only long ears fit the desert and only thick fur fits the snow. What it loses for each 100 it makes: through the body, less with thick fur, and through the ears, by their area. */
  const parts = (at = place) => { const d = BODY - PLACES[at].air; return [d * 3.87 / fox.fur, d * 0.033 * fox.ear ** 2]; };
  const loss = (at = place) => parts(at)[0] + parts(at)[1];
  const fits = (at = place) => Math.abs(loss(at) - MADE) <= 12;

  const svg = stage.svg(360, 312, 'A fox with ears and fur to pull, and bars for the heat it makes and loses');
  const ground = [
    svg.add('path', { d: 'M0 262C40 236 84 240 120 258C160 236 200 238 236 262V300H0Z', class: 'b area plain' }),
    svg.add('path', { d: 'M0 256C60 246 90 262 130 254C170 246 200 254 236 252V300H0Z', class: 'a area plain' }),
  ];
  const sky = [
    svg.add('circle', { cx: 32, cy: 36, r: 16, class: 'b area' }),
    svg.add('path', { d: [[24, 40], [52, 92], [22, 150], [60, 190], [74, 30], [214, 110], [226, 176], [110, 16]].map(([x, y]) => `M${x - 5} ${y}h10M${x - 2.5} ${y - 4.5}l5 9M${x + 2.5} ${y - 4.5}l-5 9`).join(''), class: 'a' }),
  ];
  const fur = [svg.add('path'), svg.add('path')], ears = svg.group();
  const BODY_PATH = `M${X} 168C${X + 34} 168 ${X + 42} 210 ${X + 40} 250C${X + 38} 280 ${X - 38} 280 ${X - 40} 250C${X - 42} 210 ${X - 34} 168 ${X} 168Z`;
  const HEAD_PATH = `M${X} 120C${X + 24} 116 ${X + 40} 132 ${X + 36} 148C${X + 28} 160 ${X + 12} 176 ${X} 180C${X - 12} 176 ${X - 28} 160 ${X - 36} 148C${X - 40} 132 ${X - 24} 116 ${X} 120Z`;
  const skin = 'fill:color-mix(in srgb, var(--warn) 34%, var(--card));stroke-width:2';
  svg.add('path', { d: BODY_PATH, class: 'b', style: skin });
  svg.add('path', { d: `M${X - 14} 272V246M${X + 14} 272V246`, class: 'b bold' });
  svg.add('path', { d: HEAD_PATH, class: 'b', style: skin });
  svg.add('path', { d: `M${X - 17} 144v3M${X + 17} 144v3`, style: 'stroke:var(--text);stroke-width:5' });
  svg.add('path', { d: `M${X - 5} 170h10l-5 6Z`, style: 'stroke:var(--text);fill:var(--text)' });
  const heat = Array.from({ length: 4 }, () => svg.arrow('c bold'));
  const grips = [0, 1].map(() => ['halo', 'grip'].map((c) => svg.add('circle', { r: c === 'halo' ? 14 : 8, class: `e ${c}` })));
  // The bars: 0.3 units for each of the 100 it makes, so that seven times as much still fits.
  const FLOOR = 276, UP = 0.3, bars = [262, 318].map((x, i) => ({ bar: svg.add('rect', { x: x - 17, width: 34, rx: 4, class: i ? 'c area' : 'b area' }), value: svg.add('text', { x, class: 'middle strong' }) }));
  svg.add('path', { d: `M238 ${FLOOR}H346`, class: 'axis' });
  svg.add('text', { x: 262, y: FLOOR + 17, class: 'middle' }, 'makes');
  svg.add('text', { x: 318, y: FLOOR + 17, class: 'middle' }, 'loses');
  svg.add('path', { d: `M240 ${FLOOR - MADE * UP}H346`, class: 'b dashed' });
  const title = svg.add('text', { x: 356, y: 18 });

  const tip = () => [EAR[0] + Math.sin(LEAN) * fox.ear * CM, EAR[1] - Math.cos(LEAN) * fox.ear * CM], side = () => [SIDE[0] + fox.fur * CM, SIDE[1]];
  function draw() {
    [0, 1].forEach((i) => { svg.show(ground[i], i === place); svg.show(sky[i], i === place); });
    // Fur: the same outline with a wide, pale edge. It is thinner on the head.
    const pale = 'stroke:color-mix(in srgb, var(--muted) 40%, var(--card))';
    svg.set(fur[0], { d: BODY_PATH, style: `stroke-width:${2 * fox.fur * CM};${pale}` });
    svg.set(fur[1], { d: HEAD_PATH, style: `stroke-width:${0.7 * fox.fur * CM};${pale}` });
    ears.clear();
    const l = fox.ear * CM, w = 9 + 0.17 * l;
    for (const s of [-1, 1]) {
      const g = ears.group({ transform: `translate(${X + s * (EAR[0] - X)} ${EAR[1]}) rotate(${round(s * LEAN * 360 / TAU, 1)})` });
      g.add('path', { d: `M${-w} 8C${-w * 1.2} ${-l * 0.5} ${-w * 0.5} ${-l * 0.9} 0 ${-l}C${w * 0.5} ${-l * 0.9} ${w * 1.2} ${-l * 0.5} ${w} 8Z`, class: 'b', style: skin });
      g.add('path', { d: `M${-w * 0.5} 2C${-w * 0.6} ${-l * 0.45} ${-w * 0.2} ${-l * 0.72} 0 ${-l * 0.8}C${w * 0.2} ${-l * 0.72} ${w * 0.6} ${-l * 0.45} ${w * 0.5} 2Z`, class: 'c area plain' });
    }
    // The longer an arrow, the more heat goes away there.
    const [b, e] = parts().map((p) => limit(4 + 2.6 * Math.sqrt(p), 6, 46)), [tx, ty] = tip(), left = X - 44 - fox.fur * CM, far = Math.min(b, left - 8);
    for (const [i, s] of [[0, 1], [1, -1]]) { const x = X + s * (tx - X + 14), y = ty + l * 0.35; heat[i].to(x, y, x + s * e, y - e * 0.35, 9); }
    for (const [i, y] of [[2, 210], [3, 236]]) heat[i].to(left, y, left - far, y - far * 0.15, 9);
    [tip(), side()].forEach(([cx, cy], i) => grips[i].forEach((c) => svg.set(c, { cx, cy })));
    [MADE, loss()].forEach((v, i) => {
      const height = Math.min(v * UP, 222);
      svg.set(bars[i].bar, { y: FLOOR - height, height });
      svg.set(bars[i].value, { y: FLOOR - height - 7 }, round(v, 0));
    });
    svg.set(title, { class: `end strong ${fits() ? 'd' : 'c'}` }, fits() ? 'It fits' : loss() < MADE ? 'Too hot' : 'Too cold');
  }
  stage.drawn(draw);
  stage.numbers(() => `Ears **${say(fox.ear)} cm** | fur **${say(fox.fur)} cm** | makes 100, loses ${round(loss(), 0)}`);
  const along = (x, y) => ((x - EAR[0]) * Math.sin(LEAN) - (y - EAR[1]) * Math.cos(LEAN)) / CM;
  stage.handle({
    at: tip, to: (x, y) => { fox.ear = snap(limit(along(x, y), 4, 15), 0.5); },
    axes: [{ label: 'Length of the ears', min: 4, max: 15, step: 0.5, get: () => fox.ear, set: (v) => { fox.ear = v; }, say: (v) => `${say(v)} cm` }],
  });
  stage.handle({
    way: 'sideways', at: side, to: (x) => { fox.fur = snap(limit((x - SIDE[0]) / CM, 1, 7), 0.5); },
    axes: [{ label: 'Thickness of the fur', min: 1, max: 7, step: 0.5, get: () => fox.fur, set: (v) => { fox.fur = v; }, say: (v) => `${say(v)} cm` }],
  });
  stage.choice({ label: 'The place', options: PLACES.map((p) => p.name), get: () => place, set: (i) => { place = i; } });
  const go = (at, ear, thick) => () => { place = at; Object.assign(fox, { ear, fur: thick }); stage.update(); };
  return {
    // The fox from the desert, unchanged, is one that would still fit there.
    checks: { desert: () => place === 0 && fits(), moved: () => place === 1 && fits(0), snow: () => place === 1 && fits() },
    solve: { desert: go(0, 14, 1), moved: () => { place = 1; stage.update(); }, snow: go(1, 5, 6) },
  };
});
