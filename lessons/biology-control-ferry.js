// Photosynthesis in two places: a finger is the ferry between them. At the green stack light loads ATP and NADPH and splits water, at the
// cycle a load pays for taking in one carbon dioxide. After three of them one small sugar is left over.
visual('biology-control-ferry', (stage) => {
  const W = 360, H = 322, LANE = 290, ENDS = [66, 262], RING = [262, 138], R = 56;
  let at = 0.5, loaded = false, light = true, oxygen = 0, fixed = 0, sugar = 0, waited = false, inVain = false;

  // ---- What happens at the two ends ----

  function move(v) {
    at = limit(v, 0, 1);
    if (at < 0.06 && !loaded) { if (light) { loaded = true; oxygen++; } else waited = true; }
    if (at > 0.94) {
      if (loaded) { loaded = false; fixed++; if (fixed % 3 === 0) sugar++; } else if (waited && !light) inVain = true;
    }
  }
  /** Carbon atoms in the ring: 15 that stay, and one more for each CO2 until three are there and leave as a small sugar. */
  const carbon = () => 15 + fixed % 3;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A stack of green discs in the light, a cycle of carbon atoms, and a tray that goes between them');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 2, y: 44, width: W - 4, height: H - 46, rx: 40, class: 'd', style: `${mix(8)};stroke-width:2.5` });
  const rays = Array.from({ length: 4 }, (_, k) => { const a = svg.arrow('b bold'); a.to(18 + k * 26, 4, 30 + k * 26, 60); return a; });
  const dark = svg.add('text', { x: 12, y: 30 }, 'dark');
  const discs = Array.from({ length: 6 }, (_, k) => svg.add('rect', { x: 20, y: 74 + k * 21, width: 92, height: 15, rx: 7.5, class: 'd' }));
  svg.add('text', { x: 66, y: 222, class: 'd strong middle' }, 'light reactions');
  const gas = svg.add('text', { x: 138, y: 24, class: 'a' });
  svg.add('circle', { cx: RING[0], cy: RING[1], r: R, class: 'e', style: 'stroke-opacity:.5;stroke-width:8' });
  svg.add('text', { x: RING[0], y: 222, class: 'e strong middle' }, 'Calvin cycle');
  const atoms = Array.from({ length: 17 }, () => svg.add('circle', { r: 6, style: 'stroke:var(--card);stroke-width:1' }));
  const middle = [svg.add('text', { x: RING[0], y: RING[1] - 2, class: 'strong middle' }), svg.add('text', { x: RING[0], y: RING[1] + 16, class: 'middle' }, 'carbon')];
  const out = svg.group(), co2 = svg.add('text', { x: 350, y: 24, class: 'end', style: 'fill:var(--text)' });
  svg.add('path', { d: `M${ENDS[0]} ${LANE}H${ENDS[1]}`, class: 'f dashed' });
  const tray = svg.group();
  tray.add('circle', { cx: 0, cy: LANE, r: 14, class: 'e halo' });
  tray.add('path', { d: `M-58 ${LANE - 22}V${LANE - 14}H58V${LANE - 22}`, style: 'stroke:var(--text);stroke-width:2.5' });
  tray.add('path', { d: `M0 ${LANE - 14}V${LANE}`, style: 'stroke:var(--text);stroke-width:2.5' });
  const cargo = [['c', 'ATP', -45], ['c', '', -28], ['c', '', -11], ['a', '', 14], ['a', '', 38]].map(([c, , x]) => tray.add('rect', c === 'c' ? { x: x - 7, y: LANE - 34, width: 14, height: 14, rx: 7 } : { x: x - 10, y: LANE - 34, width: 20, height: 14, rx: 4 }));
  const words = [tray.add('text', { x: -28, y: LANE - 40, class: 'c middle' }, '3 ATP'), tray.add('text', { x: 27, y: LANE - 40, class: 'a middle' }, '2 NADPH')];
  tray.add('circle', { cx: 0, cy: LANE, r: 8, class: 'e grip' });

  stage.drawn(() => {
    for (const r of rays) r.show(light);
    svg.show(dark, !light);
    discs.forEach((e) => svg.set(e, { style: `${mix(light ? 65 : 28)};stroke-width:1.5` }));
    svg.set(gas, {}, `O₂ out: ${oxygen}`);
    svg.set(co2, {}, `CO₂ in: ${fixed}`);
    const n = carbon();
    atoms.forEach((e, k) => {
      svg.show(e, k < n);
      const a = k / n * TAU - TAU / 4;
      svg.set(e, { cx: RING[0] + Math.cos(a) * R, cy: RING[1] + Math.sin(a) * R, class: k < 15 ? 'f solid' : 'b solid', r: k < 15 ? 6 : 8 });
    });
    svg.set(middle[0], {}, n);
    out.clear();
    for (let k = 0; k < Math.min(sugar, 3); k++) for (let j = 0; j < 3; j++) out.add('circle', { cx: 158 + j * 11, cy: 94 + k * 20, r: 5.5, class: 'b solid', style: 'stroke:var(--card);stroke-width:1' });
    if (sugar) out.add('text', { x: 169, y: 82, class: 'b middle' }, 'sugar');
    tray.root.setAttribute('transform', `translate(${round(ENDS[0] + (ENDS[1] - ENDS[0]) * at, 1)} 0)`);
    cargo.forEach((e, k) => svg.set(e, { class: `${k < 3 ? 'c' : 'a'}${loaded ? ' solid' : ''}`, style: 'stroke-width:1.5' }));
    svg.set(words[0], {}, loaded ? '3 ATP' : '3 ADP');
    svg.set(words[1], {}, loaded ? '2 NADPH' : '2 NADP⁺');
  });
  stage.numbers(() => `CO₂ taken in: **${fixed}** | small sugars made: **${sugar}** | the tray is ${loaded ? '**loaded**' : 'empty'}`);
  stage.handle({ at: () => [ENDS[0] + (ENDS[1] - ENDS[0]) * at, LANE], way: 'sideways', to: (x) => move((x - ENDS[0]) / (ENDS[1] - ENDS[0])), axes: [{ label: 'The tray: 0 is at the light, 10 at the cycle', min: 0, max: 10, step: 1, get: () => at * 10, set: (v) => move(v / 10) }] });
  stage.choice({ label: 'The light', options: ['Light', 'Dark'], get: () => (light ? 0 : 1), set: (i) => { light = !i; waited = inVain = false; } });
  const trips = (n) => { for (let k = 0; k < n; k++) { move(0); move(1); } };
  const X = (v) => ENDS[0] + (ENDS[1] - ENDS[0]) * v, trip = async (film) => { for (const v of [0, 1]) await film.move([X(at), LANE], [X(v), LANE], 0.6, (x) => move((x - ENDS[0]) / (ENDS[1] - ENDS[0]))); };
  return {
    checks: { one: () => fixed >= 1, sugar: () => sugar >= 1, dark: () => !light && inVain },
    solve: { one: () => { trips(1); stage.update(); }, sugar: () => { trips(2); stage.update(); }, dark: () => { light = false; loaded = false; trips(1); stage.update(); } },
    film: { one: trip, sugar: async (film) => { await trip(film); await trip(film); }, dark: async (film) => { await film.press('Dark', 0.2); await trip(film); } },
  };
});
