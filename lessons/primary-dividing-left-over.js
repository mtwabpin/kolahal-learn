// What is left over: oranges fill boxes of 6, and below is how many were left over on the way: 1, 2, 3, 4, 5, and 0 again.
visual('primary-dividing-left-over', (stage) => {
  const BOX = 6, MOST = 24, X0 = 15, WIDE = 78, GAP = 6, TOP = 36, HIGH = 56, GRIP = 128, FOOT = 226, STEP = WIDE / BOX;
  let count = 8;
  const full = () => Math.floor(count / BOX), rest = () => count % BOX;
  /** Where the oranges end when there are n: each takes the sixth part of its box. */
  const X = (n) => X0 + Math.floor((n - 1) / BOX) * (WIDE + GAP) + ((n - 1) % BOX + 1) * STEP;
  const set = (n) => { count = limit(Math.round(n), 1, MOST); };

  const svg = stage.svg(360, 236, 'Oranges in boxes of six. The last ones are left over when they do not fill a box');
  const all = svg.group(), stem = svg.add('line', { y1: TOP + HIGH, y2: GRIP, class: 'e' }), grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    all.clear();
    for (let i = 0; i < MOST / BOX; i++) {
      const x = X0 + i * (WIDE + GAP), closed = i < full(), begun = i === full() && rest();
      all.add('rect', { x, y: TOP, width: WIDE, height: HIGH, rx: 9, class: closed ? 'd area heavy' : begun ? 'c dashed bold' : 'grid' });
      if (closed) all.add('text', { x: x + WIDE / 2, y: TOP - 11, class: 'd strong middle' }, `Box ${i + 1}`);
      if (begun) all.add('text', { x: x + WIDE / 2, y: TOP - 11, class: 'c strong middle' }, `${rest()} left`);
    }
    for (let n = 1; n <= count; n++) {
      const box = Math.floor((n - 1) / BOX), k = (n - 1) % BOX, x = X0 + box * (WIDE + GAP) + 15 + Math.floor(k / 2) * 24, y = TOP + 16 + (k % 2) * 24;
      const loose = box === full();
      all.add('circle', { cx: x, cy: y, r: 11, class: loose ? 'c dot' : 'b dot' });
      all.add('path', { d: `M${x - 4} ${y - 5}q3 -3 7 -2`, style: 'stroke:var(--card);stroke-width:2' });
      // How many were left over when there were n of them.
      const over = n % BOX;
      all.add('rect', { x: X(n) - STEP + 1.5, y: FOOT - over * 11 - 2, width: STEP - 3, height: over * 11 + 2, rx: 2, class: n === count ? 'c solid plain' : 'c area plain' });
    }
    all.add('line', { x1: X0, x2: X0 + 4 * WIDE + 3 * GAP, y1: FOOT + 1, y2: FOOT + 1, class: 'axis' });
    svg.set(stem, { x1: X(count), x2: X(count) });
    svg.set(grip.root, { transform: `translate(${X(count)} ${GRIP})` });
  });
  stage.numbers(() => `**${count}** ${count === 1 ? 'orange' : 'oranges'} | [d:${full()} full ${full() === 1 ? 'box' : 'boxes'}] | [c:${rest()} left over]`);
  stage.handle({
    at: () => [X(count), GRIP], way: 'sideways',
    // The number whose last orange ends nearest to the finger.
    to: (x) => { let best = 1; for (let n = 2; n <= MOST; n++) if (Math.abs(X(n) - x) < Math.abs(X(best) - x)) best = n; set(best); },
    axes: [{ label: 'Oranges', min: 1, max: MOST, step: 1, get: () => count, set }],
  });
  const to = (n) => () => { set(n); stage.update(); };
  return {
    checks: { fifteen: () => count === 15, most: () => rest() === BOX - 1, none: () => rest() === 0 },
    solve: { fifteen: to(15), most: to(17), none: to(18) },
  };
});
