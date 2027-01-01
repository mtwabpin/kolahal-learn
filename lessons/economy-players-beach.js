// Hotelling's beach: 20 people lie on 200 m of beach, and each goes to the nearer of two stalls. Pull the stalls. An arrow at a stall says where it would have
// more people, as long as the other one stays: where neither has an arrow, nobody wants to move alone.
visual('economy-players-beach', (stage) => {
  const PEOPLE = 20, LEFT = 20, UNIT = 16, LYING = 138, ROWS = [84, 196];
  const at = [3, 14], X = (v) => LEFT + v * UNIT; // places in tens of meters
  const people = Array.from({ length: PEOPLE }, (_, i) => i + 0.5);
  /** How many people a stall at [a] has when the other is at [b]. Who is as far from both goes to either half of the time. */
  const visits = (a, b) => people.reduce((n, p) => n + (Math.abs(p - a) < Math.abs(p - b) ? 1 : Math.abs(p - a) === Math.abs(p - b) ? 0.5 : 0), 0);
  const places = Array.from({ length: PEOPLE + 1 }, (_, i) => i);
  /** Where the stall would have the most: its own place if none is better. */
  const best = (a, b) => places.reduce((c, q) => (visits(q, b) > visits(c, b) ? q : c), a);
  const walk = (a, b) => people.reduce((s, p) => s + Math.min(Math.abs(p - a), Math.abs(p - b)), 0) / PEOPLE * 10;
  const least = Math.min(...places.flatMap((a) => places.map((b) => walk(a, b))));

  const svg = stage.svg(360, 244, 'A beach with twenty people and two stalls, and lines from each person to the nearer stall');
  svg.add('path', { d: 'M0 20q10 -8 20 0t20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0 20 0V0H0Z', class: 'a area plain', style: 'fill-opacity:.35' });
  svg.add('rect', { x: 0, y: 30, width: 360, height: 198, rx: 16, class: 'b area plain', style: 'fill-opacity:.1' });
  const ways = svg.group(), crowd = svg.group(), stalls = svg.group();
  const COLORS = ['a', 'c'];

  function draw() {
    for (const g of [ways, crowd, stalls]) g.clear();
    for (const p of people) {
      const d = at.map((s) => Math.abs(p - s)), to = d[0] < d[1] ? 0 : d[1] < d[0] ? 1 : null, color = to === null ? 'f' : COLORS[to];
      for (const k of to === null ? [0, 1] : [to]) {
        const y = ROWS[k] + (k ? -14 : 14);
        ways.add('path', { d: `M${X(p)} ${LYING + (k ? 12 : -12)}Q${X(p)} ${(y + LYING) / 2} ${X(at[k])} ${y}`, class: color, style: 'stroke-opacity:.45' });
      }
      // A person on a towel, seen from above.
      crowd.add('rect', { x: X(p) - 5.5, y: LYING - 12, width: 11, height: 24, rx: 3, class: `${color} area`, style: 'fill-opacity:.45' });
      crowd.add('circle', { cx: X(p), cy: LYING - 6.5, r: 3, class: `${color} solid` });
      crowd.add('line', { x1: X(p), x2: X(p), y1: LYING - 2, y2: LYING + 7, class: `${color} bold` });
    }
    at.forEach((s, k) => {
      const x = X(s), y = ROWS[k], color = COLORS[k], go = best(s, at[1 - k]), up = k ? 1 : -1;
      // The stall: a roof in stripes over the grip.
      for (let i = 0; i < 4; i++) stalls.add('path', { d: `M${x - 20 + i * 10} ${y + up * 16 + (k ? 0 : -6)}h10v8q-5 5 -10 0Z`, class: `${color} ${i % 2 ? 'solid' : ''}`, style: i % 2 ? '' : 'fill:var(--card)' });
      stalls.add('circle', { cx: x, cy: y, r: 14, class: `${color} halo` });
      stalls.add('circle', { cx: x, cy: y, r: 8, class: `${color} grip` });
      if (go !== s) stalls.arrow(`${color} heavy`).to(x + Math.sign(go - s) * 20, y, x + Math.sign(go - s) * 46, y, 13);
      const end = s > 11;
      stalls.add('text', { x: x + (end ? -26 : 26) , y: y + up * 24 + (k ? 4 : -2), class: `${color} strong ${end ? 'end' : ''}` }, `${k ? 'the other' : 'you'}: ${say(visits(s, at[1 - k]), 1)}`);
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `[a:You] at ${at[0] * 10} m | [c:the other] at ${at[1] * 10} m | way on average ${is(walk(...at), 0).replace('= ', '')} m`);
  at.forEach((_, k) => {
    const set = (v) => { at[k] = limit(Math.round(v), 0, PEOPLE); };
    stage.handle({
      at: () => [X(at[k]), ROWS[k]], way: 'sideways', to: (x) => set((x - LEFT) / UNIT),
      axes: [{ label: k ? 'The other stall' : 'Your stall', min: 0, max: PEOPLE, step: 1, get: () => at[k], set, say: (v) => `${v * 10} m` }],
    });
  });
  const go = (a, b) => () => { [at[0], at[1]] = [a, b]; stage.update(); };
  return {
    checks: { more: () => at[1] === 14 && at[0] === 13, rest: () => at.every((s, k) => best(s, at[1 - k]) === s), walk: () => walk(...at) < least + 1e-9 },
    solve: { more: go(13, 14), rest: go(10, 10), walk: go(5, 15) },
  };
});
