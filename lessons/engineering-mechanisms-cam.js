// A cam that is cut from a wish: above, the lift that the roller should have over one turn, with two points to pull. Below, the cam that gives it, to be turned.
visual('engineering-mechanisms-cam', (stage) => {
  // Degrees, millimeters. The roller rises by 10 mm until the angle up, rests at the top until down, and is back at 360. The cam makes 600 turns a minute.
  const LIFT = 10, W = 600 / 60 * TAU, LEAST = 70, UNIT = 2.3, BASE = 21, ROLL = 6, CX = 112, CY = 254;
  let up = 90, down = 180, law = 0, turn = 40;
  const rad = (d) => d * TAU / 360;
  /** From 0 to 1: a straight line, or a cycloid, which starts and ends without a jump of its acceleration. */
  const rise = (t) => (law ? t - Math.sin(TAU * t) / TAU : t);
  const lift = (deg) => { const d = ((deg % 360) + 360) % 360; return LIFT * (d < up ? rise(d / up) : d <= down ? 1 : rise((360 - d) / (360 - down))); };
  const time = () => Math.min(up, 360 - down);
  /** The largest acceleration in m/s² with the cycloid: 2π h ω² / β². */
  const top = () => TAU * LIFT / 1000 * W ** 2 / rad(time()) ** 2;
  /** The cam: what is left of a disk when the roller, as a cutter, has gone around it once. The distance from the center for each angle. */
  let key = '', shape;
  function cam() {
    const k = `${up} ${down} ${law}`;
    if (k === key) return shape;
    key = k;
    return (shape = Array.from({ length: 180 }, (_, i) => {
      let r = 99;
      for (let j = -30; j <= 30; j++) {
        const p = BASE + ROLL + lift(i * 2 + j), s = p * Math.sin(rad(j));
        if (Math.abs(s) < ROLL) r = Math.min(r, p * Math.cos(rad(j)) - Math.sqrt(ROLL * ROLL - s * s));
      }
      return r;
    }));
  }

  const svg = stage.svg(360, 330, 'The lift of a roller over one turn, and the cam that gives this lift');
  const P = stage.plot({ svg, x: [0, 360], y: [0, 12], box: [34, 24, 344, 112], xStep: 90, yStep: 5, xSay: (v) => `${v}°` });
  svg.add('text', { x: 34, y: 15 }, 'lift in mm');
  const wish = P.curve(lift, 'a heavy'), now = svg.add('path', { class: 'e dashed' }), spot = svg.add('circle', { r: 5, class: 'e dot' });
  const grips = [0, 1].map(() => [svg.add('circle', { r: 14, class: 'a halo' }), svg.add('circle', { r: 8, class: 'a grip' })]);
  const disk = svg.add('path', { class: 'b area' }), mark = svg.add('path', { class: 'b' });
  svg.add('circle', { cx: CX, cy: CY, r: 7, class: 'f area' });
  const rod = svg.add('rect', { x: CX - 5, width: 10, rx: 2, class: 'e area' }), roller = svg.add('circle', { cx: CX, r: ROLL * UNIT, class: 'e area' }), axle = svg.add('circle', { cx: CX, r: 3, class: 'e dot' });
  svg.add('path', { d: `M${CX - 22} 152h14v14h-14ZM${CX + 8} 152h14v14h-14Z`, class: 'f area' });
  const big = svg.add('text', { x: 282, y: 232, class: 'strong middle' }), small = [250, 267].map((y) => svg.add('text', { x: 282, y, class: 'middle' }));
  svg.add('text', { x: 282, y: 205, class: 'middle' }, 'largest acceleration');

  function draw() {
    wish.redo(lift);
    [up, down].forEach((v, i) => { for (const g of grips[i]) svg.set(g, { cx: P.X(v), cy: P.Y(LIFT) }); });
    svg.set(now, { d: `M${round(P.X(turn), 1)} 24V112` });
    svg.set(spot, { cx: P.X(turn), cy: P.Y(lift(turn)) });
    // The part of the cam for the angle turn is at the top, under the roller. The cam turns counterclockwise.
    const at = (i, r) => { const a = rad(i * 2 - turn); return `${round(CX + r * UNIT * Math.sin(a), 1)} ${round(CY - r * UNIT * Math.cos(a), 1)}`; };
    svg.set(disk, { d: `${cam().map((r, i) => `${i ? 'L' : 'M'}${at(i, r)}`).join('')}Z` });
    svg.set(mark, { d: `M${at(0, 6)}L${at(0, 17)}` });
    const y = CY - (BASE + ROLL + lift(turn)) * UNIT;
    svg.set(roller, { cy: y });
    svg.set(axle, { cy: y });
    svg.set(rod, { y: 136, height: y - 136 });
    svg.set(big, {}, law ? `≈ ${say(top(), 0)} m/s²` : 'a knock');
    svg.set(small[0], {}, law ? `${say(top() / 9.81, 0)} times that` : 'the speed jumps');
    svg.set(small[1], {}, law ? 'of a free fall' : 'at each corner');
  }
  stage.drawn(draw);
  stage.numbers(() => `Up in ${up}° | rest ${down - up}° | down in ${360 - down}°`);
  const setUp = (v) => { up = limit(snap(v, 5), 40, down - LEAST); }, setDown = (v) => { down = limit(snap(v, 5), up + LEAST, 320); }, back = (x) => (x - 34) / 310 * 360;
  stage.handle({ at: () => [P.X(up), P.Y(LIFT)], way: 'sideways', to: (x) => setUp(back(x)), axes: [{ label: 'End of the rise', min: 40, max: 250, step: 5, get: () => up, set: setUp, say: (v) => `${v}°` }] });
  stage.handle({ at: () => [P.X(down), P.Y(LIFT)], way: 'sideways', to: (x) => setDown(back(x)), axes: [{ label: 'Start of the fall', min: 110, max: 320, step: 5, get: () => down, set: setDown, say: (v) => `${v}°` }] });
  stage.choice({ label: 'How it rises', options: ['Straight', 'Smooth'], get: () => law, set: (i) => { law = i; } });
  stage.slider({ label: 'Turn the cam', color: 'e', min: 0, max: 360, step: 5, get: () => turn, set: (v) => { turn = v; }, say: (v) => `${v}°` });
  const put = (a, b, l) => () => { if (a < down - LEAST) { up = a; down = b; } else { down = b; up = a; } law = l; stage.update(); };
  return {
    checks: { rest: () => !stage.held && down - up >= 120, smooth: () => !stage.held && law === 1 && down - up >= 120, soft: () => !stage.held && law === 1 && down - up >= 120 && time() >= 115 },
    solve: { rest: put(90, 230, 0), smooth: put(90, 230, 1), soft: put(120, 240, 1) },
  };
});
