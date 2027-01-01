// A glowing bar of steel with a jet of water at one end. Each place cools at its own rate, and its way through the chart of time and temperature says what the steel becomes there.
visual('engineering-phase-quench', (stage) => {
  // Steel with 0.79% carbon and 0.76% manganese: when pearlite or bainite begins (1%) and ends (99%) at a temperature that is held, in s. Read off a published chart, rounded.
  const HEAT = [700, 650, 600, 550, 500, 450, 400, 350, 300, 250], BEGIN = [18, 3, 1.3, 0.9, 1.1, 2.2, 5.5, 20, 70, 140], END = [500, 40, 9, 5.5, 8, 26, 95, 370, 1500, 8000], A1 = 727, MS = 220;
  const KINDS = [{ name: 'Plain steel', slow: 1 }, { name: 'Alloyed steel', slow: 10 }];
  let place = 20, kind = 0, seen = [];
  const when = (list, t) => { if (t > 700) return list[0] * (27 / (A1 - t)) ** 3; const k = limit(Math.floor((700 - t) / 50), 0, 8), f = (HEAT[k] - t) / 50; return Math.exp(Math.log(list[k]) * (1 - f) + Math.log(list[k + 1]) * f) * 1; };
  // A thick piece whose surface is cooled from 850 °C with water of 20 °C: the exact solution of the equation of heat, for a heat transfer of 15 000 W/(m²·K).
  // At 700 °C it cools 3 to 20 mm deep as the table of ASTM A255 says, within 15%.
  const erfcx = (x) => { if (x > 5) return (1 - 0.5 / x / x) / (x * Math.sqrt(Math.PI)); const q = 1 / (1 + 0.3275911 * x); return q * (0.254829592 + q * (-0.284496736 + q * (1.421413741 + q * (-1.453152027 + q * 1.061405429)))); };
  const heat = (x, s) => { const l = 2 * Math.sqrt(6.5e-6 * s), u = x / 1000 / l; return 850 - 830 * Math.exp(-u * u) * (erfcx(u) - erfcx(u + 1.5e4 * l / 2 / 28)); };
  /** The cooling curve of a place, and what has become of the steel: in each short time as much as at that temperature, added up. */
  function cool(x, slow) {
    const way = [];
    let done = 0, t = 850, s = 0.02;
    for (; s < 3e4 && t > 25; s *= 1.02) {
      t = heat(x, s);
      way.push([s, t]);
      if (t < A1 && t > MS && done < 0.9999) {
        const a = when(BEGIN, t) * slow, n = Math.log(458) / Math.log(when(END, t) / when(BEGIN, t)), k = 0.01005 / a ** n;
        done = 1 - Math.exp(-k * ((-Math.log(1 - done) / k) ** (1 / n) + s * 0.02) ** n);
      }
    }
    return { way, hard: 1 - done };
  }
  const svg = stage.svg(360, 322, 'A bar of steel with water at its left end, and a chart of temperature against time');
  const BX = (v) => 34 + v * 7.8, TOP = 16, BOTTOM = 46;
  svg.add('path', { d: 'M8 31H26M8 25C14 25 20 22 25 12M8 37C14 37 20 40 25 50', class: 'a bold' });
  svg.add('rect', { x: 34, y: TOP, width: 312, height: 30, class: 'f area plain' });
  const painted = Array.from({ length: 80 }, (_, k) => svg.add('rect', { x: BX(k / 2), y: TOP, width: 4.1, height: 30, class: 'plain' }));
  svg.add('rect', { x: 34, y: TOP, width: 312, height: 30, class: 'f bold' });
  for (const v of [10, 20, 30, 40]) svg.add('text', { x: BX(v), y: 96, class: v === 40 ? 'end' : 'middle' }, v === 40 ? '40 mm' : v);
  const stem = svg.add('path', { class: 'e bold' }), halo = svg.add('circle', { cy: 66, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 66, r: 8, class: 'e grip' });
  const plot = stage.plot({ svg, x: [-1, 4], y: [0, 850], box: [44, 124, 346, 300], xStep: 1, yStep: 200, numbers: false });
  for (const v of [200, 400, 600, 800]) svg.add('text', { x: 38, y: plot.Y(v) + 4, class: 'end' }, v);
  for (const [k, w] of [[-1, '0.1 s'], [0, '1 s'], [1, '10 s'], [2, '100 s'], [3, '1000 s']]) svg.add('text', { x: plot.X(k), y: 316, class: 'middle' }, w);
  svg.add('text', { x: 14, y: 117 }, '°C');
  plot.inside.add('path', { d: `M44 ${plot.Y(A1)}H346`, class: 'f dashed' });
  plot.inside.add('path', { d: `M44 ${plot.Y(MS)}H346`, class: 'd dashed' });
  const zone = plot.inside.add('path', { class: 'c area plain' }), lines = [0, 1].map(() => plot.inside.add('path', { class: 'c bold' })), way = plot.inside.add('path', { class: 'e heavy' });
  svg.add('text', { x: 52, y: plot.Y(70), class: 'd' }, 'martensite');
  const zoneText = svg.add('text', { class: 'c middle', y: plot.Y(600) }, 'pearlite');
  function draw() {
    const slow = KINDS[kind].slow, list = (l) => { const r = []; for (let t = 715; t >= 250; t -= 15) r.push([Math.log10(when(l, t) * slow), t]); return r.map(([x, t]) => `${round(Math.min(plot.X(x), 420), 1)} ${round(plot.Y(t), 1)}`); };
    const a = list(BEGIN), b = list(END), now = cool(place, slow);
    svg.set(lines[0], { d: `M${a.join('L')}` });
    svg.set(lines[1], { d: `M${b.join('L')}` });
    svg.set(zone, { d: `M${a.join('L')}L${b.reverse().join('L')}Z` });
    svg.set(zoneText, { x: plot.X(kind ? 2.9 : 2.1) });
    svg.set(way, { d: `M${now.way.filter((_, k) => k % 4 === 0).map(([s, t]) => `${round(plot.X(Math.log10(s)), 1)} ${round(plot.Y(t), 1)}`).join('L')}` });
    svg.set(stem, { d: `M${BX(place)} ${TOP}V58` });
    for (const e of [halo, grip]) svg.set(e, { cx: BX(place) });
    painted.forEach((e, k) => { const h = seen[k]; svg.show(e, h !== undefined); if (h !== undefined) svg.set(e, { class: `plain ${h >= 0.5 ? 'd' : 'c'} solid`, style: `fill-opacity:${h >= 0.5 ? 0.25 + (h - 0.5) * 1.3 : 0.25 + (0.5 - h) * 1.3}` }); });
  }
  /** Where the finger has been, the bar keeps its color. */
  const look = (from, to) => { for (let k = Math.floor(Math.min(from, to) * 2); k <= Math.floor(Math.max(from, to) * 2) && k < 80; k++) seen[k] ??= cool(k / 2 + 0.25, KINDS[kind].slow).hard; };
  look(place, place);
  stage.drawn(draw);
  const hard = () => cool(place, KINDS[kind].slow).hard;
  stage.numbers(() => `[e:${say(place, 1)} mm] from the water | [d:${say(hard() * 100, 0)}% martensite], [c:${say(100 - hard() * 100, 0)}% pearlite]`);
  const put = (v) => { const was = place; place = limit(snap(v, 0.1), 0.5, 39.5); look(was, place); };
  stage.handle({ at: () => [BX(place), 66], way: 'sideways', to: (x) => put((x - 34) / 7.8), axes: [{ label: 'Distance from the water', min: 0.5, max: 39.5, step: 0.1, get: () => place, set: put, say: (v) => `${say(v, 1)} mm` }] });
  stage.choice({ label: 'The steel', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { if (i !== kind) { kind = i; seen = []; look(place, place); } } });
  const go = (x, k) => () => { if (k !== kind) { kind = k; seen = []; } put(x); stage.update(); };
  return {
    checks: { hard: () => !stage.held && kind === 0 && hard() >= 0.95, mixed: () => !stage.held && kind === 0 && hard() > 0.2 && hard() < 0.8, alloyed: () => !stage.held && kind === 1 && hard() > 0.4 && hard() < 0.6 },
    solve: { hard: go(1, 0), mixed: go(4.7, 0), alloyed: go(18.7, 1) },
  };
});
