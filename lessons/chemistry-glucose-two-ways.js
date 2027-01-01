// Starch and cellulose: both are chains of glucose. The finger moves the OH group at carbon 1 below or above the ring, and the chain
// that such glucose makes curls up, or lies straight beside others.
visual('chemistry-glucose-two-ways', (stage) => {
  const UNITS = 12, HEX = 8.5, A = Math.PI / 180;
  // up: where the OH is. drag: its height under the finger, from 1 (below) to -1 (above). t: how far the chain has turned, 0 curled, 1 straight.
  let up = false, drag = null, t = 0, rows = 1, enzyme = false;
  const side = () => drag ?? (up ? -1 : 1), straight = () => side() < 0;

  const svg = stage.svg(360, 326, 'A ring of glucose, and below it chains of this glucose');
  // The ring: carbon 1 on the right, carbon 4 on the left, the oxygen at the back.
  const C1 = [206, 66], C4 = [84, 66], ring = [C1, [180, 94], [110, 94], C4, [110, 42], [180, 42]];
  svg.add('path', { d: `M${C4.join(' ')}L110 42H180L${C1.join(' ')}`, class: 'bold', style: 'stroke:var(--text)' });
  svg.add('path', { d: `M${C4.join(' ')}L110 94H180L${C1.join(' ')}`, class: 'heavy', style: 'stroke:var(--text);stroke-width:5' });
  svg.add('path', { d: 'M110 42V24', class: 'bold', style: 'stroke:var(--text)' });
  svg.add('text', { x: 110, y: 17, class: 'middle' }, 'CH₂OH');
  svg.add('text', { x: 180, y: 47, class: 'strong middle' }, 'O');
  svg.add('path', { d: `M${C4.join(' ')}V90`, class: 'c bold' });
  svg.add('text', { x: C4[0] - 2, y: 107, class: 'c strong middle' }, 'HO');
  svg.add('text', { x: 97, y: 71 }, '4');
  svg.add('text', { x: 186, y: 71 }, '1');
  const bond = svg.add('path', { class: 'c bold' }), group = svg.add('text', { class: 'c strong' }, 'OH');
  const halo = svg.add('circle', { r: 14, class: 'c halo' }), grip = svg.add('circle', { r: 8, class: 'c grip' });
  const kind = svg.add('text', { x: 272, y: 62, class: 'strong' }), makes = svg.add('text', { x: 272, y: 82, class: 'd' });
  const chains = svg.group();

  /** The middle of unit [i] in row [r], and the way its CH₂OH points: between the coil (k = 0) and the straight chain (k = 1). */
  function unit(i, r, k) {
    const w = (i * 60 - 90) * A, mix = (a, b) => a + (b - a) * k, pair = Math.floor(i / 2);
    const cut = enzyme ? [pair * 15, [0, 7, -6, 8, -3, 5][pair]] : [0, 0];
    return [
      mix(34 + i * 15 + cut[0], 24 + i * 28), mix(176 + r * 54 + 20 * Math.sin(w) + cut[1], 176 + r * 42),
      // Outward on the coil; up and down in turn on the straight chain.
      mix(Math.sin(w) > 0 ? 90 * A : -90 * A, i % 2 ? 90 * A : -90 * A),
    ];
  }
  function draw() {
    settle();
    const y = C1[1] + side() * 34, at = [C1[0] + 26, y];
    svg.set(bond, { d: `M${C1.join(' ')}L${at.join(' ')}` });
    for (const e of [halo, grip]) svg.set(e, { cx: at[0], cy: at[1] });
    svg.set(group, { x: at[0] - 11, y: side() < 0 ? at[1] - 18 : at[1] + 28 });
    svg.set(kind, {}, straight() ? 'β-glucose' : 'α-glucose');
    svg.set(makes, {}, straight() ? 'cellulose' : 'starch');
    chains.clear();
    for (let r = 0; r < rows; r++) {
      const all = Array.from({ length: UNITS }, (_, i) => unit(i, r, t));
      if (t === 1 && r) all.forEach(([x, v]) => chains.add('path', { d: `M${x} ${v - 42 + 14}V${v - 14}`, class: 'a bold dashed' }));
      // The oxygen atom between two units. The enzyme has cut every second one of them in starch.
      all.slice(1).forEach(([x, v], i) => {
        if (enzyme && t < 0.5 && i % 2) return;
        const [a, b] = all[i];
        chains.add('path', { d: `M${a} ${b}L${x} ${v}`, class: 'c bold' });
      });
      // On the coil every second half turn is behind, and looks smaller.
      const size = all.map((_, i) => HEX - (Math.cos((i * 60 - 90) * A) < -0.1 ? 2.5 * (1 - t) : 0));
      for (const i of all.map((_, i) => i).sort((a, b) => size[a] - size[b])) {
        const [x, v, w] = all[i];
        chains.add('path', { d: `M${x} ${v}L${x + Math.cos(w) * 14} ${v + Math.sin(w) * 14}`, class: 'bold', style: 'stroke:var(--text)' });
        chains.add('path', { d: `M${Array.from({ length: 6 }, (_, k) => `${round(x + size[i] * Math.cos(k * 60 * A), 1)} ${round(v + size[i] * Math.sin(k * 60 * A), 1)}`).join('L')}Z`, class: 'd dot' });
      }
    }
  }
  const turning = stage.motion((s) => {
    const to = up ? 1 : 0, by = s * 1.8;
    t = Math.abs(to - t) <= by ? to : t + Math.sign(to - t) * by;
    if (t === to) turning.rest();
    stage.update();
  }, { go: false });
  function settle() {
    if (drag !== null && !stage.held) { up = drag < 0; drag = null; }
    if (t === Number(up) || drag !== null) return;
    if (stage.calm) t = Number(up); else if (!turning.on) turning.go();
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [C1[0] + 26, C1[1] + side() * 34], to: (x, y) => { drag = limit((y - C1[1]) / 34, -1, 1); }, way: 'upright',
    axes: [{ label: 'The OH group at carbon 1', min: 0, max: 1, step: 1, get: () => Number(straight()), set: (v) => { drag = null; up = v > 0.5; }, say: (v) => (v ? 'above the ring' : 'below the ring') }],
  });
  stage.numbers(() => (up
    ? `${rows > 1 ? `Hydrogen bonds between the chains: **${(rows - 1) * UNITS}**` : 'Every second glucose is turned over'}${enzyme ? ' | nothing is cut' : ''}`
    : enzyme ? `**${rows * UNITS / 2} pairs** of glucose` : `Curled: 6 glucose in each turn`));
  stage.stepper({ label: 'Chains', min: 1, max: 3, get: () => rows, set: (v) => { rows = v; } });
  stage.choice({ label: 'Enzyme', options: ['No enzyme', 'Amylase'], get: () => Number(enzyme), set: (v) => { enzyme = v === 1; } });
  const go = (u, r, e) => () => { [up, drag, t, rows, enzyme] = [u, null, Number(u), r, e]; stage.update(); }, rest = () => drag === null && t === Number(up);
  return {
    checks: { straight: () => up && rest(), sheet: () => up && rest() && rows === 3, cut: () => !up && rest() && enzyme },
    solve: { straight: go(true, 1, false), sheet: go(true, 3, false), cut: go(false, 3, true) },
    film: {
      straight: async (film) => { await film.move([C1[0] + 26, C1[1] + 34], [C1[0] + 26, C1[1] - 34], 1.2); await film.wait(0.8); },
      sheet: async (film) => { await film.set(1, 3); await film.wait(0.5); },
      cut: async (film) => { await film.set(2, 1); await film.wait(0.3); await film.move([C1[0] + 26, C1[1] - 34], [C1[0] + 26, C1[1] + 34], 1); await film.wait(0.8); },
    },
  };
});
