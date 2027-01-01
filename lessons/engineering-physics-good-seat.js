// Where to sit. In a large hall the sound of a clap arrives on the straight way, over the ceiling and from the back wall, and what comes too late is
// an echo. In a small room a hum makes a standing wave between two walls, with places where it is hardly heard.
visual('engineering-physics-good-seat', (stage) => {
  const W = 360, H = 306, L = 15, FLOOR = 146, ROOF = 14, C = 343, LONG = 30, HIGH = 12, M = 11, SX = 3, SY = 2, EAR = 1.2, ROOM = 5, RM = 66;
  let place = 0, hall = 10, room = 2.5;
  const ways = () => {
    const direct = Math.hypot(hall - SX, SY - EAR), list = [['straight', 'b', direct, 0], ['ceiling', 'f', Math.hypot(hall - SX, 2 * HIGH - SY - EAR), 0], ['back wall', 'c', Math.hypot(2 * LONG - hall - SX, SY - EAR), place === 1 ? -10 : 0]];
    return list.map(([name, color, far, lost]) => ({ name, color, late: (far - direct) / C * 1000, level: 20 * Math.log10(direct / far) + lost }));
  };
  const loud = (x) => Math.abs(Math.cos(TAU * x / ROOM)); // the pressure of the hum: one whole wave between the walls
  const svg = stage.svg(W, H, 'A hall from the side with a speaker and a listener, and below when the sound arrives');
  const waves = svg.group();
  for (let i = 0; i < 50; i++) waves.add('rect', { x: L + i * 6.6, y: ROOF, width: 6.7, height: FLOOR - ROOF, class: 'a solid plain', style: `fill-opacity:${round(0.5 * loud((i + 0.5) / 10), 3)}` });
  svg.add('path', { d: `M${L} ${FLOOR}V${ROOF}H${L + LONG * M}V${FLOOR}Z`, class: 'f heavy' });
  const cloth = svg.add('path', { d: `M${L + LONG * M - 4} ${ROOF + 4}q-7 7 0 14t0 14t0 14t0 14t0 14t0 14t0 14t0 14t0 12`, class: 'd heavy' });
  const Y = (m) => FLOOR - m * M, X = (m) => L + m * M;
  const top = svg.add('path', { class: 'f dashed bold' }), rear = svg.add('path', { class: 'c bold' }), direct = svg.add('path', { class: 'b bold' });
  const box = svg.add('path', { d: `M${X(SX) - 9} ${Y(SY) - 9}h10l8 -6v30l-8 -6h-10Z`, class: 'b solid plain' });
  const body = svg.add('path', { class: 'e heavy' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), head = svg.add('circle', { r: 8, class: 'e grip' });
  const wide = svg.add('text', { x: W / 2, y: FLOOR + 17, class: 'middle' });
  const PX = 34, BOTTOM = 284, MS = 1.5, late = svg.group(), small = svg.group();
  late.add('rect', { x: PX + 50 * MS, y: 184, width: 150 * MS, height: BOTTOM - 184, class: 'c area plain', style: 'fill-opacity:.1' });
  late.add('path', { d: `M${PX} ${BOTTOM}H${PX + 200 * MS}`, class: 'axis' });
  for (const t of [0, 50, 100, 150, 200]) late.add('text', { x: PX + t * MS, y: BOTTOM + 16, class: 'middle' }, t === 200 ? '200 ms' : t);
  late.add('text', { x: PX + 56 * MS, y: 199, class: 'c' }, 'heard as an echo');
  const spikes = ['b', 'f', 'c'].map((c, i) => [late.add('path', { class: c, style: 'stroke-width:6;stroke-linecap:butt' }), late.add('text', { x: PX + 200 * MS, y: 199 + i * 17, class: `${c} end` })]);
  const LY = (v) => BOTTOM - v * 84;
  small.add('path', { d: `M${L} ${BOTTOM}H${L + ROOM * RM}`, class: 'axis' });
  small.add('path', { d: Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${round(L + i * 3.3, 1)} ${round(LY(loud(i / 20)), 1)}`).join(''), class: 'a bold' });
  small.add('text', { x: L + 165, y: 188, class: 'middle' }, 'how loud the hum is');
  for (let i = 0; i <= 5; i++) small.add('text', { x: L + i * RM, y: BOTTOM + 16, class: i === 5 ? 'end' : i ? 'middle' : '' }, i === 5 ? '5 m' : i);
  const dot = small.add('circle', { r: 7, class: 'e dot' });
  const spot = () => (place === 2 ? L + room * RM : X(hall));
  function draw() {
    const big = place < 2, x = spot(), ear = Y(EAR) - 14;
    for (const e of [top, rear, direct, late]) svg.show(e, big);
    for (const e of [waves, small]) svg.show(e, !big);
    svg.show(cloth, place === 1);
    svg.set(box, { transform: big ? null : 'translate(-18 0)' });
    svg.set(body, { d: `M${round(x, 1)} ${ear + 8}V${FLOOR - 4}` });
    for (const e of [halo, head]) svg.set(e, { cx: x, cy: ear });
    svg.set(wide, {}, big ? '30 m' : '68.6 Hz: one whole wave fits between the walls');
    if (!big) { svg.set(dot, { cx: x, cy: LY(loud(room)) }); return; }
    const s = [X(SX) + 9, Y(SY)], roof = (s[0] + x) / 2, end = X(LONG);
    svg.set(direct, { d: `M${s[0]} ${s[1]}L${x - 12} ${ear}` });
    svg.set(top, { d: `M${s[0]} ${s[1]}L${round(roof, 1)} ${ROOF + 2}L${x} ${ear - 12}` });
    svg.set(rear, { d: `M${s[0]} ${s[1] - 4}L${end - 3} ${ear - 16}L${x + 12} ${ear + 3}`, 'stroke-opacity': place ? 0.35 : 1 });
    ways().forEach((w, i) => {
      const tall = 84 * limit(1 + w.level / 40, 0.03, 1), at = round(PX + w.late * MS, 1);
      svg.set(spikes[i][0], { d: `M${at} ${BOTTOM}V${round(BOTTOM - tall, 1)}` });
      svg.set(spikes[i][1], {}, `${w.name} ${say(w.late, 0)} ms`);
    });
  }
  const sitHall = (v) => { hall = limit(snap(v, 0.5), 6, 27.5); }, sitRoom = (v) => { room = limit(snap(v, 0.05), 0.35, 4.65); };
  stage.drawn(draw);
  const near = (v) => `${say(v, 1)} m from the front`;
  const holds = [
    stage.handle({ at: () => [X(hall), Y(EAR) - 14], way: 'sideways', to: (x) => sitHall((x - L) / M), axes: [{ label: 'Seat in the hall', min: 6, max: 27.5, step: 0.5, get: () => hall, set: sitHall, say: near }] }),
    stage.handle({ at: () => [L + room * RM, Y(EAR) - 14], way: 'sideways', to: (x) => sitRoom((x - L) / RM), axes: [{ label: 'Place in the small room', min: 0.35, max: 4.65, step: 0.05, get: () => room, set: sitRoom, say: near }] }),
  ];
  const choose = (i) => { place = i; holds[0].show(i < 2); holds[1].show(i === 2); };
  choose(0);
  stage.numbers(() => {
    if (place === 2) return `${say(room)} m from the left wall | ${loud(room) < 0.1 ? '**the hum is almost gone**' : loud(room) > 0.9 ? '**the hum is loud**' : 'the hum is there'}`;
    const { late: ms, level } = ways()[2];
    return `Row at **${say(hall, 1)} m** | back wall ${say(ms, 0)} ms later, ${say(-level, 0)} dB weaker`;
  });
  stage.choice({ label: 'The room', options: ['Bare hall', 'Curtain', 'Small room'], get: () => place, set: choose });
  const go = (i, x) => () => { choose(i); if (i === 2) sitRoom(x); else sitHall(x); stage.update(); };
  return {
    checks: { early: () => place === 0 && ways()[2].late <= 50, curtain: () => place === 1 && hall <= 12, quiet: () => place === 2 && loud(room) < 0.1 },
    solve: { early: go(0, 24), curtain: go(1, 10), quiet: go(2, 1.25) },
  };
});
