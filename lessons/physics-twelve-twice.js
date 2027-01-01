// Twice as fast is the same note: the notes of three octaves on a spiral. One turn is twice the frequency, so notes with one name lie on one
// line from the middle, and below on a straight scale they are farther and farther apart.
visual('physics-twelve-twice', (stage) => {
  const LOW = 110, TOP = 36, NAMES = ['A', 'A♯', 'B', 'C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯']; // Hz of the innermost A, and half steps above it
  let at = 12;
  const pitch = (n) => LOW * 2 ** (n / 12), sisters = () => [0, 1, 2, 3].map((k) => at % 12 + 12 * k).filter((n) => n <= TOP);

  const CX = 180, CY = 144, IN = 36, TURN = 26, H = 330, LINE = 302, X = (f) => 14 + f * 0.376;
  const svg = stage.svg(360, H, 'A spiral of notes that grows by one turn for each octave. Below it a straight scale of frequencies from 0 to 880 hertz');
  const place = (n) => { const a = n / 12 * TAU, r = IN + TURN * n / 12; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; };
  const spoke = svg.add('path', { class: 'b bold dashed' });
  let d = '';
  for (let n = 0; n <= TOP; n += 0.5) { const [x, y] = place(n); d += `${n ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`; }
  svg.add('path', { d, class: 'f bold', style: 'stroke-opacity:.6' });
  for (let n = 0; n <= TOP; n++) { const [x, y] = place(n); svg.add('circle', { cx: x, cy: y, r: 2.5, class: 'f solid plain' }); }
  const names = NAMES.map((name, k) => { const a = k / 12 * TAU; return svg.add('text', { x: CX + 136 * Math.sin(a), y: CY - 136 * Math.cos(a) + 5 }, name); });
  const marks = [0, 1, 2, 3].map(() => svg.add('circle', { r: 6, class: 'b solid' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  svg.add('path', { d: `M${X(0)} ${LINE}H352`, class: 'axis' });
  svg.add('path', { d: `M${X(0)} ${LINE - 6}v12`, class: 'axis' });
  const dots = [0, 1, 2, 3].map(() => svg.add('circle', { cy: LINE })), says = [0, 1, 2, 3].map(() => svg.add('text', { y: LINE + 24 }));
  svg.add('text', { x: X(0), y: LINE + 24, class: 'middle' }, '0');
  svg.add('text', { x: 352, y: LINE - 11, class: 'end' }, 'Hz');

  function draw() {
    const same = sisters(), a = at % 12 / 12 * TAU, far = [CX + 114 * Math.sin(a), CY - 114 * Math.cos(a)], [x, y] = place(at);
    svg.set(spoke, { d: `M${CX} ${CY}L${round(far[0], 1)} ${round(far[1], 1)}` });
    names.forEach((t, k) => svg.set(t, { class: `middle ${k === at % 12 ? 'b strong' : NAMES[k].length > 1 ? 'f' : ''}` }));
    marks.forEach((m, k) => { svg.show(m, k < same.length); if (k < same.length) { const [cx, cy] = place(same[k]); svg.set(m, { cx, cy }); } });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    dots.forEach((m, k) => {
      const on = k < same.length, here = same[k] === at;
      for (const e of [m, says[k]]) svg.show(e, on);
      if (!on) return;
      svg.set(m, { cx: X(pitch(same[k])), r: here ? 7 : 5, class: here ? 'e solid' : 'b solid' });
      svg.set(says[k], { x: X(pitch(same[k])), class: here ? 'e strong middle' : 'b middle' }, say(pitch(same[k]), 0));
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `Note **${NAMES[at % 12]}** | [e:${is(pitch(at), 0).replace('= ', '')} Hz]`);
  const set = (n) => { at = limit(Math.round(n), 0, TOP); };
  stage.handle({
    at: () => place(at),
    to: (x, y) => {
      const a = Math.atan2(x - CX, CY - y) / TAU * 12, r = (Math.hypot(x - CX, y - CY) - IN) / TURN * 12;
      // The turn goes on from where it is. Only a finger that clearly left it, by most of the way to the next one, changes to another.
      let n = a + 12 * Math.round((at - a) / 12);
      if (Math.abs(r - n) > 9) n = a + 12 * Math.round((r - a) / 12);
      if (n < -0.5) n = 0;
      if (n > TOP + 0.5) n = TOP;
      set(n);
    },
    axes: [{ label: 'Note, in half steps above the lowest A', min: 0, max: TOP, step: 1, get: () => at, set, say: (n) => `${NAMES[n % 12]}, ${say(pitch(n), 0)} hertz` }],
  });
  const go = (n) => () => { set(n); stage.update(); };
  /** In the film the finger follows the spiral and doesn't cut across it. */
  const walk = (n) => async (film) => { const from = at, way = Math.sign(n - from); for (let k = from + way * 3; (n - k) * way > 0; k += way * 3) await film.move(place(at), place(k), 0.3); await film.move(place(at), place(n), 0.3); };
  const still = () => !stage.held;
  return {
    checks: { once: () => still() && at === 24, twice: () => still() && at === 36, low: () => still() && at === 7 },
    solve: { once: go(24), twice: go(36), low: go(7) }, film: { once: walk(24), twice: walk(36), low: walk(7) },
  };
});
