// Why a steel ship floats: the same 8 kg of steel, pulled from a block into a boat. It floats when it can push away its own weight of water.
visual('physics-steel-boat', (stage) => {
  // The boat is cut across, and 2 dm long into the picture. Decimeters, liters and kilograms: 1 dm³ is 1 L, and 1 L of water is 1 kg.
  const STEEL = 8, DENSITY = 8, LENGTH = 2, WEIGHT = 2, MOST = 3;
  let w = 1, h = 0.5, weights = 0, bottom = null;
  const mass = () => STEEL + weights * WEIGHT, room = () => w * h * LENGTH, floats = () => room() > mass() + 1e-9;
  /** How much water is pushed away: its own mass of it when it floats. A full boat pushes away only as much as its steel takes up. */
  const away = () => (floats() ? mass() : mass() / DENSITY);
  const draft = () => mass() / (w * LENGTH);
  /** How thick the sheet is, so that floor and two walls are 1 L of steel: w·t + 2(h − t)·t = 0.5 dm². */
  const sheet = () => { const s = w + 2 * h, half = STEEL / DENSITY / LENGTH; return (s - Math.sqrt(Math.max(0, s * s - 8 * half))) / 4; };

  const W = 360, H = 326, DM = 56, CX = 180, SEA = 128, GROUND = 280;
  const rest = () => (floats() ? SEA + draft() * DM : GROUND);
  bottom = rest();
  const svg = stage.svg(W, H, 'A piece of steel in water, cut across. Its corner can be pulled to make a boat of it');
  svg.add('rect', { x: 2, y: SEA, width: W - 4, height: GROUND - SEA, class: 'a area plain', style: 'fill-opacity:.2' });
  svg.add('path', { d: `M2 ${SEA}H${W - 2}`, class: 'a bold' });
  svg.add('path', { d: `M2 ${GROUND + 1}H${W - 2}`, class: 'f bold' });
  const under = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.35' }), inside = svg.add('path', { style: 'fill:var(--card);stroke:none' });
  const hull = svg.add('path', { class: 'f solid plain' });
  const irons = Array.from({ length: MOST }, () => { const g = svg.group(); g.add('rect', { width: 34, height: 22, rx: 3, class: 'b dot' }); g.add('text', { x: 17, y: 16, class: 'on middle' }, '2 kg'); return g; });
  const down = svg.arrow('c heavy'), up = svg.arrow('a heavy');
  const downText = svg.add('text', { class: 'c strong end' }), upText = svg.add('text', { class: 'a strong' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const corner = () => [CX + w * DM / 2, bottom - h * DM];

  function draw() {
    // Nobody holds it any more: it goes to where the water carries it, or to the ground.
    if (!stage.held && Math.abs(bottom - rest()) > 0.01) { if (stage.calm) bottom = rest(); else sink.go(); }
    const l = CX - w * DM / 2, r = CX + w * DM / 2, top = bottom - h * DM, t = sheet() * DM, solid = w * DM - 2 * t < 1;
    const box = (x1, y1, x2, y2) => (y2 > y1 && x2 > x1 ? `M${round(x1)} ${round(y1)}H${round(x2)}V${round(y2)}H${round(x1)}Z` : '');
    svg.set(under, { d: floats() ? box(l, Math.max(SEA, top), r, bottom) : '' });
    svg.set(hull, { d: solid ? box(l, top, r, bottom) : `M${round(l)} ${round(top)}V${round(bottom)}H${round(r)}V${round(top)}H${round(r - t)}V${round(bottom - t)}H${round(l + t)}V${round(top)}Z` });
    svg.set(inside, { d: solid || !floats() ? '' : box(l + t, top, r - t, bottom - t) });
    const base = solid ? top : bottom - t, row = Math.max(1, Math.min(MOST, Math.floor((w * DM - (solid ? 0 : 2 * t)) / 36)));
    irons.forEach((g, i) => {
      svg.show(g, i < weights);
      const inRow = Math.min(row, weights - Math.floor(i / row) * row);
      svg.set(g.root, { transform: `translate(${round(CX - inRow * 18 + 1 + i % row * 36)} ${round(base - 22 - Math.floor(i / row) * 23)})` });
    });
    const K = 0.28;
    down.to(CX - 10, bottom, CX - 10, bottom + mass() * 10 * K);
    up.to(CX + 10, bottom + away() * 10 * K, CX + 10, bottom);
    svg.set(downText, { x: CX - 20, y: bottom + 20 }, `weight ${say(mass() * 10)} N`);
    svg.set(upText, { x: CX + 20, y: bottom + 20 }, `water ${say(away() * 10, 1)} N`);
    const [x, y] = corner();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  const sink = stage.motion((s) => {
    const far = rest() - bottom, step = Math.max(20, Math.min(160, Math.abs(far) * 4)) * s;
    bottom = Math.abs(far) <= step ? rest() : bottom + Math.sign(far) * step;
    if (bottom === rest()) sink.rest();
    stage.update();
  }, { go: false });
  stage.drawn(draw);
  stage.numbers(() => `Whole boat ${is(room(), 1).replace('= ', '')} L | [a:Pushes away] ${say(away(), 2)} L | ${floats() ? '**Floats**' : '**Sinks**'}`);
  const shape = (a, b) => { w = limit(snap(a, 0.1), 1, 4); h = limit(snap(b, 0.05), 0.5, 2); };
  stage.handle({
    at: corner, to: (x, y) => shape((x - CX) * 2 / DM, (bottom - y) / DM),
    axes: [
      { label: 'Width of the boat', min: 1, max: 4, step: 0.1, get: () => w, set: (v) => shape(v, h), say: (v) => `${say(v * 10)} cm` },
      { label: 'Height of the boat', min: 0.5, max: 2, step: 0.05, get: () => h, set: (v) => shape(w, v), say: (v) => `${say(v * 10)} cm` },
    ],
  });
  stage.stepper({ label: 'Weights in it', color: 'b', min: 0, max: MOST, get: () => weights, set: (n) => { weights = n; } });
  const set = (a, b, n) => () => { [w, h, weights] = [a, b, n]; bottom = rest(); stage.update(); };
  const still = () => !stage.held && Math.abs(bottom - rest()) < 0.5;
  return {
    checks: {
      floats: () => still() && floats() && !weights,
      loaded: () => still() && floats() && weights === MOST,
      half: () => still() && floats() && !weights && Math.abs(draft() / h - 0.5) < 0.02,
    },
    solve: { floats: set(3.5, 1.5, 0), loaded: set(4, 1.9, 3), half: set(4, 2, 0) },
  };
});
