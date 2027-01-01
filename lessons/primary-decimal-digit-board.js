// Times ten, divided by ten: the digits of a number are moved along a board on which the point stays where it is.
visual('primary-decimal-digit-board', (stage) => {
  const X0 = 11, WIDE = 54, GAP = 14, TOP = 40, TALL = 66, PLACES = ['100', '10', '1', '0.1', '0.01', '0.001'], DIGITS = [4, 2], ONES = 2; // ONES: the place of the ones
  let shift = 0; // places to the left, and while a finger pulls, anything between
  /** The middle of a place. The point has room between the ones and the tenths. */
  const X = (c) => X0 + WIDE * (c + 0.5) + GAP * limit(c - ONES, 0, 1);
  const place = (i) => ONES + i - shift, power = (s) => 10 ** Math.abs(s);
  const number = (s) => String(round(4.2 * 10 ** s, 3)), setShift = (s) => { shift = limit(Math.round(s), -2, 2); };
  const grip = () => [(X(place(0)) + X(place(1))) / 2, 168];

  const svg = stage.svg(360, 194, 'A board with a place for hundreds, tens, ones, tenths, hundredths and thousandths, and two digits on it');
  PLACES.forEach((name, c) => {
    svg.add('rect', { x: X(c) - WIDE / 2 + 2, y: TOP, width: WIDE - 4, height: TALL, rx: 8, style: 'fill:var(--line);fill-opacity:.35;stroke:var(--line)' });
    svg.add('text', { x: X(c), y: 27, class: 'strong middle' }, name);
  });
  const g = svg.group(); // the point lies over the digits
  svg.add('circle', { cx: X0 + 3 * WIDE + GAP / 2, cy: TOP + TALL - 12, r: 5.5, class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
  const pull = svg.add('path', { class: 'a bold' }), mark = svg.group({ class: 'a' });
  mark.add('circle', { r: 14, class: 'halo' });
  mark.add('circle', { r: 8, class: 'grip' });
  function card(x, digit, c) {
    g.add('rect', { x: x - 23, y: TOP + 5, width: 46, height: TALL - 10, rx: 7, class: c, style: 'fill:var(--card)' });
    g.add('rect', { x: x - 23, y: TOP + 5, width: 46, height: TALL - 10, rx: 7, class: `${c} area ${c === 'f' ? 'dashed' : 'bold'}` });
    g.add('text', { x, y: TOP + TALL / 2 + 12, class: `${c} middle strong`, style: 'font-size:34px' }, digit);
  }
  stage.drawn(() => {
    if (!stage.held) shift = Math.round(shift);
    g.clear();
    const still = Number.isInteger(shift), s = Math.round(shift);
    // Zeros for the places between the digits and the point that would be empty.
    for (let c = 0; c < PLACES.length; c++) if (still && ((c > place(1) && c <= ONES) || (c < place(0) && c >= ONES))) card(X(c), 0, 'f');
    DIGITS.forEach((digit, i) => {
      card(X(place(i)), digit, i ? 'b' : 'a');
      if (still) g.add('text', { x: X(place(i)), y: TOP + TALL + 21, class: `${i ? 'b' : 'a'} strong middle` }, String(round(digit * 10 ** (s - i), 3)));
    });
    if (still) g.add('text', { x: (X(place(0)) + X(place(1))) / 2, y: TOP + TALL + 21, class: 'strong middle' }, '+');
    const [x, y] = grip();
    svg.set(pull, { d: `M${X(place(0))} ${TOP + TALL + 32}q0 9 10 9H${X(place(1)) - 10}q10 0 10 -9M${x} ${TOP + TALL + 41}V${y - 8}` });
    mark.root.setAttribute('transform', `translate(${round(x, 1)} ${y})`);
  });
  const line = stage.numbers(() => { const s = Math.round(shift); return s ? `4.2 ${s > 0 ? '×' : '÷'} ${power(s)} = **${number(s)}**` : '**4.2**'; });
  line.style.cssText += 'font-size:24px;line-height:36px';
  const to = (x) => { shift = limit((X0 + WIDE * (ONES + 1) + GAP / 2 - x) / (WIDE + GAP / 2), -2, 2); if (Math.abs(shift - Math.round(shift)) < 0.12) shift = Math.round(shift); };
  stage.handle({ at: grip, to, way: 'sideways',
    axes: [{ label: 'The digits, in places to the left', min: -2, max: 2, step: 1, get: () => shift, set: setShift, say: () => number(Math.round(shift)) }] });
  // The digits themselves can be pulled too. They are no part of their own for the film.
  stage.handle({ at: () => [grip()[0], TOP + TALL / 2], to, way: 'sideways' });
  Object.assign(stage.parts.pop().box.style, { width: '32%', height: '36%', margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
  stage.buttons([['Back to 4.2', () => { shift = 0; }]]);
  const set = (s) => () => { shift = s; stage.update(); }, resting = (s) => () => !stage.held && shift === s;
  const at = (s) => { const was = shift; shift = s; const p = grip(); shift = was; return p; };
  const slide = (to) => async (film) => { await film.move(grip(), at(to), 1.5); await film.wait(0.4); };
  return {
    checks: { ten: resting(1), hundred: resting(2), less: resting(-2) },
    solve: { ten: set(1), hundred: set(2), less: set(-2) },
    film: { ten: slide(1), hundred: slide(2), less: async (film) => { await film.press('Back to 4.2'); await slide(-2)(film); } },
  };
});
