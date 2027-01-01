// Why a bond falls when interest rises: the payments of a bond stand on a line of years. Each is worth less today the later it comes and the more others pay by now,
// and what is left of them is piled up on the left: the price. The interest elsewhere is a thermometer, so one goes up as the other goes down.
visual('economy-shares-bond', (stage) => {
  const COUPON = 5, BACK = 100, GROUND = 232, UNIT = 1.3, [TL, TR] = [18, 66], STEP = 19, FIRST = 110, TUBE = 328, [HOT, COLD] = [56, 206], MOST = 10;
  let rate = 5, years = 5;
  /** What a payment in year [t] is worth today, if others pay [r] percent a year. */
  const today = (pay, t, r = rate) => pay / (1 + r / 100) ** t;
  const pays = (t) => COUPON + (t === years ? BACK : 0);
  const coupons = () => Array.from({ length: years }, (_, i) => today(COUPON, i + 1)).reduce((a, b) => a + b, 0);
  const price = () => today(BACK, years) + coupons();
  const X = (t) => FIRST + (t - 1) * STEP, Y = (v) => GROUND - v * UNIT, T = (r) => COLD - r / MOST * (COLD - HOT);

  const svg = stage.svg(360, 292, 'The price of a bond as a pile on the left, its payments over the years in the middle, and the interest elsewhere as a thermometer on the right');
  const back = svg.group(), pile = svg.group(), later = svg.group();
  back.add('line', { x1: 8, x2: 300, y1: GROUND, y2: GROUND, class: 'axis' });
  back.add('text', { x: (TL + TR) / 2, y: GROUND + 17, class: 'middle' }, 'today');
  svg.add('path', { d: `M${TUBE - 7} ${HOT - 6}a7 7 0 0 1 14 0V${COLD + 6}a7 7 0 0 1 -14 0Z`, class: 'f' });
  const warm = svg.add('rect', { x: TUBE - 5, width: 10, class: 'c area plain', style: 'fill-opacity:.6' });
  for (const r of [0, 5, 10]) svg.add('text', { x: TUBE - 20, y: T(r) + 4, class: 'end' }, r);
  svg.add('text', { x: 354, y: 14, class: 'c end' }, 'others pay');
  const rateTag = svg.add('text', { x: 354, y: 32, class: 'c strong end' });
  const par = svg.add('line', { x1: 8, x2: 72, y1: Y(BACK), y2: Y(BACK), class: 'f dashed bold' });
  const tag = svg.add('text', { x: (TL + TR) / 2, class: 'strong middle' }), post = svg.add('line', { class: 'a bold' }), end = svg.add('text', {});
  const hundred = svg.add('text', { x: 76, y: Y(BACK) + 4 }, BACK);
  const grips = ['c', 'a'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const at = [() => [TUBE, T(rate)], () => [X(years), 262]];

  stage.drawn(() => {
    pile.clear(); later.clear();
    // The pile: the 100 that come back at the end below, the yearly payments on it, each as tall as it is worth today.
    let high = today(BACK, years);
    pile.add('rect', { x: TL, y: Y(high), width: TR - TL, height: high * UNIT, class: 'a area', style: 'fill-opacity:.5' });
    for (let t = 1; t <= years; t++) {
      const v = today(COUPON, t);
      high += v;
      pile.add('rect', { x: TL, y: Y(high), width: TR - TL, height: v * UNIT, class: 'b area', style: 'fill-opacity:.55;stroke-width:1' });
    }
    for (let t = 1; t <= years; t++) {
      const x = X(t) - 6, main = t === years ? today(BACK, t) : 0, v = today(COUPON, t);
      later.add('rect', { x, y: Y(pays(t)), width: 12, height: pays(t) * UNIT, class: 'f dashed', style: 'stroke-width:1' });
      if (main) later.add('rect', { x, y: Y(main), width: 12, height: main * UNIT, class: 'a area', style: 'fill-opacity:.5' });
      later.add('rect', { x, y: Y(main + v), width: 12, height: v * UNIT, class: 'b area', style: 'fill-opacity:.55;stroke-width:1' });
    }
    svg.set(tag, { y: Math.min(Y(high), Y(BACK)) - 9 }, `${exact(price(), 1) ? '' : '≈ '}${say(price(), 1)}`);
    svg.set(warm, { y: T(rate), height: COLD + 6 - T(rate) });
    svg.set(rateTag, {}, `${rate}% a year`);
    svg.set(post, { x1: X(years), x2: X(years), y1: GROUND, y2: 262 });
    const left = years > 5;
    svg.set(end, { x: X(years) + (left ? -20 : 20), y: 267, class: `a ${left ? 'end' : ''}` }, `paid back in year ${years}`);
    grips.forEach((g, i) => { const [x, y] = at[i](); g.forEach((c) => svg.set(c, { cx: x, cy: y })); });
  });
  // The rounded parts add up to the rounded price.
  stage.numbers(() => { const last = round(today(BACK, years), 1); return `price today: [a:${say(last, 1)}] + [b:${say(round(price(), 1) - last, 1)}] ${is(price(), 1)}`; });
  const setRate = (v) => { rate = limit(Math.round(v), 0, MOST); }, setYears = (v) => { years = limit(Math.round(v), 1, 10); };
  stage.handle({ at: at[0], way: 'upright', to: (x, y) => setRate((COLD - y) / (COLD - HOT) * MOST), axes: [{ label: 'Interest that others pay', min: 0, max: MOST, step: 1, get: () => rate, set: setRate, say: (v) => `${v}%` }] });
  stage.handle({ at: at[1], way: 'sideways', to: (x) => setYears((x - FIRST) / STEP + 1), axes: [{ label: 'Years until the bond is paid back', min: 1, max: 10, step: 1, get: () => years, set: setYears }] });
  const put = (r, n) => () => { [rate, years] = [r, n]; stage.update(); };
  return {
    checks: { rise: () => !stage.held && rate === 8 && years === 5, long: () => !stage.held && rate === 8 && years === 10, low: () => !stage.held && rate === 3 },
    solve: { rise: put(8, 5), long: put(8, 10), low: put(3, 10) },
  };
});
