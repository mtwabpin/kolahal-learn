// How far away is the thunderstorm? The finger puts a thundercloud at a distance and lets it flash. The light is there at once, the
// sound comes as a ring at a third of a kilometer each second, in real time, and a clock runs until it is heard.
visual('physics-thunder-count', (stage) => {
  const W = 360, H = 242, ME = 30, KM = 80, LAND = 214, SPEED = 1 / 3, HIDDEN = 1.5; // SPEED: km/s
  let far = 3, hidden = false, passed = null, struck = 0; // far: of the cloud, or of the guess. passed: seconds since the flash

  // ---- The numbers ----
  const target = () => (hidden ? HIDDEN : far);
  const delay = (km) => km / SPEED;
  const heard = () => passed !== null && passed >= delay(struck) - 1e-9;
  const x = (km) => ME + km * KM;
  const found = () => hidden && heard() && Math.abs(far - HIDDEN) < 0.01;

  const svg = stage.svg(W, H, 'A person on the left, a thundercloud at a distance, and a scale in kilometers');
  const clip = svg.add('clipPath', { id: 'thunder-count-sky' });
  clip.append(svg.add('rect', { x: 0, y: 0, width: W, height: LAND, rx: 10 }));
  const sky = svg.group({ 'clip-path': 'url(#thunder-count-sky)' });
  sky.add('rect', { x: 0, y: 0, width: W, height: LAND, class: 'f area plain', style: 'fill-opacity:.22' });
  const light = sky.add('rect', { x: 0, y: 0, width: W, height: LAND, class: 'b area plain', style: 'fill-opacity:.3' });
  const curtain = sky.group();
  for (let k = 0; k < 42; k++) { const a = 74 + (k * 67) % 290, b = (k * 41) % 190; curtain.add('path', { d: `M${a} ${b}l-5 18`, class: 'f' }); }
  const rings = [0, 1, 2].map((k) => sky.add('circle', { cy: LAND, class: 'a', style: `stroke-width:${[4, 2.5, 1.5][k]}` }));
  const bolt = sky.add('path', { class: 'b', style: 'stroke-width:4' });
  const cloud = svg.group();
  for (const [cx, cy, rx, ry] of [[-26, 46, 20, 14], [-8, 36, 22, 18], [16, 38, 22, 17], [30, 48, 18, 12], [2, 50, 34, 12]]) cloud.add('ellipse', { cx, cy, rx, ry, style: 'fill:var(--muted);stroke:none' });
  svg.add('path', { d: `M0 ${LAND}H${W}`, class: 'd bold' });
  for (let k = 0; k <= 4; k++) {
    svg.add('path', { d: `M${x(k)} ${LAND}v7`, class: 'axis' });
    svg.add('text', { x: limit(x(k), 12, W - 16), y: LAND + 22, class: 'middle' }, k === 4 ? '4 km' : String(k));
  }
  svg.add('circle', { cx: ME, cy: LAND - 34, r: 6, style: 'fill:var(--text);stroke:none' });
  svg.add('path', { d: `M${ME} ${LAND - 28}V${LAND - 13}l-6 13M${ME} ${LAND - 13}l6 13M${ME - 8} ${LAND - 18}l8 -6l8 6`, style: 'stroke:var(--text);stroke-width:3' });
  const ear = svg.add('text', { x: 6, y: LAND - 50, class: 'a strong' }, 'heard');
  const guess = svg.add('path', { class: 'e dashed bold' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const hold = () => [x(far), hidden ? LAND - 26 : 46];

  function draw() {
    const c = x(struck), flash = passed !== null && (passed < 0.35 || heard()), seen = !hidden || found();
    svg.show(light, passed !== null && passed < 0.35);
    svg.show(curtain, hidden);
    svg.show(cloud, seen);
    svg.set(cloud.root, { transform: `translate(${x(target())} 0)` });
    // While the storm is hidden, the bolt isn't seen, only the light of it.
    svg.show(bolt, flash && seen);
    svg.set(bolt, { d: `M${c} 58L${c - 10} 104L${c + 6} 116L${c - 8} 162L${c + 5} 172L${c} ${LAND}` });
    rings.forEach((e, k) => {
      const r = passed === null ? 0 : (Math.min(passed, delay(struck)) * SPEED - k * 0.08) * KM;
      svg.show(e, r > 2 && seen);
      svg.set(e, { cx: c, r: Math.max(r, 0) });
    });
    svg.show(ear, heard());
    const [gx, gy] = hold();
    svg.set(guess, { d: hidden ? `M${gx} ${gy - 16}V70` : '' });
    for (const e of [halo, grip]) svg.set(e, { cx: gx, cy: gy });
  }
  stage.drawn(draw);
  const clock = () => `**${Math.min(passed, delay(struck)).toFixed(1)} s**`;
  stage.numbers(() => `${hidden ? 'your guess' : 'cloud at'} ${say(far, 1)} km | ${passed === null ? 'no flash yet' : heard() ? `thunder after ${clock()}` : `${clock()} since the flash`}`);
  const run = stage.motion((s) => { passed += s; if (heard()) { passed = delay(struck); run.rest(); } stage.update(); }, { go: false, held: false });
  const still = () => { passed = null; run.rest(); };
  const put = (v) => { const to = limit(round(snap(v, 0.1), 1), 0.5, 4); if (to !== far && !hidden) still(); far = to; };
  stage.handle({
    at: hold, to: (px) => put((px - ME) / KM), way: 'sideways',
    axes: [{ label: 'How far away the storm is, in km', min: 0.5, max: 4, step: 0.1, get: () => far, set: put, say: (v) => `${say(v, 1)} km` }],
  });
  const flash = () => {
    struck = target();
    // With the phone's animations off there is nothing to watch, so the clock is at its end at once.
    passed = stage.calm ? delay(struck) : 0;
    if (!stage.calm) run.go();
  };
  stage.buttons([['Flash', flash]]);
  const hide = (on) => { if (on !== hidden) { still(); if (on) far = 3; } hidden = on; };
  stage.choice({ label: 'Whether the storm can be seen', options: ['Storm in sight', 'Hidden by rain'], get: () => (hidden ? 1 : 0), set: (i) => hide(!!i) });
  const solve = (h, km) => () => { hide(h); far = km; still(); struck = target(); passed = delay(struck); stage.update(); };
  return {
    checks: { six: () => !hidden && heard() && Math.abs(passed - 6) < 0.01, hidden: found },
    solve: { six: solve(false, 2), hidden: solve(true, HIDDEN) },
    film: {
      six: async (f) => { await f.set(0, 2); await f.press('Flash', 6.3); },
      hidden: async (f) => { await f.press('Hidden by rain'); await f.press('Flash', 4.7); await f.set(0, HIDDEN); },
    },
  };
});
