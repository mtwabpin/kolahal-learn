// Neutralization: a finger lets base run from a tube into acid. The flask shows its ions, and the curve its pH.
visual('chemistry-drop-by-drop', (stage) => {
  // Hydrochloric acid, 25 mL, and a base of 0.1 mol/L. The second acid's strength is to be found.
  const ACID = 25, BASE = 0.1, ACIDS = [0.1, 0.16], MOST = 50, EACH = 0.25, PINK = 8.2;
  let acid = 0, base = 0;
  const farthest = [0, 0];
  const mmol = (k) => ACIDS[k] * ACID;
  /** The pH once v mL of base are in: from what is left over of the acid, or of the base. */
  function ph(v, k = acid) {
    const left = round((mmol(k) - v * BASE) / (ACID + v), 9);
    return left === 0 ? 7 : left > 0 ? -Math.log10(left) : 14 + Math.log10(-left);
  }
  const W = 360, H = 304, TUBE = 70, UP = 16, DOWN = 2.6, Y = (v) => UP + v * DOWN;
  const svg = stage.svg(W, H, 'A tube with base over a flask with acid, and the curve of the pH');
  // The tube, full of base at first.
  const full = svg.add('rect', { x: TUBE - 14, width: 28, class: 'b area plain' });
  svg.add('path', { d: `M${TUBE - 14} ${UP - 8}V${Y(MOST) + 6}L${TUBE - 3} ${Y(MOST) + 16}V${Y(MOST) + 26}M${TUBE + 14} ${UP - 8}V${Y(MOST) + 6}L${TUBE + 3} ${Y(MOST) + 16}V${Y(MOST) + 26}`, class: 'f' });
  for (let v = 0; v <= MOST; v += 10) {
    svg.add('line', { x1: TUBE + 14, x2: TUBE + 20, y1: Y(v), y2: Y(v), class: 'f' });
    svg.add('text', { x: TUBE + 25, y: Y(v) + 4 }, v);
  }
  svg.add('text', { x: 4, y: 96, class: 'b strong' }, 'base');
  // The flask.
  const body = 'M55 226L14 286Q10 298 22 298H118Q130 298 126 286L85 226Z';
  const liquid = svg.add('path', { d: body, class: 'plain' }), ions = svg.group();
  svg.add('path', { d: 'M55 188V226L14 286Q10 298 22 298H118Q130 298 126 286L85 226V188', class: 'f' });
  const plot = stage.plot({ svg, x: [0, MOST], y: [0, 14], box: [176, 14, 350, 276], xStep: 10, yStep: 7, yName: 'pH', xName: 'mL of base' });
  const curve = plot.curve(() => 0, 'e bold', 0, 0);
  const now = svg.add('circle', { r: 7, class: 'e dot' });
  const halo = svg.add('circle', { r: 14, cx: TUBE, class: 'b halo' }), grip = svg.add('circle', { r: 8, cx: TUBE, class: 'b grip' });

  // Places for the ions, in rows that get wider to the bottom.
  const PLACES = [[288, 8], [275, 8], [263, 7], [251, 6], [239, 3]].flatMap(([y, n], r) => Array.from({ length: n }, (_, i) => [70 + (i - (n - 1) / 2) * 12.6, y, r]));
  // Mixed up, the same way each time.
  const order = PLACES.map((_, i) => PLACES[(i * 13) % PLACES.length]);
  /** The ions, each dot 0.25 mmol: what is at each place. Sodium comes with the base, chloride with the acid. */
  function dots() {
    const n = Math.round(mmol(acid) / EACH), poured = Math.floor(base * BASE / EACH + 1e-6), over = Math.ceil(base * BASE / EACH - n - 1e-6), out = [];
    // Of the larger ones, there are 16 at most. The small ones share the rest of the places.
    for (let i = 0; i < Math.max(n - poured, 0); i++) out.push('H');
    for (let i = 0; i < over; i++) out.push('OH');
    return { big: out, small: [n, poured] };
  }
  function draw() {
    farthest[acid] = Math.max(farthest[acid], base);
    const value = ph(base);
    svg.set(full, { y: Y(base), height: Y(MOST) + 6 - Y(base) });
    svg.set(liquid, { style: value >= PINK ? 'fill:var(--bad);fill-opacity:.25' : 'fill:var(--muted);fill-opacity:.1' });
    ions.clear();
    const { big, small: [chloride, sodium] } = dots();
    // From the front of the list the acid's or base's own, from its end the two of the salt.
    big.forEach((what, i) => {
      const [cx, cy] = order[i];
      ions.add('circle', { cx, cy, r: 5.5, class: `${what === 'H' ? 'c' : 'a'} dot`, style: 'stroke-width:1' });
      ions.add('path', { d: `M${cx - 2.6} ${cy}h5.2${what === 'H' ? `M${cx} ${cy - 2.6}v5.2` : ''}`, style: 'stroke:var(--card);stroke-width:1.6' });
    });
    // Not every one of the salt has room: as many of each as the smaller number of them, up to 8.
    for (let i = 0; i < Math.min(8, Math.round(chloride / 2)); i++) { const [cx, cy] = order[order.length - 1 - 2 * i]; ions.add('circle', { cx, cy, r: 3, class: 'd solid plain' }); }
    for (let i = 0; i < Math.min(8, Math.round(sodium / 2)); i++) { const [cx, cy] = order[order.length - 2 - 2 * i]; ions.add('circle', { cx, cy, r: 3, class: 'b solid plain' }); }
    curve.redo((v) => ph(v), 0, farthest[acid]);
    svg.set(now, { cx: plot.X(base), cy: plot.Y(value) });
    for (const e of [halo, grip]) svg.set(e, { cy: Y(base) });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const value = ph(base), { big } = dots();
    return `**pH ${say(value, 1)}** | ${big[0] === 'H' ? `[c:H₃O⁺] is left: ${big.length} dots` : big.length ? `[a:OH⁻] is left: ${big.length} dots` : 'neither H₃O⁺ nor OH⁻ is left'}`;
  });
  const set = (v) => { base = limit(snap(v, 0.5), 0, MOST); };
  stage.handle({
    at: () => [TUBE, Y(base)], way: 'upright', to: (x, y) => set((y - UP) / DOWN),
    axes: [{ label: 'Base that has run out', min: 0, max: MOST, step: 0.5, get: () => base, set, say: (v) => `${say(v, 1)} mL` }],
  });
  stage.stepper({ label: 'Base, mL', color: 'b', min: 0, max: MOST, step: 0.5, get: () => base, set, say: (v) => say(v, 1) });
  const choose = (i) => { acid = i; base = 0; };
  stage.choice({ label: 'Which acid', options: ['Acid of 0.1 mol/L', 'Unknown acid'], get: () => acid, set: choose });
  const put = (k, v) => () => { if (acid !== k) choose(k); base = v; stage.update(); };
  return {
    checks: { half: () => acid === 0 && base >= 12 && base <= 13, none: () => acid === 0 && base === 25, unknown: () => acid === 1 && base === 40 },
    solve: { half: put(0, 12.5), none: put(0, 25), unknown: put(1, 40) },
  };
});
