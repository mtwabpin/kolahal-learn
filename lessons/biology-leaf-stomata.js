// A leaf cut across: a finger pulls the two cells of a stoma apart. Carbon dioxide comes in through the opening and water
// goes out. On a hot, dry day the roots can't bring as much water as goes out of a wide opening, and the leaf wilts.
visual('biology-leaf-stomata', (stage) => {
  const W = 360, H = 318, WIDE = 34, ROOTS = 10, MID = 196;
  const DAYS = [{ name: 'Mild day', out: 5, light: 1 }, { name: 'Hot, dry day', out: 18, light: 1 }, { name: 'Night', out: 3, light: 0 }];
  let open = 0.12, kind = 0;

  // ---- What comes in and goes out, in parts of 10 ----

  const lost = () => DAYS[kind].out * open;
  /** How much water its cells hold: all they can, unless more goes out than the roots bring. */
  const firm = () => Math.max(0.45, Math.min(1, ROOTS / Math.max(lost(), 0.01)));
  /** With a wider opening more gas comes in, but each step wider brings less than the one before. */
  const sugar = () => DAYS[kind].light * 13 * open / (open + 0.3) * firm();

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A leaf cut across, with an opening in its lower side between two cells');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const sky = svg.group(), leaf = svg.group(), air = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const word = svg.add('text', { x: 14, y: 310 });
  const cO2 = svg.add('text', { class: 'f strong middle' }, 'CO₂'), wet = svg.add('text', { class: 'a strong middle' }, 'water');
  let shift = 0;
  const droop = (x) => (1 - firm()) * 62 * ((x - 180) / 180) ** 2;

  /** A cell of the leaf: a rounded box that sags with the leaf, thinner when it lacks water. */
  function box(x, y, w, h, rx, cls, part, grains = 0) {
    const dy = droop(x + w / 2), thin = (1 - firm()) * w * 0.28, g = leaf.group({ transform: `translate(0 ${dy})` });
    g.add('rect', { x: x + thin / 2, y, width: w - thin, height: h, rx, class: cls, style: mix(part) });
    for (let i = 0; i < grains; i++) {
      const left = i % 2, gy = y + 11 + Math.floor(i / 2) * (h - 20) / Math.max(1, Math.ceil(grains / 2) - 1);
      g.add('ellipse', { cx: left ? x + thin / 2 + 7 : x + w - thin / 2 - 7, cy: gy, rx: 3.6, ry: 5.4, class: 'd plain solid' });
    }
  }
  const SPONGE = [[8, 128, 40, 26], [94, 126, 44, 24], [148, 132, 34, 22], [214, 128, 42, 24], [268, 124, 38, 26], [316, 130, 36, 24], [100, 162, 36, 22], [10, 166, 36, 20], [258, 160, 40, 22], [312, 164, 38, 20]];

  function draw() {
    const day = DAYS[kind], gap = open * WIDE, base = droop(MID);
    sky.clear();
    leaf.clear();
    air.clear();
    if (day.light) for (let i = 0; i < 7; i++) sky.add('path', { d: `M${26 + i * 52} 4l-8 20`, class: 'b', style: `stroke-width:${kind === 1 ? 4 : 2.5}` });
    else { sky.add('path', { d: 'M330 4a11 11 0 1 0 8 18a13 13 0 0 1 -8 -18Z', class: 'b', style: mix(40) }); for (const [x, y] of [[40, 10], [110, 18], [190, 8], [260, 16]]) sky.add('path', { d: `M${x} ${y}h.01`, class: 'b', style: 'stroke-width:4' }); }
    // From the upper side down: a skin with wax on it, tall cells full of chloroplasts, loose cells with air between them.
    leaf.add('path', { d: `M4 ${30 + droop(18)}Q180 ${29 - droop(18)} 356 ${30 + droop(342)}`, class: 'b', style: 'stroke-width:3.5' });
    for (let i = 0; i < 8; i++) box(6 + i * 43.7, 34, 42, 18, 5, 'f', 14);
    for (let i = 0; i < 14; i++) box(6 + i * 25, 55, 22.5, 62, 9, 'd', 24, 8);
    for (const [x, y, w, h] of SPONGE) box(x, y, w, h, 11, 'd', 24, 4);
    // A vein: water comes up in it, and sugar leaves.
    const v = leaf.group({ transform: `translate(0 ${droop(70)})` });
    v.add('circle', { cx: 71, cy: 150, r: 21, class: 'f', style: mix(14) });
    for (const [x, y] of [[64, 142], [76, 141], [70, 150]]) v.add('circle', { cx: x, cy: y, r: 4.6, class: 'a', style: mix(55) });
    for (const [x, y] of [[62, 160], [71, 163], [80, 159]]) v.add('circle', { cx: x, cy: y, r: 3.4, class: 'b', style: mix(60) });
    v.add('text', { x: 71, y: 184, class: 'middle' }, 'vein');
    for (const [x, w] of [[6, 38], [46, 38], [86, 38], [266, 42], [310, 42]]) box(x, 192, w, 17, 5, 'f', 14);
    for (const s of [-1, 1]) { const w = 40 - gap * 0.5; box(s < 0 ? 127 : 264 - w, 192, w, 17, 5, 'f', 14); }
    // The two cells that open and close: bent apart when they are full, straight when not.
    for (const s of [-1, 1]) {
      const x = MID + s * (gap * 0.5 + 2), y = 200 + base, bend = 3 + gap * 0.26;
      leaf.add('path', { d: `M${x} ${y - 13}Q${x + s * bend * 0.6} ${y} ${x} ${y + 13}Q${x + s * 11} ${y + 18} ${x + s * 22} ${y + 8}Q${x + s * 27} ${y} ${x + s * 22} ${y - 8}Q${x + s * 11} ${y - 18} ${x} ${y - 13}Z`, class: 'e', style: `${mix(36)};stroke-width:2.2` });
    }
    // What goes through the opening.
    const inwards = Math.round(open * 9 * (day.light ? 1 : 0.4)), out = Math.round(lost() * 1.7);
    const along = (i, n) => (i / n + shift) % 1;
    for (let i = 0; i < inwards; i++) {
      const t = along(i, inwards), y = 282 - t * 140 + base, near = Math.exp(-(((y - 200 - base) / 34) ** 2));
      air.add('circle', { cx: (MID - 30 - (i % 3) * 14 + t * 18) * (1 - near) + (MID - gap * 0.2) * near, cy: y, r: 4, class: 'f solid', style: 'stroke-width:1' });
    }
    for (let i = 0; i < out; i++) {
      const t = along(i, out), y = 158 + t * 128 + base, near = Math.exp(-(((y - 200 - base) / 34) ** 2));
      air.add('path', { d: `M${((MID + 16 + (i % 5) * 17 * (0.4 + t)) * (1 - near) + (MID + gap * 0.2) * near).toFixed(1)} ${y.toFixed(1)}m0 -5q5 6 0 8.5q-5 -2.5 0 -8.5Z`, class: 'a solid', style: 'stroke-width:1' });
    }
    const hx = MID + gap * 0.5 + 14, hy = 200 + base;
    for (const e of [halo, grip]) svg.set(e, { cx: hx, cy: hy });
    svg.set(cO2, { x: 118, y: 262 + base * 0.5 });
    svg.set(wet, { x: 332, y: 262 + base * 0.5 });
    svg.set(word, {}, firm() < 0.97 ? 'The leaf wilts: more water goes out than comes' : 'The leaf is firm');
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Sugar] made: **${say(sugar(), 1)}** of 10 | [a:water] lost: **${say(lost(), 1)}** | roots can bring: **${ROOTS}**`);
  stage.motion((s) => { shift = (shift + s * 0.22) % 1; draw(); });
  const put = (v) => { open = limit(v, 0, 1); };
  stage.handle({
    at: () => [MID + open * WIDE * 0.5 + 14, 200 + droop(MID)], to: (x) => put((x - MID - 14) / WIDE * 2), way: 'sideways',
    axes: [{ label: 'How far the opening is open', min: 0, max: 1, step: 0.05, get: () => open, set: put, say: (v) => `${say(v * 100, 0)}%` }],
  });
  stage.choice({ label: 'The day', options: DAYS.map((d) => d.name), get: () => kind, set: (i) => { kind = i; } });
  const go = (k, v) => () => { [kind, open] = [k, v]; stage.update(); };
  return {
    checks: {
      mild: () => kind === 0 && open > 0.9, wilt: () => kind === 1 && firm() < 0.65,
      best: () => !stage.held && kind === 1 && firm() === 1 && sugar() >= 6.5, night: () => kind === 2 && open < 0.06,
    },
    solve: { mild: go(0, 1), wilt: go(1, 1), best: go(1, 0.5), night: go(2, 0) },
  };
});
