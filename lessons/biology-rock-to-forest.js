// From bare rock to a forest: a finger sows one plant after another. Each needs something that only those before it have made: soil,
// nitrogen, shade. A fire takes the plants away and leaves the soil.
visual('biology-rock-to-forest', (stage) => {
  const W = 360, H = 326, TOP = 196, SHELF = 284, HOME = [48, 136, 224, 312], NAMES = ['moss', 'alder', 'spruce', 'hemlock'];
  // The soil in cm, whether there is nitrogen in it, what stands here (the last one that took hold), the years, and what became of the last seed.
  let soil = 0, rich = false, stands = -1, years = 0, burned = false, word = 'Bare rock', drag = null, grown = 1, led = false, wood = false;

  // ---- What each plant needs, and what it changes ----

  /** Why this plant doesn't grow here now, or null if it does. */
  function against(kind) {
    if (kind === 0) return stands > 0 ? 'no bare ground left for this moss' : null;
    if (soil < 1) return 'no soil that could hold its roots';
    if (kind === 1) return stands > 1 ? 'too dark for alder' : null;
    if (kind === 2) return !rich ? 'too little nitrogen for many spruces' : stands === 3 ? 'too dark for young spruces' : null;
    return stands < 2 ? 'too much sun for young hemlocks' : null;
  }
  const LONG = [20, 60, 120, 150], AGAIN = [2, 8, 40, 120], DEEP = [2, 8, 20, 30];
  function sow(kind) {
    const why = against(kind);
    if (why) { word = `[c:The ${NAMES[kind]} died]: ${why}`; return; }
    if (stands !== kind) years += (burned ? AGAIN : LONG)[kind];
    [stands, soil] = [kind, Math.max(soil, DEEP[kind])];
    if (kind === 1) rich = true;
    word = ['Moss holds the first dust. It becomes soil', 'Alder brings nitrogen into the soil', 'Spruce forest. It is dark below', 'Hemlock grows up in the shade'][kind];
    grown = stage.calm ? 1 : 0.15;
    if (!stage.calm) run.go();
  }
  function fire() {
    if (stands < 0) return;
    // Only a forest that burned down can come back.
    wood ||= stands >= 2;
    [stands, years, burned, word, grown] = [-1, 0, true, 'Burned down. The soil is still there', 1];
  }
  function reset() { [soil, rich, stands, years, burned, word, drag, grown] = [0, false, -1, 0, false, 'Bare rock', null, 1]; wood = false; }

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A piece of ground with rock, soil and what grows on it, and below it four kinds of seeds');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const dark = svg.add('rect', { x: 0, y: 24, width: W, height: TOP - 24, rx: 10, class: 'f plain' });
  const scene = svg.group();
  const soilBox = svg.add('path', { class: 'b' }), stones = svg.group();
  const soilText = svg.add('text', { x: 352, class: 'end', style: 'fill:var(--text)' });
  const shelf = svg.group();
  shelf.add('rect', { x: 4, y: 262, width: 352, height: 60, rx: 16, class: 'grid dashed' });
  NAMES.forEach((name, i) => shelf.add('text', { x: HOME[i], y: 315, class: 'middle' }, name));
  const seeds = NAMES.map(() => svg.group());
  const C = ['d', 'b', 'd', 'a'];

  /** One plant in a group, with its foot at x, y, as tall as size. */
  function plant(g, kind, x, y, size) {
    const at = (list) => list.map(([a, b]) => `${round(x + a * size, 1)} ${round(y - b * size, 1)}`);
    if (kind === 0) { for (const [a, r] of [[-0.8, 0.45], [0, 0.6], [0.8, 0.42]]) g.add('path', { d: `M${round(x + (a - r) * size, 1)} ${y}A${round(r * size, 1)} ${round(r * size, 1)} 0 0 1 ${round(x + (a + r) * size, 1)} ${y}Z`, class: 'd', style: mix(55) }); return; }
    g.add('path', { d: `M${at([[0, 0]])[0]}L${at([[0, 0.5]])[0]}`, class: 'f', style: `stroke-width:${round(Math.max(2, size * 0.07), 1)}` });
    if (kind === 1) {
      for (const [a, b, r] of [[-0.24, 0.5, 0.24], [0.24, 0.52, 0.25], [0, 0.76, 0.26]]) { const p = at([[a, b]])[0].split(' '); g.add('circle', { cx: p[0], cy: p[1], r: r * size, class: 'b', style: mix(38) }); }
      return;
    }
    // Spruce is pointed and steep. Hemlock is wider, with a top that hangs over.
    if (kind === 2) for (const [low, high, w] of [[0.12, 0.55, 0.26], [0.36, 0.78, 0.2], [0.6, 1, 0.14]]) g.add('path', { d: `M${at([[-w, low], [0, high], [w, low]]).join('L')}Z`, class: 'd', style: mix(42) });
    else {
      for (const [low, high, w] of [[0.1, 0.5, 0.34], [0.34, 0.72, 0.27], [0.56, 0.92, 0.18]]) { const [a, b, c] = at([[-w, low], [0, high], [w, low]]); g.add('path', { d: `M${a}Q${at([[-0.05, high - 0.08]])[0]} ${b}Q${at([[0.05, high - 0.08]])[0]} ${c}Q${at([[0, low + 0.1]])[0]} ${a}Z`, class: 'a', style: mix(38) }); }
      const [a, b, c] = at([[0, 0.9], [0.03, 1.02], [0.14, 0.97]]);
      g.add('path', { d: `M${a}Q${b} ${c}`, class: 'a', style: 'stroke-width:2' });
    }
  }
  seeds.forEach((g, i) => {
    g.add('circle', { r: 21, class: C[i], style: `${mix(14)};stroke-width:2` });
    plant(g, i, 0, i === 0 ? 6 : 14, i === 0 ? 10 : 29);
  });
  const at = (i) => (drag?.i === i ? drag.p : [HOME[i], SHELF]);
  function settle() {
    if (!drag || stage.held || led) return;
    if (drag.p[1] < 236) sow(drag.i);
    drag = null;
  }
  function draw() {
    settle();
    const deep = soil * 1.5, foot = TOP;
    svg.set(dark, { style: mix(stands >= 2 ? 26 * grown : 5) });
    svg.set(soilBox, { d: `M0 ${TOP}H360V${TOP + deep}H0Z`, style: `${mix(rich ? 52 : 26)};stroke:none` });
    stones.clear();
    stones.add('path', { d: `M0 ${TOP + deep}L40 ${TOP + deep - (soil ? 0 : 5)}L86 ${TOP + deep}L150 ${TOP + deep - (soil ? 0 : 7)}L196 ${TOP + deep}L262 ${TOP + deep - (soil ? 0 : 4)}L310 ${TOP + deep}H360V256H0Z`, class: 'f', style: mix(34) });
    stones.add('path', { d: `M70 256L86 ${TOP + deep}M196 ${TOP + deep}L214 256M310 ${TOP + deep}L296 256`, class: 'f', style: 'stroke-opacity:.6' });
    svg.set(soilText, { y: deep > 24 ? TOP + deep / 2 + 5 : TOP + deep + 18 }, soil ? `soil: ${soil} cm${rich ? ', with nitrogen' : ''}` : 'no soil');
    scene.clear();
    const row = (kind, list) => { for (const [x, size] of list) plant(scene, kind, x, foot, size * grown); };
    if (stands === 0) row(0, [[40, 13], [104, 17], [172, 12], [236, 16], [310, 14]]);
    if (stands === 1) row(1, [[34, 62], [86, 74], [140, 58], [196, 78], [252, 64], [316, 74]]);
    if (stands >= 2) row(2, [[42, 142], [98, 158], [158, 138], [216, 160], [272, 146], [320, 134]]);
    if (stands === 3) row(3, [[70, 96], [128, 108], [186, 92], [244, 110], [298, 90]]);
    if (stands < 0 && burned) for (const x of [44, 110, 176, 240, 306]) scene.add('path', { d: `M${x} ${foot}V${foot - 26 - x % 17}M${x} ${foot - 14}l8 -8`, class: 'f', style: 'stroke-width:4' });
    seeds.forEach((g, i) => { const [x, y] = at(i); svg.set(g.root, { transform: `translate(${round(x, 1)} ${round(y, 1)})` }); });
    svg.set(yearText, {}, years || stands >= 0 ? `about ${years} years ${burned ? 'after the fire' : 'after the ice left'}` : burned ? 'after the fire' : 'the ice has just left');
  }
  const yearText = svg.add('text', { x: 6, y: 16, class: 'strong', style: 'fill:var(--text)' });
  const run = stage.motion((s) => { grown = Math.min(1, grown + s * 0.8); if (grown === 1) run.rest(); draw(); }, { go: false, held: false });
  stage.drawn(draw);
  stage.numbers(() => word);
  NAMES.forEach((name, i) => stage.handle({
    at: () => at(i), to: (x, y) => { drag = { i, p: [limit(x, 16, 344), limit(y, 30, 300)] }; },
    axes: [{ label: `Sow ${name}`, min: 0, max: 1, step: 1, get: () => (stands === i ? 1 : 0), set: (v) => { drag = null; if (v > 0.5) sow(i); }, say: () => rich ? `soil ${soil} cm, with nitrogen` : `soil ${soil} cm` }],
  }));
  stage.buttons([['Let it burn', fire], ['Bare rock again', reset]]);
  const go = (act) => () => { drag = null; act(); grown = 1; stage.update(); };
  const still = () => !drag;
  const film = (...list) => async (f) => { for (const i of list) { if (i < 0) await f.press('Let it burn', 0.6); else { await f.move([HOME[i], SHELF], [180, 150], 0.8, (x, y) => { led = true; drag = { i, p: [x, y] }; }); led = false; sow(i); drag = null; stage.update(); await f.wait(0.5); } } };
  return {
    checks: { first: () => still() && stands === 0 && !burned, spruce: () => still() && stands === 2 && !burned, shade: () => still() && stands === 3 && !burned, fire: () => still() && burned && wood && stands >= 2 },
    solve: {
      first: go(() => { reset(); sow(0); }), spruce: go(() => { reset(); [0, 1, 2].forEach(sow); }), shade: go(() => { reset(); [0, 1, 2, 3].forEach(sow); }),
      fire: go(() => { reset(); [0, 1, 2].forEach(sow); fire(); sow(2); }),
    },
    film: { first: film(0), spruce: film(1, 2), shade: film(3), fire: film(-1, 2) },
  };
});
