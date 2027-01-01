// Air in a cylinder that a finger squeezes. It gets hot from that alone, and from about a thirteenth of its room on, fuel catches fire in it without a spark.
visual('things-engine-diesel', (stage) => {
  // Kelvin = °C + 273. Squeezing to 1/r makes the air r^0.35 times as hot. Without any loss of heat it would be r^0.4; measured in engines: r^0.33 to r^0.38. FUEL and MIX are rounded: diesel fuel catches more readily than a mixture with gasoline.
  const WARM = 313, LOSS = 0.35, FUEL = 500, MIX = 550, MOST = 20, FLAME = 1900;
  let ratio = 1, kind = 0, lit = false, sprayed = false, t = 0;
  const celsius = () => WARM * ratio ** LOSS - 273, shown = () => Math.round(celsius() / 10) * 10; // what is shown decides, so that 500 °C is 500 °C
  function squeeze(r) {
    r = limit(r, 1, MOST);
    if (lit && r < ratio - 0.2) lit = false; // the burned gas is let out, and fresh air comes in
    if (!lit) { ratio = r; sprayed = false; }
    else ratio = Math.max(ratio, r);
    if (kind && shown() >= MIX) lit = true;
  }

  const W = 360, H = 322, L = 56, Q = 190, TOP = 44, ROOM = 200, MID = (L + Q) / 2, TX = 250, T0 = 262, TH = 210;
  const svg = stage.svg(W, H, 'A cylinder with a piston that is pushed up from below, and a thermometer for the air in it');
  const gas = svg.add('rect', { x: L, y: TOP, width: Q - L }), spray = svg.add('path', { class: 'b bold' }), COUNT = 48;
  const bits = Array.from({ length: COUNT }, (_, i) => ({ u: (i * 0.618034) % 1, v: (i + 0.5) / COUNT, a: i * 2.4, fuel: i % 6 === 0 })), dots = bits.map(() => svg.add('circle', { r: 2.5 }));
  svg.add('path', { d: `M${L - 12} 20H${Q + 12}V${TOP}H${L - 12}Z`, class: 'f area' });
  svg.add('path', { d: `M${L - 6} ${TOP}V300M${Q + 6} ${TOP}V300`, class: 'f', style: 'stroke-width:12;stroke-linecap:butt;stroke-opacity:.45' });
  const nozzle = svg.add('path', { d: `M${MID - 6} 8H${MID + 6}V38L${MID} ${TOP + 3}L${MID - 6} 38Z`, class: 'b solid', style: 'stroke:var(--card)' });
  const rod = svg.add('path', { class: 'f', style: 'stroke-width:16;stroke-linecap:butt' }), piston = svg.add('rect', { x: L + 1, width: Q - L - 2, height: 30, rx: 2, class: 'f solid', style: 'stroke:var(--card)' });
  const grip = [svg.add('circle', { cx: MID, r: 9, class: 'e grip' }), svg.add('circle', { cx: MID, r: 15, class: 'e halo' })], arrows = [-34, 34].map((x) => [MID + x, svg.arrow('c heavy')]);
  // The thermometer, 0 to 700 °C, and the heat from which the fuel catches.
  const Y = (c) => T0 - limit(c, 0, 700) / 700 * TH;
  svg.add('rect', { x: TX - 9, y: T0 - TH - 10, width: 18, height: TH + 22, rx: 9, class: 'f' });
  svg.add('circle', { cx: TX, cy: T0 + 18, r: 15, class: 'c solid' });
  const column = svg.add('rect', { x: TX - 5, width: 10, class: 'c solid plain' });
  for (let c = 0; c <= 600; c += 200) { svg.add('path', { d: `M${TX - 15} ${Y(c)}H${TX - 9}`, class: 'f' }); svg.add('text', { x: TX - 18, y: Y(c) + 4, class: 'end' }, c); }
  const mark = svg.add('path', { class: 'b bold dashed' }), words = [svg.add('text', { x: TX + 20, class: 'b' }), svg.add('text', { x: TX + 20, class: 'b' })], value = svg.add('text', { x: TX + 20, class: 'c strong' });

  function draw() {
    const h = ROOM / ratio, y = TOP + h, hot = celsius(), goal = kind ? MIX : FUEL, heat = limit((hot - 40) / 600, 0, 1);
    svg.set(gas, { height: h, class: `${lit ? 'b' : 'c'} plain`, style: `fill:var(--c);fill-opacity:${lit ? 0.9 : round(0.06 + 0.5 * heat, 2)}` });
    bits.forEach((b, i) => { svg.set(dots[i], { cx: L + 5 + b.u * (Q - L - 10), cy: TOP + 3 + b.v * Math.max(h - 6, 0), r: kind && b.fuel ? 3.5 : 2.5, class: `${lit ? 'c' : kind && b.fuel ? 'b' : 'a'} solid plain` }); });
    svg.show(nozzle, !kind);
    const down = Math.min(h - 2, 46);
    svg.set(spray, { d: [-1, -0.5, 0, 0.5, 1].map((k) => `M${MID + k * 6} ${TOP + 4}L${round(MID + k * (20 + down * 0.5), 1)} ${round(TOP + Math.max(down, 6), 1)}`).join('') });
    svg.show(spray, sprayed && !lit);
    svg.set(piston, { y });
    svg.set(rod, { d: `M${MID} ${y + 28}V${Math.max(y + 34, 316)}` });
    for (const g of grip) svg.set(g, { cy: y + 46 });
    for (const [x, a] of arrows) { if (lit) a.to(x, y + 38, x, y + 78, 14); else a.show(false); }
    svg.set(column, { y: lit ? Y(700) - 4 : Y(hot), height: T0 + 10 - (lit ? Y(700) - 4 : Y(hot)) });
    svg.set(mark, { d: `M${TX - 14} ${Y(goal)}H${TX + 18}` });
    // The words of the mark go below it while the value is above.
    const at = Y(goal), near = lit ? Y(700) + 4 : Y(hot) + 5;
    svg.set(value, { y: !lit && near > at - 16 && near < at + 42 ? (near < at ? at - 16 : at + 44) : near }, lit ? 'on fire' : `${shown()} °C`);
    words.forEach((w, i) => svg.set(w, { y: at + 5 + i * 17 }, [kind ? 'mix catches' : 'fuel catches', 'by itself'][i]));
  }
  stage.drawn(draw);
  const grab = () => TOP + ROOM / ratio + 46;
  stage.handle({
    at: () => [MID, grab()], to: (x, y) => squeeze(ROOM / Math.max(y - 46 - TOP, ROOM / MOST)), way: 'upright',
    axes: [{ label: 'Squeeze the air', min: 1, max: MOST, step: 1, get: () => ratio, set: squeeze, say: (v) => `to 1/${Math.round(v)}, ${shown()} °C` }],
  });
  stage.numbers(() => `${ratio < 1.05 ? 'not squeezed yet' : `squeezed to **1/${say(ratio, ratio < 9.95 ? 1 : 0)}** of its room`} | ${lit ? '[c:burning]' : `[c:${shown()} °C]`}`);
  const inject = () => { if (!kind && !lit) { sprayed = true; if (shown() >= FUEL) lit = true; } };
  const fill = (k) => { kind = k; lit = sprayed = false; ratio = 1; };
  stage.choice({ label: 'What is in the cylinder', options: ['Air', 'Air with gasoline'], get: () => kind, set: fill });
  const row = stage.buttons([['Let in diesel fuel', inject]]);
  stage.again.push(() => row.show(!kind));
  row.show(true);
  // The bits of air fly faster the hotter it is.
  stage.motion((s) => {
    t += s;
    const fast = 0.35 * Math.sqrt((lit ? FLAME : celsius() + 273) / WARM), h = ROOM / ratio;
    for (const b of bits) {
      b.u += Math.cos(b.a) * fast * s; b.v += Math.sin(b.a) * fast * s * (Q - L) / Math.max(h, 30);
      if (b.u < 0 || b.u > 1) { b.a = Math.PI - b.a; b.u = limit(b.u, 0, 1); }
      if (b.v < 0 || b.v > 1) { b.a = -b.a; b.v = limit(b.v, 0, 1); }
    }
    draw();
  }, { held: false });
  return {
    checks: { ten: () => !kind && sprayed && !lit && ratio > 9 && ratio < 11.5, fire: () => !kind && lit, knock: () => kind === 1 && lit },
    solve: {
      ten: () => { fill(0); squeeze(10); inject(); stage.update(); }, fire: () => { fill(0); squeeze(18); inject(); stage.update(); },
      knock: () => { fill(1); squeeze(17); stage.update(); },
    },
    film: {
      ten: async (film) => { await film.set(0, 10); await film.press('Let in diesel fuel'); },
      fire: async (film) => { await film.set(0, 18); await film.press('Let in diesel fuel'); },
      knock: async (film) => { await film.set(1, 1); await film.set(0, 17); },
    },
  };
});
