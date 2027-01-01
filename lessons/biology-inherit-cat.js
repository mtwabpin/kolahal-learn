// Why a cat can have two colors. Her skin grows from few cells. At some time each cell switches one of its two X chromosomes off, by a real draw, and all its
// descendants keep that. A finger pulls the time. The later the switch, the smaller the patches. A tomcat has one X, and so one color.
visual('biology-inherit-cat', (stage) => {
  const STAGES = 10; // the cells double ten times: 1 to 1024
  let time = 2, moment = 4, son = 0, kitten = 5;
  const ORANGE = '#dd8433', BLACK = '#3a3331';

  // ---- The cells: each divides the place of its mother cell in two, by a slanted line ----

  const mix = (a, b) => { let t = (a * 374761393 + b * 668265263) >>> 0; t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
  const DOT = 3, W = 360, H = 306, BOX = [30, 8, 336, 214];
  const svg = stage.svg(W, H, 'A cat whose coat is filled by the descendants of few cells, and a line of time on which the cells double');
  const CAT = 'M84 92C74 88 62 84 56 76C50 70 46 66 48 60C50 52 58 50 62 42L62 20L78 33C84 31 92 31 98 33L112 18L116 44C120 54 120 62 124 68C146 74 176 70 204 70C232 70 252 76 262 88C276 84 288 66 292 44C296 24 306 16 314 20C324 26 316 40 312 54C306 80 294 106 274 118C276 136 280 156 280 176C280 186 280 196 278 206L256 206C256 186 250 168 240 152C238 170 238 190 236 206L214 206C214 186 210 164 206 146C184 152 152 152 132 146C132 166 130 188 128 206L106 206C106 186 104 168 102 150C98 170 98 188 96 206L74 206C74 180 74 156 78 134C76 118 78 104 84 92Z';
  const shape = svg.add('path', { d: CAT, style: 'visibility:hidden' }), test = svg.root.createSVGPoint();
  const cells = []; // the small squares of the coat: x, y, and the place of its cell at each stage, as the bits of the whole way down
  for (let y = BOX[1]; y < BOX[3]; y += DOT) for (let x = BOX[0]; x < BOX[2]; x += DOT) {
    [test.x, test.y] = [x + DOT / 2, y + DOT / 2];
    if (shape.isPointInFill(test)) cells.push({ x, y, way: 1 });
  }
  /** Gives every square its cell. The line that divides a cell is laid so that both halves get as much of the coat, and it is bent a little. */
  function grow() {
    let sets = [cells.slice()];
    for (const c of cells) c.way = 1;
    for (let s = 0; s < STAGES; s++) {
      const next = [];
      for (const set of sets) {
        if (!set.length) continue;
        const wide = Math.max(...set.map((c) => c.x)) - Math.min(...set.map((c) => c.x)), tall = Math.max(...set.map((c) => c.y)) - Math.min(...set.map((c) => c.y));
        const turn = (wide > tall ? 0 : TAU / 4) + (mix(kitten * 31 + s, set[0].way) - 0.5) * 1.1, [a, b] = [Math.cos(turn), Math.sin(turn)];
        const far = (c) => (c.x + 7 * Math.sin(c.y / 9 + kitten) + 3 * Math.sin(c.y / 3.7)) * a + (c.y + 7 * Math.sin(c.x / 11 + 2 * kitten) + 3 * Math.sin(c.x / 4.3)) * b;
        const order = set.map((c) => [far(c), c]).sort((p, q) => p[0] - q[0]), half = Math.round(order.length * (0.42 + 0.16 * mix(s + 7, set[0].way + kitten)));
        const [one, two] = [order.slice(0, half), order.slice(half)].map((l) => l.map(([, c]) => c));
        for (const c of set) c.way *= 2;
        for (const c of two) c.way += 1;
        next.push(one, two);
      }
      sets = next;
    }
  }
  grow();
  const cellAt = (c, stage_) => c.way >> (STAGES - stage_);
  /** Which X works in a cell after the switch: true for the one from the mother, orange. A draw for each cell, 1 in 2. */
  const orange = (cell) => son || mix(cell * 7 + 3, kitten * 131 + moment) < 0.5;
  const decided = () => son || time >= moment;

  // ---- The picture ----

  const clip = svg.add('clipPath', { id: 'inherit-cat' });
  clip.append(Object.assign(shape.cloneNode(), { style: '' }));
  const coat = svg.group({ 'clip-path': 'url(#inherit-cat)' });
  const paths = [ORANGE, BLACK, 'color-mix(in srgb, var(--muted) 35%, var(--card))'].map((fill) => coat.add('path', { style: `stroke:none;fill:${fill}` }));
  const borders = coat.add('path', { style: 'stroke:var(--card);stroke-width:1.6;stroke-linecap:square' });
  svg.add('path', { d: CAT, style: 'stroke:var(--text);stroke-width:2' });
  svg.add('path', { d: 'M62 21L66 40L76 33M111 19L108 40L99 33', style: 'stroke:var(--text);stroke-width:1.3;stroke-opacity:.7' });
  for (const [x, y] of [[69, 56], [95, 55]]) { svg.add('ellipse', { cx: x, cy: y, rx: 6, ry: 5, style: 'fill:#d9e08a;stroke:#222;stroke-width:1' }); svg.add('ellipse', { cx: x, cy: y, rx: 1.7, ry: 4.4, style: 'fill:#222;stroke:none' }); }
  svg.add('path', { d: 'M76 67h9l-4.5 4.5Z', style: 'fill:#e79a9a;stroke:#222;stroke-width:1' });
  svg.add('path', { d: 'M80.500 71.500Q76 78 71 75M80.500 71.500Q85 78 90 75', style: 'stroke:#e9dccb;stroke-width:1.4' });
  svg.add('path', { d: 'M62 70L34 64M62 74L33 76M100 70L130 62M100 74L131 75', style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.6' });

  // The two X chromosomes of a cell, at the upper right.
  const pair = svg.group();
  const LINE = 250, X = (s) => 28 + s * 30.4;
  svg.add('path', { d: `M${X(0)} ${LINE}H${X(STAGES)}`, class: 'f heavy' });
  for (let s = 0; s <= STAGES; s++) { svg.add('path', { d: `M${X(s)} ${LINE - 5}V${LINE + 5}`, class: 'f' }); if (!(s % 2)) svg.add('text', { x: X(s), y: LINE + 34, class: 'middle' }, String(2 ** s)); }
  svg.add('text', { x: X(5), y: LINE + 52, class: 'middle' }, 'cells');
  const flag = svg.add('path', { class: 'd bold area' }), flagName = svg.add('text', { y: LINE - 15, class: 'd' });
  const halo = svg.add('circle', { cy: LINE, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: LINE, r: 8, class: 'e grip' });

  function draw() {
    const now = Math.round(time), d = ['', '', ''], on = decided(), key = (c) => cellAt(c, Math.min(now, moment));
    const kind = (c) => (on ? (orange(son ? 0 : key(c)) ? 0 : 1) : 2);
    let edge = '';
    const rows = new Map();
    for (const c of cells) { if (!rows.has(c.y)) rows.set(c.y, new Map()); rows.get(c.y).set(c.x, c); }
    for (const [y, row] of rows) {
      let run = null;
      const end = () => { if (run) d[run.k] += `M${run.x} ${y}H${run.to}V${y + DOT + 0.4}H${run.x}Z`; };
      for (const [x, c] of row) {
        const k = kind(c);
        if (run && run.k === k && run.to >= x) run.to = x + DOT + 0.3; else { end(); run = { k, x, to: x + DOT + 0.3 }; }
        // The borders of the cells, as long as they are few.
        if (now <= 6) {
          const right = row.get(x + DOT), below = rows.get(y + DOT)?.get(x), me = cellAt(c, now);
          if (right && cellAt(right, now) !== me) edge += `M${x + DOT} ${y}v${DOT}`;
          if (below && cellAt(below, now) !== me) edge += `M${x} ${y + DOT}h${DOT}`;
        }
      }
      end();
    }
    paths.forEach((p, k) => svg.set(p, { d: d[k] }));
    svg.set(borders, { d: edge });
    svg.show(flag, !son);
    svg.show(flagName, !son);
    svg.set(flag, { d: `M${X(moment)} ${LINE - 6}V${LINE - 27}` });
    svg.set(flagName, { x: X(moment) + (moment > 6 ? -6 : 6), class: `d ${moment > 6 ? 'end' : ''}` }, 'one X goes off');
    pair.clear();
    for (const [i, fill, wide] of (son ? [[0, ORANGE, 5.5]] : [[0, ORANGE, 5.5], [1, 'var(--muted)', 8], [1, BLACK, 5.5]])) pair.add('path', { d: `M${138 + i * 26} 16Q${145 + i * 26} 30 ${138 + i * 26} 44M${152 + i * 26} 16Q${145 + i * 26} 30 ${152 + i * 26} 44`, style: `stroke:${fill};stroke-width:${wide}` });
    pair.add('text', { x: son ? 162 : 188, y: 35 }, son ? 'only one X' : on ? 'one works' : 'both work');
    for (const g of [halo, grip]) svg.set(g, { cx: X(time) });
  }
  stage.drawn(draw);
  stage.numbers(() => `**${2 ** Math.round(time)}** ${time ? 'cells' : 'cell'} | ${son ? 'a son: one X in each cell' : decided() ? `each keeps the X chosen at **${2 ** moment}** cells` : 'no X is switched off yet'}`);
  const put = (v) => { time = limit(Math.round(v), 0, STAGES); };
  stage.handle({ at: () => [X(time), LINE], way: 'sideways', to: (x) => put((x - X(0)) / 30.4), axes: [{ label: 'The time, in doublings of the cells', min: 0, max: STAGES, step: 1, get: () => time, set: put, say: (v) => `${2 ** v} cells` }] });
  const slider = stage.slider({ label: 'One X goes off when there are', color: 'd', min: 3, max: 9, step: 1, get: () => moment, set: (v) => { moment = v; }, say: (v) => `${2 ** v} cells` });
  stage.choice({ label: 'The kitten', options: ['Daughter', 'Son'], get: () => son, set: (i) => { son = i; } });
  stage.buttons([['Another kitten', () => { kitten++; grow(); }]]);
  void slider;
  const go = (t, m, s) => () => { [time, moment, son] = [t, m, s]; stage.update(); };
  const ready = () => !stage.held && time === STAGES;
  return {
    checks: { grown: () => ready() && !son, small: () => ready() && !son && moment >= 8, son: () => ready() && Boolean(son) },
    solve: { grown: go(STAGES, 4, 0), small: go(STAGES, 9, 0), son: go(STAGES, 9, 1) },
  };
});
