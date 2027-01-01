// Two tools for a valley. A river cuts only the line where it runs, and the slopes slide after it: a V. Ice fills the valley and wears down all that it touches, most where it slides
// fastest. In a V that is not at the narrow bottom, where the walls hold the ice, but beside it: so the floor gets wide, a U. The finger fills the valley with ice, and a button lets time pass.
visual('earth-ice-valley', (stage) => {
  const W = 360, H = 284, COLS = 61, DX = 50, ROWS = 60, BASE = 274, PX = 360 / 3000, UP = 0.18; // DX in m. UP units are 1 m up
  const MOST = 950, TIME = 10000, STEEP = Math.tan(36 * Math.PI / 180), WALLS = Math.tan(68 * Math.PI / 180), MID = 30;
  const first = () => Array.from({ length: COLS }, (_, i) => { const d = Math.abs(i - MID) * DX; return 250 + 0.66 * d + 50 * (1 - Math.exp(-d / 500)) * Math.sin(d / 260 + (i > MID ? 1 : 0)) + 20 * (1 - Math.exp(-d / 90)); });
  let bed = first(), ice = 0, iced = 0, wet = 0, stop = ''; // ice: how high it stands over the floor, in m; iced and wet: years with ice and, after that, with a river

  // ---- The numbers ----
  const floor = (b = bed) => Math.min(...b);
  /** How wide the valley is 50 m over its floor. */
  const wide = (b = bed) => { const level = floor(b) + 50; let n = 0; for (let i = 0; i < COLS - 1; i++) { const [p, q] = [b[i], b[i + 1]]; n += p < level && q < level ? 1 : (p < level) !== (q < level) ? (level - Math.min(p, q)) / Math.abs(p - q) : 0; } return n * DX; };
  /**
   * How fast the ice slides over each place of the ground, as a part of the fastest: the ice is pulled down the valley everywhere, each part holds on to those beside it,
   * and the ground holds it back. This is solved on a grid until it is in balance. The ice is taken as a fluid that is stiff the same everywhere.
   */
  function slides(b, top) {
    const wideAt = 2 * COLS - 1, low = floor(b), size = DX / 2, hold = 1, u = new Float64Array(wideAt * ROWS), full = new Uint8Array(wideAt * ROWS), list = [];
    for (let i = 1; i < wideAt - 1; i++) {
      const ground = (b[Math.floor(i / 2)] + b[Math.ceil(i / 2)]) / 2;
      for (let j = 0; j < ROWS; j++) { const z = low + (j + 0.5) * size; if (z > ground && z < top) { full[i + j * wideAt] = 1; list.push(i + j * wideAt); } }
    }
    const sides = list.map((k) => [k - 1, k + 1, k - wideAt].map((q) => (q >= 0 && full[q] ? q : -1)));
    for (let n = 0; n < 200; n++) {
      list.forEach((k, m) => {
        let sum = 1, own = 0;
        for (const q of sides[m]) if (q >= 0) { sum += u[q]; own += 1; } else own += hold * size / 50; // rock: it drags, but lets the ice slide
        if (full[k + wideAt]) { sum += u[k + wideAt]; own += 1; } // the surface is free
        u[k] += 1.8 * (sum / own - u[k]);
      });
    }
    // Over each place of the ground: the mean of the ice that touches rock there.
    const sum = new Float64Array(COLS), count = new Float64Array(COLS);
    list.forEach((k, m) => { if (sides[m].some((q) => q < 0)) for (const i of new Set([Math.floor((k % wideAt) / 2), Math.ceil((k % wideAt) / 2)])) { sum[i] += u[k]; count[i] += 1; } });
    let out = Array.from(sum, (v, i) => (count[i] ? v / count[i] : 0));
    for (let n = 0; n < 2; n++) out = out.map((v, i) => (v ? ((out[i - 1] ?? 0) + 2 * v + (out[i + 1] ?? 0)) / 4 : 0));
    return out;
  }
  /** Walls that are too steep slide down. */
  const slump = (b, most, times = 40) => { for (let n = 0; n < times; n++) for (let i = 0; i < COLS - 1; i++) { const d = b[i] - b[i + 1], over = Math.abs(d) - most * DX; if (over > 0) b[d > 0 ? i : i + 1] -= over * 0.6; } };
  const mode = () => (ice >= 50 ? 'ice' : 'river');
  function pass() {
    const b = [...bed], PARTS = 4;
    for (let n = 0; n < PARTS; n++) {
      if (ice >= 50) {
        const top = floor(b) + ice, s = slides(b, top), most = Math.max(...s, 1e-9), pace = 4.5 * Math.min(1, ice / 600) ** 2; // m in 1000 years where it is fastest
        // It wears at a right angle to the ground, so a steep wall goes back faster than it gets lower.
        s.forEach((v, i) => { const slope = (b[Math.min(i + 1, COLS - 1)] - b[Math.max(i - 1, 0)]) / (2 * DX); b[i] -= pace * TIME / PARTS / 1000 * (v / most) ** 2 * Math.hypot(1, slope); });
        slump(b, WALLS);
        for (let i = 1, p = b[0]; i < COLS - 1; i++) { const z = b[i]; b[i] += (p - 2 * z + b[i + 1]) * 0.12; p = z; } // what sticks out is worn first
      } else {
        // The river lowers its own line, and the slopes beside it follow. What stands higher than the old floor is left as it was.
        const was = floor(b), i = b.indexOf(was), low = was - 4 * TIME / PARTS / 1000;
        b.forEach((z, k) => { const slope = low + STEEP * Math.abs(k - i) * DX; if (slope < was + 30) b[k] = Math.min(z, slope); });
      }
    }
    // The edge of the drawing. Ice stops earlier, so that a river still has room to cut.
    stop = floor(b) < (ice >= 50 ? 130 : 6) ? mode() : '';
    if (stop) return;
    bed = b;
    if (ice >= 50) [iced, wet] = [iced + TIME, 0]; else wet += TIME;
  }

  // ---- The drawing ----
  const svg = stage.svg(W, H, 'A cut across a valley between two mountain sides, with ice that can fill it');
  const glacier = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 34%, var(--card));stroke:var(--info);stroke-width:2' });
  const rock = svg.add('path', { style: 'fill:color-mix(in srgb, var(--muted) 38%, var(--card));stroke:var(--text);stroke-width:2' }), old = svg.add('path', { class: 'b dashed', style: 'stroke-width:2.5' });
  const rub = svg.add('path', { class: 'c', style: 'stroke-width:5;stroke-linecap:round' }), river = svg.add('path', { class: 'a solid' });
  const word = svg.add('text', { class: 'a strong middle' }, 'ice'), was = svg.add('text', { class: 'b', x: 214, y: 270 }, 'the first valley');
  const stem = svg.add('path', { class: 'e' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), ways = svg.add('path', { class: 'e' });
  const X = (i) => i * DX * PX, Y = (z) => BASE - z * UP, LIFT = 32, hold = () => [X(MID), Y(floor() + ice) - LIFT], before = first();
  const line = (b, from = 0, to = COLS - 1) => b.slice(from, to + 1).map((z, i) => `${i ? 'L' : 'M'}${X(from + i).toFixed(1)} ${Y(z).toFixed(1)}`).join('');
  function draw() {
    svg.set(rock, { d: `${line(bed)}L${W} ${H}L0 ${H}Z` });
    svg.set(old, { d: line(before) });
    svg.show(old, iced + wet > 0);
    svg.show(was, iced + wet > 0);
    const top = floor() + ice, icy = ice >= 50;
    let a = MID, b = MID;
    while (a > 0 && bed[a - 1] < top) a--;
    while (b < COLS - 1 && bed[b + 1] < top) b++;
    svg.show(glacier, icy);
    svg.show(word, icy);
    svg.show(rub, icy);
    if (icy) {
      const y = Y(top);
      svg.set(glacier, { d: `M${X(a) - 4} ${y}Q180 ${y - 5} ${X(b) + 4} ${y}L${line(bed, a, b).slice(1).split('L').reverse().join('L')}Z` });
      svg.set(word, { x: X(MID) + 44, y: y + 24 });
      // Red is where it wears fastest: more than three quarters of the most.
      const s = slides(bed, top), most = Math.max(...s);
      let d = '', pen = 'M';
      for (let i = a; i <= b; i++) { if ((s[i] / most) ** 2 < 0.7) { pen = 'M'; continue; } d += `${pen}${X(i).toFixed(1)} ${(Y(bed[i]) - 1).toFixed(1)}`; pen = 'L'; }
      svg.set(rub, { d });
    }
    const low = bed.indexOf(floor());
    svg.show(river, !icy);
    svg.set(river, { d: `M${X(low) - 8} ${Y(floor() + 42)}H${X(low) + 8}L${X(low)} ${Y(floor())}Z` });
    const [x, y] = hold();
    svg.set(stem, { d: `M${x} ${y + 9}V${y + LIFT - (icy ? 1 : 8)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    svg.set(ways, { d: `M${x - 4} ${y - 19}l4 -5l4 5M${x - 4} ${y + 19}l4 5l4 -5` });
  }
  stage.drawn(draw);
  stage.numbers(() => `${ice >= 50 ? `ice: **${ice} m**` : 'no ice, a river'} | floor: **${Math.round(wide() / 10) * 10} m** wide | **${say((iced + wet) / 1000, 0)} 000** years`.replace('**0 000** years', '**0** years') + (stop === mode() ? ' | the drawing ends here: **First valley** starts again' : ''));
  stage.handle({
    at: hold, way: 'upright', to: (x, y) => { const v = snap((BASE - y - LIFT) / UP - floor(), 50); ice = limit(v, 0, MOST); },
    axes: [{ label: 'Height of the ice', min: 0, max: MOST, step: 50, get: () => ice, set: (v) => { ice = v; }, say: (v) => (v ? `${v} m` : 'no ice') }],
  });
  const again = () => { bed = first(); ice = iced = wet = 0; stop = ''; };
  stage.buttons([['10 000 years pass', pass], ['First valley', again]]);
  const START = wide();
  const go = (...steps) => () => { for (const [h, n] of steps) { ice = h; for (let i = 0; i < n; i++) pass(); } stage.update(); };
  const still = (f) => () => !stage.held && f(); // a task counts when the finger lets go
  return {
    checks: { grind: still(() => iced > 0 && ice >= 500 && wide() >= 3 * START), melt: still(() => iced > 0 && ice === 0 && wide() >= 2.5 * START), river: still(() => iced > 0 && wet >= 30000) },
    solve: { grind: go([600, 5]), melt: go([0, 0]), river: go([0, 3]) },
    film: {
      grind: async (film) => { await film.set(0, 600); for (let i = 0; i < 5; i++) await film.press('10 000 years pass', 0.25); },
      melt: async (film) => { await film.set(0, 0); },
      river: async (film) => { await film.set(0, 0); for (let i = 0; i < 3; i++) await film.press('10 000 years pass', 0.3); },
    },
  };
});
