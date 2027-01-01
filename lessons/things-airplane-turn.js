// An airplane seen from behind, with its stick and its pedals. What the flaps do to it, and where it goes then, as a ribbon through the air and a shadow on the ground.
visual('things-airplane-turn', (stage) => {
  // The plane's own directions: x to the right, y ahead, z up. One finger's move of the stick shows how the airplane lies a moment later.
  const DEG = TAU / 360, W = 360, H = 326, C = [180, 168], EYE = 24 * DEG, FAR = 620, GROUND = -62;
  let side = 0, pull = 0, feet = 0; // stick to the side and back, pedals: each from −1 to 1
  const roll = () => side * 42, nose = () => pull * 16, yaw = () => feet * 18;
  /** How steeply it goes up, as a slope: pulling lifts it, and leaning takes lift away. */
  const climb = () => 0.42 * pull - 1.05 * (1 - Math.cos(roll() * DEG));
  /** Its way for the next seconds: only leaning bends it. The pedals alone turn the nose, and it slides on nearly straight. */
  function way() {
    const list = [[0, 0, 0]], bend = Math.tan(roll() * DEG) * 1.15 + feet * 0.12;
    let [x, y, z, a] = [0, 0, 0, 0];
    for (let k = 0; k < 40; k++) { a += bend * 0.035; x += Math.sin(a) * 11; y += Math.cos(a) * 11; z += climb() * 11 * 0.42; list.push([x, y, Math.max(z, GROUND + 4)]); }
    return list;
  }
  const end = () => way().at(-1);

  /** From a place in the world to the drawing, a little larger when nearer. */
  const show = ([x, y, z]) => { const d = y * Math.cos(EYE) - z * Math.sin(EYE), k = FAR / (FAR + d); return [C[0] + x * k, C[1] - (z * Math.cos(EYE) + y * Math.sin(EYE)) * k]; };
  /** The airplane turned: first rolled around its length, then nosed up, then turned to the side. */
  function stand([x, y, z]) {
    const [r, p, t] = [roll() * DEG, nose() * DEG, yaw() * DEG];
    [x, z] = [x * Math.cos(r) + z * Math.sin(r), -x * Math.sin(r) + z * Math.cos(r)];
    [y, z] = [y * Math.cos(p) - z * Math.sin(p), y * Math.sin(p) + z * Math.cos(p)];
    return [x * Math.cos(t) + y * Math.sin(t), -x * Math.sin(t) + y * Math.cos(t), z];
  }
  const shape = (list, turned = true) => `M${list.map((p) => show(turned ? stand(p) : p).map((v) => round(v, 1)).join(' ')).join('L')}Z`;

  const svg = stage.svg(W, H, 'A small airplane seen from behind and above, its way ahead as a ribbon with a shadow on the ground, and its stick');
  const fields = svg.add('path', { class: 'grid' }), shadow = svg.add('path', { class: 'f dashed' }), posts = svg.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.6' });
  const ribbon = svg.add('path', { class: 'e area' }), lift = svg.arrow('a heavy'), liftText = svg.add('text', { class: 'a strong middle' }, 'lift');
  const wings = svg.add('path', { class: 'f', style: 'fill:var(--card)' }), paint = svg.add('path', { class: 'f area' });
  const flaps = { left: svg.add('path', { class: 'b solid' }), right: svg.add('path', { class: 'b solid' }) };
  const hullLine = svg.add('path', { style: 'stroke:var(--muted);stroke-linecap:round;stroke-linejoin:round' }), hull = svg.group(), edge = svg.group();
  const tail = svg.add('path', { class: 'f', style: 'fill:var(--card)' }), tail2 = svg.add('path', { class: 'f area' });
  flaps.height = svg.add('path', { class: 'd solid' });
  const fin = svg.add('path', { class: 'f', style: 'fill:var(--card)' }), fin2 = svg.add('path', { class: 'f area' });
  flaps.rudder = svg.add('path', { class: 'c solid' });
  const RINGS = Array.from({ length: 26 }, (_, i) => { const t = i / 25, y = 62 - t * 138; return [y, t < 0.3 ? 12.5 * Math.sqrt(1 - (1 - t / 0.3) ** 2 * 0.92) : 12.5 - 9 * ((t - 0.3) / 0.7) ** 1.3, t < 0.3 ? -1 : 0]; });
  const outer = RINGS.map(() => edge.add('circle', { style: 'fill:var(--muted);stroke:none' })), inner = RINGS.map(() => edge.add('circle', { style: 'stroke:none' })), cabin = edge.add('path', { class: 'a area' });
  // The stick in the cockpit.
  const S = [64, 282];
  svg.add('path', { d: `M${S[0] - 46} ${S[1] + 36}V${S[1] - 30}q0 -6 6 -6h80q6 0 6 6V${S[1] + 36}`, class: 'f', style: 'fill:var(--card)' });
  svg.add('ellipse', { cx: S[0], cy: S[1] + 34, rx: 17, ry: 6, class: 'f solid' });
  const stick = svg.add('path', { class: 'f', style: 'stroke-width:7' }), halo = svg.add('circle', { r: 15, class: 'e halo' }), knob = svg.add('circle', { r: 9, class: 'e grip' });
  svg.add('text', { x: S[0] + 54, y: S[1] + 34 }, 'the stick');
  const says = svg.add('text', { x: 10, y: 22, class: 'strong' }), second = svg.add('text', { x: 10, y: 41 });

  /** A flap at the back of a surface: hinged along the line from a to b, [deep] long, turned by [by] degrees, back edge up. */
  const flap = (a, b, deep, by) => { const y = -deep * Math.cos(by * DEG), z = deep * Math.sin(by * DEG); return [a, b, [b[0], b[1] + y, b[2] + z], [a[0], a[1] + y, a[2] + z]]; };
  function draw() {
    // The ground: a few lines, and the shadow of the way.
    let g = '';
    for (let y = -40; y <= 440; y += 80) g += `M${[-230, 230].map((x) => show([x, y, GROUND]).map((v) => round(limit(v, -5, 400), 1)).join(' ')).join('L')}`;
    svg.set(fields, { d: g });
    const list = way(), half = 9;
    const edgeOf = (s) => list.map((p, i) => { const q = list[Math.min(i + 1, list.length - 1)], o = list[Math.max(0, i - 1)], n = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1; return [p[0] + s * half * (q[1] - o[1]) / n, p[1] - s * half * (q[0] - o[0]) / n, p[2]]; });
    const from = 6, a = edgeOf(-1).slice(from), b = edgeOf(1).slice(from).reverse();
    svg.set(ribbon, { d: shape([...a, ...b], false) });
    svg.set(shadow, { d: shape(list.map(([x, y]) => [x, y, GROUND]), false).replace('Z', '') });
    svg.set(posts, { d: list.filter((_, i) => i % 11 === 6).map((p) => `M${show(p).map((v) => round(v, 1)).join(' ')}L${show([p[0], p[1], GROUND]).map((v) => round(v, 1)).join(' ')}`).join('') });
    const WING = [[-112, 2, 5], [-112, -14, 5], [-10, -18, 0], [10, -18, 0], [112, -14, 5], [112, 2, 5], [10, 14, 0], [-10, 14, 0]];
    for (const e of [wings, paint]) svg.set(e, { d: shape(WING) });
    const edgeY = (x) => -18 + 4 * (Math.abs(x) - 10) / 102, zOf = (x) => 5 * (Math.abs(x) - 10) / 102;
    for (const [e, k] of [[flaps.left, -1], [flaps.right, 1]]) svg.set(e, { d: shape(flap([k * 60, edgeY(60), zOf(60)], [k * 110, edgeY(110), zOf(110)], 13, k * side * 38)) });
    RINGS.forEach(([y, r, z], i) => { const [x1, y1] = show(stand([0, y, z])); svg.set(outer[i], { cx: x1, cy: y1, r: r + 1.5 }); svg.set(inner[i], { cx: x1, cy: y1, r, style: 'stroke:none;fill:color-mix(in srgb, var(--muted) 42%, var(--card))' }); });
    svg.set(cabin, { d: shape([[-7, 34, 9], [7, 34, 9], [8, 18, 12], [7, 2, 10], [-7, 2, 10], [-8, 18, 12]]) });
    const TAIL = [[-44, -66, 2], [-44, -76, 2], [44, -76, 2], [44, -66, 2], [6, -54, 2], [-6, -54, 2]];
    for (const e of [tail, tail2]) svg.set(e, { d: shape(TAIL) });
    svg.set(flaps.height, { d: shape(flap([-42, -76, 2], [42, -76, 2], 13, pull * 34)) });
    const FIN = [[0, -48, 4], [0, -66, 40], [0, -76, 40], [0, -76, 4]];
    for (const e of [fin, fin2]) svg.set(e, { d: shape(FIN) });
    const r = feet * 34 * DEG;
    svg.set(flaps.rudder, { d: shape([[0, -76, 6], [0, -76, 40], [14 * Math.sin(r), -76 - 14 * Math.cos(r), 38], [15 * Math.sin(r), -76 - 15 * Math.cos(r), 6]]) });
    const foot = show(stand([0, 4, 10])), top = show(stand([0, 4, 78 * (1 + 0.25 * pull)]));
    lift.to(...foot, ...top, 13);
    svg.set(liftText, { x: top[0] + (roll() < -3 ? 24 : -24), y: top[1] + 8 });
    const k = [S[0] + side * 32, S[1] + pull * 20 - 4];
    svg.set(stick, { d: `M${S[0]} ${S[1] + 32}L${k[0]} ${k[1]}` });
    for (const e of [halo, knob]) svg.set(e, { cx: k[0], cy: k[1] });
    const [x, , z] = end(), turns = Math.abs(x) > 45, up = z > 16 ? 'rises' : z < -16 ? 'sinks' : 'stays level';
    svg.set(says, {}, turns ? `It turns ${x > 0 ? 'right' : 'left'}, and ${up}` : Math.abs(yaw()) > 8 ? 'Nose turned, but it slides on' : up === 'stays level' ? 'It flies straight on' : `It ${up}`);
    svg.set(second, {}, Math.abs(roll()) < 4 ? 'wings level' : `leans ${say(Math.abs(roll()), 0)}° to the ${roll() > 0 ? 'right' : 'left'}`);
  }
  stage.drawn(draw);
  stage.numbers(() => '[b:On the wings]: lean | [d:At the tail]: nose up, down | [c:Upright]: nose left, right');
  const setSide = (v) => { side = limit(snap(v, 0.05), -1, 1); if (Math.abs(side) < 0.07) side = 0; }, setPull = (v) => { pull = limit(snap(v, 0.05), -1, 1); if (Math.abs(pull) < 0.07) pull = 0; };
  const way2 = (v, a, b) => (v ? `${say(Math.abs(v) * 100, 0)}% ${v > 0 ? a : b}` : 'middle');
  stage.handle({
    at: () => [S[0] + side * 32, S[1] + pull * 20 - 4], to: (x, y) => { setSide((x - S[0]) / 32); setPull((y - S[1] + 4) / 20); },
    axes: [
      { label: 'Stick to the side', min: -1, max: 1, step: 0.05, get: () => side, set: setSide, say: (v) => way2(v, 'right', 'left') },
      { label: 'Stick back or forward', min: -1, max: 1, step: 0.05, get: () => pull, set: setPull, say: (v) => way2(v, 'back', 'forward') },
    ],
  });
  stage.slider({ label: 'Pedals', color: 'c', min: -1, max: 1, step: 0.05, get: () => feet, set: (v) => { feet = v; }, say: (v) => way2(v, 'right', 'left') });
  const put = (s, p, f) => () => { [side, pull, feet] = [s, p, f]; stage.update(); };
  return {
    checks: {
      pedals: () => Math.abs(yaw()) >= 12 && Math.abs(roll()) < 4 && Math.abs(pull) < 0.3,
      curve: () => Math.abs(end()[0]) >= 110,
      level: () => Math.abs(end()[0]) >= 110 && Math.abs(end()[2]) <= 16,
    },
    solve: { pedals: put(0, 0, 0.9), curve: put(0.75, 0, 0), level: put(0.75, 0.3, 0) },
  };
});
