// The mole: two scales with a heap on each. A finger makes a heap larger, and boxes beside it fill, one for each mole.
visual('chemistry-mole-scales', (stage) => {
  const CARBON = { name: 'Carbon', color: 'f', molar: 12, what: 'atoms' };
  const OTHERS = [{ name: 'Iron', color: 'b', molar: 56, what: 'atoms' }, { name: 'Water', color: 'a', molar: 18, what: 'molecules' }];
  const AVOGADRO = 6.022, MOST = 60, W = 360, H = 292, FLOOR = 212, TALL = 2.9;
  let other = 0;
  const grams = [30, 30];
  const sort = (i) => (i ? OTHERS[other] : CARBON), moles = (i) => grams[i] / sort(i).molar;

  const svg = stage.svg(W, H, 'Two scales with a heap on each, and boxes that show how many moles it is');
  const picture = svg.group(), X = (i) => 180 * i;
  const top = (i) => [X(i) + 54, FLOOR - grams[i] * TALL];
  function draw() {
    picture.clear();
    for (const i of [0, 1]) {
      const x = X(i), { name, color, what } = sort(i), n = moles(i), [gx, gy] = top(i);
      picture.add('text', { x: x + 90, y: 14, class: `${color} strong middle` }, name);
      // The heap on its scale.
      if (grams[i]) picture.add('rect', { x: x + 24, y: gy, width: 60, height: FLOOR - gy, rx: 6, class: `${color} area` });
      picture.add('line', { x1: x + 14, x2: x + 94, y1: FLOOR + 2, y2: FLOOR + 2, class: 'heavy' });
      picture.add('rect', { x: x + 20, y: FLOOR + 8, width: 68, height: 30, rx: 8, class: 'f' });
      picture.add('text', { x: x + 54, y: FLOOR + 28, class: 'strong middle' }, `${grams[i]} g`);
      picture.add('circle', { cx: gx, cy: gy, r: 14, class: 'e halo' });
      picture.add('circle', { cx: gx, cy: gy, r: 8, class: 'e grip' });
      // A box for each mole, filled from below.
      for (let k = 0; k < 5; k++) {
        const part = limit(n - k, 0, 1), y = FLOOR - 32 * (k + 1) + 4;
        if (part > 0) picture.add('rect', { x: x + 118, y: y + 28 * (1 - part), width: 40, height: 28 * part, rx: Math.min(4, 14 * part), class: `${color} solid plain` });
        picture.add('rect', { x: x + 118, y, width: 40, height: 28, rx: 4, class: part > 0 ? 'f' : 'f dashed', style: part > 0 ? null : 'stroke-opacity:.5' });
      }
      picture.add('text', { x: x + 138, y: FLOOR + 28, class: 'strong middle' }, `${say(n)} mol`);
      picture.add('text', { x: x + 90, y: FLOOR + 66, class: 'middle' }, `${say(n * AVOGADRO, 1)} · 10²³ ${what}`);
    }
    picture.add('line', { x1: 180, x2: 180, y1: 4, y2: H - 8, class: 'grid' });
  }
  stage.drawn(draw);
  for (const i of [0, 1]) {
    stage.handle({
      at: () => top(i), way: 'upright', to: (x, y) => { grams[i] = limit(Math.round((FLOOR - y) / TALL), 0, MOST); },
      axes: [{ label: `Grams on the ${i ? 'right' : 'left'} scale`, min: 0, max: MOST, step: 1, get: () => grams[i], set: (v) => { grams[i] = v; }, say: (v) => `${v} g` }],
    });
  }
  stage.choice({ label: 'On the right scale', options: OTHERS.map((o) => o.name), get: () => other, set: (i) => { other = i; } });
  const put = (k, left, right) => () => { other = k; if (left !== null) grams[0] = left; grams[1] = right; stage.update(); };
  return {
    checks: {
      one: () => grams[0] === 12,
      same: () => other === 0 && grams[0] > 0 && grams[0] * OTHERS[0].molar === grams[1] * CARBON.molar,
      water: () => other === 1 && grams[1] === 36,
    },
    solve: { one: put(0, 12, 30), same: put(0, 12, 56), water: put(1, null, 36) },
  };
});
