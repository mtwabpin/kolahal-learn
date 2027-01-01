// Is the answer about right? 712 − 385 as ribbons on a scale. Their ends are pulled to the nearest hundred, and what is left tells
// which of two answers can be right.
visual('primary-sums-about-right', (stage) => {
  const A = 712, B = 385, ANSWERS = [['Mira', 473], ['Juan', 327]], LEFT = 14, WIDE = 0.415, SCALE = 210, ROWS = [36, 82, 128], HIGH = 28;
  const X = (v) => LEFT + v * WIDE;
  let a = A, b = B, chosen = -1;
  const ready = () => a === 700 && b === 400;

  const svg = stage.svg(360, 240, 'A ribbon, a second one that is taken away from its end, and what is left, over a scale from 0 to 800');
  for (let v = 0; v <= 800; v += 100) {
    svg.add('line', { x1: X(v), x2: X(v), y1: 24, y2: SCALE, class: 'grid' });
    svg.add('line', { x1: X(v), x2: X(v), y1: SCALE, y2: SCALE + 7, class: 'axis' });
    svg.add('text', { x: X(v), y: SCALE + 23, class: 'middle' }, String(v));
  }
  svg.add('line', { x1: X(0), x2: X(800), y1: SCALE, y2: SCALE, class: 'axis' });
  const bars = ['a', 'c', 'd'].map((c, i) => svg.add('rect', { y: ROWS[i], height: HIGH, rx: 6, class: `${c} area bold` }));
  const drop = svg.add('line', { y1: ROWS[0] + HIGH, y2: ROWS[1], class: 'f dashed' }), fall = svg.add('line', { y1: ROWS[1] + HIGH, y2: ROWS[2], class: 'f dashed' });
  const words = ['a', 'c', 'd'].map((c, i) => svg.add('text', { y: ROWS[i] + 20, class: `${c} strong middle`, style: 'font-size:17px' }));
  const pins = ANSWERS.map(([, v]) => {
    const g = svg.group();
    g.add('path', { d: `M${X(v)} ${SCALE}v-16`, class: 'e bold' });
    return { g, ring: g.add('circle', { cx: X(v), cy: SCALE - 31, r: 19, class: 'e bold' }), text: g.add('text', { x: X(v), y: SCALE - 26, class: 'e strong middle', style: 'stroke:none' }, String(v)) };
  });
  const grips = ['a', 'c'].map((c) => { const g = svg.group(); g.add('circle', { r: 15, class: `${c} halo` }); g.add('circle', { r: 9, class: `${c} grip` }); return g; });
  const ends = () => [[X(a), ROWS[0] + HIGH / 2], [X(a - b), ROWS[1] + HIGH / 2]];
  const shown = (now, exact_) => (now === exact_ ? String(exact_) : now % 100 === 0 ? `about ${now}` : String(now));
  stage.drawn(() => {
    if (!ready()) chosen = -1;
    [[0, a], [a - b, a], [0, a - b]].forEach(([from, to], i) => {
      svg.set(bars[i], { x: X(from), width: (to - from) * WIDE });
      svg.set(words[i], { x: X((from + to) / 2) }, [shown(a, A), shown(b, B), ready() ? 'about 300' : '?'][i]);
    });
    svg.set(drop, { x1: X(a), x2: X(a) });
    svg.set(fall, { x1: X(a - b), x2: X(a - b) });
    ends().forEach(([x, y], i) => svg.set(grips[i].root, { transform: `translate(${round(x, 1)} ${y})` }));
    pins.forEach(({ g, ring, text }, i) => {
      svg.show(g, ready());
      svg.set(ring, { class: `e bold${i === chosen ? ' solid' : ''}`, style: i === chosen ? '' : 'fill:var(--card)' });
      svg.set(text, { class: `${i === chosen ? 'on' : 'e'} strong middle`, style: i === chosen ? 'stroke:none;fill:var(--card)' : 'stroke:none' });
    });
  });
  stage.numbers(() => {
    if (chosen >= 0) return ['473 is **far** from 300.', '327 is **close** to 300.'][chosen];
    return ready() ? '[a:700] − [c:400] = [d:300]' : `[a:${a}] − [c:${b}] = [d:?]`;
  });
  /** A finger finds the hundred when it is near. Keys go one by one. */
  const near = (v) => { const r = Math.round(v), h = Math.round(r / 100) * 100; return Math.abs(r - h) < 7 ? h : r; };
  stage.handle({ at: () => ends()[0], way: 'sideways', to: (x) => { a = limit(near((x - LEFT) / WIDE), 640, 790); },
    axes: [{ label: 'The first number', min: 640, max: 790, step: 1, get: () => a, set: (v) => { a = Math.round(v); } }] });
  stage.handle({ at: () => ends()[1], way: 'sideways', to: (x) => { b = limit(near(a - (x - LEFT) / WIDE), 310, 490); },
    axes: [{ label: 'The number taken away', min: 310, max: 490, step: 1, get: () => b, set: (v) => { b = Math.round(v); } }] });
  const choice = stage.choice({ label: 'Whose answer fits', options: ANSWERS.map(([who, v]) => `${who}: ${v}`), get: () => chosen, set: (i) => { chosen = i; } });
  const show = () => choice.show(ready());
  stage.again.push(show);
  show();
  const set = (p, q, c) => () => { [a, b, chosen] = [p, q, c]; stage.update(); };
  return {
    checks: { first: () => !stage.held && a === 700, second: () => !stage.held && ready(), fits: () => ready() && chosen === 1 },
    solve: { first: set(700, B, -1), second: set(700, 400, -1), fits: set(700, 400, 1) },
  };
});
