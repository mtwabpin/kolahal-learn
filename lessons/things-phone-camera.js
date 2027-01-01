// The camera of a phone cut open, with a lens that can be pushed up and down. A finger tips the phone and holds the image still with the lens, before a motor does it.
visual('things-phone-camera', (stage) => {
  const F = 120, MOST = 8, TRAVEL = 20, SCALE = 1.2; // the focal length in units, degrees of tipping, units of lens travel, units in the photo for each on the sensor
  let tip = 0, push = 0, auto = false, photo = null, run = null, time = 0;
  const rad = (d) => d / 360 * TAU, needed = (t = tip) => F * Math.tan(rad(t)), lens = () => (auto ? limit(needed(), -TRAVEL, TRAVEL) * 0.97 : push);
  /** Where the image of a far lamp is on the sensor, from its middle: light goes straight through the middle of the lens. */
  const off = () => lens() - needed();
  // A hand that shakes: two slow swings on each other, here far larger and slower than real ones.
  const shake = (t) => 4.6 * Math.sin(t * 2.1) + 1.6 * Math.sin(t * 5.3), sway = (t) => 3.1 * Math.sin(t * 2.9) + 1.5 * Math.sin(t * 4.6);
  const LONG = 2.6;
  /** What the sensor collects while the shutter is open. */
  const way = (to) => Array.from({ length: 41 }, (_, i) => i / 40 * to).map((t) => { const left = auto ? 0.03 : 1; return [F * Math.tan(rad(sway(t))) * left, F * Math.tan(rad(shake(t))) * left]; });

  const W = 360, H = 320, PX = 296, PY = 92;
  const svg = stage.svg(W, H, 'A phone\'s camera cut open from the side, with light from a far lamp coming in from the left, and the picture it takes');
  const light = svg.add('path', { class: 'b area plain' }), rays = svg.add('path', { class: 'b bold' });
  const body = svg.group();
  body.add('path', { d: `M${-F - 22} -66H16V66H${-F - 22}V50H2V-50H${-F - 22}Z`, class: 'f solid plain', style: 'fill-opacity:.55' });
  body.add('rect', { x: -3, y: -42, width: 7, height: 84, class: 'd solid plain' });
  body.add('path', { d: `M-9 0h-9`, class: 'd bold' });
  for (const s of [-1, 1]) body.add('rect', { x: -F - 12, y: s < 0 ? -49 : 39, width: 26, height: 10, rx: 2, class: 'c solid plain' });
  const springs = body.add('path', { class: 'f bold' });
  const carried = body.group();
  for (const s of [-1, 1]) carried.add('path', { d: Array.from({ length: 5 }, (_, i) => `M${-F - 9 + i * 5} ${s * 27}v${s * 7}`).join(''), class: 'a', style: 'stroke-width:3' });
  carried.add('path', { d: `M${-F - 12} -27H${-F + 14}M${-F - 12} 27H${-F + 14}`, class: 'a heavy' });
  carried.add('path', { d: `M${-F} -25Q${-F - 16} 0 ${-F} 25Q${-F + 16} 0 ${-F} -25Z`, class: 'a area bold' });
  const spot = svg.add('circle', { r: 6, class: 'b dot' });
  const grips = ['e', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const names = [['f', 2, 20, 'light from a far lamp', ''], ['d', PX, 186, 'sensor', 'middle'], ['a', 170, 186, 'lens in its coils', 'middle']].map(([c, x, y, t, e]) => svg.add('text', { x, y, class: `${c} ${e}` }, t));

  // The picture: a street at night. Each light leaves a trail as long as the way of the image.
  const BX = 46, BY = 200, BW = 268, BH = 116, frame = svg.add('clipPath', { id: 'camera-photo' });
  frame.append(svg.add('rect', { x: BX, y: BY, width: BW, height: BH, rx: 8 }));
  const shot = svg.group({ 'clip-path': 'url(#camera-photo)' });
  shot.add('rect', { x: BX, y: BY, width: BW, height: BH, style: 'fill:#0d1020;stroke:none' });
  const houses = shot.add('path', { d: 'M-30 150V64H24V36L50 18L76 36V72H112V48H176V82H206V58L232 40L258 58V150Z', style: 'fill:#2a3050;stroke:none' });
  const LIGHTS = [['#ffd36b', 9, [[40, 50], [60, 50], [40, 70]]], ['#ffe9a8', 8, [[126, 62], [144, 62], [162, 62], [144, 82]]], ['#ff9c6b', 9, [[224, 72], [240, 72]]], ['#ffffff', 5, [[94, 40], [160, 28]]]];
  const glows = LIGHTS.map(([c, w]) => shot.add('path', { style: `fill:none;stroke:${c};stroke-width:${w};stroke-linecap:round;stroke-linejoin:round` }));
  svg.add('rect', { x: BX, y: BY, width: BW, height: BH, rx: 8, class: 'f bold' });
  const rec = svg.add('text', { x: BX + BW - 10, y: BY + 20, class: 'end', style: 'fill:#fff;stroke:none' });

  const at = (x, y) => { const a = rad(tip), c = Math.cos(a), s = Math.sin(a); return [PX + x * c - y * s, PY + x * s + y * c]; }; // from the camera to the page: with its front up
  function draw() {
    const l = lens(), d = off(), mid = at(-F, l), hit = at(-3, d), edges = [-22, 22].map((v) => at(-F, l + v));
    svg.set(body.root, { transform: `translate(${PX} ${PY}) rotate(${round(tip, 2)})` });
    svg.set(carried.root, { transform: `translate(0 ${round(l, 2)})` });
    svg.set(springs, { d: [-1, 1].map((s) => { const a = s * 39, b = s * 34 + l, n = 4; return Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${-F + 18 + (i % 2 ? 6 : 0)} ${round(s * 50 + (b - s * 7 - s * 50) * i / n, 1)}`).join(''); }).join('') });
    svg.set(light, { d: `M0 ${round(edges[0][1], 1)}L${edges[0].map((v) => round(v, 1)).join(' ')}L${hit.map((v) => round(v, 1)).join(' ')}L${edges[1].map((v) => round(v, 1)).join(' ')}L0 ${round(edges[1][1], 1)}Z` });
    svg.set(rays, { d: [edges[0], mid, edges[1]].map(([x, y]) => `M0 ${round(y, 1)}L${round(x, 1)} ${round(y, 1)}L${round(hit[0], 1)} ${round(hit[1], 1)}`).join('') });
    svg.set(spot, { cx: hit[0], cy: hit[1] });
    const [cx, cy] = at(-F - 22, -58), free = photo === null && run === null;
    for (const e of grips[0]) { svg.set(e, { cx, cy }); svg.show(e, free); }
    for (const e of grips[1]) { svg.set(e, { cx: mid[0], cy: mid[1] }); svg.show(e, free && !auto); }
    // The picture stands upright, the image on the sensor upside down: so they move the other way.
    const trail = (photo ?? [[0, d]]).map(([x, y]) => [x * SCALE * 0.8, photo ? y * SCALE : -y * SCALE]), end = trail.at(-1), long = trail.reduce((s, p, i) => s + (i ? Math.hypot(p[0] - trail[i - 1][0], p[1] - trail[i - 1][1]) : 0), 0);
    svg.set(houses, { transform: `translate(${BX + round(end[0] * (photo ? 0 : 1), 1)} ${BY + round(photo ? 0 : end[1], 1)})`, style: `fill:#2a3050;stroke:none;opacity:${photo && long > 20 ? 0.45 : 1}` });
    LIGHTS.forEach(([, , list], i) => { svg.set(glows[i], { d: list.map(([x, y]) => trail.map(([a, b], k) => `${k ? 'L' : 'M'}${round(BX + x + a, 1)} ${round(BY + y + b, 1)}`).join('') + (trail.length === 1 ? 'h.1' : '')).join('') }); glows[i].style.strokeOpacity = long > 20 ? 0.75 : 1; });
    svg.set(rec, {}, run !== null ? 'shutter open' : photo ? 'the photo' : 'on the screen');
  }
  function shoot() {
    push = 0;
    if (stage.calm) { tip = 0; photo = way(LONG); } else { run = true; time = 0; motor.go(); }
  }
  const motor = stage.motion((s) => {
    if (run === null) return motor.rest();
    time = Math.min(LONG, time + s);
    tip = shake(time);
    photo = way(time);
    if (time >= LONG) { run = null; tip = 0; }
    stage.update();
  }, { go: false, held: false });
  const live = () => { photo = null; run = null; };
  const setTip = (v) => { live(); tip = limit(Math.round(v), -MOST, MOST); }, setPush = (v) => { live(); push = limit(snap(v, 0.5), -TRAVEL, TRAVEL); };
  stage.drawn(draw);
  const START = Math.atan2(-58, -F - 22);
  stage.handle({
    at: () => at(-F - 22, -58), way: 'upright', to: (_, y) => { const l = Math.hypot(F + 22, 58); setTip((-Math.asin(limit((y - PY) / l, -1, 1)) - (Math.PI + START)) / TAU * 360); },
    axes: [{ label: 'Tip the phone', min: -MOST, max: MOST, step: 1, get: () => Math.round(tip), set: setTip, say: (v) => `front ${v >= 0 ? 'up' : 'down'} by ${Math.abs(v)}°` }],
  });
  const ring = stage.handle({
    at: () => at(-F, lens()), way: 'upright', to: (_, y) => { if (!auto) setPush((y - at(-F, 0)[1]) / Math.cos(rad(tip))); },
    axes: [{ label: 'Push the lens', min: -TRAVEL, max: TRAVEL, step: 0.5, get: () => push, set: (v) => { if (!auto) setPush(v); } }],
  });
  stage.again.push(() => ring.show(!auto && run === null));
  stage.numbers(() => (run !== null || photo ? `${auto ? 'The [a:lens] moves against the shake' : 'The [a:lens] is fixed'}` : `Tipped ${say(Math.abs(tip))}° | [b:Image] ${Math.abs(off()) < 1.6 ? 'in the middle' : off() < 0 ? 'too high' : 'too low'}`));
  stage.choice({ label: 'Who holds the lens', options: ['By hand', 'Motor'], get: () => (auto ? 1 : 0), set: (v) => { live(); auto = v === 1; } });
  stage.buttons([[() => (photo && run === null ? 'Take another' : 'Take a picture'), () => { if (run === null) { live(); shoot(); } }]]);
  const taken = () => photo !== null && run === null && photo.length > 40;
  return {
    checks: { back: () => !photo && !auto && Math.abs(tip) >= 5 && Math.abs(off()) < 1.6, smear: () => taken() && !auto, sharp: () => taken() && auto },
    solve: {
      back() { live(); auto = false; tip = 6; push = 12.5; stage.update(); },
      smear() { live(); auto = false; push = 0; tip = 0; photo = way(LONG); stage.update(); },
      sharp() { live(); auto = true; push = 0; tip = 0; photo = way(LONG); stage.update(); },
    },
    film: {
      smear: async (f) => { await f.press('Take a picture', LONG + 0.8); },
      sharp: async (f) => { await f.set(2, 1); await f.press('Take a picture', LONG + 0.8); },
    },
  };
});
