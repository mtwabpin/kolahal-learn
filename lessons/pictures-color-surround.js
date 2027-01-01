// Two gray squares in two surroundings: an experiment with one's own eyes. Pull one across to the other, or make them look equal and then take the surroundings away.
visual('pictures-color-surround', (stage) => {
  const W = 360, H = 262, SIZE = 56, Y = 56, HIGH = 178, HOME = 62, OTHER = 242, GRAY = 50;
  const FIELDS = [['Dark and light', [[0, 0, 12], [0, 0, 91]]], ['Red and green', [[4, 78, 47], [140, 62, 36]]]];
  let kind = 0, x = HOME, tone = GRAY, covered = false, met = false, moved = false; // met: the squares have touched, and the slider is there. moved: it was used, also when it is back at the same gray
  const svg = stage.svg(W, H, 'Two fields with a gray square in each. The left square can be pulled over to the right one');
  const fields = [0, 1].map((i) => svg.add('rect', { x: i * 180, y: 0, width: 180, height: HIGH, class: 'plain' }));
  const still = svg.add('rect', { x: OTHER, y: Y, width: SIZE, height: SIZE, class: 'plain' }), mine = svg.add('rect', { y: Y, width: SIZE, height: SIZE, class: 'plain' });
  // The handle hangs below the fields, so that nothing beside the gray changes how it looks.
  const stem = svg.add('line', { y1: HIGH + 4, y2: 210, class: 'e bold' }), halo = svg.add('circle', { cy: 222, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 222, r: 8, class: 'e grip' });
  const words = svg.add('text', { y: 254, class: 'middle' }, 'pull the left square');
  function draw() {
    fields.forEach((e, i) => { const [h, s, l] = FIELDS[kind][1][i]; svg.set(e, { style: `fill:${covered ? '#d0d0d0' : `hsl(${h} ${s}% ${l}%)`}` }); });
    svg.set(mine, { x, style: `fill:hsl(0 0% ${GRAY}%)` });
    svg.set(still, { style: `fill:hsl(0 0% ${tone}%)` });
    const at = x + SIZE / 2;
    svg.set(stem, { x1: at, x2: at });
    for (const e of [halo, grip]) svg.set(e, { cx: at });
    svg.set(words, { x: limit(at, 64, 296) });
  }
  stage.drawn(draw);
  const put = (v) => { x = limit(snap(v, 2), 8, OTHER - SIZE); };
  stage.handle({ at: () => [x + SIZE / 2, 222], way: 'sideways', to: (px) => put(px - SIZE / 2), axes: [{ label: 'The left square', min: 8, max: OTHER - SIZE, step: 2, get: () => x, set: put }] });
  const slider = stage.slider({ label: 'Lightness of the right square', color: 'a', min: 35, max: 65, step: 1, get: () => tone, set: (v) => { tone = v; moved = true; }, say: (v) => (covered ? `${v}%, left ${GRAY}%` : v === GRAY ? 'as at the start' : v > GRAY ? 'lighter' : 'darker') });
  stage.choice({ label: 'The surroundings', options: FIELDS.map(([n]) => n), get: () => kind, set: (v) => { kind = v; covered = false; } });
  const cover = stage.buttons([[() => (covered ? 'Show the surroundings' : 'Cover the surroundings'), () => { covered = !covered; }]]);
  const more = () => { if (!stage.held && x >= OTHER - SIZE - 1) met = true; slider.show(met); cover.show(met); };
  stage.again.push(more);
  more();
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { touch: () => !stage.held && !covered && kind === 0 && tone === GRAY && x >= OTHER - SIZE - 1, match: () => !stage.held && covered && kind === 0 && moved && x <= 110, tint: () => !stage.held && !covered && kind === 1 && x <= 110 },
    solve: { touch: go(() => { kind = 0; covered = false; tone = GRAY; put(OTHER); }), match: go(() => { met = true; kind = 0; put(HOME); tone = 57; moved = true; covered = true; }), tint: go(() => { kind = 1; covered = false; tone = GRAY; put(HOME); }) },
  };
});
