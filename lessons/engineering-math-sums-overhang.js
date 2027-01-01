// A stack of equal blocks at the edge of a table. The finger pulls the whole stack out over the edge, then a block goes under it, and so on.
// Lengths are in block lengths. The physics: a stack stays as long as its center of mass isn't past the edge that carries it.
visual('engineering-math-sums-overhang', (stage) => {
  const L = 92, EDGE = 104, TOP = 262, HIGH = 234, MOST = 100;
  // shifts[k] is how far the stack was pulled when it had k + 1 blocks. The last one is being pulled.
  let shifts = [0], pulled = 0;

  // ---- The numbers ----
  /** The right ends of all blocks, the top one first, measured from the edge. */
  const ends = (d) => { const out = []; let sum = 0; for (let i = shifts.length - 1; i >= 0; i--) { sum += i === shifts.length - 1 ? d : shifts[i]; out[i] = sum; } return out; };
  const center = (d) => ends(d).reduce((t, v) => t + v, 0) / shifts.length - 0.5;
  const most = () => -center(0), reach = () => ends(Math.min(pulled, most()))[0];
  const set = (d) => { const m = most(); pulled = limit(d, 0, m + 0.15); if (Math.abs(pulled - m) < 0.022) pulled = m; };
  const keep = () => { shifts[shifts.length - 1] = Math.min(pulled, most()); };
  const under = () => { if (shifts.length >= MOST) return; keep(); shifts.push(0); pulled = 0; };
  const ten = () => { const n = Math.min(MOST, shifts.length + 10); shifts = Array.from({ length: n }, (_, k) => 1 / (2 * (k + 1))); pulled = most(); };
  const anew = () => { shifts = [0]; pulled = 0; };

  const svg = stage.svg(360, 318, 'A stack of blocks that reaches out over the edge of a table');
  svg.add('path', { d: `M0 ${TOP}H${EDGE}V${TOP + 12}H0Z`, class: 'f area' });
  for (let v = 0; v <= 2.5; v += 0.5) svg.add('path', { d: `M${EDGE + v * L} ${TOP + 26}v${v % 1 ? 6 : 10}`, class: 'f' });
  svg.add('path', { d: `M${EDGE} ${TOP + 26}H${EDGE + 2.7 * L}`, class: 'f' });
  for (const v of [0, 1, 2]) svg.add('text', { x: EDGE + v * L, y: TOP + 50, class: 'middle' }, v);
  svg.add('text', { x: EDGE - 12, y: TOP + 50, class: 'end' }, 'block lengths');
  const plumb = svg.add('path', { class: 'e dashed bold' }), stack = svg.group(), down = svg.add('path', { class: 'd bold' }), dot = svg.add('circle', { r: 6, class: 'd dot' });
  const word = svg.add('text', { class: 'd strong' }, 'middle'), halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' });
  const blocks = [];
  const spot = () => [EDGE + pulled * L, TOP - Math.min(30, HIGH / shifts.length) / 2];

  stage.drawn(() => {
    if (!stage.held) pulled = Math.min(pulled, most()); // let go past the limit: it goes back to where it still stood
    const n = shifts.length, tall = Math.min(30, HIGH / n), list = ends(pulled), over = pulled - most(), tips = over > 1e-9;
    while (blocks.length < n) blocks.push(stack.add('rect', { width: L }));
    blocks.forEach((b, i) => {
      svg.show(b, i < n);
      if (i < n) svg.set(b, { x: EDGE + (list[i] - 1) * L, y: TOP - (n - i) * tall, height: tall, class: `${tips ? 'c' : i ? 'a' : 'e'} area`, style: n > 30 ? 'stroke-width:.8' : '' });
    });
    svg.set(stack.root, { transform: tips ? `rotate(${Math.min(14, 3 + over * 75)} ${EDGE} ${TOP})` : null });
    const x = EDGE + center(pulled) * L, y = TOP - n * tall / 2;
    svg.set(down, { d: `M${x} ${y}V${TOP + 12}` });
    svg.set(dot, { cx: x, cy: y });
    svg.set(word, { x: x - 10, y: y + 5, class: 'd strong end' }, n < 3 ? 'center' : '');
    svg.set(plumb, { d: `M${EDGE + list[0] * L} ${TOP - (n - 1) * tall}V${TOP + 26}` });
    svg.show(plumb, !tips);
    for (const g of [halo, grip]) svg.set(g, { cx: spot()[0], cy: spot()[1] });
  });
  stage.numbers(() => `Blocks: ${shifts.length} | [b:this pull] ${is(Math.min(pulled, most()), 3)}, at most ${say(most(), 3)} | [e:top block] out by ${say(reach(), 3)}`);
  stage.handle({ at: spot, way: 'sideways', to: (x) => set((x - EDGE) / L), axes: [{ label: 'How far the stack is pulled out', min: 0, max: 0.5, step: 0.01, get: () => pulled, set: (v) => { set(v); pulled = Math.min(pulled, most()); }, say: (v) => `${say(v, 2)} block lengths` }] });
  stage.buttons([['Block under it', under], ['Ten more', ten], ['Start again', anew]]);

  const full = (n) => { shifts = [0]; pulled = most(); while (shifts.length < n) { under(); pulled = most(); } };
  return {
    checks: {
      half: () => !stage.held && shifts.length === 1 && pulled > 0.499,
      out: () => !stage.held && reach() >= 1,
      two: () => !stage.held && reach() >= 2,
    },
    solve: { half: () => { full(1); stage.update(); }, out: () => { full(4); stage.update(); }, two: () => { full(1); ten(); ten(); ten(); stage.update(); } },
    film: {
      out: async (film) => { for (const d of [1 / 4, 1 / 6, 1 / 8]) { await film.press('Block under it', 0.2); await film.set(0, d + 0.005); } },
      two: async (film) => { for (let i = 0; i < 3; i++) await film.press('Ten more', 0.9); },
    },
  };
});
