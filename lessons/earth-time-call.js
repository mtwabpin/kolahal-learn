// A call around the world: four towns, each with its own day. They lie under each other so that one line is the same moment everywhere, and a finger pulls that line.
visual('earth-time-call', (stage) => {
  const W = 360, H = 318, LEFT = 14, HOUR = 13.8, TOP = 34, ROW = 65, BAND = 26, FROM = 7, TO = 22;
  let now = 8, summer = false; // now: hours of UTC, from 0 to 24
  const TOWNS = [{ name: 'Lima', off: () => -5 }, { name: 'Berlin', off: () => (summer ? 2 : 1) }, { name: 'Delhi', off: () => 5.5 }, { name: 'Tokyo', off: () => 9 }];
  const X = (h) => LEFT + h * HOUR, Y = (i) => TOP + i * ROW;
  const clock = (h) => { const m = Math.round((((h % 24) + 24) % 24) * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  const utc = (h) => `UTC${h < 0 ? '−' : '+'}${Math.floor(Math.abs(h))}${h % 1 ? ':30' : ''}`;
  const local = (i) => now + TOWNS[i].off(), awake = (i) => { const h = ((local(i) % 24) + 24) % 24; return h >= FROM && h <= TO; };
  const ALL = TOWNS.map((_, i) => i), together = () => ALL.every(awake);

  const svg = stage.svg(W, H, 'The days of Lima, Berlin, Delhi and Tokyo under each other, with a line through the same moment in all of them');
  const bands = svg.group(), line = svg.add('path', { class: 'e bold' }), words = svg.group(); // the line goes behind the words
  const rows = TOWNS.map((t, i) => {
    const g = bands, y = Y(i);
    words.add('text', { x: LEFT, y: y - 8, class: 'strong' }, t.name);
    const off = words.add('text', { x: LEFT + 62, y: y - 8 }), time = words.add('text', { x: W - LEFT, y: y - 8, class: 'strong end' });
    g.add('rect', { x: LEFT, y, width: 24 * HOUR, height: BAND, rx: 6, class: 'plain', style: 'fill:var(--text);fill-opacity:.22' });
    const day = g.add('path', { class: 'b area plain', style: 'fill-opacity:.5' }), marks = g.add('path', { style: 'stroke:var(--text);stroke-opacity:.5' });
    const hours = [0, 6, 12, 18].map(() => words.add('text', { y: y + 18, class: 'middle', style: 'stroke:none;fill:var(--text)' }));
    return { off, time, day, marks, hours };
  });
  const grip = svg.group();
  grip.add('circle', { r: 15, class: 'e halo' });
  grip.add('circle', { r: 10, class: 'e grip' });

  function draw() {
    rows.forEach((r, i) => {
      const o = TOWNS[i].off(), y = Y(i), h = local(i);
      svg.set(r.off, {}, utc(o));
      svg.set(r.time, { class: `${awake(i) ? 'e ' : ''}strong end` }, `${clock(h)}${h < 0 ? ', the day before' : h >= 24 ? ', the next day' : ''}`);
      // The waking hours of yesterday, today and tomorrow, as far as they lie in this band.
      svg.set(r.day, { d: [-24, 0, 24].map((d) => [limit(d + FROM - o, 0, 24), limit(d + TO - o, 0, 24)]).filter(([a, b]) => b > a).map(([a, b]) => `M${round(X(a), 1)} ${y}H${round(X(b), 1)}V${y + BAND}H${round(X(a), 1)}Z`).join('') });
      let d = '';
      [0, 6, 12, 18].forEach((m, k) => {
        const u = (((m - o) % 24) + 24) % 24;
        d += `M${round(X(u), 1)} ${y + BAND}v5`;
        svg.show(r.hours[k], u > 0.4 && u < 23.4);
        svg.set(r.hours[k], { x: X(u) }, m);
      });
      svg.set(r.marks, { d });
    });
    svg.set(line, { d: `M${X(now)} ${TOP - 4}V${H - 24}`, class: together() ? 'd heavy' : 'e bold' });
    svg.set(grip.root, { transform: `translate(${X(now)} ${H - 18})` });
  }
  stage.drawn(draw);
  stage.numbers(() => `UTC ${now === 24 ? '24:00' : clock(now)} | ${together() ? '[d:Everybody is awake]' : `Awake: ${ALL.filter(awake).length} of 4`}`);
  stage.handle({
    at: () => [X(now), H - 18], to: (x) => { now = limit(snap((x - LEFT) / HOUR, 0.5), 0, 24); }, way: 'sideways',
    axes: [{ label: 'The moment of the call', min: 0, max: 24, step: 0.5, get: () => now, set: (v) => { now = v; }, say: () => TOWNS.map((t, i) => `${t.name} ${clock(local(i))}`).join(', ') }],
  });
  stage.choice({ label: 'The time of year', options: ['Winter in Berlin', 'Summer in Berlin'], get: () => (summer ? 1 : 0), set: (i) => { summer = i === 1; } });
  const go = (n, s) => () => { [now, summer] = [n, s]; stage.update(); };
  return {
    checks: { all: together, delhi: () => now === 14.5, summer: () => summer && now === 13 },
    solve: { all: go(12.5, false), delhi: go(14.5, false), summer: go(13, true) },
  };
});
