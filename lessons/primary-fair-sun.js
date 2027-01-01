// Two things that go together: on hot days more ice creams are sold, and more people swim. A finger pulls the sun up, closes the stand, and closes
// the lake. Neither of the two makes the other: the sun makes both.
visual('primary-fair-sun', (stage) => {
  const WARM = [15, 20, 25, 30, 35], ICE = [1, 3, 5, 8, 10], SWIM = [0, 2, 4, 7, 9], Y = (i) => 112 - i * 20, SUN = 180;
  let sun = 1, stand = true, lake = true, tried = [false, false];
  const ice = () => (stand ? ICE[sun] : 0), swim = () => (lake ? SWIM[sun] : 0);

  const svg = stage.svg(360, 316, 'The sun between a stand with ice cream on the left and a lake with swimmers on the right');
  const glow = svg.add('circle', { cx: SUN, r: 34, class: 'b area plain' });
  const scale = svg.add('path', { d: `M${SUN} ${Y(0)}V${Y(4)}`, class: 'grid' });
  const ways = [svg.arrow('b bold'), svg.arrow('b bold')];
  const rays = svg.add('path', { class: 'b bold' }), halo = svg.add('circle', { cx: SUN, r: 19, class: 'b halo' }), ball = svg.add('circle', { cx: SUN, r: 14, class: 'b grip' }), warm = svg.add('text', { class: 'strong b', x: SUN + 50 });
  svg.add('path', { d: 'M0 306H172', class: 'd heavy' });
  // The stand: a roof with stripes, a counter, and a shutter when it is closed.
  svg.add('path', { d: 'M12 116H150L160 142H2Z', class: 'c area' });
  for (let i = 0; i < 4; i++) svg.add('path', { d: `M${29 + i * 34.5} 116h17.2l${(i - 1.5) * 2.4 + 1.2} 26h-20Z`, class: 'c solid plain' });
  svg.add('path', { d: 'M12 142V304M150 142V304M4 262H158', class: 'f heavy' });
  const cones = svg.group(), shut = svg.group();
  shut.add('rect', { x: 15, y: 146, width: 132, height: 113, class: 'f area' });
  for (let y = 162; y < 255; y += 16) shut.add('path', { d: `M15 ${y}h132`, class: 'f' });
  shut.add('text', { x: 81, y: 208, class: 'strong middle' }, 'closed');
  svg.add('text', { x: 81, y: 288, class: 'strong middle c' }, 'ice creams');
  svg.add('path', { d: 'M196 196Q196 176 220 176H336Q358 176 358 196V284Q358 304 336 304H220Q196 304 196 284Z', class: 'a area' });
  const people = svg.group(), rope = svg.group();
  for (let i = 0; i < 9; i++) rope.add('rect', { x: 198 + i * 17.6, y: 236, width: 17.6, height: 10, class: i % 2 ? 'f area plain' : 'c solid plain' });
  rope.add('text', { x: 277, y: 226, class: 'strong middle' }, 'closed');
  svg.add('text', { x: 277, y: 168, class: 'strong middle a' }, 'swimmers');
  function draw() {
    const y = Y(sun), r = 20 + sun * 2;
    for (const e of [glow, halo, ball]) svg.set(e, { cy: y });
    svg.set(glow, { r: 26 + sun * 4 });
    svg.set(rays, { d: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + 0.3; return `M${round(SUN + r * Math.cos(a), 1)} ${round(y + r * Math.sin(a), 1)}l${round((3 + sun * 2) * Math.cos(a), 1)} ${round((3 + sun * 2) * Math.sin(a), 1)}`; }).join('') });
    svg.set(warm, { y: y + 5 }, `${WARM[sun]} °C`);
    cones.clear();
    for (let i = 0; i < ice(); i++) {
      const x = 32 + (i % 5) * 25, top = 166 + Math.floor(i / 5) * 48;
      cones.add('path', { d: `M${x - 7} ${top}L${x} ${top + 26}L${x + 7} ${top}Z`, class: 'b solid', style: 'stroke-width:1' });
      cones.add('circle', { cx: x, cy: top - 4, r: 9, class: 'c solid', style: 'stroke:var(--card);stroke-width:1' });
    }
    people.clear();
    for (let i = 0; i < swim(); i++) {
      const x = 222 + (i % 4) * 36 + Math.floor(i / 4) % 2 * 9 - (i === 8 ? -45 : 0), h = 204 + Math.floor(i / 4) * 36;
      people.add('circle', { cx: x, cy: h, r: 8, class: 'e solid plain' });
      people.add('path', { d: `M${x - 14} ${h + 13}q7 -7 14 0t14 0`, class: 'a bold' });
    }
    svg.show(shut, !stand);
    svg.show(rope, !lake);
    // What the two tries have shown.
    const both = tried[0] && tried[1];
    svg.show(scale, !both);
    if (both) { ways[0].to(SUN - 34, y + 6, 124, 106, 13); ways[1].to(SUN + 24, y + 30, 262, 148, 13); } else for (const w of ways) w.show(false);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [SUN, Y(sun)], way: 'upright', to: (x, y) => { sun = limit(Math.round((112 - y) / 20), 0, 4); },
    axes: [{ label: 'Sun', min: 0, max: 4, step: 1, get: () => sun, set: (v) => { sun = v; }, say: (v) => `${WARM[v]} degrees` }],
  });
  stage.numbers(() => `[c:Ice creams]: **${ice()}** | [a:Swimmers]: **${swim()}**`);
  const note = () => { if (!stand && swim()) tried[0] = true; if (!lake && ice()) tried[1] = true; };
  stage.buttons([
    [() => (stand ? 'Close the stand' : 'Open the stand'), () => { stand = !stand; note(); }],
    [() => (lake ? 'Close the lake' : 'Open the lake'), () => { lake = !lake; note(); }],
  ]);
  const go = (s, a, b) => () => { [sun, stand, lake] = [s, a, b]; note(); stage.update(); };
  return {
    checks: { hot: () => sun === 4 && stand && lake && !stage.held, stand: () => !stand && lake && swim() > 0, lake: () => stand && !lake && ice() > 0 && tried[0] },
    solve: { hot: go(4, true, true), stand: go(4, false, true), lake: () => { tried[0] = true; go(4, true, false)(); } },
    film: {
      stand: async (film) => { await film.press('Close the stand', 1.4); },
      lake: async (film) => { await film.press('Open the stand', 0.7); await film.press('Close the lake', 1.5); },
    },
  };
});
