// Twelve fifths nearly close: jumps of a pure fifth, 3 to 2, along a line of octaves. The circle has the same notes with the octaves taken away.
// Seven octaves are 2^7 = 128 times the start, twelve fifths 1.5^12 = 129.75 times: the twelfth point misses the first by 23.5 cents.
visual('physics-twelve-fifths', (stage) => {
  const FIFTH = Math.log2(1.5), MOST = 16, NAMES = ['F', 'C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'C♯', 'G♯', 'D♯', 'A♯'];
  let n = 2;
  const turn = (k) => { const v = k * FIFTH; return v - Math.floor(v); };
  /** How far the last note is from the first one, in cents. */
  const miss = () => { const t = turn(n); return 1200 * (t > 0.5 ? t - 1 : t); };

  const CX = 180, CY = 118, R = 84, LINE = 282, X = (octaves) => 14 + octaves * 35.4, H = 316;
  const svg = stage.svg(360, H, 'A circle with the notes that jumps of a fifth reach, and below it the jumps along a line of octaves');
  const put = (t, r = R) => [CX + r * Math.sin(t * TAU), CY - r * Math.cos(t * TAU)], P = (t, r) => put(t, r).map((v) => round(v, 1)).join(' ');
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'f' });
  const gap = svg.add('path', { class: 'c', style: 'stroke-width:9' }), web = svg.add('path', { class: 'e', style: 'stroke-opacity:.55' });
  const dots = Array.from({ length: MOST + 1 }, (_, k) => svg.add('circle', { class: `${k ? 'a' : 'b'} solid` }));
  const names = NAMES.map((name, k) => { const [x, y] = put(turn(k), R + 18); return svg.add('text', { x, y: y + 5, class: `${k ? '' : 'b'} strong middle` }, name); });
  svg.add('path', { d: `M${X(0)} ${LINE}H352`, class: 'axis' });
  for (let o = 0; o <= 9; o++) {
    svg.add('path', { d: `M${X(o)} ${LINE}v8`, class: 'b bold' });
    svg.add('text', { x: X(o), y: LINE + 24, class: 'b middle' }, o);
  }
  const jumps = svg.add('path', { class: 'a bold' });
  const halo = svg.add('circle', { cy: LINE, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: LINE, r: 8, class: 'a grip' });

  function draw() {
    let d = '', arcs = '';
    for (let k = 0; k <= n; k++) d += `${k ? 'L' : 'M'}${P(turn(k))}`;
    for (let k = 0; k < n; k++) arcs += `M${round(X(k * FIFTH), 1)} ${LINE}Q${round(X((k + 0.5) * FIFTH), 1)} ${LINE - 36} ${round(X((k + 1) * FIFTH), 1)} ${LINE}`;
    svg.set(web, { d });
    svg.set(jumps, { d: arcs });
    dots.forEach((dot, k) => { svg.show(dot, k <= n); const [cx, cy] = put(turn(k)); svg.set(dot, { cx, cy, r: k === n || !k ? 7 : 5 }); });
    names.forEach((t, k) => svg.show(t, k <= n));
    const close = n > 0 && Math.abs(miss()) < 60;
    svg.show(gap, close);
    if (close) svg.set(gap, { d: `M${P(0, R + 12)}A${R + 12} ${R + 12} 0 0 1 ${P(turn(n), R + 12)}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(n * FIFTH) });
    // The first name makes room for the gap.
    svg.set(names[0], { x: close ? CX - 14 : CX });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:${n} ${n === 1 ? 'fifth' : 'fifths'}] ≈ ${say(n * FIFTH)} octaves | from the first F: ${miss() > 0 ? '+' : ''}${say(miss(), 0)} cents`);
  const set = (v) => { n = limit(Math.round(v), 1, MOST); };
  stage.handle({ at: () => [X(n * FIFTH), LINE], way: 'sideways', to: (x) => set((x - 14) / 35.4 / FIFTH), axes: [{ label: 'Number of fifths', min: 1, max: MOST, step: 1, get: () => n, set, say: (v) => `${v} fifths` }] });
  const go = (v) => () => { set(v); stage.update(); }, at = (v) => () => !stage.held && n === v;
  return { checks: { five: at(4), seven: at(6), twelve: at(12) }, solve: { five: go(4), seven: go(6), twelve: go(12) } };
});
