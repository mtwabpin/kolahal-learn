// Long division with blocks: 435 to three plates. What is pulled down is shared out. The hundred or ten that is left is pulled apart into ten smaller blocks.
visual('primary-dividing-hundreds', (stage) => {
  const C = 6, TALL = 10 * C, TOP = 12, PLATE = [170, 74], WIDE = 114, LEFT = 30, APART = 18, DOWN = [102, 48];
  const KIND = ['a', 'b', 'd'], START = [4, 3, 5], SHARE = [1, 4, 5]; // hundreds, tens, ones: in the number, and on each plate
  // Steps: 0 share the hundreds, 1 break one, 2 share the tens, 3 break one, 4 share the ones, 5 nothing is left.
  let handle, step = 0, pulled = 0;
  const sharing = () => step % 2 === 0;
  const mix = (a, b, p) => a + (b - a) * p, soft = (p) => { const q = limit(p, 0, 1); return q * q * (3 - 2 * q); };

  const svg = stage.svg(360, 322, 'Blocks for 435 at the top, three plates below, and the written division under them');
  for (let i = 0; i < 3; i++) svg.add('rect', { x: 4 + i * 119, y: PLATE[0], width: WIDE, height: PLATE[1], rx: 14, class: 'f area', style: 'fill-opacity:.12' });
  const blocks = svg.group(), sum = svg.group(), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo', style: 'fill:var(--card);fill-opacity:.7' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const arrow = grip.add('path', { d: 'M-8 23L0 31L8 23M-8 32L0 40L8 32', class: 'e bold' }); // where it can be pulled

  const hundred = (x, y) => {
    blocks.add('rect', { x, y, width: TALL, height: TALL, rx: 1, class: 'a area bold' });
    blocks.add('path', { d: Array.from({ length: 9 }, (_, i) => `M${x + (i + 1) * C} ${y}v${TALL}M${x} ${y + (i + 1) * C}h${TALL}`).join(''), class: 'a', style: 'stroke-width:.7;stroke-opacity:.7' });
  };
  const ten = (x, y) => {
    blocks.add('rect', { x, y, width: C, height: TALL, rx: 1, class: 'b area' });
    blocks.add('path', { d: Array.from({ length: 9 }, (_, i) => `M${x} ${y + (i + 1) * C}h${C}`).join(''), class: 'b', style: 'stroke-width:.8' });
  };
  const one = (x, y) => blocks.add('rect', { x, y, width: C, height: C, rx: 1, class: 'd area', style: 'fill-opacity:.7' });
  /** The place of block [n] of a kind on its plate: one to each plate, then the next one to each. */
  function onPlate(kind, n) {
    const x = 4 + n % 3 * 119 + 4, k = Math.floor(n / 3), y = PLATE[0] + 7;
    return [[x, y], [x + TALL + 4 + k * 8, y], [x + TALL + 38, y + TALL - C - k * 9]][kind];
  }
  /** Blocks of a kind: the first [many] of them are on their way to the plates, one after another. */
  function share(kind, many, from, draw, p) {
    for (let n = 0; n < many; n++) {
      const late = Math.floor(n / 3) / (many / 3) * 0.5, q = soft((p - late) / 0.5), [x, y] = from(n), [gx, gy] = onPlate(kind, n);
      draw(mix(x, gx, q), mix(y, gy, q));
    }
  }
  const row = (n) => LEFT + n * APART, still = { tens: (i) => 276 + i * 9.5, ones: (i) => [314 + (i % 2) * 9, TOP + TALL - C - Math.floor(i / 2) * 9] };

  function draw() {
    if (!stage.held && pulled) { if (pulled > 0.6) step++; pulled = 0; }
    const p = limit(pulled, 0, 1), q = soft(p);
    blocks.clear();
    // Hundreds: four, of which three are shared out. The last one waits at the left, and is pulled apart.
    share(0, 3, (n) => [6 + n * 66, TOP], hundred, step > 0 ? 1 : p);
    if (step === 0) hundred(mix(6 + 3 * 66, LEFT, q), TOP);
    if (step === 1 && !p) hundred(LEFT, TOP);
    else if (step === 1) for (let i = 0; i < 10; i++) ten(LEFT + i * mix(C, APART, p), TOP);
    // Tens: three, and then thirteen.
    if (step < 2) for (let i = 0; i < 3; i++) ten(mix(still.tens(i), row(10 + i), step === 1 ? q : 0), TOP);
    if (step >= 2) share(1, 12, (n) => [row(n), TOP], ten, step > 2 ? 1 : p);
    if (step === 2) ten(mix(row(12), LEFT, q), TOP);
    // The last ten becomes ten ones, and with the five there are fifteen.
    const line = TOP + TALL / 2 - C / 2;
    if (step === 3 && !p) ten(LEFT, TOP);
    else if (step === 3) for (let i = 0; i < 10; i++) one(mix(LEFT, row(i), p), mix(TOP + i * C, line, q));
    if (step < 4) for (let i = 0; i < 5; i++) { const [x, y] = still.ones(i), k = step === 3 ? q : 0; one(mix(x, row(10 + i), k), mix(y, line, k)); }
    if (step >= 4) share(2, 15, (n) => [row(n), line], one, step > 4 ? 1 : p);

    // The written sum: the digit that is shared now is in its color.
    sum.clear();
    const Y = 308, UP = 274, X = (i) => 168 + i * 38, big = (x, words, color = '', y = Y, size = 25) => sum.add('text', { x, y, class: `middle strong ${color}`, style: `font-size:${size}px;${color ? '' : '--c:var(--text)'}` }, words);
    START.forEach((d, i) => {
      big(X(i), d, KIND[i]);
      // The one that was pulled apart stands before the next digit: 1 and 3 are 13.
      if (i && step >= i * 2) sum.add('text', { x: X(i) - 15, y: Y - 7, class: `middle strong ${KIND[i]}`, style: 'font-size:16px' }, 1);
      if (step < 5 && Math.floor((step + 1) / 2) === i) sum.add('line', { x1: X(i) - 9, x2: X(i) + 9, y1: Y + 8, y2: Y + 8, class: `${KIND[i]} heavy` });
    });
    // As on paper: the number to divide by in front, and each digit of the answer above its place.
    big(122, '3');
    sum.add('path', { d: `M140 ${Y + 6}V${UP + 7}H${X(2) + 18}`, class: 'bold', style: '--c:var(--text)' });
    SHARE.forEach((d, i) => {
      if (step > i * 2) big(X(i), d, KIND[i], UP);
      else sum.add('rect', { x: X(i) - 10, y: UP - 21, width: 20, height: 23, rx: 4, class: 'f dashed' });
    });
    grip.root.style.display = step < 5 ? '' : 'none';
    handle?.show(step < 5);
    svg.set(grip.root, { transform: `translate(${place().join(' ')})` });
    svg.set(arrow, { transform: sharing() ? '' : 'rotate(-90)' });
    svg.show(arrow, !p);
  }
  /** Where the finger takes hold: under what is shared, or at the edge of what is pulled apart. */
  const from = () => (sharing() ? [180, DOWN[0]] : [LEFT + (step === 1 ? TALL : C) + 12, TOP + TALL / 2]);
  const way = () => (sharing() ? DOWN[1] : 150);
  const place = () => { const [x, y] = from(), d = limit(pulled, 0, 1) * way(); return sharing() ? [x, y + d] : [x + d, y]; };
  const start = () => { step = pulled = 0; };
  stage.drawn(draw);
  stage.numbers(() => [
    '[a:4 hundreds] for 3 plates', '[a:1 hundred] is left', '[b:13 tens] for 3 plates', '[b:1 ten] is left', '[d:15 ones] for 3 plates', '**145** on each plate, nothing is left',
  ][step]);
  handle = stage.handle({
    at: place, to: (x, y) => { const [a, b] = from(); if (step < 5) pulled = limit((sharing() ? y - b : x - a) / way(), 0, 1); },
    axes: [{ label: 'Steps done', min: 0, max: 5, step: 1, get: () => step, set: (v) => { step = limit(Math.round(v), 0, 5); pulled = 0; } }],
  });
  stage.buttons([['Start again', start]]);
  const to = (n) => () => { step = n; pulled = 0; stage.update(); };
  /** Does the steps up to [n], each with one pull. */
  const pull = (n) => async (film) => {
    for (let tries = 0; step < n && tries < 6; tries++) {
      const a = from(), b = sharing() ? [a[0], a[1] + way()] : [a[0] + way(), a[1]];
      await film.move(a, b, 1.1);
    }
  };
  return {
    checks: { hundreds: () => step >= 1, tens: () => step >= 3, ones: () => step === 5 },
    solve: { hundreds: to(1), tens: to(3), ones: to(5) },
    film: { hundreds: pull(1), tens: pull(3), ones: pull(5) },
  };
});
