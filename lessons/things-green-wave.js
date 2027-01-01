// Four traffic lights on a street, as a planner draws them: the time to the right, the street upward. A finger shifts when each light turns green.
visual('things-green-wave', (stage) => {
  const CYCLE = 60, GREEN = 30, APART = 200, START = [2, 10, 18], END = 120; // s, s, m, when the three cars set off, how much time is drawn
  const shift = [0, 0, 0, 0]; // when each light turns green, in s
  let kmh = 50, down = 0, now = 34;
  const phase = (i, t) => (((t - shift[i]) % CYCLE) + CYCLE) % CYCLE;
  /** The way of a car through all lights: when it comes to each and when it goes on. */
  function trip(first) {
    const order = down ? [3, 2, 1, 0] : [0, 1, 2, 3], stops = [];
    let t = (down ? shift[3] : 0) + first, waited = 0;
    order.forEach((i, k) => {
      if (k) t += APART / (kmh / 3.6);
      const p = phase(i, t), wait = k && p >= GREEN ? CYCLE - p : 0;
      stops.push({ i, come: t, go: t + wait });
      waited += wait;
      t += wait;
    });
    return { stops, waited };
  }
  const waits = () => START.map((s) => trip(s).waited);

  const W = 360, H = 316, LEFT = 68, S = 2.35, X = (t) => LEFT + t * S, Y = (i) => 264 - i * 72, BAR = 7;
  const svg = stage.svg(W, H, 'Time to the right and a street with four lights upward: when each light is green, and the lines of three cars');
  const cut = svg.add('clipPath', { id: 'wave-time' });
  cut.append(svg.add('rect', { x: LEFT, y: 10, width: END * S, height: 286 }));
  svg.add('path', { d: 'M22 20V290', class: 'f', style: 'stroke-width:26;stroke-opacity:.18;stroke-linecap:butt' });
  const inside = svg.group({ 'clip-path': 'url(#wave-time)' });
  const strips = [0, 1, 2, 3].map((i) => { inside.add('rect', { x: LEFT, y: Y(i) - BAR / 2, width: END * S, height: BAR, class: 'c solid plain' }); return inside.add('path', { class: 'd', style: 'stroke-width:11;stroke-linecap:butt' }); });
  const line = inside.add('path', { class: 'f dashed' });
  const lines = START.map(() => inside.add('path', { class: 'a bold' })), stands = START.map(() => inside.add('path', { class: 'b', style: 'stroke-width:5;stroke-linecap:butt' }));
  for (let t = 0; t <= END; t += 30) svg.add('text', { x: X(t) - (t === END ? 6 : 0), y: 312, class: t === END ? 'end' : 'middle' }, t === END ? '120 s' : t);
  svg.add('path', { d: `M${LEFT} 296H${X(END)}`, class: 'axis' });
  const lamps = [0, 1, 2, 3].map((i) => svg.add('circle', { cx: 43, cy: Y(i), r: 6.5, class: 'dot' }));
  const dots = START.map(() => svg.add('rect', { x: 17, width: 10, height: 15, rx: 3, class: 'a solid plain' }));
  const grips = [1, 2, 3].map((i) => ({ halo: svg.add('circle', { cy: Y(i), r: 14, class: 'd halo' }), grip: svg.add('circle', { cy: Y(i), r: 8, class: 'd grip' }) }));

  function draw() {
    strips.forEach((s, i) => svg.set(s, { d: [-1, 0, 1, 2].map((k) => `M${X(shift[i] + k * CYCLE)} ${Y(i)}h${GREEN * S}`).join('') }));
    grips.forEach((g, k) => { for (const e of [g.halo, g.grip]) svg.set(e, { cx: X(shift[k + 1]) }); });
    const way = down ? 1 : -1, pace = 72 / APART * kmh / 3.6; // units of the street in a second
    START.forEach((s, k) => {
      const { stops } = trip(s), a = stops[0], z = stops[3];
      let d = `M${round(X(a.go - 14 / pace), 1)} ${Y(a.i) - way * 14}L${round(X(a.go), 1)} ${Y(a.i)}`, w = '', y = null;
      for (const p of stops.slice(1)) { d += `L${round(X(p.come), 1)} ${Y(p.i)}`; if (p.go > p.come) { d += `M${round(X(p.go), 1)} ${Y(p.i)}`; w += `M${round(X(p.come), 1)} ${Y(p.i)}H${round(X(p.go), 1)}`; } }
      d += `L${round(X(z.go + 14 / pace), 1)} ${Y(z.i) + way * 14}`;
      svg.set(lines[k], { d });
      svg.set(stands[k], { d: w });
      // Where the car is at the moment of the dashed line.
      for (let j = 0; j < 4; j++) {
        const p = stops[j], q = stops[j + 1];
        if (now < p.come) break;
        y = now <= p.go ? Y(p.i) : q && now < q.come ? Y(p.i) + (Y(q.i) - Y(p.i)) * (now - p.go) / (q.come - p.go) : q ? Y(q.i) : null;
        if (!q && now > p.go) y = Y(p.i) + way * (now - p.go) * pace;
      }
      if (now < a.come) y = Y(a.i) - way * (a.come - now) * pace;
      svg.show(dots[k], y !== null && y > 26 && y < 284);
      svg.set(dots[k], { y: (y ?? 0) - 7.5 });
    });
    lamps.forEach((l, i) => svg.set(l, { class: `${phase(i, now) < GREEN ? 'd' : 'c'} dot` }));
    svg.set(line, { d: `M${X(now)} 12V294` });
  }
  // The dashed line goes once through the two minutes after each change, twelve times as fast as in life.
  const clock = stage.motion((s) => { now += s * 12; if (now >= END) { now = 34; clock.rest(); } draw(); });
  const again = () => { if (!stage.calm) { now = 0; clock.go(); } };
  if (!stage.calm) now = 0;
  stage.drawn(draw);
  stage.numbers(() => { const w = waits(), all = w.reduce((a, b) => a + b, 0); return all ? `[b:at red: ${say(all / 3, 0)} s for each car]` : 'nobody waits'; });
  [1, 2, 3].forEach((i) => {
    const set = (t) => { shift[i] = limit(Math.round(t), 0, CYCLE - 1); again(); };
    stage.handle({
      at: () => [X(shift[i]), Y(i)], way: 'sideways', to: (x) => set((x - LEFT) / S),
      axes: [{ label: `When light ${i + 1} turns green`, min: 0, max: CYCLE - 1, step: 1, get: () => shift[i], set, say: (t) => `after ${t} s` }],
    });
  });
  stage.slider({ label: 'Speed of the cars', color: 'a', min: 30, max: 100, step: 10, get: () => kmh, set: (v) => { kmh = v; again(); }, say: (v) => `${v} km/h` });
  stage.choice({ label: 'Which way the cars go', options: ['Up the street', 'Down the street'], get: () => down, set: (i) => { down = i; again(); } });
  const good = () => { const keep = [kmh, down]; [kmh, down] = [50, 0]; const w = waits().every((v) => v === 0); [kmh, down] = keep; return w; };
  const put = (v, d) => () => { [shift[1], shift[2], shift[3]] = [10, 24, 38]; kmh = v; down = d; stage.update(); };
  return {
    checks: { wave: () => good() && kmh === 50 && !down, fast: () => good() && !down && kmh > 50 && waits()[0] > 0, back: () => good() && down === 1 && kmh === 50 && waits().some((v) => v > 0) },
    solve: { wave: put(50, 0), fast: put(90, 0), back: put(50, 1) },
  };
});
