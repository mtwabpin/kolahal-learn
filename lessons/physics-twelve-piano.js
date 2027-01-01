// The small lie of the piano: twelve fifths as columns, each as high as it is off the pure one, in cents. Together they must always miss by 23.46 cents,
// so whoever pulls the last one moves the other eleven by an eleventh of that. Below, what it does to the twelve major thirds.
visual('physics-twelve-piano', (stage) => {
  const COMMA = 12 * 1200 * Math.log2(1.5) - 8400, THIRD = 4 * 1200 * Math.log2(1.5) - 2400 - 1200 * Math.log2(1.25); // 23.46 cents, and 21.51: four pure fifths against a pure third
  const NAMES = ['E♭', 'B♭', 'F', 'C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯'];
  let k = 2; // the eleven are narrower by k / 48 of the comma
  const each = () => -COMMA * k / 48, last = () => -COMMA - 11 * each();
  const fifths = () => NAMES.map((_, i) => (i < 11 ? each() : last()));
  /** A major third is four fifths up, less two octaves. */
  const thirds = () => { const f = fifths(); return NAMES.map((_, i) => THIRD + [0, 1, 2, 3].reduce((s, j) => s + f[(i + j) % 12], 0)); };

  const H = 304, CENT = 1.65, LEFT = 38, WIDE = 26.4, X = (i) => LEFT + (i + 0.5) * WIDE, TOP = 96, LOW = 274, KNOB = X(11);
  const svg = stage.svg(360, H, 'Twelve columns for the fifths of a keyboard and twelve for its major thirds. Each shows how far it is from the pure one');
  const panel = (y, title, class_) => {
    svg.add('text', { x: 4, y: y === TOP ? 14 : 180, class: 'strong' }, title);
    const bars = NAMES.map((name, i) => {
      svg.add('text', { x: X(i), y: y === TOP ? 158 : H - 4, class: 'middle' }, name);
      return svg.add('rect', { x: X(i) - 9, width: 18, class: `${class_} solid plain` });
    });
    svg.add('path', { d: `M${LEFT - 4} ${y}H356`, class: 'd bold' });
    svg.add('text', { x: 0, y: y + 4, class: 'd' }, 'pure');
    return bars;
  };
  const rows = [panel(TOP, 'Fifths', 'a'), panel(LOW, 'Major thirds', 'b')];
  const halo = svg.add('circle', { cx: KNOB, r: 14, class: 'c halo' }), grip = svg.add('circle', { cx: KNOB, r: 8, class: 'c grip' });

  function draw() {
    [[fifths(), TOP, 11], [thirds(), LOW, 8]].forEach(([list, y, good], row) => list.forEach((v, i) => {
      const h = Math.max(Math.abs(v) * CENT, 1.5);
      svg.set(rows[row][i], { y: v > 0 ? y - h : y, height: h, class: `${i < good ? 'ab'[row] : 'c'} solid plain` });
    }));
    for (const e of [halo, grip]) svg.set(e, { cy: TOP - last() * CENT });
  }
  stage.drawn(draw);
  const signed = (v) => `${v > 0.05 ? '+' : ''}${say(v, 1)}`;
  stage.numbers(() => `Fifths: [a:${signed(each())}], last [c:${signed(last())}] | thirds: [b:${signed(thirds()[0])}] and [c:${signed(thirds()[9])}] cents`);
  const set = (v) => { k = limit(Math.round(v), 0, 12); };
  stage.handle({
    at: () => [KNOB, TOP - last() * CENT], way: 'upright', to: (_x, y) => set(((TOP - y) / CENT + COMMA) / (11 * COMMA / 48)),
    axes: [{ label: 'The last fifth', min: 0, max: 12, step: 1, get: () => k, set, say: () => `${signed(last())} cents off, the others ${signed(each())}` }],
  });
  const go = (v) => () => { set(v); stage.update(); }, at = (v) => () => !stage.held && k === v;
  return { checks: { pure: at(0), equal: at(4), thirds: at(11) }, solve: { pure: go(0), equal: go(4), thirds: go(11) } };
});
