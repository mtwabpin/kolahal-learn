// How sand walks along a beach: a grain goes up with each wave, aslant, and comes back nearly straight down the slope. The finger turns the waves, and the way of the grain
// over five waves changes with them. Seen from above, with the sea below and the land at the top.
visual('earth-coast-sand', (stage) => {
  const W = 360, H = 280, PX = 10, WET = 196, MID = 180, COUNT = 5, G = 9.81, SLOPE = 0.12, FLAG = 6, STEPS = 24; // PX units are 1 m
  let aim = 0, high = 0.5, clock = 0;

  // ---- The numbers ----
  /** The speed of the water as it begins to run up the beach, from the height of the wave, in m/s. */
  const speed = () => 1.6 * Math.sqrt(G * high);
  const angle = () => aim * Math.PI / 180;
  /** How long it runs up and back, in s: the slope pulls it back evenly, as the ground does with a ball that is thrown up. */
  const lasts = () => 2 * speed() * Math.cos(angle()) / (G * SLOPE);
  /** Where the grain is in a part k (0 to 1) of one wave: along the beach and up the beach, in m. What goes along is soon held back by the sand. */
  const at = (k) => {
    const t = k * lasts(), hold = lasts() / 5;
    return [speed() * Math.sin(angle()) * hold * (1 - Math.exp(-t / hold)), speed() * Math.cos(angle()) * t - G * SLOPE * t * t / 2];
  };
  const each = () => at(1)[0];
  const moved = () => each() * COUNT;

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A beach from above, with the sea below. A grain of sand goes up and down with the waves');
  const clip = svg.add('clipPath', { id: 'earth-sand-clip' });
  clip.append(svg.add('rect', { width: W, height: H, rx: 8 }));
  const map = svg.group({ 'clip-path': 'url(#earth-sand-clip)' });
  map.add('rect', { width: W, height: H, style: 'fill:color-mix(in srgb, var(--warn) 24%, var(--card));stroke:none' });
  map.add('path', { d: `M0 0H${W}V26Q270 34 180 27T0 30Z`, style: 'fill:color-mix(in srgb, var(--good) 32%, var(--card));stroke:none' });
  const wash = map.add('path', { class: 'a area plain', style: 'fill-opacity:.3' });
  map.add('rect', { y: WET, width: W, height: H - WET, style: 'fill:color-mix(in srgb, var(--info) 34%, var(--card));stroke:none' });
  const swell = map.group({ 'clip-path': 'url(#earth-sand-sea)' }), sea = svg.add('clipPath', { id: 'earth-sand-sea' });
  sea.append(svg.add('rect', { y: WET, width: W, height: H - WET }));
  const crests = swell.add('path', { class: 'a', style: 'stroke-width:3;stroke-opacity:.7' });
  map.add('path', { d: `M0 ${WET}H${W}`, class: 'a bold' });
  const trail = svg.add('path', { class: 'c bold' });
  const home = svg.add('circle', { cx: MID, cy: WET, r: 4.5, class: 'c dot' });
  for (const side of [-1, 1]) {
    const x = MID + side * FLAG * PX;
    svg.add('path', { d: `M${x} ${WET}v22`, class: 'bold' });
    svg.add('text', { x, y: WET + 36, class: 'middle' }, `${FLAG} m`);
  }
  const grain = svg.add('circle', { r: 7, class: 'c dot' });
  svg.add('text', { x: 10, y: 19 }, 'land');
  svg.add('text', { x: 10, y: 48 }, 'beach');
  const arrow = svg.arrow('e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), WAY = 2.2; // units for each degree
  const hand = () => [MID - aim * WAY, 263];
  const walk = (n, k) => { const [x, y] = at(k); return [MID + (n * each() + x) * PX, WET - y * PX]; };
  function draw() {
    let d = `M${MID} ${WET}`;
    for (let n = 0; n < COUNT; n++) for (let i = 1; i <= STEPS; i++) { const [x, y] = walk(n, i / STEPS); d += `L${x.toFixed(1)} ${y.toFixed(1)}`; }
    svg.set(trail, { d });
    const n = Math.min(COUNT - 1, Math.floor(clock)), k = clock >= COUNT || stage.calm ? 1 : clock % 1, [x, y] = walk(stage.calm ? COUNT - 1 : n, k);
    svg.set(grain, { cx: x, cy: y });
    svg.set(home, { cx: MID });
    // The sheet of water that carries it. At rest it is shown as far up as it comes.
    const top = WET - at(stage.calm || clock >= COUNT ? 0.5 : k)[1] * PX;
    svg.set(wash, { d: `M0 ${WET}V${top.toFixed(1)}Q45 ${(top - 6).toFixed(1)} 90 ${top.toFixed(1)}T180 ${top.toFixed(1)}T270 ${top.toFixed(1)}T360 ${top.toFixed(1)}V${WET}Z` });
    const a = angle(), gap = 30, shift = (stage.calm ? 0.35 : clock % 1) * gap;
    let c = '';
    for (let m = -6; m < 14; m++) { const y0 = WET + m * gap / Math.cos(a) - shift / Math.cos(a) + 12; c += `M-10 ${(y0 - (MID + 10) * Math.tan(a)).toFixed(1)}L${W + 10} ${(y0 + (W + 10 - MID) * Math.tan(a)).toFixed(1)}`; }
    svg.set(crests, { d: c });
    const [u, v] = hand();
    for (const e of [halo, grip]) svg.set(e, { cx: u, cy: v });
    arrow.to(u + Math.sin(a) * 8, v - Math.cos(a) * 8, u + Math.sin(a) * 40, v - Math.cos(a) * 40);
  }
  stage.drawn(draw);
  stage.numbers(() => `waves come **${aim ? `${Math.abs(aim)}° from the ${aim > 0 ? 'left' : 'right'}` : 'straight on'}** | after ${COUNT} waves: **${say(Math.abs(moved()), 1)} m** ${Math.abs(moved()) < 0.05 ? 'along' : moved() > 0 ? 'to the right' : 'to the left'}`);
  stage.handle({
    at: hand, way: 'sideways', to: (x) => { const v = Math.round((MID - x) / WAY); aim = Math.abs(v) < 2 ? 0 : limit(v, -20, 20); },
    axes: [{ label: 'Where the waves come from', min: -20, max: 20, step: 1, get: () => aim, set: (v) => { aim = v; }, say: (v) => (v ? `${Math.abs(v)}° from the ${v > 0 ? 'left' : 'right'}` : 'straight from the sea') }],
  });
  stage.slider({ label: 'Height of the waves', color: 'a', min: 0.3, max: 1.2, step: 0.1, get: () => high, set: (v) => { high = v; }, say: (v) => `${say(v, 1)} m` });
  stage.motion((s) => { clock = (clock + s * 0.9) % (COUNT + 1.2); draw(); });
  const put = (a, h) => () => { aim = a; high = h; stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { right: still(() => round(moved(), 1) >= FLAG), back: still(() => round(moved(), 1) <= -FLAG && aim >= -10), stay: still(() => aim === 0 && high >= 1) },
    solve: { right: put(17, 0.6), back: put(-10, 1.2), stay: put(0, 1.2) },
  };
});
