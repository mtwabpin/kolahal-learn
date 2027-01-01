// A pot of melted dark chocolate. Two of the six crystals of cocoa butter are shown: form IV melts at 27.5 °C and form V at 33.8 °C (Wille and Lutton).
// What is in the pot decides how the bar sets. How fast crystals come below 27 °C was chosen.
visual('things-foam-chocolate', (stage) => {
  const WEAK = 27.5, GOOD = 33.8, LOW = 24, HIGH = 50;
  let temp = 45, weak = 0, good = 0, bar = null, bend = 0, snapped = false; // weak and good: how many crystals of each, 0 to 1
  /** The chocolate goes to a temperature, degree by degree, so that nothing on the way is left out. */
  function go(v) {
    const to = limit(Math.round(v * 2) / 2, LOW, HIGH);
    while (Math.abs(temp - to) > 0.01) {
      temp += Math.sign(to - temp) * 0.5;
      if (temp > WEAK) weak = Math.max(0, weak - (temp - WEAK) * 0.25);
      if (temp > GOOD) good = Math.max(0, good - (temp - GOOD) * 0.5);
      if (temp < WEAK - 0.5) { const k = (WEAK - temp) * 0.14; weak = Math.min(1, weak + k); good = Math.min(1, good + k); }
    }
  }
  const quality = () => (good < 0.3 ? 0 : good / (good + weak)); // the part of the bar that sets as form V
  const pour = () => { bar = { fine: quality() > 0.85, bare: good < 0.02 && weak < 0.02 }; bend = 0; snapped = false; };
  const W = 360, H = 318, L = 20, R = 236, TOP = 34, FOOT = 176, svg = stage.svg(W, H, 'A pot of melted chocolate with two kinds of crystals, a thermometer, and a bar that a finger bends');
  svg.add('path', { d: `M${L} ${TOP - 8}V${FOOT - 12}Q${L} ${FOOT + 4} ${L + 16} ${FOOT + 4}H${R - 16}Q${R} ${FOOT + 4} ${R} ${FOOT - 12}V${TOP - 8}`, class: 'f heavy' });
  svg.add('path', { d: `M${L + 3} ${TOP + 8}H${R - 3}V${FOOT - 12}Q${R - 3} ${FOOT + 1} ${R - 16} ${FOOT + 1}H${L + 16}Q${L + 3} ${FOOT + 1} ${L + 3} ${FOOT - 12}Z`, class: 'b area plain', style: 'fill-opacity:.4' });
  const hash = (i) => Math.abs(Math.sin(i * 12.9898 + 6) * 43758.5453) % 1, spots = [];
  for (let i = 0; spots.length < 36 && i < 5000; i++) { const p = [L + 18 + hash(i) * (R - L - 36), TOP + 24 + hash(i + 5000) * (FOOT - TOP - 40)]; if (spots.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 20)) spots.push(p); }
  const crystals = spots.map(([x, y], i) => { const g = svg.group(), fine = i % 2 === 0; if (fine) g.add('path', { d: 'M-7.5 -5H7.5V5H-7.5ZM-7.5 0H7.5', class: 'a area bold' }); else g.add('path', { d: 'M-8 0H8M-4 -7L4 7M4 -7L-4 7', class: 'c bold' }); return { g, x, y, fine, turn: hash(i + 50) * 180, rank: Math.floor(i / 2) / (spots.length / 2) }; });
  const word = svg.add('text', { x: (L + R) / 2, y: 20, class: 'middle strong' });
  // The thermometer, with the two melting points.
  const TX = 270, tY = (v) => 176 - (v - 20) / 30 * 150;
  svg.add('path', { d: `M${TX - 7} 22A7 7 0 0 1 ${TX + 7} 22V182A13 13 0 1 1 ${TX - 7} 182Z`, class: 'f bold' }); svg.add('circle', { cx: TX, cy: 193, r: 8, class: 'd solid' });
  const red = svg.add('path', { class: 'd', style: 'stroke-width:7;stroke-linecap:butt' });
  for (const [v, c, t] of [[WEAK, 'c', 'melts'], [GOOD, 'a', 'melts']]) { svg.add('path', { d: `M${TX + 9} ${tY(v)}h10`, class: `${c} bold` }); svg.add('text', { x: TX + 23, y: tY(v) + 5, class: c }, `${t} ${v}°`); }
  const halo = svg.add('circle', { cx: TX, r: 15, class: 'd halo' }), grip = svg.add('circle', { cx: TX, r: 9, class: 'd grip' });
  // The bar: held at the left, and a finger pulls its right end down.
  const BX = 54, BY = 238, LONG = 190, N = 5;
  svg.add('path', { d: `M14 ${BY - 15}H50V${BY + 15}H14Z`, class: 'f area bold' });
  const back = svg.add('path', { class: 'b', style: 'stroke-width:22;stroke-linecap:butt;stroke-opacity:.75' }), half = svg.add('path', { class: 'b', style: 'stroke-width:22;stroke-linecap:butt;stroke-opacity:.75' }), seams = svg.add('path', { style: 'stroke:var(--card);stroke-width:2' }), shine = svg.add('path', { style: 'stroke:var(--card);stroke-width:3;stroke-opacity:.75' });
  const gray = Array.from({ length: 12 }, () => svg.add('circle', { style: 'fill:var(--card);stroke:none;fill-opacity:.55' })), none = svg.add('text', { x: 64, y: BY + 5 }, 'no bar yet: pour one');
  const halo2 = svg.add('circle', { r: 15, class: 'e halo' }), grip2 = svg.add('circle', { r: 9, class: 'e grip' }), result = svg.add('text', { x: 346, y: 312, class: 'end strong' });
  const SNAP = 12, MOST = 42, end = () => [BX + LONG - bend * bend / 260, BY + bend];
  /** A point of the bar, s from 0 at the left to 1. */
  const on = (s) => { const [ex, ey] = end(); return [BX + (ex - BX) * s, BY + (ey - BY) * s * s * (3 - s) / 2]; };
  const pathOf = (a, b) => `M${Array.from({ length: 13 }, (_, i) => on(a + (b - a) * i / 12).map((v) => round(v, 1)).join(' ')).join('L')}`;

  function draw() {
    svg.set(red, { d: `M${TX} 190V${round(tY(temp), 1)}` });
    for (const e of [halo, grip]) svg.set(e, { cy: tY(temp) });
    for (const c of crystals) { const n = c.fine ? good : weak, k = limit((n - c.rank) * 5, 0, 1); svg.show(c.g, k > 0.05); svg.set(c.g.root, { transform: `translate(${round(c.x)} ${round(c.y)}) rotate(${round(c.turn)}) scale(${round(k, 2)})` }); }
    svg.set(word, {}, good < 0.05 && weak < 0.05 ? 'no crystals' : weak < 0.05 ? 'only good crystals' : good < 0.05 ? 'only weak crystals' : 'good and weak crystals');
    svg.show(none, !bar);
    for (const e of [back, seams, halo2, grip2, result]) svg.show(e, Boolean(bar));
    svg.show(half, Boolean(bar) && snapped); svg.show(shine, Boolean(bar?.fine));
    gray.forEach((e) => svg.show(e, Boolean(bar) && !bar.fine));
    hand?.show(Boolean(bar));
    if (!bar) return;
    // A bar that has snapped: the left part is straight again, the right one hangs from the finger.
    if (snapped) {
      const at = 0.4, sx = BX + LONG * at, [ex, ey] = end(), tilt = 0.18;
      svg.set(back, { d: `M${BX} ${BY}H${sx}` });
      svg.set(half, { d: `M${round(ex - LONG * (1 - at) * Math.cos(tilt) + 8, 1)} ${round(ey - LONG * (1 - at) * Math.sin(tilt) + 8, 1)}L${round(ex, 1)} ${round(ey, 1)}` });
      svg.set(seams, { d: `M${BX + LONG * 0.2} ${BY - 11}v22` });
      svg.set(shine, { d: `M${BX + 6} ${BY - 6}H${sx - 8}` });
    } else {
      svg.set(back, { d: pathOf(0, 1) });
      svg.set(seams, { d: Array.from({ length: N - 1 }, (_, i) => { const [x, y] = on((i + 1) / N); return `M${round(x)} ${round(y - 11)}v22`; }).join('') });
      svg.set(shine, { d: `M${Array.from({ length: 13 }, (_, i) => { const [x, y] = on(0.03 + 0.85 * i / 12); return `${round(x, 1)} ${round(y - 6, 1)}`; }).join('L')}` });
      gray.forEach((e, i) => { const [x, y] = on(0.05 + 0.8 * hash(i + 90)); svg.set(e, { cx: x, cy: y + (hash(i + 110) - 0.5) * 12, r: 1.5 + hash(i + 130) * 3 }); });
    }
    const [ex, ey] = end(); for (const e of [halo2, grip2]) svg.set(e, { cx: ex + 14, cy: ey });
    svg.set(result, {}, snapped ? 'snap: a clean break' : bar.fine ? 'glossy and hard' : bend > 30 ? 'bends, doesn\'t snap' : 'dull and soft');
  }
  let hand = null;
  const pull = (v) => { if (!bar) return; bend = limit(v, 0, MOST); if (bar.fine && bend > SNAP) snapped = true; };
  stage.drawn(draw);
  stage.numbers(() => `Chocolate: [d:${say(temp, 1)} °C] | Crystals: [a:good (V)], [c:weak (IV)]`);
  stage.handle({ at: () => [TX, tY(temp)], way: 'upright', to: (x, y) => go(20 + (176 - y) / 150 * 30), axes: [{ label: 'Warmth of the chocolate', min: LOW, max: HIGH, step: 0.5, get: () => temp, set: go, say: (v) => `${say(v, 1)} °C, ${word.textContent}` }] });
  hand = stage.handle({ at: () => { const [x, y] = end(); return [x + 14, y]; }, way: 'upright', to: (x, y) => pull(y - BY), axes: [{ label: 'Bend the bar', min: 0, max: MOST, step: 2, get: () => bend, set: pull, say: () => (bar ? result.textContent : 'no bar yet') }] });
  hand.show(false);
  stage.buttons([['Pour a bar and let it set', pour]]);
  return {
    checks: { soft: () => !stage.held && Boolean(bar?.bare) && bend > 30, seeds: () => !stage.held && good >= 0.5 && weak < 0.02, snap: () => !stage.held && snapped },
    solve: { soft() { go(45); pour(); pull(40); stage.update(); }, seeds() { go(25); go(31); stage.update(); }, snap() { if (!(good >= 0.5 && weak < 0.02)) { go(25); go(31); } pour(); pull(30); stage.update(); } },
    film: {
      soft: async (f) => { await f.press('Pour a bar and let it set', 0.4); await f.set(1, 40); await f.wait(0.5); },
      seeds: async (f) => { await f.set(0, 25); await f.wait(0.3); await f.set(0, 31); },
      snap: async (f) => { await f.press('Pour a bar and let it set', 0.4); await f.set(1, 30); await f.wait(0.5); },
    },
  };
});
