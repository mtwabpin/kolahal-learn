// A rectangle cut at the tens: its corner is pulled, and each full ten of a row comes off as a part of its own. Under it, the written lines.
visual('primary-multiply-at-tens', (stage) => {
  const U = 11, GAP = 5, X = 34, Y = 40, WIDE = 27, HIGH = 7;
  let rows = 3, wide = 12;
  const svg = stage.svg(360, 262, 'A field of squares, with its full tens in one color and the rest in another');
  const tens = () => Math.floor(wide / 10), ones = () => wide % 10;
  /** The left edge of column c: after each ten there is a gap. */
  const x = (c) => X + c * U + Math.floor(c / 10) * GAP, end = () => x(wide - 1) + U;
  const parts = Array.from({ length: 3 }, () => [svg.add('rect', { y: Y, rx: 2 }), svg.add('path', { style: 'stroke:var(--card);stroke-width:1' })]);
  const big = { style: 'font-size:20px' };
  const down = svg.add('text', { x: 16, class: 'strong middle', ...big }), ten = svg.add('text', { y: Y - 12, class: 'a strong middle', ...big }), one = svg.add('text', { y: Y - 12, class: 'b strong middle', ...big });
  // The written lines, digit under digit.
  const LINES = [162, 190, 226], COLS = { rows: 96, times: 116, tens: 150, is: 178, h: 206, t: 222, o: 238 };
  const row = (i, color) => Object.fromEntries(Object.entries(COLS).map(([k, left]) => [k, svg.add('text', { x: k === 'tens' ? left + 9 : left, y: LINES[i], class: `${color} strong ${k === 'tens' ? 'end' : 'middle'}`, ...big })]));
  const first = row(0, 'a'), second = row(1, 'b'), sum = row(2, '');
  svg.add('path', { d: 'M86 201H248', class: 'axis' });
  const write = (line, n) => {
    const all = rows * n, digits = [Math.floor(all / 100), Math.floor(all / 10) % 10, all % 10];
    svg.set(line.rows, {}, rows); svg.set(line.times, {}, '×'); svg.set(line.tens, {}, n); svg.set(line.is, {}, '=');
    svg.set(line.h, {}, digits[0] || ''); svg.set(line.t, {}, all > 9 ? digits[1] : ''); svg.set(line.o, {}, digits[2]);
  };
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 9, class: 'e grip' });
  stage.drawn(() => {
    parts.forEach(([face, lines], i) => {
      const from = i * 10, n = limit(wide - from, 0, 10);
      svg.show(face, n > 0);
      svg.show(lines, n > 0);
      if (!n) return;
      svg.set(face, { x: x(from), width: n * U, height: rows * U, class: `${n === 10 ? 'a' : 'b'} area`, style: 'fill-opacity:.5' });
      let d = '';
      for (let c = 1; c < n; c++) d += `M${x(from + c)} ${Y + 1}V${Y + rows * U - 1}`;
      for (let r = 1; r < rows; r++) d += `M${x(from) + 1} ${Y + r * U}H${x(from) + n * U - 1}`;
      svg.set(lines, { d });
    });
    svg.set(down, { y: Y + rows * U / 2 + 7 }, rows);
    svg.set(ten, { x: (X + x(tens() * 10 - 1) + U) / 2 }, tens() * 10);
    svg.show(one, ones() > 0);
    svg.set(one, { x: (x(tens() * 10) + end()) / 2 }, ones());
    write(first, tens() * 10);
    write(second, ones());
    write(sum, wide);
    svg.set(grip.root, { transform: `translate(${end()} ${Y + rows * U})` });
  });
  // The gaps between the tens count as half a square on each side.
  const column = (px) => { let c = 11; while (c < WIDE && x(c) + U / 2 < px) c++; return c; };
  const setWide = (v) => { wide = limit(Math.round(v), 11, WIDE); }, setRows = (v) => { rows = limit(Math.round(v), 2, HIGH); };
  stage.handle({
    at: () => [end(), Y + rows * U], to: (px, py) => { setWide(column(px)); setRows((py - Y) / U); },
    axes: [{ label: 'Squares in a row', min: 11, max: WIDE, step: 1, get: () => wide, set: setWide }, { label: 'Rows', min: 2, max: HIGH, step: 1, get: () => rows, set: setRows }],
  });
  const set = (...to) => () => { [rows, wide] = to; stage.update(); };
  return {
    checks: { tens: () => tens() === 2 && ones() > 0, four: () => rows === 4 && wide === 23, six: () => rows === 6 && wide === 15 },
    solve: { tens: set(3, 21), four: set(4, 23), six: set(6, 15) },
  };
});
