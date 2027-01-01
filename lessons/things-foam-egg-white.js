// Egg white and a whisk. Whisking brings air in and cuts the bubbles smaller. How high a peak stands follows from the strength of a foam: about half the
// surface tension, divided by the radius of a bubble, times the square of how far the air is above 64%, against the weight of the foam.
visual('things-foam-egg-white', (stage) => {
  const FULL = 1100, TOUCH = 0.64; // how far the whisk has to go, in units of the drawing
  let work = 0, yolk = 0, x = 120, lift = 0, peak = 0, held = false, lifted = false;
  const air = () => (yolk ? 0.5 : 0.87) * (1 - Math.exp(-3.2 * Math.min(work / FULL, 1))) / (1 - Math.exp(-3.2)), radius = () => 40e-6 + 260e-6 * Math.exp(-3.4 * Math.min(work / FULL, 1)); // the share of air, and meters
  const volume = () => 1 / (1 - air());
  /** The height in cm at which a peak stands. */
  const stands = () => { const over = air() - TOUCH; return over <= 0 ? 0 : 100 * 1.7 * 0.5 * 0.045 / radius() * over ** 2 / (1030 * (1 - air()) * 9.81); };

  const W = 360, H = 300, CM = 11, FOOT = 268, L = 20, R = 220, svg = stage.svg(W, H, 'A bowl with egg white and a whisk, and a circle that shows its bubbles much enlarged');
  const level = () => FOOT - 15 * volume(), LOW = 40;
  const foam = svg.add('path', { class: 'a area bold' });
  const wires = svg.group(); for (const w of [4, 11, 18]) wires.add('path', { d: `M0 -46C${w} -40 ${w} -4 0 0C-${w} -4 -${w} -40 0 -46`, class: 'f bold' }); wires.add('path', { d: 'M0 -46V-74', class: 'f heavy', style: 'stroke-width:7' });
  const front = svg.add('path', { class: 'a area plain' });
  svg.add('path', { d: `M${L} 128V${FOOT - 22}Q${L} ${FOOT + 4} ${L + 30} ${FOOT + 4}H${R - 30}Q${R} ${FOOT + 4} ${R} ${FOOT - 22}V128`, class: 'f heavy' });
  const halo = svg.add('circle', { r: 15, class: 'd halo' }), grip = svg.add('circle', { r: 9, class: 'd grip' });
  const ruler = svg.add('path', { class: 'e bold' }), tall = svg.add('text', { class: 'e strong' });
  // The bubbles, enlarged: circles that are pushed apart until they lie as close as the share of air says.
  const CX = 290, CY = 176, LR = 60, id = `egg${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id }).append(svg.add('circle', { cx: CX, cy: CY, r: LR - 2 }));
  const back = svg.add('circle', { cx: CX, cy: CY, r: LR, class: 'a area bold' }), lens = svg.group({ 'clip-path': `url(#${id})` }), bubbles = Array.from({ length: 170 }, () => lens.add('circle', { style: 'fill:var(--card);stroke:var(--info)' }));
  const near = svg.add('text', { x: CX, y: CY + LR + 20, class: 'middle' });
  const made = new Map(), hash = (i) => Math.abs(Math.sin(i * 12.9898 + 2) * 43758.5453) % 1;
  function pack(step, fat) {
    const key = `${step}${fat}`;
    if (made.has(key)) return made.get(key);
    const p = step / 12, r = 17 * (1 - p) + 7 * p, a = air(), flat = a <= TOUCH ? a / TOUCH * 0.8 : 0.8 + (a - TOUCH) * 1.1; // a flat picture is full at another share than a real foam
    const S = 2 * LR + 24, n = Math.min(bubbles.length, Math.round(flat * S * S / (Math.PI * r * r * 1.03))), list = Array.from({ length: n }, (_, i) => ({ x: hash(i * 2 + step) * S, y: hash(i * 2 + 1 + step) * S, r: r * (0.78 + 0.44 * hash(i + 300)) }));
    for (let turn = 0; turn < 90; turn++) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const u = list[i], v = list[j]; let dx = v.x - u.x, dy = v.y - u.y; dx -= S * Math.round(dx / S); dy -= S * Math.round(dy / S);
      const d = Math.hypot(dx, dy) || 0.01, o = u.r + v.r - d;
      if (o > 0) { const k = o * 0.25 / d; u.x = (u.x - dx * k + S) % S; u.y = (u.y - dy * k + S) % S; v.x = (v.x + dx * k + S) % S; v.y = (v.y + dy * k + S) % S; }
    }
    made.set(key, { list, S });
    return made.get(key);
  }

  function draw() {
    if (held && !stage.held && lift > 6) { peak = Math.min(lift, stands() * CM); lifted = true; } // let go: the peak sinks as far as it must
    held = Boolean(stage.held);
    const y = level(), tip = lift > 0 ? y - lift : y + Math.min(18, (FOOT - y) * 0.6), up = stage.held && lift > 0 ? lift : lifted ? peak : 0, wide = 15 + up * 0.55, px = x;
    const line = up > 1 ? `H${round(px - wide)}C${round(px - wide * 0.4)} ${round(y)} ${round(px - 4)} ${round(y - up * 0.6)} ${round(px + (stage.held ? 0 : 3))} ${round(y - up)}C${round(px + 4)} ${round(y - up * 0.6)} ${round(px + wide * 0.4)} ${round(y)} ${round(px + wide)} ${round(y)}` : '';
    const body = `M${L + 2} ${round(y)}${line}H${R - 2}V${FOOT - 22}Q${R - 2} ${FOOT + 2} ${R - 30} ${FOOT + 2}H${L + 30}Q${L + 2} ${FOOT + 2} ${L + 2} ${FOOT - 22}Z`;
    svg.set(foam, { d: body });
    svg.set(front, { d: body, style: 'fill-opacity:.25' });
    const hang = !stage.held && lifted ? Math.max(lift, peak + 14) : lift; // the whisk is clear of the peak
    const wy = lift > 0 ? y - hang : tip;
    svg.set(wires.root, { transform: `translate(${round(x)} ${round(wy)})` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: wy - 78 });
    at = [x, wy - 78];
    const cm = stage.held && lift > 0 ? 0 : up / CM;
    svg.show(ruler, cm > 0.3); svg.show(tall, lifted && !stage.held);
    const side = x > 150 ? -1 : 1, rx = x + side * (wide + 12);
    svg.set(ruler, { d: `M${round(rx)} ${round(y - 1)}V${round(y - up)}M${round(rx - 4)} ${round(y - up)}h8M${round(rx - 4)} ${round(y - 1)}h8` });
    svg.set(tall, { x: rx + side * 8, y: y - Math.max(up / 2, 8) + 4, class: side < 0 ? 'e strong end' : 'e strong' }, cm > 0.3 ? `${say(cm, 1)} cm` : 'flat');
    const { list, S } = pack(Math.round(Math.min(work / FULL, 1) * 12), yolk);
    bubbles.forEach((e, i) => { const b = list[i]; svg.show(e, Boolean(b) && work > 0); if (b) svg.set(e, { cx: CX - S / 2 + b.x, cy: CY - S / 2 + b.y, r: b.r }); });
    svg.set(back, { style: `fill-opacity:${yolk ? 0.45 : 0.3}` });
    svg.set(near, {}, work === 0 ? 'no bubbles yet' : air() < TOUCH ? 'bubbles slide' : 'bubbles pressed');
  }
  let at = [120, 150];
  /** The whisk goes to a place. Sideways in the egg white it works, and out of it it lifts a peak. */
  function move(nx, up) {
    const to = limit(nx, L + 44, R - 44);
    if (lift <= 0) { work = Math.min(FULL, work + Math.abs(to - x)); if (Math.abs(to - x) > 0.5) { lifted = false; peak = 0; } }
    x = to;
    lift = limit(up, 0, LOW);
    if (lift > 0 && stage.held) lifted = false;
  }
  function raise(v) { const was = stage.held; move(x, v); if (!was && v > 6) { peak = Math.min(v, stands() * CM); lifted = true; } } // with the keyboard
  const fresh = (v) => { yolk = v; work = 0; x = 120; lift = 0; peak = 0; lifted = false; };
  stage.drawn(draw);
  stage.numbers(() => `Air: **${Math.round(air() * 100)}%** | Volume: **${say(volume(), 1)} times** the egg white`);
  stage.handle({
    at: () => at, to: (px, py) => { const up = level() - (py + 78); move(px, up > -4 ? (up < 6 ? 0 : up) : 0); },
    axes: [{ label: 'Whisk from side to side', min: L + 44, max: R - 44, step: 10, get: () => x, set: (v) => move(v, lift), say: () => `${Math.round(air() * 100)} percent air` }, { label: 'Lift the whisk out', min: 0, max: LOW, step: 5, get: () => lift, set: raise, say: () => (lifted ? `a peak of ${say(peak / CM, 1)} centimeters stands` : 'in the egg white') }],
  });
  stage.choice({ label: 'What is in the bowl', options: ['Egg white', 'With some yolk'], get: () => yolk, set: (v) => { if (v !== yolk || work) fresh(v); } });
  const done = () => lifted && !stage.held && lift > 6;
  const beat = (k) => { lift = 0; lifted = false; while (work < FULL * k) move(x < 120 ? 176 : 64, 0); };
  // In the film each way counts for more, or it would take too long.
  const whisk = async (f, k) => { if (lift) await f.set(0, x, 0); for (let i = 0; i < 16 && work < FULL * k; i++) { await f.set(0, x < 120 ? 176 : 64, 0); if (k === 1) work = Math.min(FULL, work + 200); } await f.set(0, x, 40); await f.wait(0.5); };
  return {
    checks: { flat: () => done() && !yolk && work > 60 && air() < TOUCH, peak: () => done() && !yolk && peak / CM >= 2, yolk: () => done() && yolk === 1 && Math.round(air() * 100) >= 50 },
    solve: { flat() { fresh(0); beat(0.15); raise(30); stage.update(); }, peak() { if (yolk) fresh(0); beat(1); raise(40); stage.update(); }, yolk() { fresh(1); beat(1); raise(40); stage.update(); } },
    film: { flat: (f) => whisk(f, 0.15), peak: (f) => whisk(f, 1), yolk: async (f) => { await f.press('With some yolk', 0.3); await whisk(f, 1); } },
  };
});
