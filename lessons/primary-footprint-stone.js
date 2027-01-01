// How a footprint becomes stone: a foot is pressed into mud, a finger piles layers over it until the mud is stone, and wears them away again.
visual('primary-footprint-stone', (stage) => {
  const W = 360, H = 326, MUD = 262, LAYER = 15, MOST = 10, STONE = 8, DEEP = 24, X = 176;
  const mix = (name, part, on = 'var(--card)') => `color-mix(in srgb, var(--${name}) ${part}%, ${on})`;
  // How deep the foot is now (less than 0: over the ground), the print it has left, the layers over it, and the most there have been.
  let foot = -46, print = 0, layers = 0, most = 0;
  const isStone = () => most >= STONE;
  /** The ground that the foot has pressed in: three toes side by side. */
  const dent = (x, deep) => deep * Math.max(0, ...[-34, 0, 34].map((c) => { const q = Math.abs(x - X - c) / (c ? 14 : 15); return q < 1 ? (1 - q ** 4) * (c ? 0.86 : 1) : 0; }));
  function pile(v) {
    layers = limit(snap(v, 0.5), 0, MOST);
    most = Math.max(most, layers);
    if (!layers && most > 0 && !isStone()) { print = 0; most = 0; foot = -46; } // the mud was still soft: water takes the print away as well
  }
  const press = (v) => { foot = limit(Math.round(v), -46, DEEP); print = Math.max(print, foot, 0); };

  const svg = stage.svg(W, H, 'A cut through the ground: soft mud, with the foot of a dinosaur over it');
  const ground = svg.group(), rock = svg.group(), leg = svg.group(), view = svg.group(), grips = svg.group();
  const SANDS = [mix('warn', 22, '#d8b882'), mix('warn', 22, '#c69a68'), mix('warn', 12, '#b98f74')];
  const some = (i, q) => { const v = Math.sin(i * 127.1 + q * 311.7) * 43758.5453; return v - Math.floor(v); };
  const LEFT = 8, RIGHT = 306;
  const surface = (deep) => { let d = ''; for (let x = LEFT; x <= RIGHT; x += 3) d += `${d ? 'L' : 'M'}${x} ${round(MUD + dent(x, deep), 1)}`; return d; };
  /** Three toes and a heel, as one sees a footprint from above. */
  const TOES = 'M0 30Q-9 26 -9 14Q-22 8 -31 -8Q-34 -16 -27 -14Q-15 -6 -8 -2Q-10 -18 -3 -33Q0 -39 3 -33Q10 -18 8 -2Q15 -6 27 -14Q34 -16 31 -8Q22 8 9 14Q9 26 0 30Z';

  function draw() {
    ground.clear(); rock.clear(); leg.clear(); view.clear(); grips.clear();
    const stone = isStone(), top = MUD - layers * LAYER, hard = limit(most / STONE, 0, 1), mud = `color-mix(in srgb, ${mix('warn', 14, '#7b5a41')} ${Math.round(100 - hard * 100)}%, ${mix('text', 12, '#85848f')})`;
    // The layers, the lowest first. The first one fills the print.
    for (let k = 0; k < Math.ceil(layers); k++) {
      const a = MUD - k * LAYER, b = Math.max(top, a - LAYER);
      const color = `color-mix(in srgb, ${SANDS[k % 3]} ${Math.round(100 - limit((most - k) / STONE, 0, 1) * 30)}%, ${mix('text', 14, '#8d8c95')})`;
      ground.add('path', { d: `${k ? `M${LEFT} ${a}H${RIGHT}` : surface(print)}V${b}H${LEFT}Z`, style: `fill:${color};stroke:none` });
      for (let n = 0; n < 13; n++) { const y = a - 4 - some(n, k) * (LAYER - 7); if (y > b + 2) ground.add('circle', { cx: LEFT + 10 + some(n + k * 13, 5) * (RIGHT - LEFT - 20), cy: y, r: 1.3, style: `fill:${mix('text', 30, '#6a5236')};stroke:none;fill-opacity:.6` }); }
    }
    ground.add('path', { d: `${surface(print)}V${H - 6}H${LEFT}Z`, style: `fill:${mud};stroke:none` });
    ground.add('path', { d: surface(print), style: `stroke:${mix('text', 30, '#3e2c1e')};stroke-width:2.2` });
    if (stone) for (const [x, y] of [[30, 292], [92, 304], [250, 296], [270, 312]]) ground.add('path', { d: `M${x} ${y}l10 5l12 -3l8 5`, style: `stroke:${mix('text', 30, '#4c4b56')};stroke-width:1.3` });
    ground.add('text', { x: 18, y: H - 15, class: 'on strong', style: 'fill:#fff;stroke:none' }, stone ? 'stone' : 'mud');
    if (!layers && !stone) {
      // The foot, from the front. While it is in the ground it fills its print.
      const y = MUD + foot, skin = mix('good', 50, '#5f7d4f'), dark = mix('good', 30, '#31492c');
      leg.add('path', { d: `M${X - 24} 6L${X - 17} ${y - 46}Q${X - 50} ${y - 34} ${X - 47} ${y - 5}Q${X - 34} ${y + 1} ${X - 22} ${y - 5}L${X - 14} ${y - 18}V${y - 5}Q${X} ${y + 4} ${X + 14} ${y - 5}V${y - 18}L${X + 22} ${y - 5}Q${X + 34} ${y + 1} ${X + 47} ${y - 5}Q${X + 50} ${y - 34} ${X + 17} ${y - 46}L${X + 24} 6Z`, style: `fill:${skin};stroke:${dark};stroke-width:2` });
      for (const c of [-35, 0, 35]) leg.add('path', { d: `M${X + c - 6} ${y - 7}L${X + c} ${y + 1}L${X + c + 6} ${y - 7}Z`, style: `fill:${mix('text', 8, '#efe7d2')};stroke:${dark};stroke-width:1.2` });
      grips.add('circle', { cx: X, cy: y - 60, r: 14, class: 'b halo' }); grips.add('circle', { cx: X, cy: y - 60, r: 8, class: 'b grip' });
    }
    // The same place from above.
    const open = print > 4 && !layers;
    view.add('rect', { x: 8, y: 8, width: 88, height: 78, rx: 12, style: `fill:${layers ? SANDS[Math.max(0, Math.ceil(layers) - 1) % 3] : mud};stroke:${mix('text', 40)};stroke-width:1.5` });
    if (open) view.add('path', { d: TOES, transform: 'translate(52 49) scale(.98)', style: `fill:${mix('text', 12, '#3a2b22')};stroke:none;fill-opacity:${round(0.25 + print / DEEP * 0.6, 2)}` });
    view.add('text', { x: 52, y: 101, class: 'middle' }, 'from above');
    if (canPile()) {
      grips.add('path', { d: `M${RIGHT} ${top}H334`, class: 'e bold' });
      grips.add('circle', { cx: 334, cy: top, r: 14, class: 'e halo' }); grips.add('circle', { cx: 334, cy: top, r: 8, class: 'e grip' });
    }
    stepper?.show(!layers && !isStone());
    piler?.show(canPile());
  }
  const canPile = () => print >= 18;
  let stepper, piler;
  stage.drawn(draw);
  stage.numbers(() => (layers ? `**${say(layers)}** ${layers === 1 ? 'layer' : 'layers'} on top: the mud is ${isStone() ? '**stone**' : 'getting harder'}` : isStone() ? 'The print is **open** again' : 'The mud is **soft**'));
  stepper = stage.handle({
    at: () => [X, MUD + foot - 60], way: 'upright', to: (x, y) => press(y - MUD + 60),
    axes: [{ label: 'Foot', min: -46, max: DEEP, step: 2, get: () => foot, set: press, say: (v) => (v > 0 ? 'in the mud' : 'over the mud') }],
  });
  piler = stage.handle({
    at: () => [334, MUD - layers * LAYER], way: 'upright', to: (x, y) => pile((MUD - y) / LAYER),
    axes: [{ label: 'Layers on top', min: 0, max: MOST, step: 0.5, get: () => layers, set: pile }],
  });
  draw();
  stage.buttons([['Start again', () => { foot = -46; print = layers = most = 0; }]]);
  return {
    checks: { print: () => print >= DEEP - 4, stone: () => print > 0 && isStone(), open: () => print > 0 && isStone() && layers === 0 },
    solve: {
      print: () => { press(DEEP); stage.update(); },
      stone: () => { press(DEEP); pile(9); stage.update(); },
      open: () => { if (!isStone()) { press(DEEP); pile(9); } pile(0); stage.update(); },
    },
    film: { print: async (film) => { await film.set(0, DEEP); }, stone: async (film) => { await film.set(1, 9); }, open: async (film) => { await film.set(1, 0); } },
  };
});
