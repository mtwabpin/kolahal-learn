// The pigeonhole principle: people in a square room try to keep 3 m apart. Four can, five can't, and four equal fields show why:
// one of the fields always has two people, and nobody in one field is further from another than its diagonal.
visual('math-logic-room-of-five', (stage) => {
  const SIDE = 4, WANT = 3, M = 66, LEFT = 48, TOP = 10, CLOSE = 0.78; // meters, and units for each
  const people = [[0.7, 0.8], [2.9, 0.5], [3.3, 2.7], [1.1, 3.2], [2, 1.9]];
  let count = 4, fields = false, crowded = new Set(); // crowded: the fields that had two at some time since the fields were switched on
  const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]), here = () => people.slice(0, count);
  /** The two who are nearest to each other. */
  function nearest() {
    let best = [0, 1];
    here().forEach((p, i) => here().slice(i + 1).forEach((q, k) => { if (apart(p, q) < apart(people[best[0]], people[best[1]])) best = [i, i + 1 + k]; }));
    return best;
  }
  const least = () => { const [i, k] = nearest(); return apart(people[i], people[k]); };
  // Someone on a line is counted for one of the fields it touches.
  const field = ([x, y]) => (y < SIDE / 2 ? 0 : 2) + (x < SIDE / 2 ? 0 : 1), inField = (f) => here().filter((p) => field(p) === f).length;
  function move(i, x, y) {
    const to = [x, y].map((v) => limit(snap(v, 0.05), 0, SIDE));
    if (people.every((p, k) => k === i || k >= count || apart(p, to) >= CLOSE)) people[i] = to;
  }
  function setCount(n) {
    if (n === 5 && count === 4) {
      // The fifth comes in where there is most room.
      let far = -1;
      for (let x = 0; x <= SIDE; x += 0.5) for (let y = 0; y <= SIDE; y += 0.5) { const d = Math.min(...here().map((p) => apart(p, [x, y]))) - Math.hypot(x - 2.5, y - 1.5) * 0.1; if (d > far) { far = d; people[4] = [x, y]; } }
      if (far > 2) people[4][0] += people[4][0] > 2 ? -0.7 : 0.7; // not at the best place at once
    }
    count = n;
    crowded.clear();
  }
  function setFields(on) { fields = on; crowded.clear(); }

  const svg = stage.svg(360, 286, 'A square room from above, with people in it, and a line between the two who are nearest to each other');
  const X = (x) => LEFT + x * M, Y = (y) => TOP + y * M, WIDE = SIDE * M;
  const clip = svg.add('clipPath', { id: 'five-room' });
  clip.append(svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: WIDE }));
  const squares = [0, 1, 2, 3].map((f) => svg.add('rect', { x: X(f % 2 * 2), y: Y(f > 1 ? 2 : 0), width: WIDE / 2, height: WIDE / 2 }));
  const inside = svg.group({ 'clip-path': 'url(#five-room)' }), rounds = people.map(() => inside.add('circle', { r: WANT / 2 * M, class: 'a area' }));
  const cross = svg.add('path', { d: `M${X(2)} ${TOP}v${WIDE}M${LEFT} ${Y(2)}h${WIDE}`, class: 'b bold' });
  svg.add('rect', { x: LEFT, y: TOP, width: WIDE, height: WIDE, class: 'f heavy' });
  const line = svg.add('line'), dots = people.map(() => { const g = svg.group(); g.add('circle', { r: 14, class: 'a halo' }); g.add('circle', { r: 8, class: 'a grip' }); return g; });
  const long = svg.add('text', { class: 'strong middle' });
  const counts = [0, 1, 2, 3].map((f) => svg.add('text', { x: f % 2 ? 336 : 24, y: Y(f > 1 ? 3 : 1) + 6, class: 'strong middle', style: 'font-size:20px' }));
  stage.drawn(() => {
    const [i, k] = nearest(), [p, q] = [people[i], people[k]], d = least(), c = d >= WANT ? 'd' : 'c';
    if (fields) for (const f of [0, 1, 2, 3]) if (inField(f) > 1) crowded.add(f);
    squares.forEach((s, f) => { svg.show(s, fields && inField(f) > 1); svg.set(s, { class: 'c area plain' }); });
    svg.show(cross, fields);
    counts.forEach((t, f) => { svg.show(t, fields); svg.set(t, { class: `${inField(f) > 1 ? 'c' : 'b'} strong middle` }, inField(f)); });
    rounds.forEach((r, n) => { svg.show(r, n < count && !fields); svg.set(r, { cx: X(people[n][0]), cy: Y(people[n][1]) }); });
    dots.forEach((g, n) => { svg.show(g, n < count); svg.set(g.root, { transform: `translate(${X(people[n][0])} ${Y(people[n][1])})` }); });
    svg.set(line, { x1: X(p[0]), y1: Y(p[1]), x2: X(q[0]), y2: Y(q[1]), class: `${c} heavy` });
    // The length stands beside the middle of the line, on the side that has more room.
    const [mx, my] = [(X(p[0]) + X(q[0])) / 2, (Y(p[1]) + Y(q[1])) / 2], flat = Math.abs(p[1] - q[1]) < Math.abs(p[0] - q[0]);
    svg.show(long, d > 1.6); // else it would lie on them
    svg.set(long, { x: flat ? mx : mx + (mx > 180 ? -36 : 36), y: flat ? my + (my < 60 ? 24 : -12) : my + 5, class: `${c} strong middle` }, `${is(d).replace('= ', '')} m`);
  });
  stage.numbers(() => (least() >= WANT ? '[d:Everyone has 3 m to the next]' : `[c:The nearest two: ${is(least()).replace('= ', '')} m]`) + (fields ? '' : ' | circles: 1.5 m around each'));
  const handles = people.map((p, i) => stage.handle({
    at: () => [X(people[i][0]), Y(people[i][1])], to: (x, y) => move(i, (x - LEFT) / M, (y - TOP) / M),
    axes: ['sideways', 'up and down'].map((way, n) => ({
      label: `Person ${i + 1}, ${way}`, min: 0, max: SIDE, step: 0.05, get: () => people[i][n], say: (v) => `${say(v)} m`,
      set: (v) => (n ? move(i, people[i][0], v) : move(i, v, people[i][1])),
    })),
  }));
  const show = () => handles[4].show(count > 4);
  stage.again.push(show);
  show();
  stage.choice({ label: 'How many people', options: ['4 people', '5 people'], get: () => count - 4, set: (i) => setCount(i + 4) });
  stage.choice({ label: 'What is drawn in the room', options: ['Distances', 'Four fields'], get: () => (fields ? 1 : 0), set: (i) => { if (fields !== (i === 1)) setFields(i === 1); } });
  const CORNERS = [[0, 0], [4, 0], [4, 4], [0, 4]];
  const put = (n, list) => { count = n; list.forEach((p, i) => { people[i] = [...p]; }); };
  return {
    checks: { four: () => count === 4 && least() >= WANT, five: () => count === 5 && least() >= 2.65, fields: () => count === 5 && fields && [...crowded].some((f) => inField(f) < 2) },
    solve: {
      four: () => { put(4, CORNERS); stage.update(); },
      five: () => { put(5, [...CORNERS, [2, 2]]); stage.update(); },
      fields: () => { setFields(true); stage.update(); people[4] = [2.4, 1.6]; stage.update(); },
    },
    film: { fields: async (film) => { await film.press('Four fields'); await film.wait(0.6); await film.set(4, [2.4, 1.6]); } },
  };
});
