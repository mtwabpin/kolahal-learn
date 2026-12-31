// Variables: a finger pulls the arrow down along four lines, and two boxes show what is in them after each line.
visual('programming-variable-boxes', (stage) => {
  const W = 360, H = 236, FIRST = 62, ROW = 48, PIN = 24, COLORS = { coins: 'a', gems: 'b' };
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let first = 5, more = 3, at = 1;

  /** The four lines: the box each one fills, what is written after the =, what it works out, and that in words. */
  const LINES = [
    { box: 'coins', code: () => [`${first}`], value: () => first, words: () => `put ${first} in coins` },
    { box: 'gems', code: () => ['coins', ' + 2'], value: (v) => v.coins + 2, words: (v) => `${v.coins} + 2 is ${v.coins + 2}, put it in gems` },
    { box: 'coins', code: () => ['1'], value: () => 1, words: (v) => `put 1 in coins, in place of ${v.coins}` },
    { box: 'coins', code: () => ['coins', ` + ${more}`], value: (v) => v.coins + more, words: (v) => `${v.coins} + ${more} is ${v.coins + more}, put it in coins` },
  ];
  /** What is in the boxes after the first [count] lines. */
  function boxes(count) {
    const v = {};
    for (const line of LINES.slice(0, count)) v[line.box] = line.value(v);
    return v;
  }

  const svg = stage.svg(W, H, 'A program of four lines, and two boxes named coins and gems with the numbers in them');
  const Y = (line) => (line ? FIRST + (line - 1) * ROW : 18);
  svg.add('line', { x1: PIN, x2: PIN, y1: Y(0), y2: Y(4), class: 'axis' });
  const lines = svg.group(), shelf = svg.group();
  const pin = svg.group();
  pin.add('circle', { r: 14, class: 'e halo' });
  pin.add('circle', { r: 8, class: 'e grip' });
  pin.add('path', { d: 'M17 -5L23 0L17 5Z', class: 'e solid' });

  /** A line of code, with the names of boxes in the colors of the boxes. */
  function code(x, y, parts, off) {
    const text = lines.add('text', { x, y, style: `${MONO};opacity:${off ? 0.75 : 1};white-space:pre` });
    for (const part of parts) {
      const span = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      span.textContent = part;
      if (COLORS[part]) { span.setAttribute('class', COLORS[part]); span.style.cssText = 'fill:var(--c);font-weight:600'; }
      text.append(span);
    }
  }
  function draw() {
    lines.clear();
    shelf.clear();
    lines.add('text', { x: 50, y: 23 }, 'Start');
    LINES.forEach((line, i) => {
      const y = Y(i + 1), lit = at === i + 1;
      if (lit) lines.add('rect', { x: 48, y: y - 18, width: 162, height: 36, rx: 8, class: 'e area bold' });
      code(56, y + 5, [line.box, ' = ', ...line.code()], i + 1 > at);
    });
    const now = boxes(at), before = boxes(at - 1);
    ['coins', 'gems'].forEach((name, k) => {
      const y = 32 + k * 108, has = name in now, filled = at > 0 && LINES[at - 1].box === name, c = COLORS[name];
      shelf.add('text', { x: 238, y: y - 8, class: `${c} strong`, style: 'font-family:var(--mono)' }, name);
      shelf.add('rect', { x: 236, y, width: 114, height: 76, rx: 10, class: has ? `${c} area ${filled ? 'heavy' : ''}` : 'grid dashed' });
      if (!has) { shelf.add('text', { x: 293, y: y + 43, class: 'middle' }, 'no box yet'); return; }
      shelf.add('text', { x: 293, y: y + 50, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:34px;font-weight:600' }, now[name]);
      // The number that was there before, crossed out.
      if (filled && name in before) {
        shelf.add('text', { x: 334, y: y + 22, class: 'middle', style: 'stroke:none;font-size:15px' }, before[name]);
        shelf.add('line', { x1: 324, x2: 344, y1: y + 23, y2: y + 11 });
      }
      if (filled) {
        const from = Y(at), to = y + 38;
        shelf.add('path', { d: `M213 ${from}C224 ${from} 218 ${to} 229 ${to}`, class: `${c} bold` });
        shelf.add('path', { d: `M226 ${to - 5}L232 ${to}L226 ${to + 5}`, class: `${c} bold` });
      }
    });
    svg.set(pin.root, { transform: `translate(${PIN} ${Y(at)})` });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [PIN, Y(at)], way: 'upright',
    to: (x, y) => { at = limit(Math.round((y - FIRST) / ROW) + 1, 0, 4); },
    axes: [{ label: 'The line that has run last', min: 0, max: 4, step: 1, get: () => at, set: (v) => { at = v; } }],
  });
  stage.numbers(() => (at ? `Line ${at}: ${LINES[at - 1].words(boxes(at - 1))}` : 'No line has run yet'));
  // A changed program has to run again, from the start.
  stage.stepper({ label: 'Number in line 1', max: 9, get: () => first, set: (v) => { first = v; at = 0; } });
  stage.stepper({ label: 'Number in line 4', max: 9, get: () => more, set: (v) => { more = v; at = 0; } });
  const set = (a, b, line) => () => { [first, more, at] = [a, b, line]; stage.update(); };
  const end = () => (at === 4 ? boxes(4) : {});
  return {
    checks: { gone: () => at === 3, ten: () => end().gems === 10, both: () => end().gems === 6 && end().coins === 6 },
    solve: { gone: set(5, 3, 3), ten: set(8, 3, 4), both: set(4, 5, 4) },
  };
});
