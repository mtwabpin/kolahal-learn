// An amount after a change is known. A ruler of percent is stretched until the known amount lies at its own percent: then 100% shows the start.
visual('math-percent-find-start', (stage) => {
  const X = 24, UNIT = 1.3, MOST = 240, LEAST = 40, BAR = 48, HIGH = 36, RULER = 116, DEEP = 40, KNOB = 184;
  const CASES = [{ end: 180, by: 20, start: 90 }, { end: 120, by: -40, start: 130 }, { end: 80, by: 60, start: 100 }];
  let now = 0, starts = CASES.map((c) => c.start);
  const of = () => CASES[now], mark = () => 100 + of().by, start = () => starts[now], then = () => start() * mark() / 100, fits = () => Math.abs(then() - of().end) < 0.01;
  const at = (v) => X + v * UNIT, signed = (p) => `${p > 0 ? '+' : '−'}${Math.abs(p)}%`, INK = 'fill:var(--text)';

  const svg = stage.svg(360, 222, 'A bar for the known amount, and under it a ruler of percent that can be stretched');
  svg.add('line', { x1: X, x2: at(MOST), y1: 36, y2: 36, class: 'axis' });
  for (let v = 0; v <= MOST; v += 10) {
    svg.add('line', { x1: at(v), x2: at(v), y1: 36, y2: v % 40 ? 32 : 28, class: 'axis' });
    if (v % 40 === 0) svg.add('text', { x: at(v), y: 20, class: 'middle' }, v);
  }
  const bar = svg.add('rect', { x: X, y: BAR, height: HIGH, rx: 2, class: 'b area bold' }), name = svg.add('text', { x: X + 8, y: BAR + HIGH / 2 + 5, class: 'b strong' });
  const end = svg.add('line', { y1: BAR + HIGH, y2: RULER + DEEP, class: 'b dashed bold' });
  const ruler = svg.group(), stem = svg.add('line', { y1: RULER, y2: KNOB, class: 'e bold' }), grip = svg.group(), value = svg.add('text', { y: KNOB + 32, class: 'e strong middle' });
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const one = start() / 100, last = Math.min(MOST, 200 * one), color = fits() ? 'd' : 'e';
    svg.set(bar, { width: of().end * UNIT });
    svg.set(name, {}, of().end < 100 ? `${of().end}` : `${of().end} after ${signed(of().by)}`);
    svg.set(end, { x1: at(of().end), x2: at(of().end) });
    ruler.clear();
    ruler.add('rect', { x: X, y: RULER, width: at(last) - X, height: DEEP, rx: 2, class: `${color} area` });
    for (let p = 0; p * one <= last + 1e-9; p += 10) ruler.add('line', { x1: at(p * one), x2: at(p * one), y1: RULER, y2: RULER + (p % 50 ? 7 : 13), class: color });
    // The percent that the known amount has. The other names keep away from its mark, and 100% stands on the far side of its own.
    const m = at(mark() * one), rise = of().by > 0;
    for (const p of [0, 50, 100, 150]) {
      const x = at(p * one);
      if (p === 0 && start() < 60) continue;
      if (p % 100 && (start() < 80 || Math.abs(x - m) < 20 || x + 18 > at(last))) continue;
      ruler.add('text', { x: p === 100 ? x + (rise ? -5 : 5) : p ? x : X + 4, y: RULER + 31, class: p === 100 ? (rise ? 'end' : '') : p ? 'middle' : '', style: INK }, `${p}%`);
    }
    if (m <= at(MOST) + 1) {
      ruler.add('line', { x1: m, x2: m, y1: RULER - 4, y2: RULER + DEEP, class: `${fits() ? 'd' : 'c'} heavy` });
      ruler.add('text', { x: Math.min(m, 334), y: RULER - 11, class: `${fits() ? 'd' : 'c'} strong middle` }, `${mark()}%`);
    }
    svg.set(stem, { x1: at(start()), x2: at(start()), class: `${color} bold` });
    svg.set(grip.root, { transform: `translate(${at(start())} ${KNOB})` });
    svg.set(value, { x: limit(at(start()), 60, 300), class: `${color} strong middle` }, fits() ? `start: ${say(start())}` : `start: ${say(start())}?`);
  });
  stage.numbers(() => `[e:${say(start())}] · ${say(mark() / 100, 2)} = ${fits() ? `**${say(then())}**` : `${say(then())}, not ${of().end}`}${fits() ? ` | ${of().end} ÷ ${say(mark() / 100, 2)} = [e:${say(start())}]` : ''}`);
  const set = (v) => { starts[now] = limit(snap(v, 5), LEAST, MOST); };
  stage.handle({ at: () => [at(start()), KNOB], to: (x) => set((x - X) / UNIT), way: 'sideways', axes: [{ label: 'Where 100% is: the start', min: LEAST, max: MOST, step: 5, get: start, set }] });
  stage.choice({ label: 'The change', options: CASES.map((c) => `${c.end} after ${signed(c.by)}`), get: () => now, set: (v) => { now = v; } });
  const done = (i) => () => !stage.held && now === i && fits(), go = (i) => () => { now = i; starts[i] = CASES[i].end / (1 + CASES[i].by / 100); starts[i] = Math.round(starts[i]); stage.update(); };
  return { checks: { rise: done(0), fall: done(1), large: done(2) }, solve: { rise: go(0), fall: go(1), large: go(2) } };
});
