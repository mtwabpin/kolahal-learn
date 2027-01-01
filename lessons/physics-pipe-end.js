// The tones of a pipe: pull its end to make it longer, and put a lid on it. Air swings freely at an open end and can't at a closed one.
visual('physics-pipe-end', (stage) => {
  const SOUND = 340;
  let long = 50, closed = false, hard = false, t = 0.3; // cm
  /** How many quarters of a wave fit into the pipe. */
  const quarters = () => (closed ? (hard ? 3 : 1) : hard ? 4 : 2);
  const wave = () => 4 * long / quarters(), pitch = () => SOUND / (wave() / 100);
  /** How far the air at x swings, from −1 to 1. x in cm from the end that is blown. */
  const swing = (x) => Math.cos(x / wave() * TAU);

  const W = 360, H = 232, L = 34, CM = 2.8, TOP = 12, FOOT = 74, MID = (TOP + FOOT) / 2, GRAPH = 160, TALL = 34, COLS = 25, ROWS = 4; // a column for each 4 cm of air
  const svg = stage.svg(W, H, 'A pipe with air in it, drawn as dots that swing to and fro. Below it a curve of how far the air swings at each place');
  const breath = svg.add('path', { d: `M6 ${MID - 12}h19m-6 -5l6 5l-6 5M6 ${MID + 12}h19m-6 -5l6 5l-6 5` });
  const body = svg.add('path', { class: 'a area' }), still = svg.add('path', { class: 'c dashed bold' });
  const pipe = svg.add('path', { class: 'f heavy' }), lid = svg.add('line', { y1: TOP - 2, y2: FOOT + 2, class: 'e', style: 'stroke-width:8' });
  const dots = Array.from({ length: COLS * ROWS }, () => svg.add('circle', { r: 2.8, class: 'a solid plain' }));
  svg.add('text', { x: L, y: GRAPH - TALL - 12 }, 'How far the air swings');
  const axis = svg.add('path', { class: 'axis' });
  const ruler = svg.add('text', { y: H - 14, class: 'strong middle' });
  const halo = svg.add('circle', { cy: MID, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'e grip' });
  const X = (cm) => L + cm * CM;
  function air() {
    const cols = Math.round(long / 4), far = 9 * Math.sin(t * 5);
    dots.forEach((e, i) => { const c = (i % COLS + 0.5) / cols * long, r = Math.floor(i / COLS), on = c < long; svg.show(e, on); if (on) svg.set(e, { cx: X(c) + far * swing(c), cy: TOP + 11 + r * (FOOT - TOP - 22) / (ROWS - 1) }); });
  }
  function draw() {
    const end = X(long);
    svg.set(pipe, { d: `M${L} ${TOP}H${end}M${L} ${FOOT}H${end}` });
    svg.show(lid, closed);
    svg.set(lid, { x1: end, x2: end });
    svg.set(breath, { class: hard ? 'b heavy' : 'b' });
    svg.set(axis, { d: `M${L} ${GRAPH}H${end}` });
    // There above the line and back below it, each in smooth pieces.
    const n = 24, step = long / n;
    let d = '';
    for (const s of [1, -1]) {
      const y = (x) => GRAPH - s * TALL * swing(x), lean = (x) => s * TALL * TAU / wave() * Math.sin(x / wave() * TAU) * step / 3, from = (k) => (s > 0 ? k : n - k) * step;
      d += `${s > 0 ? 'M' : 'L'}${round(X(from(0)), 1)} ${round(y(from(0)), 1)}`;
      for (let k = 0; k < n; k++) {
        const a = from(k), b = from(k + 1);
        d += `C${round(X(a + s * step / 3), 1)} ${round(y(a) + s * lean(a), 1)} ${round(X(b - s * step / 3), 1)} ${round(y(b) - s * lean(b), 1)} ${round(X(b), 1)} ${round(y(b), 1)}`;
      }
    }
    svg.set(body, { d: `${d}Z` });
    // The places where the air is at rest.
    let marks = '';
    for (let x = wave() / 4; x < long + 0.01; x += wave() / 2) marks += `M${round(X(x), 1)} ${TOP + 2}V${FOOT + 8}m0 ${GRAPH - TALL - FOOT - 12}V${GRAPH + TALL}`;
    svg.set(still, { d: marks });
    svg.set(ruler, { x: (L + end) / 2 }, `${long} cm`);
    for (const e of [halo, grip]) svg.set(e, { cx: end + 24 });
    air();
  }
  stage.motion((s) => { t += s; air(); });
  stage.drawn(draw);
  const fits = () => ({ 1: '¼ of a wave', 2: '½ of a wave', 3: '¾ of a wave', 4: '1 wave' })[quarters()];
  stage.numbers(() => `**${say(pitch(), 0)} Hz** | In the pipe: ${fits()} | Wave: ${say(wave(), 0)} cm`);
  const pull = (v) => { long = snap(limit(v, 20, 100), 5); };
  stage.handle({
    at: () => [X(long) + 24, MID], way: 'sideways', to: (x) => pull((x - 24 - L) / CM),
    axes: [{ label: 'Length of the pipe', min: 20, max: 100, step: 5, get: () => long, set: pull, say: (v) => `${v} centimeters` }],
  });
  stage.choice({ label: 'The far end', options: ['Open end', 'Closed end'], get: () => Number(closed), set: (i) => { closed = i === 1; } });
  stage.choice({ label: 'How it is blown', options: ['Blow gently', 'Blow harder'], get: () => Number(hard), set: (i) => { hard = i === 1; } });
  const set = (l, c, h) => () => { [long, closed, hard] = [l, c, h]; stage.update(); };
  return {
    checks: { lid: () => closed && !hard && long === 50, same: () => closed && !hard && long === 25, hard: () => closed && hard && long === 25 },
    solve: { lid: set(50, true, false), same: set(25, true, false), hard: set(25, true, true) },
  };
});
