// An equation is a balance: bags of x and weights of 1 on a scale. A tap takes a thing off its pan, or puts it back,
// and the scale tips unless the other side loses as much.
visual('math-equation-as-balance', (stage) => {
  // Each: bags and weights on the left, bags and weights on the right, and what a bag weighs.
  const ALL = [[3, 2, 1, 8, 3], [2, 5, 1, 9, 4], [4, 1, 1, 7, 2]];
  const PIVOT = 180, ARM = 86, PAN = 94, BEAM = 128, TABLE = 236, BAG = 32, ONE = 22, TALL = 18;
  let which = 0, on = null, angle = 0, things = [];
  const full = (side, kind) => ALL[which][side * 2 + kind];
  const fill = () => { on = [[full(0, 0), full(0, 1)], [full(1, 0), full(1, 1)]]; };
  const weight = (side) => on[side][0] * ALL[which][4] + on[side][1];
  const level = () => weight(0) === weight(1);
  const target = () => limit((weight(1) - weight(0)) * 3, -10, 10);
  fill();

  const svg = stage.svg(360, 246, 'A scale with bags and weights on two pans');
  svg.add('line', { x1: 8, x2: 352, y1: TABLE, y2: TABLE, class: 'axis' });
  svg.add('path', { d: `M${PIVOT} ${BEAM}V${TABLE - 12}M${PIVOT - 20} ${TABLE - 2}q0 -14 20 -14t20 14`, class: 'f heavy' });
  const beam = svg.add('path', { class: 'f heavy' }), pans = svg.group();
  svg.add('circle', { cx: PIVOT, cy: BEAM, r: 6, class: 'e dot' });

  /** Bags two high and weights three high, in the middle of [x], standing on [y]. */
  function pile(side, there, x, y, bags, ones) {
    const wide = Math.ceil(bags / 2) * BAG, all = wide + Math.ceil(ones / 3) * ONE + (bags && ones ? 6 : 0), left = x - all / 2;
    for (let i = 0; i < bags; i++) {
      const cx = left + Math.floor(i / 2) * BAG + BAG / 2, foot = y - i % 2 * 31;
      pans.add('path', { d: `M${cx - 5} ${foot - 24}C${cx - 18} ${foot - 16} ${cx - 16} ${foot - 1} ${cx - 9} ${foot - 1}H${cx + 9}C${cx + 16} ${foot - 1} ${cx + 18} ${foot - 16} ${cx + 5} ${foot - 24}L${cx + 8} ${foot - 29}H${cx - 8}Z`, class: 'b area' });
      pans.add('text', { x: cx, y: foot - 7, class: 'b strong middle' }, 'x');
      things.push({ side, kind: 0, there, x: cx, y: foot - 15 });
    }
    for (let i = 0; i < ones; i++) {
      const cx = left + (bags ? wide + 6 : 0) + Math.floor(i / 3) * ONE + ONE / 2, foot = y - i % 3 * TALL;
      pans.add('rect', { x: cx - 10, y: foot - TALL + 1, width: 20, height: TALL - 2, rx: 3, class: 'a solid plain' });
      pans.add('text', { x: cx, y: foot - 4, class: 'on middle' }, '1');
      things.push({ side, kind: 1, there, x: cx, y: foot - 9 });
    }
  }
  function draw() {
    if (angle !== target()) {
      if (stage.calm) angle = target();
      else if (!swing.on) swing.go();
    }
    const dx = ARM * Math.cos(angle * TAU / 360), dy = ARM * Math.sin(angle * TAU / 360);
    svg.set(beam, { d: `M${PIVOT - dx} ${BEAM - dy}L${PIVOT + dx} ${BEAM + dy}` });
    pans.clear();
    things = [];
    for (const side of [0, 1]) {
      const s = side ? 1 : -1, x = PIVOT + s * dx, y = PAN + s * dy;
      pans.add('path', { d: `M${x} ${BEAM + s * dy}V${y + 4}M${x - 72} ${y + 3}H${x + 72}`, class: 'f heavy' });
      pile(side, true, x, y, ...on[side]);
      pile(side, false, PIVOT + s * 94, TABLE - 2, full(side, 0) - on[side][0], full(side, 1) - on[side][1]);
    }
  }
  const swing = stage.motion((s) => {
    angle += (target() - angle) * Math.min(1, s * 7);
    if (Math.abs(target() - angle) < 0.05) { angle = target(); swing.rest(); }
    draw();
  }, { go: false });
  stage.drawn(draw);

  stage.tap((x, y) => {
    const far = (t) => Math.hypot(t.x - x, t.y - y), t = things.reduce((best, one) => (far(one) < far(best) ? one : best), things[0]);
    if (far(t) > 30) return;
    on[t.side][t.kind] += t.there ? -1 : 1;
    stage.update();
  });
  // For a keyboard and a screen reader: how many are on each pan. A finger goes through to the tap above.
  for (const side of [0, 1]) {
    stage.handle({
      at: () => [PIVOT + (side ? 94 : -94), PAN - 26], to: () => {},
      axes: ['Bags', 'Weights'].map((name, kind) => ({
        label: `${name} on the ${side ? 'right' : 'left'} pan`, min: 0, max: 9, step: 1, get: () => on[side][kind],
        set: (v) => { on[side][kind] = limit(v, 0, full(side, kind)); },
      })),
    });
    stage.box.lastElementChild.style.pointerEvents = 'none';
  }
  const words = ([bags, ones]) => [bags ? `\\b{${bags > 1 ? bags : ''}x}` : '', ones || !bags ? `\\a{${ones}}` : ''].filter(Boolean).join(' + ');
  stage.numbers(() => {
    const more = weight(0) - weight(1);
    return `$${words(on[0])} ${more ? (more > 0 ? '>' : '<') : '='} ${words(on[1])}$ | ${more ? `the ${more > 0 ? 'left' : 'right'} is heavier` : 'level'}`;
  });
  stage.buttons([['Start again', fill], ['Another one', () => { which = (which + 1) % ALL.length; fill(); angle = 0; }]]);
  const set = (left, right) => () => { which = 0; on = [left, right]; stage.update(); };
  return {
    checks: {
      weights: () => level() && on[0][0] > 0 && on[0][1] === 0,
      bags: () => level() && on[0][0] > 0 && on[0][1] === 0 && on[1][0] === 0,
      alone: () => level() && on[0][0] === 1 && on[0][1] === 0 && on[1][0] === 0,
    },
    solve: { weights: set([3, 0], [1, 6]), bags: set([2, 0], [0, 6]), alone: set([1, 0], [0, 3]) },
  };
});
