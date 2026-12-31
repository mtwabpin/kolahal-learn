// How a flame lives: a fire in a bowl, and three things to drag that each take something away from it: a cover the air,
// a bucket of water the heat, and the wood is what burns.
visual('chemistry-fire-in-bowl', (stage) => {
  const X = 180, BOWL = 250, HOME = { cover: [58, 74], bucket: [302, 74], wood: [X, 238] }, ON = [X, 176], ASIDE = [54, 262];
  let at, heat, cause, drops, smoke, flame = 1, held = null;
  const parked = (k) => at[k][0] === HOME[k][0] && at[k][1] === HOME[k][1];
  function start() { [at, heat, cause, drops, smoke] = [structuredClone(HOME), true, null, 0, 0]; }
  start();
  const fuel = () => parked('wood') || (held === 'wood' && Math.hypot(at.wood[0] - X, at.wood[1] - HOME.wood[1]) < 46), air = () => at.cover[0] !== ON[0] || at.cover[1] !== ON[1];
  const burns = () => heat && fuel() && air();
  /** What a finger let go of finds its place, and does what it does there. */
  function settle() {
    if (!stage.held && held) {
      const k = held, over = Math.abs(at[k][0] - X) < 74 && at[k][1] > 96;
      held = null;
      if (k === 'wood') at.wood = [...(Math.hypot(at.wood[0] - X, at.wood[1] - HOME.wood[1]) < 60 ? HOME.wood : ASIDE)];
      else if (k === 'cover') at.cover = [...(over ? ON : HOME.cover)];
      else {
        at.bucket = [...HOME.bucket];
        if (over && air()) { drops = 1; if (burns()) cause = 'water'; heat = false; }
      }
    }
    if (heat && !fuel()) [heat, cause] = [false, 'wood'];
    if (heat && !air()) [heat, cause] = [false, 'cover'];
    if (stage.calm) [flame, drops] = [burns() ? 1 : 0, 0];
  }

  const svg = stage.svg(360, 304, 'A fire of wood in a bowl, a cover, and a bucket of water');
  svg.add('line', { x1: 4, x2: 356, y1: 292, y2: 292, class: 'axis' });
  const glow = svg.add('ellipse', { cx: X, cy: 178, rx: 92, ry: 96, class: 'b plain area', style: 'fill-opacity:.12' });
  const fire = ['c', 'b', 'b'].map((c, i) => svg.add('path', { class: `${c} solid plain`, style: `fill-opacity:${[0.75, 0.85, 1][i]}` }));
  const puffs = svg.group();
  const logs = svg.group();
  for (const [x, y, a] of [[-4, 6, -9], [6, -4, 12]]) {
    const log = logs.group({ transform: `translate(${x} ${y}) rotate(${a})` });
    log.add('rect', { x: -42, y: -8, width: 84, height: 16, rx: 7, style: 'fill:var(--muted);stroke:var(--card)' });
    log.add('ellipse', { cx: 36, rx: 5, ry: 8, style: 'fill:var(--card);stroke:var(--muted)' });
  }
  svg.add('path', { d: `M${X - 72} ${BOWL - 8}q6 34 42 34H${X + 30}q36 0 42 -34Z`, style: 'fill:var(--tile);stroke:none' });
  svg.add('path', { d: `M${X - 76} ${BOWL - 8}H${X + 76}q-8 34 -46 34H${X - 30}q-38 0 -46 -34Z`, style: 'fill:var(--card);stroke:var(--text);stroke-width:3' });
  svg.add('path', { d: `M${X - 32} ${BOWL + 27}L${X - 42} 291M${X + 32} ${BOWL + 27}L${X + 42} 291`, class: 'heavy', style: 'stroke:var(--text)' });
  const water = svg.group(), cover = svg.group(), bucket = svg.group();
  const dome = cover.add('path', { style: 'fill:var(--card);stroke:var(--text);stroke-width:3' });
  const knob = cover.add('circle', { r: 6, style: 'fill:var(--text);stroke:none' });
  const spill = bucket.group();
  spill.add('path', { d: 'M-23 -14L-17 24H17L23 -14Z', class: 'a area plain', style: 'fill-opacity:.6' });
  spill.add('path', { d: 'M-25 -22L-18 26H18L25 -22Z', class: 'bold', style: 'stroke:var(--text)' });
  spill.add('path', { d: 'M-25 -22q25 -30 50 0', style: 'stroke:var(--text)' });
  const names = { cover: svg.add('text', { x: HOME.cover[0], y: 128, class: 'middle' }, 'cover'), bucket: svg.add('text', { x: HOME.bucket[0], y: 128, class: 'middle' }, 'water'), wood: svg.add('text', { class: 'middle' }, 'wood') };
  const halos = Object.fromEntries(Object.keys(HOME).map((k) => [k, svg.add('circle', { r: 17, class: 'e halo' })])), grips = Object.fromEntries(Object.keys(HOME).map((k) => [k, svg.add('circle', { r: 6, class: 'e grip', style: 'stroke-width:2' })]));
  /** One tongue of the fire: a drop shape, w wide and h tall, its tip a little to the side. */
  const tongue = (w, h, lean) => { const y = BOWL - 14; return `M${X} ${y}C${X - w * 1.2} ${y} ${X - w * 1.1} ${y - h * 0.45} ${X - w * 0.25} ${y - h * 0.66}C${X - w * 0.05} ${y - h * 0.8} ${X + lean * 0.5} ${y - h * 0.85} ${X + lean} ${y - h}C${X + lean + w * 0.35} ${y - h * 0.7} ${X + w * 1.35} ${y - h * 0.4} ${X} ${y}Z`; };
  function draw() {
    settle();
    const t = stage.calm ? 1 : performance.now() / 1000, wave = (k) => Math.sin(t * (5 + k * 1.7) + k * 2);
    fire.forEach((e, i) => { const k = [1, 0.7, 0.4][i] * flame; svg.show(e, flame > 0.03); svg.set(e, { d: tongue(58 * k, 142 * k * (1 + 0.06 * wave(i)), 9 * wave(i + 1) * k), style: `fill-opacity:${[0.6, 0.85, 0.35][i]}` + (i === 2 ? ';fill:var(--card)' : '') }); });
    svg.show(glow, flame > 0.03);
    svg.set(glow, { style: `fill-opacity:${0.12 * flame}` });
    puffs.clear();
    if (!burns() && air() && flame < 0.5 && cause) for (let k = 0; k < 3; k++) { const p = stage.calm ? 0.25 + k * 0.25 : (smoke * 0.3 + k / 3) % 1; if (stage.calm || smoke < 6) puffs.add('path', { d: `M${X - 16 + k * 16} ${220 - p * 110}q-9 -10 0 -20t0 -20`, class: 'f bold', style: `stroke-opacity:${0.7 * (1 - p)}` }); }
    svg.set(logs.root, { transform: `translate(${at.wood.map((v) => round(v, 1)).join(' ')})` });
    // Over the fire the cover is as wide as the bowl.
    const w = parked('cover') ? 44 : 76, h = parked('cover') ? 34 : 74, down = parked('cover') ? 26 : 62;
    svg.set(dome, { d: `M${-w} ${down}Q${-w} ${down - h} 0 ${down - h}T${w} ${down}Z` });
    svg.set(knob, { cy: down - h - 6 });
    svg.set(cover.root, { transform: `translate(${at.cover.map((v) => round(v, 1)).join(' ')})` });
    const tip = held === 'bucket' && Math.abs(at.bucket[0] - X) < 74 && at.bucket[1] > 60;
    svg.set(bucket.root, { transform: `translate(${at.bucket.map((v) => round(v, 1)).join(' ')})` });
    svg.set(spill.root, { transform: tip ? 'rotate(-38)' : '' });
    water.clear();
    if (drops > 0) for (let k = 0; k < 14; k++) water.add('line', { x1: X - 52 + k * 8, x2: X - 52 + k * 8, y1: 120 + ((1 - drops) * 200 + k * 47) % 110, y2: 132 + ((1 - drops) * 200 + k * 47) % 110, class: 'a heavy' });
    for (const k of ['cover', 'bucket']) svg.show(names[k], parked(k));
    svg.show(names.wood, !parked('wood') && held !== 'wood');
    svg.set(names.wood, { x: ASIDE[0], y: 238 });
    for (const k of Object.keys(HOME)) for (const e of [halos[k], grips[k]]) { svg.set(e, { cx: at[k][0], cy: at[k][1] }); svg.show(e, k !== 'wood' || air()); }
  }
  stage.drawn(draw);
  stage.motion((s) => {
    const to = burns() ? 1 : 0;
    flame = Math.abs(to - flame) < 0.01 ? to : flame + (to - flame) * Math.min(1, s * (to ? 2.5 : 5));
    drops = Math.max(0, drops - s * 1.4);
    smoke = burns() ? 0 : smoke + s;
    draw();
  }, { held: false });
  for (const [k, label] of [['cover', 'Cover on the fire'], ['bucket', 'Water on the fire'], ['wood', 'Wood in the bowl']]) {
    const lies = () => (k === 'wood' ? parked('wood') : k === 'cover' ? !air() : false);
    const handle = stage.handle({
      at: () => at[k], to: (x, y) => { held = k; at[k] = [limit(x, 40, 320), limit(y, 44, 262)]; },
      axes: [{ label, min: 0, max: 1, step: 1, get: () => Number(lies()), set: (v) => { held = k; at[k] = [...(v >= 0.5 ? (k === 'wood' ? HOME.wood : ON) : k === 'wood' ? ASIDE : HOME[k])]; }, say: (v) => (v ? 'yes' : 'no') }],
    });
    if (k === 'wood') stage.again.push(() => handle.show(air()));
  }
  stage.numbers(() => [['fuel', fuel()], ['air', air()], ['heat', heat]].map(([n, yes]) => `${n}: ${yes ? '**yes**' : '**[c:no]**'}`).join(' | '));
  const words = () => (fuel() && air() ? 'Light it' : fuel() ? 'Take the cover off' : 'Put the wood back');
  const light = stage.buttons([[words, () => { if (!fuel()) at.wood = [...HOME.wood]; else if (!air()) at.cover = [...HOME.cover]; else heat = true; }]]);
  stage.again.push(() => light.show(!burns()));
  light.show(false);
  const out = (k) => () => !stage.held && !burns() && cause === k;
  const act = (k, to) => () => { if (!burns()) start(); held = k; at[k] = [...to]; stage.update(); };
  /** For the film, which may leave out a task: gives the fire back what it lacks, whatever was done before. */
  const again = async (film) => { for (let i = 0; i < 3 && !burns(); i++) await film.press(words(), 0.5); };
  return {
    checks: { cover: out('cover'), wood: out('wood'), water: out('water'), light: () => burns() && cause === 'water' },
    solve: { cover: act('cover', ON), wood: act('wood', ASIDE), water: act('bucket', ON), light: () => { heat = true; stage.update(); } },
    film: {
      cover: async (film) => { await film.move(HOME.cover, [178, 170], 1.2); await film.wait(1.2); },
      wood: async (film) => { await again(film); await film.move(HOME.wood, [64, 256], 1.1); await film.wait(1.2); },
      water: async (film) => { await again(film); await film.move(HOME.bucket, [186, 120], 1.1); await film.wait(1.4); },
      light: async (film) => { if (!out('water')()) { start(); act('bucket', ON)(); } await film.press('Light it', 1.8); },
    },
  };
});
