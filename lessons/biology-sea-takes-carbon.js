// What the sea takes up: a finger pulls carbon dioxide out of the air into the water. There it uses up carbonate, of which shells are
// made, and the water gets less basic. The numbers come from the balance of the carbonates in warm sea water.
visual('biology-sea-takes-carbon', (stage) => {
  const W = 360, H = 322, FACE = 86, MOST = 14, START = 1979, EACH = 20, PIECE = 13.3;
  // How many portions of 20 µmol for each kg of water went in, and where the one is that a finger holds.
  let count = 0, hand = null, led = false;

  // ---- The chemistry, at 25 °C ----

  const K0 = 0.0284, K1 = 10 ** -5.87, K2 = 10 ** -8.94, KB = 10 ** -8.6, BORON = 416e-6, KW = 10 ** -13.2, BASE = 2400e-6;
  /** For so many portions: the pH, the carbonate in µmol for each kg, and the CO₂ of air that would be in balance with it, in ppm. */
  function water(n) {
    const all = (START + n * EACH) * 1e-6;
    let [low, high] = [6, 9.5];
    const parts = (h) => { const d = h * h + K1 * h + K1 * K2; return [all * h * h / d, all * K1 * h / d, all * K1 * K2 / d]; };
    for (let k = 0; k < 40; k++) {
      const mid = (low + high) / 2, h = 10 ** -mid, [, b, c] = parts(h);
      if (b + 2 * c + BORON * KB / (KB + h) + KW / h - h < BASE) low = mid; else high = mid;
    }
    const [gas, , c] = parts(10 ** -low);
    return { pH: low, carbonate: c * 1e6, air: gas / K0 * 1e6 };
  }
  const TABLE = Array.from({ length: MOST + 1 }, (_, n) => water(n));

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Air above sea water, with carbon dioxide in the air, carbonate and a snail shell in the water, and a scale of the pH');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('path', { d: `M0 ${FACE}q14 -7 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0V${H}H0Z`, class: 'a plain', style: mix(14) });
  svg.add('path', { d: `M0 ${FACE}q14 -7 28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0t28 0`, class: 'a', style: 'stroke-width:2' });
  svg.add('text', { x: 6, y: 14, class: 'c strong' }, 'CO₂ in the air');
  svg.add('text', { x: 6, y: FACE + 24, class: 'b strong' }, 'carbonate');
  const left = svg.add('text', { x: 6, y: FACE + 40, style: 'fill:var(--text)' });
  svg.add('text', { x: 6, y: 218, class: 'd strong' }, 'bicarbonate, newly made');
  const things = svg.group();
  // The scale of the pH at the right.
  const Y = (p) => 40 + (8.3 - p) / 0.9 * 250;
  svg.add('text', { x: 308, y: 22, class: 'strong middle' }, 'pH');
  svg.add('path', { d: `M308 ${Y(8.3)}V${Y(7.4)}`, class: 'f', style: 'stroke-width:3' });
  for (const p of [8.2, 8, 7.8, 7.6, 7.4]) { svg.add('path', { d: `M302 ${Y(p)}h6`, class: 'f' }); svg.add('text', { x: 298, y: Y(p) + 4, class: 'end' }, p.toFixed(1)); }
  const mark = svg.add('path', { class: 'e solid' }), value = svg.add('text', { class: 'e strong' });
  const shell = svg.group({ transform: 'translate(214 268)' }), shellText = svg.add('text', { x: 246, y: 312, class: 'end' });
  const halo = svg.add('circle', { r: 17, class: 'c halo' });
  const HOME = [226, 42], GOAL = 150;

  const atom = (x, y, r, c) => things.add('circle', { cx: x, cy: y, r, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1' });
  const carbon = (x, y) => { atom(x - 8, y, 5.5, 'c'); atom(x + 8, y, 5.5, 'c'); atom(x, y, 5.5, 'f'); };
  function draw() {
    if (hand && !stage.held && !led) hand = null;
    things.clear();
    const now = TABLE[count];
    for (const [x, y] of [[30, 40], [84, 56], [130, 30], [172, 58]]) carbon(x, y);
    // Each piece of carbonate stands for 13.3 µmol in a kg of water: so much is used up by one portion of CO₂, the rest of its acid goes elsewhere.
    const pieces = Math.round(now.carbonate / PIECE), first = Math.round(TABLE[0].carbonate / PIECE);
    for (let k = 0; k < first; k++) {
      const x = 18 + (k % 8) * 29, y = FACE + 58 + Math.floor(k / 8) * 23, there = k < pieces;
      things.add('path', { d: `M${x} ${y - 9}L${x + 9} ${y + 6}H${x - 9}Z`, class: 'b', style: there ? mix(55) : 'stroke-dasharray:2 4;stroke-opacity:.6' });
    }
    // One CO₂ and one carbonate become two bicarbonates.
    for (let k = 0; k < (first - pieces) * 2; k++) things.add('rect', { x: 12 + (k % 8) * 20, y: 230 + Math.floor(k / 8) * 20, width: 12, height: 12, rx: 3, class: 'd', style: mix(50) });
    const [x, y] = hand ?? HOME;
    if (count < MOST) carbon(x, y);
    svg.set(halo, { cx: x, cy: y });
    svg.show(halo, count < MOST);
    svg.set(left, {}, `${say(now.carbonate / TABLE[0].carbonate * 100, 0)}% of what it was`);
    const p = Y(now.pH);
    svg.set(mark, { d: `M309 ${p}l9 -6v12Z` });
    svg.set(value, { x: 321, y: p + 5 }, now.pH.toFixed(2));
    // A shell grows with much carbonate, and thinly with little.
    shell.clear();
    const thick = 1.4 + 4.6 * now.carbonate / TABLE[0].carbonate;
    shell.add('path', { d: 'M24 18C-34 26 -34 -30 2 -28C30 -26 28 8 4 8C-14 8 -14 -14 2 -14C12 -14 13 -1 4 -1', class: 'f', style: `stroke:var(--text);stroke-width:${thick.toFixed(1)}` });
    svg.set(shellText, {}, count < 3 ? 'a shell' : count < 8 ? 'it grows more slowly' : 'it grows very slowly');
  }
  stage.drawn(draw);
  stage.numbers(() => `In balance with air of: **${say(Math.round(TABLE[count].air / 10) * 10, 0)} ppm** CO₂`);
  function pull(x, y) {
    if (count >= MOST || (hand && hand[2])) return;
    hand = [limit(x, 16, 270), limit(y, 16, 200)];
    // In the water it meets a carbonate and is gone. The finger has to let go for the next one.
    if (hand[1] > GOAL) { count++; hand = [...HOME, true]; }
  }
  stage.handle({
    at: () => (hand ?? HOME).slice(0, 2), to: pull,
    axes: [{ label: 'Carbon dioxide taken into the water', min: 0, max: MOST, step: 1, get: () => count, set: (v) => { hand = null; count = v; }, say: (v) => `${v} portions, pH ${TABLE[v]?.pH.toFixed(2)}` }],
  });
  stage.buttons([['Take one back out', () => { hand = null; count = Math.max(0, count - 1); }], ['Start again', () => { hand = null; count = 0; }]]);
  const TODAY = TABLE.findIndex((w) => w.air > 415), LATE = TABLE.findIndex((w) => w.pH < 7.85);
  const go = (n) => () => { hand = null; count = n; stage.update(); };
  const film = (goal) => async (f) => {
    const n = goal - count, each = Math.min(1, 5 / n);
    led = true;
    for (let k = 1; k <= n; k++) { await f.move(HOME, [170, GOAL + 6], each * 0.8, (x, y) => { hand = [x, y]; }); hand = null; count = goal - n + k; stage.update(); }
    led = false;
  };
  return {
    checks: { one: () => count >= 1, today: () => count === TODAY, late: () => TABLE[count].pH < 7.85 },
    solve: { one: go(1), today: go(TODAY), late: go(LATE) },
    film: { one: film(1), today: film(TODAY), late: film(LATE) },
  };
});
