// Cells in a layer divide only until a gap is closed. A finger scrapes a wound, and the cells fill it and stop. In one of them up to three
// controls can be broken: with one or two it still stops, with all three it goes on and piles up.
visual('biology-control-sheet', (stage) => {
  const W = 360, H = 312, COLS = 18, SIZE = 19, LEFT = 9, FLOOR = 214, MOST = 7, PILE = 34, FIRST = 12, EVERY = 0.14;
  // What the list says while a control works, and when it is broken.
  const CONTROLS = [['"divide" comes only when needed', '"divide" is stuck on'], ['brake, first copy: works', 'brake, first copy: lost'], ['brake, second copy: works', 'brake, second copy: lost']];
  // layer[i]: the cells over place i, from the floor up. true is a descendant of the changed cell.
  let layer, broken = 0, blade = 20, wound = 0, seed = 1, since = 0;
  const fresh = () => { layer = Array.from({ length: COLS }, (_, i) => [i === FIRST]); wound = 0; seed = 1; };
  fresh();

  // ---- What the cells do ----

  const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const count = () => layer.flat().filter(Boolean).length, extra = () => layer.reduce((n, c) => n + Math.max(0, c.length - 1), 0);
  const closed = () => layer.every((c) => c.length);
  const wild = () => broken === 3;
  /** One round: cells beside a gap divide into it. Where all three controls are broken, cells also divide where there is no room. Gives whether anything happened. */
  function round_() {
    const before = layer.map((c) => [...c]);
    let any = false;
    layer.forEach((c, i) => {
      if (c.length) return;
      const near = [before[i - 1], before[i + 1]].filter((n) => n?.length);
      if (near.length) { c.push(near.some((n) => n[0])); any = true; }
    });
    if (wild() && extra() < PILE) {
      // On the lowest place near one of its own, so that the heap is round.
      for (let k = 0; k < 2; k++) {
        const own = before.flatMap((c, i) => (c.some(Boolean) ? [i - 1, i, i, i + 1] : [])).filter((i) => i >= 0 && i < COLS);
        const good = own.filter((i) => layer[i].length && layer[i].length < MOST).sort((a, b) => layer[a].length + Math.abs(a - FIRST) * 0.75 - layer[b].length - Math.abs(b - FIRST) * 0.75);
        if (good.length) { layer[good[Math.floor(chance() * Math.min(3, good.length))]].push(true); any = true; }
      }
    }
    return any;
  }
  /** Takes the cells away between two places of the blade. The last changed cell stays, so that it can be followed. */
  function scrape(from, to) {
    const [a, b] = [Math.min(from, to) - 9, Math.max(from, to) + 9];
    layer.forEach((c, i) => {
      const x = LEFT + (i + 0.5) * SIZE;
      if (x < a || x > b || !c.length || (c.some(Boolean) && count() === c.filter(Boolean).length)) return;
      layer[i] = [];
      wound++;
    });
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A layer of cells seen from the side, a blade over it, and a list of three controls');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('path', { d: `M${LEFT - 5} ${FLOOR + 4}H${W - LEFT + 5}`, class: 'f', style: 'stroke-width:7' });
  const line = svg.add('path', { class: 'e bold' }), cells = svg.group();
  const halo = svg.add('circle', { cy: 24, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 24, r: 8, class: 'e grip' });
  svg.add('text', { x: 12, y: FLOOR + 32, class: 'c strong' }, 'In the red cell:');
  const list = CONTROLS.map(([t], k) => { const y = FLOOR + 54 + k * 20; return [svg.add('circle', { cx: 18, cy: y - 4, r: 5.5, class: 'c' }), svg.add('text', { x: 32, y }, t)]; });
  stage.drawn(() => {
    cells.clear();
    layer.forEach((c, i) => c.forEach((red, k) => {
      const [x, y] = [LEFT + i * SIZE, FLOOR - (k + 1) * SIZE], kind = red ? 'c' : 'a';
      cells.add('rect', { x: x + 0.7, y: y + 0.7, width: SIZE - 1.4, height: SIZE - 1.4, rx: 5, class: kind, style: `${mix(red ? 62 : 28)};stroke-width:1.5` });
      cells.add('circle', { cx: x + SIZE / 2, cy: y + SIZE / 2, r: 3.2, class: `${kind} solid plain` });
    }));
    svg.set(line, { d: `M${blade} 32V${FLOOR}l-6 -12M${blade} ${FLOOR}l6 -12`, style: `stroke-opacity:${stage.held ? 1 : 0.45}` });
    for (const e of [halo, grip]) svg.set(e, { cx: blade });
    list.forEach(([dot, text], k) => { svg.set(dot, { class: k < broken ? 'c solid' : 'c' }); svg.set(text, { style: k < broken ? 'fill:var(--text)' : null, 'fill-opacity': k < broken ? 1 : 0.75 }, CONTROLS[k][Number(k < broken)]); });
  });
  const ready = () => closed() && !(wild() && extra() < PILE);
  const motion = stage.motion((dt) => {
    since += dt;
    if (since < EVERY) return;
    since = 0;
    if (!round_()) motion.rest();
    stage.update();
  }, { go: false });
  const settle = () => { for (let k = 0; k < 400 && !ready(); k++) round_(); };
  stage.again.push(() => { if (!stage.held && !ready() && !motion.on) { if (stage.calm) { settle(); stage.draw(); } else motion.go(); } });
  stage.numbers(() => `${closed() ? '**the layer is closed**' : 'the wound is open'} | cells too many: **${extra()}**`);
  const move = (x) => { x = limit(x, 14, W - 14); scrape(blade, x); blade = x; };
  stage.handle({ at: () => [blade, 24], way: 'sideways', to: move, axes: [{ label: 'The blade that scrapes cells off', min: 14, max: W - 14, step: 19, get: () => blade, set: move }] });
  stage.stepper({ label: 'Broken', color: 'c', min: 0, max: 3, get: () => broken, set: (v) => { broken = v; fresh(); } });
  stage.buttons([['A whole layer', () => { fresh(); }]]);
  const go = (n) => () => { broken = n; fresh(); scrape(60, 200); blade = 200; if (stage.calm || n < 3) settle(); stage.update(); };
  const wipe = async (film, to) => { await film.move([blade, 24], [to, 24], 0.8); await film.wait(0.8); };
  return {
    checks: { heal: () => broken === 0 && wound >= 5 && closed(), two: () => broken === 2 && wound >= 5 && closed(), three: () => wild() && extra() >= 20 },
    solve: { heal: go(0), two: go(2), three: go(3) },
    film: {
      heal: (film) => wipe(film, 200), two: async (film) => { await film.set(1, 2); await wipe(film, 60); },
      three: async (film) => { await film.set(1, 3); await film.wait(2.7); },
    },
  };
});
