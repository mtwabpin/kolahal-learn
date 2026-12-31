// With and without oxygen: a cell needs 30 ATP. With oxygen one sugar gives them, without it takes 15. A finger pinches the tube the
// oxygen comes through, and the two streams of sugar change: their widths are true to scale.
visual('biology-oxygen-pinch', (stage) => {
  const W = 360, H = 316, NEED = 30, WITH = 30, WITHOUT = 2, TUBE = 122, OPEN = 56, PINCH = 48, CELL = 84;
  const KINDS = [['muscle cell', 'lactate'], ['yeast cell', 'alcohol + CO₂']];
  let open = 1, kind = 0;

  // ---- The sums ----

  /** Sugar that is burned with oxygen, and sugar that is split without, for 30 ATP. */
  const burned = () => NEED * open / WITH, split = () => NEED * (1 - open) / WITHOUT, sugar = () => burned() + split();

  // ---- The picture ----

  const svg = stage.svg(W, H, 'Sugar goes into a cell in two streams, one with oxygen and one without, and ATP comes out');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const SUGAR = 7.4, ATP = 3.7, MID = 150; // the width of one sugar and of one ATP, and where the one becomes the other
  svg.add('rect', { x: 60, y: CELL, width: 238, height: 190, rx: 30, class: 'f', style: mix(9) });
  const cell = svg.add('text', { x: 286, y: CELL + 180, class: 'end' });
  const tube = svg.add('path', { class: 'c', style: `${mix(30)};stroke-width:2` }), bubbles = svg.group();
  const stream = (c, part) => svg.add('path', { class: `${c} plain`, style: mix(part) });
  const [waste, low, top, lowOut, topOut] = [stream('d', 60), stream('b', 70), stream('b', 70), stream('e', 45), stream('e', 75)];
  svg.add('text', { x: 6, y: 20, class: 'b strong' }, 'sugar');
  svg.add('text', { x: 354, y: 20, class: 'e strong end' }, '30 ATP');
  svg.add('text', { x: TUBE - 8, y: 20, class: 'c strong end' }, 'oxygen');
  const wasteName = svg.add('text', { x: MID + 12, y: 304, class: 'd strong' });
  const names = ['with oxygen', 'without'].map((t) => svg.add('text', { x: 312, class: 'middle', style: 'fill:var(--text)' }, t));
  const halo = svg.add('circle', { cy: PINCH, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: PINCH, r: 8, class: 'e grip' });
  /** A band from the height y at x to another height at u, with a width at each end. */
  const band = (x, y, w, u, v, t) => { const m = (x + u) / 2; return w < 0.3 ? '' : `M${x} ${y}C${m} ${y} ${m} ${v} ${u} ${v}v${t}C${m} ${v + t} ${m} ${y + w} ${x} ${y + w}Z`; };

  function draw() {
    const w = OPEN * open, s1 = burned() * SUGAR, s2 = split() * SUGAR, a1 = NEED * open * ATP, a2 = NEED * (1 - open) * ATP;
    svg.set(cell, {}, KINDS[kind][0]);
    // The tube, squeezed at the height of the finger.
    const r = TUBE + OPEN, px = TUBE + w;
    svg.set(tube, { d: `M${TUBE} 4V${CELL + 2}H${r}C${r} ${PINCH + 22} ${px} ${PINCH + 18} ${px} ${PINCH}S${r} ${PINCH - 22} ${r} 4Z` });
    bubbles.clear();
    for (let i = 0; i < Math.round(open * 9); i++) {
      const y = 12 + (i * 23) % 66, wide = OPEN - (OPEN - w) * Math.max(0, 1 - Math.abs(y - PINCH) / 34), x = TUBE + 9 + ((i * 0.618) % 1) * (wide - 22);
      if (wide > 24) for (const k of [-3, 3]) bubbles.add('circle', { cx: x + k, cy: y, r: 3.4, class: 'c solid plain' });
    }
    // At the left the sugar, in the middle the two ways, at the right always the same amount of ATP.
    const in1 = 168 - (s1 + s2) / 2, out = 112, mid = 112, mid2 = mid + s1 + (s1 && s2 ? 16 : 0);
    svg.set(top, { d: band(6, in1, s1, MID, mid, s1) });
    svg.set(low, { d: band(6, in1 + s1 + (s1 && s2 ? 6 : 0), s2, MID, mid2, s2) });
    svg.set(topOut, { d: band(MID, mid, s1, 354, out, a1) });
    svg.set(lowOut, { d: band(MID, mid2, s2, 354, out + a1 + 4, a2) });
    // What is left of the sugar without oxygen goes out at the foot, in an arrow as wide as it is much.
    const wide = 6 + s2 * 0.34;
    svg.set(waste, { d: s2 < 0.3 ? '' : `M${MID} ${mid2 + s2 - 1}V288H${MID + 6}L${MID - wide / 2} ${310}L${MID - wide - 6} 288H${MID - wide}V${mid2 + s2 - 1}Z` });
    svg.set(wasteName, {}, s2 > 0.3 ? KINDS[kind][1] : '');
    [[a1, out + a1 / 2], [a2, out + a1 + 4 + a2 / 2]].forEach(([a, y], i) => { svg.show(names[i], a > 20); svg.set(names[i], { y: y + 5 }); });
    for (const e of [halo, grip]) svg.set(e, { cx: px });
  }
  stage.drawn(draw);
  const show = (v) => is(v, 1).replace('= ', '');
  stage.numbers(() => `[b:sugar] for 30 [e:ATP]: **${show(sugar())}** | with [c:oxygen] **${show(burned())}**, without **${show(split())}**`);
  // It stays at open, half open and shut when a finger is near.
  const set = (v) => { open = [0, 0.5, 1].find((k) => Math.abs(v - k) < 0.045) ?? v; };
  stage.handle({ at: () => [TUBE + OPEN * open, PINCH], way: 'sideways', to: (x) => set((x - TUBE) / OPEN), axes: [{ label: 'How far the oxygen tube is open', min: 0, max: 100, step: 5, get: () => open * 100, set: (v) => set(v / 100), say: (v) => `${say(v, 0)}%` }] });
  stage.choice({ label: 'The cell', options: ['Muscle', 'Yeast'], get: () => kind, set: (i) => { kind = i; } });
  const go = (k, o) => () => { [kind, open] = [k, o]; stage.update(); };
  return {
    checks: { half: () => open === 0.5, closed: () => open === 0, yeast: () => kind === 1 && open === 1 },
    solve: { half: go(0, 0.5), closed: go(0, 0), yeast: go(1, 1) },
  };
});
