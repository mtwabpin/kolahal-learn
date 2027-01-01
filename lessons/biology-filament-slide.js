// How a muscle gets shorter: below, one head of a thick filament, which a finger pulls and takes back like a hand on a rope.
// Above, the whole unit with all its filaments. They slide, and none of them changes its length.
visual('biology-filament-slide', (stage) => {
  const W = 360, H = 306, MID = 180, SCALE = 80, THICK = 1.6, THIN = 1.25, BARE = 0.1;
  const OUT = 262, IN = 206, STROKE = OUT - IN, SHORT = 1.8, LONG = 4.2, BY = 0.2;
  // The length of the unit in µm, where the head is, whether it holds on, how far it was pushed back in vain, and the ATP used.
  let unit = 2.8, head = OUT, holds = true, fuel = 1, stuck = 0, used = 0, slid = 0;

  // ---- The filaments ----

  /** Where the thin filaments begin, from the middle of the unit. */
  const tip = () => unit / 2 - THIN;
  /** The part of the heads that have a thin filament beside them. */
  const reach = () => limit((THICK / 2 - Math.max(tip(), BARE)) / (THICK / 2 - BARE), 0, 1);
  function take(x) {
    const to = limit(x, IN, OUT);
    if (to < head) {
      const by = holds ? Math.min(head - to, (unit - SHORT) / BY * STROKE) : head - to;
      if (holds) { unit = round(unit - by / STROKE * BY, 4); slid += by; }
      head -= by;
    } else if (to > head) {
      if (holds && !fuel) { stuck = Math.max(stuck, to - head); return; }
      if (holds) { holds = false; used++; }
      head = to;
    }
    if (!holds && head > OUT - 2) holds = reach() > 0;
  }
  function stretch(v) {
    if (!fuel) return;
    unit = limit(v, SHORT, LONG);
    holds = head > OUT - 2 && reach() > 0;
  }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'One unit of a muscle with thick and thin filaments, and below it one head of a thick filament, enlarged');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('text', { x: 6, y: 14, class: 'c strong' }, 'thick');
  svg.add('text', { x: 48, y: 14, class: 'a strong' }, 'thin');
  const all = svg.group(), rule = svg.add('path', { class: 'f' }), size = svg.add('text', { x: MID, y: 145, class: 'middle', style: 'fill:var(--text)' });
  const TOP = 156;
  svg.add('rect', { x: 2, y: TOP, width: W - 4, height: H - TOP - 2, rx: 14, class: 'f', style: 'stroke-opacity:.6' });
  const zoom = svg.group();
  svg.add('text', { x: 14, y: TOP + 124, }, 'one head, enlarged');
  svg.add('text', { x: 346, y: TOP + 124, class: 'end' }, 'to the edge →');
  const state = svg.add('text', { x: 14, y: TOP + 92 });
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const edgeRing = svg.add('circle', { cy: 70, r: 14, class: 'e halo' }), edge = svg.add('circle', { cy: 70, r: 8, class: 'e grip' });

  function draw() {
    all.clear();
    const half = unit / 2 * SCALE, from = tip() * SCALE, thick = THICK / 2 * SCALE;
    for (const y of [37, 70, 103]) for (const side of [-1, 1]) {
      // Where two thin ones meet in the middle, they pass each other.
      const by = tip() < 0 ? side * 2.5 : 0;
      all.add('path', { d: `M${MID + side * from} ${y + by}H${MID + side * half}`, class: 'a', style: 'stroke-width:3.5' });
    }
    for (const y of [53.5, 86.5]) {
      let ticks = '', free = '';
      for (let k = 0; k < 8; k++) for (const side of [-1, 1]) for (const up of [-1, 1]) {
        const at = BARE + 0.06 + k * 0.085, line = `M${MID + side * at * SCALE} ${y}l${side * 3} ${up * 9}`;
        if (at > tip()) ticks += line; else free += line;
      }
      all.add('path', { d: free, class: 'c', style: 'stroke-opacity:.35;stroke-width:2' });
      all.add('path', { d: ticks, class: 'c', style: 'stroke-width:2' });
      all.add('path', { d: `M${MID - thick} ${y}H${MID + thick}`, class: 'c', style: 'stroke-width:8' });
    }
    for (const side of [-1, 1]) all.add('path', { d: `M${MID + side * half} 26${'l4 7l-8 14l4 7'.repeat(3)}v4`, class: 'e', style: 'stroke-width:3' });
    svg.set(rule, { d: `M${MID - half} 122v10M${MID - half} 127H${MID + half}M${MID + half} 122v10` });
    svg.set(size, {}, `${say(unit, 2)} µm`);
    for (const e of [edgeRing, edge]) { svg.set(e, { cx: MID + half }); svg.show(e, fuel === 1); }

    zoom.clear();
    const bead = STROKE / 2, near = reach() > 0, y = TOP + 26, hy = y + (holds ? 25 : 42);
    if (near) for (let x = 10 - (slid % bead) + bead * 0.36; x < W - 8; x += bead) if (x > 14 && x < W - 14) zoom.add('circle', { cx: x, cy: y, r: 12.5, class: 'a', style: `${mix(34)};stroke-width:2` });
    if (!near) zoom.add('text', { x: MID, y: y + 5, class: 'a middle' }, 'no thin thread here');
    zoom.add('path', { d: `M14 ${TOP + 104}H346`, class: 'c', style: 'stroke-width:13;stroke-opacity:.55' });
    zoom.add('path', { d: `M236 ${TOP + 100}L${head} ${hy + 6}`, class: 'c', style: 'stroke-width:7' });
    zoom.add('ellipse', { cx: head, cy: hy, rx: 19, ry: 13, class: 'c', style: `${mix(40)};stroke-width:2` });
    for (const e of [halo, grip]) svg.set(e, { cx: head, cy: hy });
    svg.set(state, { class: holds ? 'c strong' : 'f strong' }, holds ? (fuel ? 'holds on' : 'stuck') : 'let go');
  }
  stage.drawn(draw);
  stage.numbers(() => `Heads that can reach: **${say(reach() * 100, 0)}%** | pulls: **${say(slid / STROKE, 1)}**`);
  stage.handle({
    at: () => [head, TOP + 26 + (holds ? 25 : 42)], to: take, way: 'sideways',
    axes: [{ label: 'The head', min: IN, max: OUT, step: 4, get: () => head, set: (v) => { if (holds && !fuel && v > head) stuck += v - head; take(v); }, say: (v) => (v > OUT - 2 ? 'reached out' : v < IN + 2 ? 'pulled in' : 'between') }],
  });
  const side = stage.handle({
    at: () => [MID + unit / 2 * SCALE, 70], to: (x) => stretch((x - MID) * 2 / SCALE), way: 'sideways',
    axes: [{ label: 'Length of the unit', min: SHORT, max: LONG, step: 0.1, get: () => unit, set: stretch, say: (v) => `${say(v, 1)} µm` }],
  });
  const change = (v) => { fuel = v ? 0 : 1; [unit, head, holds, stuck, used, slid] = [2.8, OUT, true, 0, 0, 0]; side.show(!v); };
  stage.choice({ label: 'ATP', options: ['With ATP', 'No ATP left'], get: () => (fuel ? 0 : 1), set: change });
  const pulls = (n) => { for (let i = 0; i < n; i++) { take(OUT); take(IN); } };
  const left = () => { if (reach() === 0) stretch(2.8); return Math.ceil((unit - 2.001) / BY); };
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { once: () => fuel === 1 && slid >= STROKE - 3, short: () => fuel === 1 && unit <= 2.03, far: () => fuel === 1 && reach() === 0, stiff: () => !fuel && stuck > 20 && head < IN + 8 },
    solve: { once: go(() => pulls(1)), short: go(() => pulls(left())), far: go(() => stretch(LONG)), stiff: go(() => { change(1); take(IN); take(OUT); }) },
    film: {
      short: async (film) => { for (let i = left(); i > 0; i--) { await film.set(0, OUT); await film.set(0, IN); } },
      stiff: async (film) => { await film.set(2, 1); await film.set(0, IN); await film.move([IN, TOP + 51], [OUT, TOP + 51], 1); },
    },
  };
});
