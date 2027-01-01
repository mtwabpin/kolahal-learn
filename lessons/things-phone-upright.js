// A phone that is turned, and the tiny weight on springs inside it, much enlarged. The weight sags to where down is, and the picture follows, a little late.
visual('things-phone-upright', (stage) => {
  const SAG = 7, GAP = 22.5, FLAT = 80; // units that the weight sags in the drawing; degrees past the middle before the picture turns; laid back farther than this, the phone doesn't trust it
  let angle = 0, back = 0, picture = 0, falling = false, sideways = false, streak = 0;
  const rad = (d) => d / 360 * TAU;
  /** The part of the weight's pull along the phone and across it, from −1 to 1. Nothing pulls while all falls together. */
  const pulls = () => { const k = falling ? 0 : Math.cos(rad(back)); return [round(Math.sin(rad(angle)) * k, 4), round(Math.cos(rad(angle)) * k, 4)]; };
  /** The picture turns when the phone is more than 45° + 22.5° away from it. */
  function look() {
    if (falling || back > FLAT) return;
    if (Math.abs(angle - picture) > 45 + GAP) picture = Math.round(angle / 90) * 90;
    if (picture) sideways = true;
  }
  const setAngle = (v) => { const to = limit(snap(v, 5), -130, 130); while (angle !== to) { angle += Math.sign(to - angle) * 5; look(); } };
  const setBack = (v) => { back = limit(snap(v, 5), 0, 90); look(); };

  const W = 360, H = 246, PX = 94, PY = 122, LX = 274, LY = 122, R = 82;
  const svg = stage.svg(W, H, 'A phone that can be turned, and a lens that shows the weight on springs in its chip');
  const streaks = svg.add('path', { class: 'f', style: 'stroke-opacity:.6' });
  const phone = svg.group();
  phone.add('rect', { x: -40, y: -72, width: 80, height: 144, rx: 12, class: 'f solid', style: 'fill:var(--text)' });
  phone.add('rect', { x: -35, y: -66, width: 70, height: 132, rx: 7, style: 'fill:var(--card);stroke:none' });
  const scene = phone.group();
  scene.add('path', { d: 'M-22 14V-8L-4 -24L14 -8V14Z', class: 'e area' });
  scene.add('path', { d: 'M-9 14V0H1V14', class: 'e' });
  scene.add('circle', { cx: 23, cy: -23, r: 7, class: 'b solid plain' });
  const ground = scene.add('path', { class: 'd heavy' });
  phone.add('rect', { x: -6, y: 48, width: 12, height: 12, rx: 2, class: 'a solid plain' });
  const line = svg.add('path', { class: 'a', style: 'stroke-opacity:.7' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });

  // The chip: a square weight on four springs. Its teeth stand between plates that are fixed to the chip.
  const ring = svg.add('clipPath', { id: 'upright-lens' });
  ring.append(svg.add('circle', { cx: LX, cy: LY, r: R }));
  svg.add('circle', { cx: LX, cy: LY, r: R, class: 'a', style: 'fill:var(--card);stroke-width:2.5' });
  const chip = svg.group({ 'clip-path': 'url(#upright-lens)' }).group();
  const anchors = [[-62, -50], [62, -50], [-62, 50], [62, 50]];
  chip.add('path', { d: [-33, -11, 11, 33].flatMap((o) => [-1, 1].flatMap((s) => [`M${s * 38} ${o}H${s * 70}`, `M${o} ${s * 38}V${s * 70}`])).join(''), class: 'a', style: 'stroke-width:3' });
  chip.add('path', { d: `M-70 -34V34M70 -34V34M-34 -70H34M-34 70H34`, class: 'a', style: 'stroke-width:3' });
  const springs = chip.add('path', { class: 'f bold' });
  anchors.forEach(([x, y]) => chip.add('rect', { x: x * 0.9 - 5, y: y * 1.12 - 5, width: 10, height: 10, class: 'a solid plain' }));
  const weight = chip.group();
  weight.add('path', { class: 'b area bold', d: 'M-30 -30H30V30H-30Z' });
  weight.add('path', { class: 'b', style: 'stroke-width:3', d: [-22, 22].flatMap((o) => [-1, 1].flatMap((s) => [`M${s * 30} ${o}H${s * 62}`, `M${o} ${s * 30}V${s * 62}`])).join('') });
  const arrow = svg.arrow('c heavy');
  const word = svg.add('text', { x: LX, y: LY + R + 20, class: 'middle strong' }), deg = svg.add('text', { x: PX, y: LY + R + 20, class: 'middle strong' });
  svg.add('text', { x: LX, y: 20, class: 'middle a strong' }, 'the chip, enlarged');

  const squash = () => Math.max(0.16, Math.cos(rad(back)));
  const top = () => [PX + 80 * Math.sin(rad(angle)), PY - 84 * Math.cos(rad(angle)) * Math.max(0.45, squash())];
  function draw() {
    const [across, along] = pulls(), dx = across * SAG, dy = along * SAG, k = squash();
    svg.set(phone.root, { transform: `translate(${PX} ${PY}) scale(1 ${round(k, 3)}) rotate(${angle})` });
    const wide = picture ? 60 : 30;
    svg.set(scene.root, { transform: `rotate(${-picture})` });
    svg.set(ground, { d: `M${-wide} 16H${wide}` });
    svg.set(chip.root, { transform: `translate(${LX} ${LY}) rotate(${angle})` });
    svg.set(weight.root, { transform: `translate(${round(dx)} ${round(dy)})` });
    svg.set(springs, { d: anchors.map(([x, y]) => {
      const [ax, ay, bx, by] = [x * 0.9, y * 1.12, Math.sign(x) * 30 + dx, Math.sign(y) * 30 + dy], l = Math.hypot(bx - ax, by - ay), [ux, uy] = [(bx - ax) / l, (by - ay) / l];
      return `M${round(ax)} ${round(ay)}${[1, 2, 3, 4, 5].map((n) => { const p = n / 6 * l, q = n % 2 ? 6 : -6; return `L${round(ax + ux * p - uy * q)} ${round(ay + uy * p + ux * q)}`; }).join('')}L${round(bx)} ${round(by)}`;
    }).join('') });
    const c = Math.cos(rad(angle)), s = Math.sin(rad(angle)), sx = LX + dx * c - dy * s, sy = LY + dx * s + dy * c, pull = Math.hypot(across, along);
    arrow.to(sx, sy - 12 * pull, sx, sy + 22 * pull);
    arrow.show(pull > 0.1);
    const qx = PX - 54 * s, qy = PY + 54 * c * k;
    svg.set(line, { d: `M${round(qx)} ${round(qy)}L${LX - R + 3} ${LY + 24}` });
    for (const e of [halo, grip]) svg.set(e, { cx: top()[0], cy: top()[1] });
    svg.set(word, {}, falling ? 'nothing sags' : pull > 0.1 ? 'sags toward the ground' : 'sags into the page');
    svg.set(deg, {}, falling ? 'falls' : back > FLAT ? 'lies flat' : `turned ${say(Math.abs(angle))}°`);
    svg.set(streaks, { d: falling ? [14, 42, 70, 124, 152, 176].map((x, i) => `M${x} ${14 + (i * 67 + 400 - streak % 200) % 200}v26`).join('') : '' });
  }
  const run = stage.motion((s) => { if (!falling) return run.rest(); streak += s * 260; draw(); }, { go: false, held: false });
  stage.drawn(draw);
  stage.handle({
    at: top, to: (x, y) => { const k = Math.max(0.45, squash()), a = Math.atan2(x - PX, (PY - y) / k) / TAU * 360; if (Math.abs(a - angle) < 200) setAngle(a); },
    axes: [{ label: 'Turn the phone', min: -130, max: 130, step: 5, get: () => angle, set: setAngle, say: (v) => `${say(v)}°` }],
  });
  stage.numbers(() => `Pull along the phone ${say(Math.abs(pulls()[1]) * 100, 0)}% | across it ${say(Math.abs(pulls()[0]) * 100, 0)}%`);
  stage.slider({ label: 'Laid back', color: 'f', min: 0, max: 90, step: 5, get: () => back, set: setBack, say: (v) => (v === 0 ? 'upright' : v === 90 ? 'flat on a table' : `${v}°`) });
  stage.buttons([[() => (falling ? 'Catch it' : 'Let it fall'), () => { falling = !falling; if (falling && !stage.calm) run.go(); look(); }]]);
  return {
    checks: {
      turn: () => !falling && Math.abs(picture) === 90 && Math.abs(angle) <= 110,
      back: () => !falling && sideways && picture === 0 && back <= 30,
      flat: () => !falling && back > FLAT && Math.abs(angle - picture) >= 80,
      fall: () => falling && back <= 30,
    },
    solve: {
      turn() { falling = false; setBack(0); setAngle(90); stage.update(); },
      back() { falling = false; setBack(0); setAngle(90); setAngle(0); stage.update(); },
      flat() { falling = false; setBack(0); setAngle(0); setBack(90); setAngle(90); stage.update(); },
      fall() { setBack(0); falling = true; if (!stage.calm) run.go(); stage.update(); },
    },
    film: {
      flat: async (f) => { await f.set(1, 90); await f.set(0, 90); await f.wait(0.5); },
      fall: async (f) => { await f.set(1, 0); await f.press('Let it fall', 2.5); },
    },
  };
});
