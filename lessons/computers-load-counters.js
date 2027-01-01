// An hour of a server: above, a counter of all requests, which starts again at 0 once. Below, how many are inside at each moment. Two readings, and what each of the two numbers tells about the time between them.
visual('computers-load-counters', (stage) => {
  const RUSH = [26, 34], BACK = 46, END = 60;
  let a = 6, b = 16;
  const pace = (t) => (t >= RUSH[0] && t < RUSH[1] ? 100 : 20); // requests in a minute
  /** All requests since the start, or since the restart. */
  const count = (t) => { let n = 0; for (let m = t >= BACK ? BACK : 0; m < t; m++) n += pace(m); return n; };
  /** How many are inside. Invented: two or three, and a lot in the rush. */
  const inside = (t) => (t > RUSH[0] && t < RUSH[1] ? [9, 19, 28, 33, 31, 22, 11][t - RUSH[0] - 1] : 2 + ((t * 7) % 3 === 0 ? 1 : 0));
  const more = () => (a < BACK && b >= BACK ? count(b) : count(b) - count(a)), rate = () => more() / (b - a);
  const W = 360, H = 322, L = 12, R = 348, X = (t) => L + t / END * (R - L), ONE = [66, 176], TWO = [208, 262], Y = (n) => ONE[1] - n / 1300 * (ONE[1] - ONE[0]), Z = (n) => TWO[1] - n / 36 * (TWO[1] - TWO[0]);
  const svg = stage.svg(W, H, 'Two curves over an hour. Above, a counter that climbs and once falls back to 0. Below, the number of requests inside'), back = svg.group();
  const steps = (f, y) => Array.from({ length: END + 1 }, (_, t) => `${t ? 'L' : 'M'}${round(X(t), 1)} ${round(y(f(t)), 1)}`).join('');
  back.add('line', { x1: L, x2: R, y1: ONE[1], y2: ONE[1], class: 'axis' });
  back.add('line', { x1: L, x2: R, y1: TWO[1], y2: TWO[1], class: 'axis' });
  const first = Array.from({ length: BACK }, (_, t) => `${t ? 'L' : 'M'}${round(X(t), 1)} ${round(Y(count(t)), 1)}`).join('') + `L${round(X(BACK), 1)} ${round(Y(count(BACK - 1) + 20), 1)}V${Y(0)}`;
  const shade = back.add('rect', { y: 40, height: 236, class: 'e area plain', style: 'fill-opacity:.12' });
  back.add('path', { d: first + Array.from({ length: END - BACK }, (_, k) => `L${round(X(BACK + k + 1), 1)} ${round(Y(count(BACK + k + 1)), 1)}`).join(''), class: 'a heavy' });
  back.add('path', { d: steps(inside, Z), class: 'd heavy' });
  back.add('text', { x: L, y: 56, class: 'a strong', style: 'stroke:none' }, 'all requests so far');
  back.add('text', { x: L, y: 202, class: 'd strong', style: 'stroke:none' }, 'inside right now');
  back.add('text', { x: R, y: ONE[1] + 16, class: 'end' }, 'restart at 46 min');
  const g = svg.group();
  stage.drawn(() => {
    g.clear();
    svg.set(shade, { x: X(a), width: X(b) - X(a) });
    if (!(a < BACK && b >= BACK)) g.add('line', { x1: X(a), y1: Y(count(a)), x2: X(b), y2: Y(count(b)), class: 'c bold dashed' });
    for (const [t, y1, y2] of [[a, 40, 296], [b, 32, 276]]) {
      // With gaps where a name stands.
      g.add('path', { d: `M${X(t)} ${y1}V${Math.max(y1, 43)}M${X(t)} 61V179M${X(t)} 207V${y2}`, class: 'e bold' });
      g.add('circle', { cx: X(t), cy: Y(count(t)), r: 5, class: 'a dot' });
      g.add('circle', { cx: X(t), cy: Z(inside(t)), r: 5, class: 'd dot' });
    }
    for (const [t, y] of [[a, 302], [b, 18]]) { g.add('circle', { cx: X(t), cy: y, r: 14, class: 'e halo' }); g.add('circle', { cx: X(t), cy: y, r: 8, class: 'e grip' }); }
    g.add('text', { x: X(a) + (a > 30 ? -21 : 21), y: 307, class: `strong e${a > 30 ? ' end' : ''}`, style: 'stroke:none' }, `first reading, ${a} min`);
    const left = b > 30;
    g.add('text', { x: X(b) + (left ? -21 : 21), y: 23, class: `strong e${left ? ' end' : ''}`, style: 'stroke:none' }, `second reading, ${b} min`);
  });
  const setA = (v) => { a = limit(Math.round(v), 0, 42); b = Math.max(b, a + 2); }, setB = (v) => { b = limit(Math.round(v), 2, END); a = Math.min(a, b - 2); }, at = (x) => (x - L) / (R - L) * END;
  stage.handle({ at: () => [X(a), 302], way: 'sideways', to: (x) => setA(at(x)), axes: [{ label: 'First reading', min: 0, max: 42, step: 1, get: () => a, set: setA, say: (v) => `${v} min` }] });
  stage.handle({ at: () => [X(b), 18], way: 'sideways', to: (x) => setB(at(x)), axes: [{ label: 'Second reading', min: 2, max: END, step: 1, get: () => b, set: setB, say: (v) => `${v} min` }] });
  stage.numbers(() => {
    const over = a < BACK && b >= BACK;
    return `[a:counter]: ${count(a)}, then ${count(b)}${over ? '. It [c:began again at 0]' : `: **${say(rate(), 0)} a minute**`} | [d:inside]: ${inside(a)}, then ${inside(b)}`;
  });
  const put = (x, y) => () => { [a, b] = [x, y]; stage.update(); }, rest = () => !stage.held;
  return {
    checks: { steep: () => rest() && Math.abs(rate() - 100) < 0.5, around: () => rest() && a <= RUSH[0] && b >= RUSH[1] && b < BACK, restart: () => rest() && a < BACK && b >= BACK && count(b) < count(a) },
    solve: { steep: put(28, 32), around: put(20, 40), restart: put(36, 54) },
  };
});
