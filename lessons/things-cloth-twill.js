// A piece of cloth in which each weft thread passes under some warp threads and then over one. A finger moves the next row sideways, and every row after it by the same
// step again: the crossings decide whether there is a slanting line, a smooth face, or no cloth at all.
visual('things-cloth-twill', (stage) => {
  const W = 360, H = 276, CELL = 20, COLS = 17, ROWS = 12, LX = 10, TY = 30, BASE = ROWS - 1;
  let under = 3, shift = 0, back = false;
  const n = () => under + 1, mod = (a, b) => ((a % b) + b) % b;
  /** Whether the white weft is on top on the front, at thread i and row k, counted from the lowest. */
  const white = (i, k, s = shift) => mod(i - 1 - s * k, n()) === 0;
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const caught = () => n() / gcd(n(), shift || n()); // how many threads of n are ever crossed
  const svg = stage.svg(W, H, 'A cloth of blue threads from top to bottom and white threads across');
  svg.add('rect', { x: LX - 3, y: TY - 3, width: COLS * CELL + 6, height: ROWS * CELL + 6, rx: 6, class: 'f area plain' });
  const wefts = svg.add('path', { style: 'fill:#f7f4ee;stroke:var(--muted);stroke-width:1' }) /* white in every theme, as the text says */, warps = svg.add('path', { class: 'a solid plain' }), loose = svg.add('path', { class: 'c bold' });
  const word = svg.add('text', { x: LX, y: 18, class: 'strong' });
  const row = svg.add('rect', { x: LX - 3, y: TY + (BASE - 1) * CELL - 1, width: COLS * CELL + 6, height: CELL + 2, rx: 6, class: 'e bold' });
  const halo = svg.add('circle', { r: 15, class: 'e halo' }), grip = svg.add('circle', { r: 9, class: 'e grip' });
  const gx = () => LX + (1 + 2 * n() + shift + 0.5) * CELL, GY = TY + (BASE - 0.5) * CELL;
  const held = () => caught() === n();
  function draw() {
    let a = '', b = '', run = 0;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const k = BASE - r, on = back ? !white(COLS - 1 - c, k) : white(c, k), x = LX + c * CELL, y = TY + r * CELL;
      if (on) run++;
      if (run && (!on || c === COLS - 1)) { const end = on ? x + CELL : x, l = run * CELL; b += `M${end + 1} ${y + 3}h${-l - 2}v${CELL - 6}h${l + 2}Z`; run = 0; }
      if (!on) a += `M${x + 3} ${y - 1}h${CELL - 6}v${CELL + 2}h${6 - CELL}Z`;
    }
    svg.set(wefts, { d: b });
    svg.set(warps, { d: a });
    // Threads that no weft ever crosses on this side lie loose on the cloth.
    let d = '';
    if (!held() && !back) for (let c = 0; c < COLS; c++) if (![...Array(n()).keys()].some((k) => white(c, k))) d += `M${LX + (c + 0.5) * CELL} ${TY - 2}v${ROWS * CELL + 4}`;
    svg.set(loose, { d });
    const touch = shift === 1 || shift === n() - 1;
    svg.set(word, { class: `${held() ? 'd' : 'c'} strong` }, !held() ? 'threads marked red are held by nothing' : under === 1 ? 'plain weave' : touch ? 'slanting lines: twill' : 'no lines: satin');
    if (!held() && back) svg.set(word, {}, 'some threads are held by nothing');
    for (const e of [halo, grip]) { svg.show(e, !back); svg.set(e, { cx: gx(), cy: GY }); }
    svg.show(row, !back);
  }
  const setUnder = (v) => { if (v !== under) { under = v; shift = Math.min(shift, under); } };
  stage.drawn(draw);
  const handle = stage.handle({ at: () => [gx(), GY], way: 'sideways', to: (x) => { shift = limit(Math.round((x - LX) / CELL - 1.5 - 2 * n()), 0, under); }, axes: [{ label: 'How far the next row is moved, in threads', min: 0, max: 4, step: 1, get: () => shift, set: (v) => { shift = limit(Math.round(v), 0, under); }, say: (v) => `${v} threads` }] });
  stage.stepper({ label: 'Under how many', min: 1, max: 4, get: () => under, set: setUnder });
  stage.choice({ label: 'Side of the cloth', options: ['Front', 'Back'], get: () => Number(back), set: (v) => { back = v === 1; handle.show(!back); } });
  const set = (u, s, b) => () => { under = u; shift = s; back = b; handle.show(!b); stage.update(); };
  return {
    checks: {
      slant: () => !stage.held && !back && under === 3 && (shift === 1 || shift === 3), inside: () => back && under === 3 && (shift === 1 || shift === 3),
      satin: () => !stage.held && !back && under === 4 && (shift === 2 || shift === 3),
    },
    solve: { slant: set(3, 1, false), inside: set(3, 1, true), satin: set(4, 2, false) },
    film: {
      slant: async (f) => { await f.set(0, 1); await f.wait(0.6); }, inside: async (f) => { await f.press('Back', 0.8); },
      satin: async (f) => { await f.press('Front', 0.3); await f.set(1, 4); await f.set(0, 2); await f.wait(0.6); },
    },
  };
});
