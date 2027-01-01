// A sink, the bend under it, and the pipe that goes through the whole house. A finger leads falling water down that pipe: behind it the air gets thin and pulls at the water in the bend.
visual('things-water-trap', (stage) => {
  const SEAL = 58, OPEN = 16, SHUT = 130; // millimeters of water: how deep the bend is filled, which is also the pull that tears it out, and the greatest pull with an open and with a blocked pipe
  let y = 72, pull = 0, low = 0, vent = false, gone = false, ran = false, smell = 0, flows = 0;
  const W = 360, H = 330, L = 84, M = 144, WEIR = 176, D = 15, S = 272, SR = 20, START = 72, END = 300, BRANCH = WEIR - D; // a unit is a millimeter in the bend
  const BOTTOM = WEIR + SEAL + D - (M - L) / 2; // where the arc of the bend begins: the lowest place of its inner edge is SEAL below the edge that the water runs over
  /** How hard the air behind the falling water pulls. It grows with the way it has fallen past the sink's pipe. */
  const pullAt = (at) => (vent ? OPEN : SHUT) * limit((at - BRANCH - 12) / 90, 0, 1);
  /** The water between the two sides: [low] is missing, and a pull of h lifts one side and lowers the other, together by h. */
  const sides = () => { const right = Math.max(0, low - pull / 2); return [Math.min(SEAL + 8, right + pull), right]; };
  const broken = () => low >= SEAL;
  function setY(v) {
    const next = limit(v, START, END), down = next > y + 0.01, steps = Math.max(1, Math.ceil(Math.abs(next - y) / 3)), from = y;
    for (let k = 1; k <= steps; k++) {
      y = from + (next - from) * k / steps;
      pull = down && y < END - 4 ? pullAt(y) : 0;
      if (pull > 0) low = broken() || pull >= SEAL ? SEAL + 6 : Math.max(low, pull / 2); // what was lifted over the edge is gone; once air breaks through it takes all of it along
    }
    if (y > START + 4) gone = false;
    if (y >= END - 4) gone = true;
  }

  const svg = stage.svg(W, H, 'A sink with a bend under it, joined to a pipe that goes from the sewer up through the roof');
  const air = svg.group(), slug = svg.add('path', { class: 'a area' }), slugTop = svg.add('path', { class: 'a bold' });
  // Roof, wall of the room, floor.
  svg.add('path', { d: `M196 52L${S - SR - 6} 34M${S + SR + 6} 34L356 54`, class: 'f heavy' });
  svg.add('path', { d: 'M214 60V152M214 196V290', class: 'f', style: 'stroke-width:7;stroke-opacity:.35' });
  svg.add('path', { d: `M4 290H${S - SR - 4}M${S + SR + 4} 290H356`, class: 'axis' });
  // Water in the sink's bend.
  const water = svg.add('path', { class: 'a area plain' }), marks = [0, 1].map(() => svg.add('path', { class: 'a bold' })), spill = svg.add('path', { class: 'a bold' }), jet = svg.add('path', { class: 'a', style: 'stroke-width:7;stroke-opacity:.6' });
  const u = (r, back) => `A${r} ${r} 0 0 ${back ? 1 : 0} `, C = (L + M) / 2, half = (M - L) / 2;
  // Edges of the pipe: outside, then inside.
  svg.add('path', { d: `M28 76C30 112 ${L - D} 104 ${L - D} 126V${BOTTOM}${u(half + D)}${M + D} ${BOTTOM}V${WEIR}H${S - SR}V296`, class: 'f heavy' });
  svg.add('path', { d: `M${L * 2 - 28} 76C${L * 2 - 30} 112 ${L + D} 104 ${L + D} 126V${BOTTOM}${u(half - D)}${M - D} ${BOTTOM}V${WEIR - 2 * D}H${S - SR}V34`, class: 'f heavy' });
  svg.add('path', { d: 'M18 76H150', class: 'f heavy' });
  svg.add('path', { d: 'M150 76V46Q150 34 138 34H104Q92 34 92 46', class: 'f', style: 'stroke-width:8' }); // the tap
  svg.add('path', { d: `M${S + SR} 34V54H352M352 88H${S + SR}V296`, class: 'f heavy' }); // the pipe, with the one from upstairs
  svg.add('text', { x: 352, y: 106, class: 'end' }, 'upstairs');
  svg.add('text', { x: S - SR - 8, y: 312, class: 'end' }, 'to the sewer');
  const cap = svg.add('path', { d: `M${S - SR - 3} 33Q${S - 12} 16 ${S} 24Q${S + 14} 12 ${S + SR + 3} 33Z`, class: 'b solid' });
  const ventName = svg.add('text', { x: S - SR - 10, y: 22, class: 'end' });
  const breath = [0, 1].map(() => svg.arrow('d bold')), tug = svg.arrow('c bold');
  const grip = svg.add('circle', { cx: S, r: 9, class: 'a grip' }), halo = svg.add('circle', { cx: S, r: 15, class: 'a halo' });
  const words = svg.add('text', { x: 12, y: 22, class: 'strong' });
  const dots = Array.from({ length: 22 }, () => air.add('circle', { r: 2.4, class: 'b solid plain' }));
  const nose = svg.add('text', { x: 20, y: 62, class: 'b' }, 'smell');

  /** The way of the sewer's air, p from 0 to 1: up the pipe, and, if the bend is empty, through it into the room. */
  function place(p, k) {
    const side = Math.sin(k * 2.4) * 11, way = [[S, 296], [S, BRANCH], [M, BRANCH], [M, BOTTOM + half], [L, BOTTOM + half], [L, 100], [L + side * 3, 40]];
    const open = broken() && !ran, points = open ? way : [[S, 296], [S, BRANCH + 2], [S - 46, BRANCH], [M + 8, BRANCH]];
    let all = 0;
    const long = points.slice(1).map((q, i) => { const l = Math.hypot(q[0] - points[i][0], q[1] - points[i][1]); all += l; return l; });
    let at = p * all;
    for (let i = 0; i < long.length; i++) {
      if (at <= long[i]) { const t = at / long[i], a = points[i], b = points[i + 1], flat = Math.abs(a[1] - b[1]) < 1; return [a[0] + (b[0] - a[0]) * t + (flat ? 0 : side * 0.8), a[1] + (b[1] - a[1]) * t + (flat ? side * 0.7 : 0)]; }
      at -= long[i];
    }
    return points.at(-1);
  }
  function draw() {
    const [l, r] = sides(), yl = WEIR + l, yr = WEIR + r;
    const full = l < SEAL + 1, yb = BOTTOM + half + D;
    // While it is sealed the water fills the bend from one side to the other. Broken, a puddle lies at the bottom.
    const pool = BOTTOM + half + 4, px = Math.sqrt((half + D) ** 2 - (pool - BOTTOM) ** 2);
    // How far from the middle an edge of the bend with this radius is at the height of the water on the left.
    const wide = (r) => round(C - Math.sqrt(Math.max(0, r * r - Math.max(0, yl - BOTTOM) ** 2)), 1), [xo, xi] = [wide(half + D), wide(half - D)], top = round(Math.max(yl, BOTTOM), 1);
    svg.set(water, { d: full ? `M${xo} ${round(yl, 1)}H${xi}V${top}${u(half - D)}${M - D} ${BOTTOM}V${round(yr, 1)}H${M + D}V${BOTTOM}${u(half + D, 1)}${xo} ${top}Z` : `M${round(C - px)} ${pool}H${round(C + px)}Q${C} ${yb + 7} ${round(C - px)} ${pool}Z` });
    svg.set(marks[0], { d: full ? `M${xo} ${round(yl, 1)}H${xi}` : `M${round(C - px)} ${pool}H${round(C + px)}` });
    svg.set(marks[1], { d: full ? `M${M - D} ${round(yr)}H${M + D}` : '' });
    svg.show(spill, pull > 8 && r < 0.5 && y < END - 4);
    svg.set(spill, { d: `M${M + 4} ${WEIR - 2}H${S - SR}Q${S - SR + 7} ${WEIR} ${S - SR + 7} ${WEIR + 26}` });
    svg.show(jet, flows > 0);
    svg.set(jet, { d: `M92 52V${round(Math.min(yl, WEIR + 20))}` });
    for (const e of [slug, slugTop]) svg.show(e, y < END - 4);
    const t = y - 22, b = Math.min(y + 22, 298), from = y < 86;
    svg.set(slug, { d: from ? `M352 58H${S - SR + 3}V${b}H${S + SR - 3}V86H352Z` : `M${S - SR + 3} ${t}H${S + SR - 3}V${b}H${S - SR + 3}Z` });
    svg.set(slugTop, { d: from ? `M352 58H${S - SR + 3}` : `M${S - SR + 3} ${t}H${S + SR - 3}` });
    for (const e of [grip, halo]) svg.set(e, { cy: y });
    svg.show(cap, !vent);
    svg.set(ventName, {}, vent ? 'open to the air' : 'blocked by a nest');
    const on = y > 100 && y < END - 4 && pull >= 0 && y > START + 20;
    breath[0].to(S, 6, S, vent && on ? 46 : 6);
    breath[1].to(S, 76, S, vent && on && y > 150 ? Math.min(t - 6, 120) : 76);
    tug.to(M + 30, BRANCH, M + 30 + (pull > 3 ? 10 + pull * 0.3 : 0), BRANCH);
    dots.forEach((d, k) => { const p = (k / dots.length + smell) % 1, [x, h] = place(p, k); svg.set(d, { cx: round(x, 1), cy: round(h, 1) }); svg.show(d, y >= END - 4 || h > y + 26 || x < S - SR); });
    svg.show(nose, broken());
    svg.set(words, { class: broken() ? 'strong b' : 'strong' }, broken() ? 'The bend is open' : pull > 20 ? 'It pulls' : 'The bend is shut');
  }
  stage.drawn(draw);
  stage.numbers(() => `Pull of the air: [c:${say(pull, 0)} mm] of water | Water that still shuts it: [a:${say(broken() ? 0 : Math.max(0, SEAL - sides()[0]), 0)} mm]`);
  stage.handle({
    at: () => [S, y], way: 'upright', to: (_, v) => setY(v),
    axes: [{ label: 'The falling water', min: START, max: END, step: 4, get: () => y, set: setY, say: (v) => `${say((v - START) / (END - START) * 100, 0)}% of the way down` }],
  });
  const block = (i) => { if (vent === (i === 0)) return; vent = i === 0; [y, pull, gone] = [START, 0, false]; };
  stage.choice({ label: 'The pipe above the roof', options: ['Pipe open', 'Pipe blocked'], get: () => (vent ? 0 : 1), set: block });
  const fill = () => { [low, pull, gone] = [0, 0, false]; y = START; ran = true; if (!stage.calm) flows = 1.6; };
  stage.buttons([['Run the tap', fill]]);
  stage.motion((s) => { smell = (smell + s * 0.05) % 1; flows = Math.max(0, flows - s); if (ran && !flows) ran = false; draw(); }, { held: false });
  let torn = false; // it was pulled empty before
  return {
    checks: {
      torn: () => { if (broken()) torn = true; return !vent && gone && broken(); },
      mended: () => torn && vent && low === 0,
      holds: () => vent && gone && !broken() && low < 12,
    },
    solve: {
      torn: () => { block(1); setY(START); setY(END); stage.update(); },
      mended: () => { torn = true; block(0); fill(); stage.update(); },
      holds: () => { block(0); fill(); setY(START); setY(END); stage.update(); },
    },
    film: {
      torn: async (m) => { await m.set(0, END); await m.wait(1.5); },
      mended: async (m) => { await m.set(1, 0); await m.press('Run the tap', 1.6); },
      holds: async (m) => { await m.set(0, END); await m.wait(0.8); },
    },
  };
});
