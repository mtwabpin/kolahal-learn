// How often a Bloom filter says yes for a name that was never put in: a real filter with 200 names, asked for 10 000 others for each number of marks.
// The dots are counted, the line is the formula. The axis has a tenth for each step down.
visual('programming-maybe-wrong', (stage) => {
  const W = 360, H = 326, NAMES = 200, STRANGERS = 10000, MOST = 14, ACROSS = 80, CELL = 4.4, SIZES = [6, 8, 10];
  const mix = (x) => { x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); return (x ^ (x >>> 16)) >>> 0; };
  const hash = (i, j) => mix(mix(i + 1) ^ Math.imul(j + 1, 0x9e3779b1));
  let size = 1, marks = 1; // size: the place in SIZES
  const kept = {};
  /** The filter with [bits] for each name and [k] marks: its field, and how many of the strangers it takes for a name that is in. */
  function filter(bits, k) {
    return kept[`${bits} ${k}`] ??= (() => {
      const field = new Uint8Array(NAMES * bits);
      for (let i = 0; i < NAMES; i++) for (let j = 0; j < k; j++) field[hash(i, j) % field.length] = 1;
      let wrong = 0;
      for (let i = 0; i < STRANGERS; i++) { let yes = 1; for (let j = 0; j < k && yes; j++) yes = field[hash(1e6 + i, j) % field.length]; wrong += yes; }
      return { field, wrong, lit: field.reduce((a, b) => a + b, 0) / field.length };
    })();
  }
  const formula = (bits, k) => (1 - Math.exp(-k / bits)) ** k * 100, percent = (bits, k) => filter(bits, k).wrong / STRANGERS * 100;
  const svg = stage.svg(W, H, 'The bits of a filter, lit or not, and below them how often it says yes for a stranger, by the number of marks for each name');
  const field = svg.group(), back = field.add('path', { class: 'f area plain', style: 'fill-opacity:.25' }), lit = field.add('path', { class: 'b solid plain' });
  const plot = stage.plot({ svg, x: [0.3, MOST + 0.5], y: [0, 3], box: [44, 154, W - 8, H - 36], xStep: 1, yStep: 1, xSay: (v) => say(v, 0), ySay: (v) => `${10 ** (v - 1)}%` }); // y: 0 is 0.1%
  svg.add('text', { x: 38, y: plot.Y(0) + 4, class: 'end' }, '0.1%');
  svg.add('text', { x: (plot.left + plot.right) / 2, y: H - 3, class: 'middle' }, 'marks for each name');
  const level = (p) => Math.log10(p) + 1;
  const line = plot.curve(() => 0, 'f bold'), dots = plot.over.group();
  stage.drawn(() => {
    const bits = SIZES[size], now = filter(bits, marks), rows = NAMES * bits / ACROSS;
    svg.set(back, { d: `M4 0h${ACROSS * CELL}v${rows * CELL}h${-ACROSS * CELL}z` });
    let d = '';
    // Lit bits side by side are one piece.
    for (let r = 0; r < rows; r++) for (let c = 0; c < ACROSS; c++) {
      if (!now.field[r * ACROSS + c]) continue;
      const from = c;
      while (c + 1 < ACROSS && now.field[r * ACROSS + c + 1]) c++;
      d += `M${round(4 + from * CELL, 1)} ${round(r * CELL + 0.3, 1)}h${round((c - from + 1) * CELL - 0.5, 1)}v${CELL - 0.6}h${round(-(c - from + 1) * CELL + 0.5, 1)}z`;
    }
    svg.set(lit, { d });
    line.redo((k) => level(formula(bits, k)), 1, MOST);
    dots.clear();
    for (let k = 1; k <= MOST; k++) if (k !== marks) dots.add('circle', { cx: plot.X(k), cy: plot.Y(level(percent(bits, k))), r: 4.5, class: 'c dot' });
    const [cx, cy] = [plot.X(marks), plot.Y(level(percent(bits, marks)))];
    dots.add('line', { x1: cx, x2: cx, y1: cy, y2: plot.bottom, class: 'c dashed' });
    dots.add('circle', { cx, cy, r: 9, class: 'c grip' });
    dots.add('circle', { cx, cy, r: 15, class: 'c halo' });
  });
  stage.handle({
    at: () => [plot.X(marks), plot.Y(level(percent(SIZES[size], marks)))], way: 'sideways',
    to: (x) => { marks = limit(Math.round(plot.xAt(x)), 1, MOST); },
    axes: [{ label: 'Marks for each name', min: 1, max: MOST, step: 1, get: () => marks, set: (v) => { marks = v; } }],
  });
  stage.numbers(() => { const f = filter(SIZES[size], marks); return `**${marks} ${marks === 1 ? 'mark' : 'marks'}** for each name | [b:${Math.round(f.lit * 100)}% of the bits are lit] | [c:wrong yes: ${f.wrong} of 10\u00a0000]`; });
  stage.choice({ label: 'Bits for each name', options: SIZES.map((s) => `${s} bits`), get: () => size, set: (v) => { size = v; } });
  const least = (bits) => Math.min(...Array.from({ length: MOST }, (_, i) => filter(bits, i + 1).wrong));
  const set = (s, k) => () => { [size, marks] = [s, k]; stage.update(); };
  return {
    checks: {
      few: () => !stage.held && size === 1 && percent(8, marks) < 2.5,
      many: () => !stage.held && size === 1 && marks > 8 && filter(8, marks).wrong >= 2 * least(8),
      one: () => !stage.held && percent(SIZES[size], marks) < 1,
    },
    solve: { few: set(1, 5), many: set(1, 13), one: set(2, 7) },
  };
});
