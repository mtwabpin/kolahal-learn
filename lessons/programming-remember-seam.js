// The way back through the table: in a picture, each pixel gets the cheapest sum from the top edge down to it. From a pixel at the bottom, the way is read backward (seam carving).
visual('programming-remember-seam', (stage) => {
  const COLS = 120, ROWS = 64, U = 3, W = 360, BAR = 62, H = ROWS * U + BAR, FEWER = 40;
  /** The picture, made by code: sky, a sun, two hills, a house at the left and a tree at the right. Colors are [red, green, blue]. */
  function picture() {
    const rows = [], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    for (let y = 0; y < ROWS; y++) {
      const row = [];
      for (let x = 0; x < COLS; x++) {
        const hill = 41 + 3 * Math.sin(x / 19 + 1), grass = (Math.sin(x * 12.9 + y * 78.2) * 43758.5) % 1;
        let c = y < hill ? mix([92, 150, 205], [190, 218, 235], y / 42) : mix([104, 158, 86], [70, 120, 62], (y - 38) / 26).map((v) => v + grass * 5);
        if (Math.hypot(x - 62, y - 11) < 6.5) c = [250, 214, 110];
        if (x >= 15 && x < 37 && y >= 29 && y < 52) c = [232, 222, 200];                                       // the house
        if (y >= 17 && y < 29 && Math.abs(x - 25.5) < (y - 16) * 1.15) c = [176, 74, 62];
        if (x >= 23 && x < 29 && y >= 40 && y < 52) c = [110, 72, 50];
        if (((x >= 17 && x < 21) || (x >= 31 && x < 35)) && y >= 33 && y < 38) c = [74, 104, 140];
        if (x >= 91 && x < 95 && y >= 38 && y < 54) c = [112, 78, 52];                                          // the tree
        if (Math.hypot(x - 93, (y - 28) * 1.05) < 13 + Math.sin(Math.atan2(y - 28, x - 93) * 7)) c = [46, 104, 58].map((v) => v + ((x + y) % 3) * 12);
        row.push(c);
      }
      rows.push(row);
    }
    return rows;
  }
  const light = ([r, g, b]) => 0.3 * r + 0.59 * g + 0.11 * b;
  /** What it costs to take out a pixel: how much its neighbors differ from each other, across and down. */
  const price = (p, x, y) => { const at = (u, v) => light(p[limit(v, 0, ROWS - 1)][limit(u, 0, p[0].length - 1)]); return Math.abs(at(x + 1, y) - at(x - 1, y)) + Math.abs(at(x, y + 1) - at(x, y - 1)); };
  /** Row by row: the price of a pixel plus the smallest of the three sums above it. */
  function table(p) {
    const wide = p[0].length, t = [];
    for (let y = 0; y < ROWS; y++) { const row = new Float64Array(wide); for (let x = 0; x < wide; x++) row[x] = price(p, x, y) + (y ? Math.min(t[y - 1][x], x ? t[y - 1][x - 1] : Infinity, x < wide - 1 ? t[y - 1][x + 1] : Infinity) : 0); t.push(row); }
    return t;
  }
  /** From the bottom up, always to the smallest of the three above: a column for each row. */
  function back(t, x) { const way = [x]; for (let y = ROWS - 2; y >= 0; y--) { let to = x; for (const u of [x - 1, x + 1]) if (u >= 0 && u < t[y].length && t[y][u] < t[y][to]) to = u; way.unshift(x = to); } return way; }
  const cheapest = (t) => t[ROWS - 1].indexOf(Math.min(...t[ROWS - 1]));
  const made = [{ p: picture() }]; // the picture after 0, 1, 2, … ways were taken out
  const after = (n) => {
    for (let k = made.length; k <= n; k++) { const { p, t } = after(k - 1), way = back(t, cheapest(t)); made.push({ p: p.map((row, y) => row.filter((_, x) => x !== way[y])) }); }
    made[n].t ??= table(made[n].p);
    return made[n];
  };
  let gone = 0, end = 104;
  const g = stage.canvas(W, H, 'A picture with a house and a tree, a line through it from top to bottom, and below it the cost of a line for each place at the lower edge');
  const small = document.createElement('canvas').getContext('2d');
  const wide = () => COLS - gone, left = () => (W - wide() * U) / 2, X = (x) => left() + (x + 0.5) * U;
  stage.drawn(() => {
    g.clear();
    const { p, t } = after(gone), data = new ImageData(wide(), ROWS);
    p.forEach((row, y) => row.forEach((c, x) => data.data.set([...c, 255], (y * wide() + x) * 4)));
    [small.canvas.width, small.canvas.height] = [wide(), ROWS];
    small.putImageData(data, 0, 0);
    g.imageSmoothingEnabled = false;
    g.drawImage(small.canvas, left(), 0, wide() * U, ROWS * U);
    const way = back(t, end), line = (w, color) => { g.lineWidth = w; g.strokeStyle = color; g.lineJoin = g.lineCap = 'round'; g.beginPath(); way.forEach((x, y) => g.lineTo(X(x), (y + 0.5) * U)); g.lineTo(X(end), ROWS * U + 8); g.stroke(); };
    line(6, '#fff');
    line(3, '#b4003c');
    // The last row of the table, as bars: short is cheap. They begin near the smallest sum, or all would look alike.
    const last = t[ROWS - 1], low = Math.min(...last), top = Math.max(...last), foot = H - 2, high = (v) => 5 + (v - low) / (top - low) * (BAR - 29);
    last.forEach((v, x) => { g.fillStyle = stage.color(x === end ? 'c' : 'a'); g.globalAlpha = x === end ? 1 : 0.55; g.fillRect(left() + x * U + 0.3, foot - high(v), U - 0.6, high(v)); });
    g.globalAlpha = 1;
    g.fillStyle = stage.color('e');
    g.strokeStyle = stage.color('card');
    g.lineWidth = 3;
    g.beginPath(); g.arc(X(end), ROWS * U + 9, 9, 0, TAU); g.fill(); g.stroke();
  });
  const to = (x) => { end = limit(Math.round(x), 0, wide() - 1); };
  const cost = () => Math.round(after(gone).t[ROWS - 1][end]), least = () => Math.round(Math.min(...after(gone).t[ROWS - 1]));
  stage.handle({ at: () => [X(end), ROWS * U + 9], way: 'sideways', to: (x) => to((x - left()) / U - 0.5), axes: [{ label: 'Where the line ends', min: 0, max: COLS - 1, step: 1, get: () => end, set: to, say: () => `costs ${cost()}` }] });
  stage.numbers(() => `[c:this line costs ${cost()}] | [a:the cheapest: ${least()}] | ${wide()} pixels wide`);
  stage.slider({ label: 'Take out the cheapest line', color: 'a', min: 0, max: FEWER, step: 1, get: () => gone, set: (v) => { if (v !== gone) { gone = v; end = cheapest(after(gone).t); } }, say: (v) => `${v} ${v === 1 ? 'time' : 'times'}` });
  const set = (n, x) => () => { gone = n; end = x ?? cheapest(after(n).t); stage.update(); };
  /** The end is below the house, and the line goes up beside it. */
  const around = () => gone === 0 && end >= 17 && end <= 34 && back(after(0).t, end).slice(30, 50).every((x) => x < 15 || x >= 37);
  return {
    checks: { around: () => !stage.held && around(), cheap: () => !stage.held && gone === 0 && cost() === least(), narrow: () => !stage.held && gone === FEWER },
    solve: { around: set(0, 20), cheap: set(0), narrow: set(FEWER) },
  };
});
