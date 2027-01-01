// An elevator and its counterweight on one rope over a wheel. A finger piles iron onto the counterweight, people get in, and what is left over is the motor's work.
visual('things-elevator-weight', (stage) => {
  const CABIN = 1000, EACH = 80, MOST = 10, TOP = 2000, STEP = 100; // kilograms: the empty cabin, a person, and the heaviest counterweight
  let people = 10, iron = 0, up = 0.35;
  const cabin = (n = people) => CABIN + n * EACH, left = (n = people) => cabin(n) - iron; // what the motor has to lift on the side of the cabin, and below 0 on the other
  const worst = () => Math.max(Math.abs(left(0)), Math.abs(left(MOST)));

  const W = 360, H = 328, WX = 110, WY = 48, R = 37, LX = WX - R, RX = WX + R, LOW = 318, HIGH = 104, CH = 84, CW = 92, K = 0.042, BX = 212, KG = 0.066;
  const svg = stage.svg(W, H, 'A cabin with people and a counterweight of iron plates on one rope over a wheel, and bars for what the motor lifts');
  svg.add('path', { d: `M24 7H200`, class: 'f heavy' });
  svg.add('path', { d: `M${LX - CW / 2 - 6} ${HIGH - 24}V${LOW + 4}M${RX + 32} ${HIGH - 24}V${LOW + 4}M${LX - CW / 2 - 6} ${LOW + 4}H${RX + 32}`, class: 'f', style: 'stroke-opacity:.45' });
  const rope = svg.add('path', { class: 'f bold' }), wheel = svg.group();
  wheel.add('circle', { r: R - 1, class: 'f area bold' });
  wheel.add('path', { d: `M${-R + 5} 0H${R - 5}M0 ${-R + 5}V${R - 5}`, class: 'f bold' });
  svg.add('path', { d: `M${WX} 7V${WY}`, class: 'f bold' });
  svg.add('circle', { cx: WX, cy: WY, r: 5, class: 'e dot' });
  const turn = svg.arrow('c heavy'), box = svg.group(), plates = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'd halo' }), grip = svg.add('circle', { r: 8, class: 'd grip' });
  // Three bars around a middle line: to the left the motor lifts iron, to the right the cabin.
  const MID = BX + 76, bars = [['now', 74], ['empty', 170], ['full', 236]].map(([name, y], i) => ({
    name: svg.add('text', { x: BX + 2, y: y - 13, class: i ? '' : 'strong' }, { now: 'The motor lifts', empty: 'cabin empty', full: 'cabin full' }[name]),
    bar: svg.add('rect', { y: y - 5, height: i ? 16 : 26, rx: 4, class: i ? 'c area' : 'c solid plain' }), value: svg.add('text', { y: y + (i ? 27 : 39), class: 'c strong' }), y,
  }));
  svg.add('path', { d: `M${MID} 63V120M${MID} 161V272`, class: 'axis' });
  const worstText = svg.add('text', { x: BX + 2, y: 288 }), worstValue = svg.add('text', { x: BX + 2, y: 314, class: 'c strong' });

  const person = (g, x, y, c) => { g.add('circle', { cx: x, cy: y - 32, r: 4.6, class: `${c} solid plain` }); g.add('path', { d: `M${x - 5} ${y - 12}V${y - 21}Q${x - 5} ${y - 26} ${x} ${y - 26}Q${x + 5} ${y - 26} ${x + 5} ${y - 21}V${y - 12}H${x + 3.5}V${y - 1}H${x - 3.5}V${y - 12}Z`, class: `${c} solid plain` }); };
  const tall = () => 8 + iron * K, floor = () => LOW - up * (LOW - HIGH - CH), other = () => LOW - (1 - up) * (LOW - HIGH - CH);
  function draw() {
    const y = floor(), y2 = other(), top = y2 - tall();
    svg.set(rope, { d: `M${LX} ${y - CH}V${WY}A${R} ${R} 0 0 1 ${RX} ${WY}V${top - 4}` });
    svg.set(wheel.root, { transform: `translate(${WX} ${WY}) rotate(${round(up * 200)})` });
    box.clear();
    box.add('rect', { x: LX - CW / 2, y: y - CH, width: CW, height: CH, rx: 6, class: 'a area bold' });
    for (let k = 0; k < people; k++) person(box, LX - 34 + (k % 5) * 17, y - (k < 5 ? 2 : 40), 'a');
    plates.clear();
    plates.add('path', { d: `M${RX - 22} ${y2}H${RX + 22}M${RX} ${y2}V${top - 4}`, class: 'd heavy' });
    for (let k = 0; k < iron / STEP; k++) plates.add('rect', { x: RX - 20, y: y2 - 2 - (k + 1) * STEP * K, width: 40, height: STEP * K - 0.8, rx: 1, class: 'd solid plain' });
    for (const e of [halo, grip]) svg.set(e, { cx: RX, cy: top - 4 });
    const now = left();
    bars.forEach(({ bar, value }, i) => {
      const v = [now, left(0), left(MOST)][i], long = Math.abs(v) * KG * 0.6;
      svg.set(bar, { x: v < 0 ? MID - long : MID, width: Math.max(long, 1) });
      svg.set(value, { x: MID + (v < 0 ? -5 : 5), class: `c strong${v < 0 ? ' end' : ''}` }, v ? `${Math.abs(v)} kg` : 'nothing');
    });
    svg.set(worstText, {}, 'at most, full or empty');
    svg.set(worstValue, {}, `${worst()} kg`);
    // Which way the motor pulls the rope: toward the lighter side.
    turn.show(now !== 0);
    if (now) turn.to(WX - Math.sign(now) * 17, WY - 14, WX + Math.sign(now) * 19, WY - 14, 13);
  }
  const setIron = (v) => { iron = limit(Math.round(v / STEP) * STEP, 0, TOP); };
  stage.drawn(draw);
  stage.numbers(() => `[a:Cabin] ${cabin()} kg | [d:Counterweight] ${iron} kg`);
  stage.handle({
    at: () => [RX, other() - tall() - 4], way: 'upright', to: (x, y) => setIron((other() - 12 - y) / K),
    axes: [{ label: 'Counterweight', min: 0, max: TOP, step: STEP, get: () => iron, set: setIron, say: (v) => `${v} kg` }],
  });
  stage.stepper({ label: 'People', color: 'a', min: 0, max: MOST, get: () => people, set: (n) => { people = n; } });
  return {
    checks: { none: () => people === MOST && iron === 1800, out: () => people === 0 && iron === 1800, best: () => iron === 1400 },
    solve: { none() { [people, iron] = [MOST, 1800]; stage.update(); }, out() { [people, iron] = [0, 1800]; stage.update(); }, best() { iron = 1400; stage.update(); } },
  };
});
