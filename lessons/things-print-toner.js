// Inside a laser printer: a drum that is charged, written on by a laser, dusted, and rolled over the paper. A finger turns it. What is seen follows from how far it was turned.
visual('things-print-toner', (stage) => {
  // What is printed, from the left: the page moves to the right, so its right edge comes first.
  const ROWS = ['01110.10001', '10001.10010', '10001.10100', '10001.11000', '10001.10100', '10001.10010', '01110.10001'], COLS = 11, CUT = 3;
  const W = 360, H = 300, CX = 106, CY = 104, R = 54, PAPER = CY + R + 3, BIT = 12.5, EDGE = 13, LONG = COLS * BIT + 2 * EDGE, HEAT = 190;
  // Where the stations stand, as the way along the drum to the paper, in degrees.
  const DUST = 90, LASER = 170, CHARGE = 250, BLADE = 305, RAD = TAU / 360, FROM = -(LASER + 12) * RAD * R, TO = HEAT - CX + LONG + 2;
  let turn = FROM, mode = 0; // all works, no laser, no charge, no heat
  /** Whether dust has to come at [u] along the page, on row [row]: what the laser writes, or all of it, or nothing. */
  const ink = (u, row = CUT) => {
    if (u < 0 || u > LONG) return false;
    if (mode === 2) return true;
    const c = COLS - 1 - Math.floor((u - EDGE) / BIT);
    return mode !== 1 && ROWS[row][c] === '1';
  };
  const written = (u) => mode !== 1 && mode !== 2 && ink(u);

  const svg = stage.svg(W, H, 'A printer cut open from the side: a drum with a charging roller, a laser and a roller with dust around it, paper below, and a hot roller with another below it. At the bottom the page from above');
  const PT = 212, PB = 292, cut = `page${Stage.count = (Stage.count ?? 0) + 1}`;
  svg.add('clipPath', { id: cut }).append(svg.add('rect', { x: 2, y: PT - 2, width: W - 4, height: PB - PT + 4 }));
  // The machine.
  svg.add('path', { d: `M2 ${CY - 40}H${CX - R - 24}V${CY + 30}H2Z`, class: 'f area' });
  svg.add('path', { d: `M10 ${CY + 20}h16M14 ${CY + 10}h10M8 ${CY}h14`, class: 'f' });
  svg.add('circle', { cx: CX - R - 15, cy: CY, r: 13, class: 'f area bold' });
  const fuzz = svg.add('path', { style: 'stroke:var(--text);stroke-width:3.5;stroke-linecap:round' });
  const charger = svg.add('circle', { cx: CX + (R + 13) * Math.cos(-20 * RAD), cy: CY + (R + 13) * Math.sin(-20 * RAD), r: 12, class: 'a area bold' });
  const hot = [-1, 1].map((k) => svg.add('circle', { cx: HEAT, cy: PAPER + k * 15.5, r: 14, class: `${k < 0 ? 'c' : 'f'} area bold` })); // the upper one is hot, the lower one presses
  svg.add('path', { d: `M2 ${PAPER}H${W - 2}`, class: 'f dashed', style: 'stroke-opacity:.5' }); // the way of the paper
  svg.add('path', { d: `M${CX + (R + 1) * Math.cos(35 * RAD)} ${CY + (R + 1) * Math.sin(35 * RAD)}l15 -5`, class: 'f heavy' });
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'e area bold', style: 'fill-opacity:.14' });
  const beam = svg.add('path', { d: `M${CX - 9} 6V${CY - R}`, class: 'b bold' }), sheet = svg.add('path', { class: 'f heavy' }), on = svg.add('path', { style: 'stroke:var(--text);stroke-width:4;stroke-linecap:round' });
  const minus = svg.add('path', { class: 'a', style: 'stroke-width:2.2' }), dots = svg.add('path', { style: 'stroke:var(--text);stroke-width:4.5;stroke-linecap:round' });
  const spoke = svg.add('path', { class: 'e dashed' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('path', { d: `M${CX + 15} ${CY - 6}A16 16 0 1 0 ${CX + 6} ${CY + 15}l-9 -4m9 4l-6 8`, class: 'f' }); // the way it turns
  svg.add('text', { x: CX, y: 18, class: 'b' }, 'laser');
  svg.add('text', { x: 4, y: CY - 48 }, 'dust');
  svg.add('text', { x: CX + 76, y: 74, class: 'a' }, 'charge');
  svg.add('text', { x: CX + 62, y: 126 }, 'blade');
  svg.add('text', { x: HEAT + 20, y: PAPER - 13, class: 'c' }, 'heat');
  svg.add('text', { x: 4, y: PAPER + 18 }, 'paper');
  svg.add('text', { x: 4, y: 205 }, 'the page from above:');
  const says = [44, 20].map((y, i) => svg.add('text', { x: W - 6, y: i ? 20 : 40, class: i ? 'strong end' : 'end' }));
  // The page from above.
  const above = svg.group({ 'clip-path': `url(#${cut})` }), page = above.add('rect', { y: PT, width: LONG, height: PB - PT, rx: 3, style: 'fill:#ffffff;stroke:var(--muted)' });
  const solid = above.add('path', { style: 'fill:#1d1b26;stroke:none' }), loose = above.add('path', { style: 'stroke:#1d1b26;stroke-width:3.4;stroke-linecap:round' }), line = above.add('path', { class: 'e dashed' });

  const point = (deg, r) => [CX + r * Math.cos((90 + deg) * RAD), CY + r * Math.sin((90 + deg) * RAD)], GRIP = 33, gripAt = () => point(-130 - (turn - FROM) / R / RAD, GRIP);
  const edge = () => CX + turn; // the right edge of the page
  function draw() {
    let m = '', d = '', f = '', p = '', s = '', l = '';
    // Each place of the drum's skin, as the way it still has to go to the paper.
    const STEP = BIT / 2;
    for (let k = Math.ceil(turn / STEP); k * STEP < turn + 360 * RAD * R; k++) {
      const u = k * STEP + STEP / 2 - 0.1, deg = (u - turn) / R / RAD;
      const charged = mode !== 2 && deg < CHARGE && !(deg < LASER && written(u)), [x1, y1] = point(deg - 2, R - 8), [x2, y2] = point(deg + 2, R - 8);
      if (charged && deg > 4 && k % 2 === 0) m += `M${round(x1, 1)} ${round(y1, 1)}L${round(x2, 1)} ${round(y2, 1)}`;
      if (charged && deg > 4 && k % 2 && !written(u - STEP)) continue;
      if (deg < DUST && deg > 0 && ink(u)) { const [x, y] = point(deg, R + 3); d += `M${round(x, 1)} ${round(y, 1)}h.01`; }
    }
    for (let a = 0; a < 360; a += 30) { const t = (a + turn * 3) * RAD; f += `M${round(CX - R - 15 + 14 * Math.cos(t), 1)} ${round(CY + 14 * Math.sin(t), 1)}h.01`; }
    for (let u = STEP / 2; u < LONG; u += STEP) if (ink(u) && turn > u) p += edge() - u < W - 2 ? `M${round(edge() - u, 1)} ${PAPER - 3}h.01` : '';
    const tall = (PB - PT - 16) / 7;
    for (let row = 0; row < 7; row++) for (let u = STEP / 2; u < LONG; u += STEP) {
      if (!ink(u, row) || turn < u) continue;
      const x = edge() - u, y = PT + 8 + row * tall, all = mode === 2, top = all && row === 0 ? 8 : 0, end = all && row === 6 ? 8 : 0;
      if (x > HEAT && mode !== 3) s += `M${round(x - STEP / 2 - 0.2, 1)} ${round(y - top, 1)}h${STEP + 0.4}v${round(tall + top + end + 0.3, 1)}h${-STEP - 0.4}Z`;
      else for (let i = -Math.round(top / 5); i < 2 + Math.round(end / 5); i++) { const shift = x > HEAT ? Math.sin(u * 7 + row * 5 + i) * 3.5 : 0; l += `M${round(x + shift, 1)} ${round(y + 2.5 + i * 5 + shift / 2, 1)}h.01`; }
    }
    svg.set(minus, { d: m });
    svg.set(dots, { d });
    svg.set(fuzz, { d: f });
    svg.set(on, { d: p });
    svg.set(solid, { d: s });
    svg.set(loose, { d: l });
    svg.set(page, { x: edge() - LONG });
    svg.show(sheet, edge() > 6);
    svg.set(line, { d: `M${edge() - LONG} ${PT + 8 + (CUT + 0.5) * tall}H${edge()}` });
    svg.set(sheet, { d: `M${Math.max(2, edge() - LONG)} ${PAPER}H${Math.min(W - 2, Math.max(2, edge()))}` });
    const at = turn + LASER * RAD * R;
    svg.show(beam, mode !== 1);
    svg.set(beam, { class: written(at) ? 'b heavy' : 'b dashed', style: written(at) ? null : 'stroke-opacity:.5' });
    svg.set(charger, { class: `${mode === 2 ? 'f' : 'a'} area bold` });
    svg.set(hot[0], { class: `${mode === 3 ? 'f' : 'c'} area bold` });
    const g = gripAt();
    svg.set(spoke, { d: `M${CX} ${CY}L${g.map((v) => round(v, 1)).join(' ')}` });
    for (const e of [halo, grip]) svg.set(e, { cx: g[0], cy: g[1] });
    const done = turn >= TO - 1;
    svg.set(says[1], {}, done ? ['printed', 'an empty page', 'a black page', 'loose dust'][mode] : turn <= FROM + 1 ? 'turn the drum' : '');
    svg.set(says[0], {}, done ? ['melted onto the paper', 'no dust came', 'dust came everywhere', 'it wipes off'][mode] : '');
  }
  stage.drawn(draw);
  const set = (v) => { turn = limit(v, FROM, TO); };
  stage.handle({
    at: gripAt,
    to: (x, y) => {
      if (Math.hypot(x - CX, y - CY) < 8) return;
      const [gx, gy] = gripAt(), was = Math.atan2(gy - CY, gx - CX), is_ = Math.atan2(y - CY, x - CX), by = ((was - is_) % TAU + 1.5 * TAU) % TAU - TAU / 2;
      set(turn + by * R);
    },
    axes: [{ label: 'How far the drum is turned', min: FROM, max: TO, step: (TO - FROM) / 60, get: () => turn, set, say: (v) => `${Math.round((v - FROM) / (TO - FROM) * 100)}%` }],
  });
  stage.numbers(() => 'Switched off:');
  stage.choice({ label: 'What is switched off', options: ['None', 'Laser', 'Charge', 'Heat'], get: () => mode, set: (i) => { if (i !== mode) { mode = i; turn = FROM; } } });
  const ends = (m) => () => mode === m && turn >= TO - 2, go = (m) => () => { mode = m; turn = TO; stage.update(); };
  // In the film the page comes out as the finger goes around with the drum.
  const film = (m) => async (f) => { if (mode !== m) await f.set(1, m); await f.set(0, FROM + (TO - FROM) * 0.5); await f.set(0, TO); await f.wait(0.5); };
  return { checks: { print: ends(0), laser: ends(1), charge: ends(2), heat: ends(3) }, solve: { print: go(0), laser: go(1), charge: go(2), heat: go(3) }, film: { print: film(0), laser: film(1), charge: film(2), heat: film(3) } };
});
