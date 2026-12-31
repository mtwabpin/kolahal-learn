// A weight on a spring, and a knob on a wheel that turns evenly. Seen from the side they do the same: the weight is always as high as the
// knob. A finger turns the wheel and looks where the weight is fast and where it is pulled hard.
visual('physics-spring-circle', (stage) => {
  const W = 360, H = 264, AT = 78, MID = 150, R = 90, CX = 248, STIFF = 40, FAR = 10, SLOW = 0.4; // N/m, cm, and slow motion
  let turned = 50, mass = 1, runs = !stage.calm;
  const swing = () => TAU * Math.sqrt(mass / STIFF), a = () => turned * Math.PI / 180;
  const height = () => FAR * Math.sin(a()), speed = () => FAR * TAU / swing() * Math.cos(a()); // cm and cm/s, up is plus
  const force = () => -STIFF * height() / 100;

  const svg = stage.svg(W, H, 'A weight on a spring on the left, and a wheel with a knob on the right, at the same height');
  svg.add('path', { d: `M${AT - 34} 8H${AT + 34}`, class: 'f heavy' });
  svg.add('line', { x1: 12, x2: W - 8, y1: MID, y2: MID, class: 'f dashed' });
  svg.add('circle', { cx: CX, cy: MID, r: R, class: 'e bold', style: 'stroke-opacity:.55' });
  svg.add('circle', { cx: CX, cy: MID, r: 4, class: 'e solid' });
  const spoke = svg.add('line', { x1: CX, y1: MID, class: 'e' }), link = svg.add('line', { class: 'b bold dashed' });
  const spring = svg.add('path', { class: 'f bold' }), plates = Array.from({ length: 4 }, () => svg.add('rect', { width: 48, height: 11, rx: 3, class: 'b solid', style: 'stroke:var(--card)' }));
  const pull = svg.arrow('c heavy'), up = svg.arrow('a heavy'), along = svg.arrow('a bold');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const words = [svg.add('text', { x: 30, y: H - 6, class: 'c middle' }, 'pull'), svg.add('text', { x: AT + 50, y: H - 6, class: 'a middle' }, 'speed')];

  function draw() {
    const y = MID - R * Math.sin(a()), x = CX + R * Math.cos(a()), tall = mass * 11, top = y - tall / 2;
    let d = `M${AT} 8V14`;
    for (let k = 1; k < 14; k++) d += `L${AT + (k % 2 ? 13 : -13)} ${round(14 + (top - 18) * k / 14)}`;
    svg.set(spring, { d: `${d}L${AT} ${round(top - 4)}V${round(top)}` });
    plates.forEach((p, i) => { svg.show(p, i < mass); svg.set(p, { x: AT - 24, y: top + i * 11 }); });
    svg.set(spoke, { x2: x, y2: y });
    svg.set(link, { x1: AT + 26, x2: x, y1: y, y2: y });
    for (const c of [halo, grip]) svg.set(c, { cx: x, cy: y });
    const l = 66 / swing();
    pull.to(30, y, 30, y - force() * 15);
    up.to(AT + 50, y, AT + 50, y - l * Math.cos(a()));
    along.to(x, y, x - l * Math.sin(a()), y - l * Math.cos(a()));
    svg.show(words[0], Math.abs(force()) > 0.2);
    svg.show(words[1], Math.abs(Math.cos(a())) > 0.05);
  }
  stage.motion((s) => {
    if (!runs) return;
    turned = (turned + 360 * s * SLOW / swing()) % 360;
    stage.update();
  });
  stage.drawn(draw);
  stage.numbers(() => `[a:Speed] ≈ ${say(Math.abs(speed()), 0)} cm/s | [c:Pull] ≈ ${say(Math.abs(force()), 1)} N | One turn ≈ ${swing().toFixed(1)} s`);
  const turn = (deg) => { turned = (Math.round(deg) + 360) % 360; runs = false; };
  /** By a finger or the button: close to the middle, the top or the bottom it is put exactly there. */
  const settle = (deg) => { const quarter = Math.round(deg / 90) * 90; turn(Math.abs(deg - quarter) < 4 ? quarter : deg); };
  stage.handle({
    at: () => [CX + R * Math.cos(a()), MID - R * Math.sin(a())],
    to: (x, y) => { if (Math.hypot(x - CX, y - MID) > 12) settle(Math.atan2(MID - y, x - CX) * 180 / Math.PI); },
    axes: [{ label: 'The wheel, turned by', min: 0, max: 359, step: 1, get: () => Math.round(turned) % 360, set: turn, say: (v) => `${v}°` }],
  });
  stage.stepper({ label: 'Mass on the spring', color: 'b', min: 1, max: 4, get: () => mass, set: (n) => { mass = n; }, say: (n) => `${n} kg` });
  stage.buttons([[() => (runs ? 'Stop the wheel' : 'Let the wheel turn'), () => { if (runs) settle(turned); else runs = true; }]]);
  const set = (deg, m) => () => { [turned, mass, runs] = [deg, m, false]; stage.update(); };
  return {
    checks: { fast: () => !runs && Math.round(turned) % 180 === 0, hard: () => !runs && Math.round(turned) % 180 === 90, slow: () => mass === 4 },
    solve: { fast: set(0, 1), hard: set(90, 1), slow: set(60, 4) },
  };
});
