// A slice of bread in a closed bag. Its starch lines up again and the slice gets stiff, and how fast depends on where it lies.
// The share of starch that has lined up follows the law of Avrami in its plain form, with a time for each place that was chosen.
visual('things-bread-stale', (stage) => {
  const PLACES = [{ name: 'freezer', t: -18, days: 90 }, { name: 'fridge', t: 4, days: 2 }, { name: 'table', t: 21, days: 4.5 }, { name: 'toaster', t: 0, days: 0 }];
  let at = 2, lined = 0, age = 0, x = null, toasted = false; // x is where the finger holds the slice
  const WIDE = 84, left = (i) => 12 + i * WIDE, mid = (i) => left(i) + WIDE / 2;
  function rest(i) { at = limit(i, 0, 3); if (at === 3 && !stage.held) { toast(); } }
  function toast() { if (!toasted) { lined *= 0.15; toasted = true; } }
  function wait() { if (at === 3) at = 2; toasted = false; age++; lined += (1 - lined) * (1 - Math.exp(-1 / PLACES[at].days)); }
  function fresh() { lined = 0; age = 0; at = 2; toasted = false; }

  const W = 360, H = 318, TOP = 12, SHELF = 84, svg = stage.svg(W, H, 'A slice of bread that can lie in the freezer, in the fridge, on the table or in the toaster. Below, how stiff it is, and its starch');
  const boxes = PLACES.map((p, i) => {
    const c = ['a', 'a', 'f', 'c'][i], e = svg.add('rect', { x: left(i) + 2, y: TOP, width: WIDE - 4, height: SHELF, rx: 12, class: `${c} area bold` });
    svg.add('text', { x: mid(i), y: TOP + SHELF + 18, class: 'middle' }, p.name);
    svg.add('text', { x: mid(i), y: TOP + 19, class: `${c} middle strong` }, i === 3 ? 'hot' : `${say(p.t)} °C`);
    return e;
  });
  const LOAF = 'M-18 20V-6C-28 -10 -26 -24 -12 -24H12C26 -24 28 -10 18 -6V20Q18 23 15 23H-15Q-18 23 -18 20Z';
  const token = svg.group(); token.add('path', { d: LOAF, style: 'fill:var(--card);stroke:none', transform: 'scale(.86)' }); token.add('path', { d: LOAF, class: 'e area bold', transform: 'scale(.86)' });
  const halo = token.add('circle', { cy: 2, r: 13, class: 'd halo' }), grip = token.add('circle', { cy: 2, r: 8, class: 'd grip' });
  // The test: half of the slice lies on a board, the other half hangs free.
  const BY = 196; svg.add('rect', { x: 14, y: BY, width: 66, height: 12, rx: 3, class: 'f solid plain' }); svg.add('path', { d: `M26 ${BY + 12}V288M68 ${BY + 12}V288`, class: 'f heavy' });
  const crumb = svg.add('path', { class: 'e', style: 'stroke-width:15;stroke-linecap:round;stroke-opacity:.55' }), crust = svg.add('path', { class: 'e bold' }), feel = svg.add('text', { x: 92, y: 308, class: 'middle strong' });
  // The starch: branches that hang anyhow, or lie side by side.
  const CX = 266, CY = 212, R = 78, id = `stale${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id }).append(svg.add('circle', { cx: CX, cy: CY, r: R - 3 }));
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f area bold', style: 'fill-opacity:.1' });
  const lens = svg.group({ 'clip-path': `url(#${id})` }), hash = (i) => Math.abs(Math.sin(i * 12.9898 + 3) * 43758.5453) % 1;
  const boxesIn = Array.from({ length: 6 }, () => lens.add('rect', { rx: 6, class: 'b area plain' })), hairs = Array.from({ length: 36 }, () => lens.add('path', { class: 'b bold' })), drops = Array.from({ length: 16 }, () => lens.add('circle', { r: 3.2, class: 'a solid plain' }));
  svg.add('text', { x: CX, y: 308, class: 'middle' }, 'starch, much enlarged');

  function draw() {
    boxes.forEach((e, i) => svg.set(e, { style: `fill-opacity:${i === at ? 0.34 : 0.08};stroke-opacity:${i === at ? 1 : 0.35}` }));
    svg.set(token.root, { transform: `translate(${round(x ?? mid(at))} ${TOP + 52})` });
    // It bends under its own weight, less the stiffer it is.
    const frozen = at === 0, drop = frozen ? 0.02 : 0.95 / (1 + 7 * lined), pts = [[20, BY - 9], [80, BY - 9]];
    let a = 0; for (let i = 0, p = [80, BY - 9]; i < 12; i++) { a += drop * 1.35 * (1 - i / 12) ** 1.2 / 5; p = [p[0] + 6.6 * Math.cos(a), p[1] + 6.6 * Math.sin(a)]; pts.push(p); }
    const path = `M${pts.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}`;
    svg.set(crumb, { d: path });
    svg.set(crust, { d: path, style: 'stroke-opacity:0' });
    svg.set(feel, {}, frozen ? 'frozen hard' : lined < 0.25 ? 'soft' : lined < 0.55 ? 'firm' : 'stale and stiff');
    // Each of six bunches lines up in its turn.
    for (let b = 0; b < 6; b++) {
      const k = limit(lined * 6.4 - [2, 0, 4, 1, 5, 3][b], 0, 1), bx = CX - 46 + (b % 3) * 46, by = CY - 34 + Math.floor(b / 3) * 66, tilt = (hash(b + 70) - 0.5) * 0.9;
      svg.set(boxesIn[b], { x: bx - 19, y: by - 26, width: 38, height: 52, transform: `rotate(${round(tilt * 57.3)} ${bx} ${by})`, style: `fill-opacity:${round(k * 0.22, 2)}` });
      for (let j = 0; j < 6; j++) {
        const i = b * 6 + j, turn = tilt + (hash(i) - 0.5) * 3 * (1 - k), ox = bx + (j - 2.5) * 6.4 * Math.cos(tilt) + (hash(i + 9) - 0.5) * 20 * (1 - k), oy = by + (j - 2.5) * 6.4 * Math.sin(tilt) + (hash(i + 19) - 0.5) * 22 * (1 - k), w = 9 * (1 - k) + 1.6 * k;
        svg.set(hairs[i], { d: `M${Array.from({ length: 13 }, (_, n) => { const s = (n / 12 - 0.5) * 46, q = w * Math.sin(n * (0.75 + 0.45 * k) + hash(i + 29) * 6 * (1 - k)); return `${round(ox + q * Math.cos(turn) - s * Math.sin(turn), 1)} ${round(oy + q * Math.sin(turn) + s * Math.cos(turn), 1)}`; }).join('L')}` });
      }
    }
    drops.forEach((e, i) => { const r = Math.sqrt((i + 0.5) / 16) * (R - 10), t = i * 2.4 + 1; svg.set(e, { cx: CX + r * Math.cos(t), cy: CY + r * Math.sin(t) }); });
  }
  // Whether this slice has been stale, for the tasks.
  let stale = false, warmed = false; // and whether it was ever in the toaster
  stage.drawn(() => {
    if (!stage.held) { x = null; if (at === 3) { toast(); warmed = true; } else toasted = false; }
    if (!age) { stale = false; if (at !== 3) warmed = false; }
    if (lined >= 0.6) stale = true;
    draw();
  });
  stage.numbers(() => `Day **${age}** | Starch lined up again: [b:${Math.round(lined * 100)}%] | Water in the bag: [a:all of it]`);
  stage.handle({ at: () => [x ?? mid(at), TOP + 54], way: 'sideways', to: (px) => { x = limit(px, mid(0), mid(3)); at = limit(Math.floor((x - 12) / WIDE), 0, 3); }, axes: [{ label: 'Where the slice lies', min: 0, max: 3, step: 1, get: () => at, set: (v) => { x = null; rest(Math.round(v)); }, say: (v) => `${PLACES[Math.round(v)].name}, ${Math.round(lined * 100)}% lined up` }] });
  stage.buttons([['Wait a day', wait], ['Fresh slice', fresh]]);
  const go = (i) => { at = i; x = null; };
  return {
    checks: {
      fridge: () => !stage.held && at === 1 && lined >= 0.6,
      toast: () => !stage.held && stale && lined < 0.25,
      keep: () => !stage.held && !stale && !warmed && age >= 7 && lined < 0.2,
    },
    solve: {
      fridge() { fresh(); go(1); while (lined < 0.6) wait(); stage.update(); },
      toast() { if (lined < 0.6) { go(1); while (lined < 0.6) wait(); stage.update(); } go(3); stage.update(); },
      keep() { fresh(); stage.update(); go(0); while (age < 7) wait(); stage.update(); },
    },
    film: {
      fridge: async (f) => { await f.set(0, 1); for (let i = 0; i < 4 && lined < 0.6; i++) await f.press('Wait a day', 0.3); },
      toast: async (f) => { await f.set(0, 3); await f.wait(0.5); },
      keep: async (f) => { await f.press('Fresh slice', 0.3); await f.set(0, 0); for (let i = 0; i < 7; i++) await f.press('Wait a day', 0.1); },
    },
  };
});
