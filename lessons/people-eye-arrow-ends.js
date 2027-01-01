// Two lines with arrow ends, one with its ends open and one with them closed. A finger makes the lower line look as long as the upper one. Then the ends are pulled away, and the lengths are shown.
visual('people-eye-arrow-ends', (stage) => {
  const UPPER = 160, FIN = 26, X1 = 62, Y1 = 58, X2 = 112, Y2 = 148;
  let long = 90, away = 0, seen = false; // the lower line, how far the ends are pulled away (0 to 100), and whether the lengths were shown before
  const svg = stage.svg(360, 226, 'Two level lines with slanted strokes at their ends. At the upper one the strokes point outward, at the lower one back over the line');
  const lines = [svg.add('path', { class: 'b heavy' }), svg.add('path', { class: 'a heavy' })], ends = [0, 1, 2, 3].map(() => svg.add('path', { class: 'heavy', style: 'stroke:var(--text)' }));
  const marks = svg.add('path', { class: 'f dashed' }), words = [svg.add('text', { class: 'b strong middle' }), svg.add('text', { class: 'a strong middle' })];
  const stem = svg.add('line', { y1: Y2 + 26, y2: Y2 + 40, class: 'a bold' }), halo = svg.add('circle', { cy: Y2 + 54, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: Y2 + 54, r: 8, class: 'a grip' });
  const bare = () => away >= 95, d = FIN * Math.SQRT1_2;
  stage.drawn(() => {
    if (bare()) seen = true;
    svg.set(lines[0], { d: `M${X1} ${Y1}h${UPPER}` });
    svg.set(lines[1], { d: `M${X2} ${Y2}h${long}` });
    // An end is two strokes from the end of the line: outward (1) or back over the line (-1). Pulled away they leave along the line and fade.
    [[X1, Y1, -1, 1], [X1 + UPPER, Y1, 1, 1], [X2, Y2, -1, -1], [X2 + long, Y2, 1, -1]].forEach(([x, y, side, way], i) => {
      const at = x + side * away * 0.5;
      svg.set(ends[i], { d: `M${at + side * way * d} ${y - d}L${at} ${y}L${at + side * way * d} ${y + d}`, 'stroke-opacity': Math.max(0, 1 - away / 90) });
    });
    svg.set(marks, { d: bare() ? `M${X1} ${Y1 - 16}v32M${X1 + UPPER} ${Y1 - 16}v32M${X2} ${Y2 - 16}v32M${X2 + long} ${Y2 - 16}v32` : '' });
    for (const w of words) svg.show(w, bare());
    svg.set(words[0], { x: X1 + UPPER / 2, y: Y1 - 14 }, UPPER);
    svg.set(words[1], { x: X2 + long / 2, y: Y2 - 14 }, long);
    for (const e of [halo, grip]) svg.set(e, { cx: X2 + long });
    svg.set(stem, { x1: X2 + long, x2: X2 + long });
  });
  const pull = (v) => { long = limit(snap(v, 2), 70, 226); };
  stage.numbers(() => (bare() || (seen && long === UPPER) ? `[b:upper] **${UPPER}** | [a:lower] **${long}**${long === UPPER ? '' : ` | ${long > UPPER ? 'longer' : 'shorter'} by ${say(Math.abs(long - UPPER) / UPPER * 100, 0)}%`}` : 'The lengths are shown when the ends are away'));
  stage.handle({ at: () => [X2 + long, Y2 + 54], way: 'sideways', to: (x) => pull(x - X2), axes: [{ label: 'Length of the lower line', min: 70, max: 226, step: 2, get: () => long, set: pull, say: (v) => (bare() ? say(v) : 'hidden until the ends are away') }] });
  stage.slider({ label: 'Pull the slanted ends away', color: 'e', min: 0, max: 100, step: 5, get: () => away, set: (v) => { away = v; }, say: (v) => (v === 0 ? 'on the lines' : v >= 95 ? 'away' : 'on the way') });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { match: () => !stage.held && away === 0 && long >= 126, bare: () => bare() && !stage.held, equal: () => seen && !stage.held && away === 0 && long === UPPER },
    solve: { match: go(() => { away = 0; long = 186; }), bare: go(() => { away = 100; }), equal: go(() => { seen = true; away = 0; long = UPPER; }) },
    film: { equal: async (film) => { await film.set(0, UPPER); await film.wait(0.5); await film.set(1, 0); } },
  };
});
