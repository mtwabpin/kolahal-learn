// Scientific notation: the decimal point of a long number is pulled, and the power of ten counts its steps.
visual('math-moving-point', (stage) => {
  const DIGITS = 92, LADDER = 206, LOW = -10, HIGH = 8;
  // The digits without a point, and after how many of them the point is.
  const THINGS = [
    { name: 'Earth', digits: '12700000', point: 8, size: 1.27e7, text: '12 700 000' },
    { name: 'Blood cell', digits: '0000008', point: 1, size: 8e-6, text: '0.000008' },
    { name: 'Atom', digits: '00000000001', point: 1, size: 1e-10, text: '0.0000000001' },
  ];
  const OTHERS = [['Atom', 1e-10], ['Blood cell', 8e-6], ['Ant', 5e-3], ['Person', 1.7], ['Everest', 8.8e3], ['Earth', 1.27e7]];
  let thing = 0, point = 8;
  const t = () => THINGS[thing], power = () => t().point - point;
  const front = () => Number(`${t().digits.slice(0, point) || 0}.${t().digits.slice(point)}`);
  const goal = (i) => THINGS[i].digits.search(/[1-9]/) + 1;
  const setPoint = (v) => { point = limit(Math.round(v), 1, t().digits.length); };
  const small = (n) => String(n).replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] ?? '⁻');

  const svg = stage.svg(360, 250, 'The digits of a number with a decimal point that can be moved, and a line of sizes from an atom to the Earth');
  const row = svg.group(), grip = svg.group();
  grip.add('path', { d: 'M0 0V22', class: 'e bold' });
  grip.add('circle', { r: 4.5, class: 'e solid' });
  grip.add('circle', { cy: 30, r: 14, class: 'e halo' });
  grip.add('circle', { cy: 30, r: 8, class: 'e grip' });
  const at = (v) => 22 + (v - LOW) / (HIGH - LOW) * 316;
  svg.add('line', { x1: at(LOW), x2: at(HIGH), y1: LADDER, y2: LADDER, class: 'axis' });
  for (let p = LOW; p <= HIGH; p++) {
    const named = [-10, -6, -3, 0, 4, 7].includes(p);
    svg.add('line', { x1: at(p), x2: at(p), y1: LADDER - (named ? 7 : 4), y2: LADDER + (named ? 7 : 4), class: 'axis' });
    if (named) svg.add('text', { x: at(p), y: LADDER + 24, class: 'middle' }, `10${small(p)}`);
  }
  const marks = OTHERS.map(([name, size]) => {
    const x = at(Math.log10(size));
    return { name, dot: svg.add('circle', { cx: x, cy: LADDER, r: 5 }), text: svg.add('text', { x: limit(x, 24, 334), y: LADDER - 16 }, name) };
  });
  const pitch = () => Math.min(30, 320 / t().digits.length), left = () => 180 - pitch() * t().digits.length / 2;
  const X = (p) => left() + p * pitch();
  stage.drawn(() => {
    const { digits, point: first } = t(), steps = Math.abs(power()), way = Math.sign(point - first);
    row.clear();
    // Zeros in front, and zeros at the end behind the point, say nothing.
    const start = Math.min(digits.search(/[1-9]/), point - 1), end = Math.max(digits.search(/0*$/), point);
    [...digits].forEach((d, i) => row.add('text', {
      x: X(i + 0.5), y: DIGITS, class: 'middle', style: `font-size:28px;font-weight:600;${i >= start && i < end ? 'fill:var(--text)' : 'opacity:.45'}`,
    }, d));
    for (let k = 0; k < steps; k++) {
      const [a, b] = [X(first + way * k), X(first + way * (k + 1))];
      row.add('path', { d: `M${a} ${DIGITS - 28}Q${(a + b) / 2} ${DIGITS - 54} ${b} ${DIGITS - 28}`, class: 'c bold' });
    }
    if (steps) row.add('text', { x: limit((X(first) + X(point)) / 2, 60, 300), y: 28, class: 'c strong middle' }, `${steps} ${steps === 1 ? 'step' : 'steps'} to the ${way < 0 ? 'left' : 'right'}`);
    else row.add('text', { x: 180, y: 28, class: 'middle' }, `${t().name}: ${t().text} m across`);
    svg.set(grip.root, { transform: `translate(${X(point)} ${DIGITS})` });
    for (const { name, dot, text } of marks) {
      const on = name === t().name;
      svg.set(dot, { class: on ? 'e dot' : 'f dot', r: on ? 7 : 5 });
      svg.set(text, { class: on ? 'e strong middle' : 'middle' });
    }
  });
  stage.numbers(() => `${t().text} m = $${round(front(), 10)} \\cdot 10^{\\c{${power()}}}$ m`);
  stage.handle({
    at: () => [X(point), DIGITS + 30], to: (x) => setPoint((x - left()) / pitch()), way: 'sideways',
    axes: [{ label: 'Place of the decimal point', min: 1, max: 11, step: 1, get: () => point, set: setPoint, say: () => `times ten to the power ${power()}` }],
  });
  stage.choice({ label: 'What is measured', options: THINGS.map(({ name }) => name), get: () => thing, set: (i) => { if (i !== thing) { thing = i; point = t().point; } } });
  const set = (i) => () => { thing = i; point = goal(i); stage.update(); }, done = (i) => () => thing === i && point === goal(i);
  return { checks: { earth: done(0), cell: done(1), atom: done(2) }, solve: { earth: set(0), cell: set(1), atom: set(2) } };
});
