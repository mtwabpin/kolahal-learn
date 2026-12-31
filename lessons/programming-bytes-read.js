// Three bytes, pulled up and down, are read in two ways at once: as three letters, and as the color of a picture's dots.
visual('programming-bytes-read', (stage) => {
  const W = 360, H = 292, TOP = 80, FOOT = 240, BARS = [['R', 'c', 'red'], ['G', 'd', 'green'], ['B', 'a', 'blue']];
  const HEART = ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'];
  let bytes = [72, 105, 33], chosen = 1;
  /** The sign with this number in Unicode. Some numbers stand for something that isn't seen. */
  const sign = (n) => (n === 32 || n === 160 ? 'space' : n < 32 || (n > 126 && n < 160) || n === 173 ? 'no sign' : String.fromCodePoint(n));
  const svg = stage.svg(W, H, 'Three bars for three bytes, the letter that each stands for, and a picture in the color that they make together');
  const shapes = svg.group(), X = (i) => 34 + i * 64, Y = (v) => FOOT - v / 255 * (FOOT - TOP);
  function draw() {
    shapes.clear();
    shapes.add('text', { x: X(1), y: 14, class: 'middle' }, 'As text');
    shapes.add('text', { x: 283, y: 14, class: 'middle' }, 'As a color');
    BARS.forEach(([letter, c], i) => {
      const v = bytes[i], s = sign(v), x = X(i), word = s.length > 1;
      shapes.add('text', { x, y: word ? 40 : 45, class: 'middle', style: `stroke:none;fill:var(${word ? '--muted' : '--text'});font-size:${word ? 14 : 28}px;${word ? '' : 'font-family:var(--mono)'}` }, s);
      shapes.add('rect', { x: x - 11, y: TOP, width: 22, height: FOOT - TOP, rx: 6, class: 'grid' });
      shapes.add('rect', { x: x - 11, y: Y(v), width: 22, height: FOOT - Y(v), rx: Math.min(6, (FOOT - Y(v)) / 2), class: `${c} area` });
      shapes.add('circle', { cx: x, cy: Y(v), r: 14, class: `${c} halo`, style: i === chosen ? 'stroke-width:3;stroke-opacity:1' : '' });
      shapes.add('circle', { cx: x, cy: Y(v), r: 8, class: `${c} grip` });
      shapes.add('text', { x, y: 266, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, v);
      shapes.add('text', { x, y: 285, class: `${c} middle` }, letter);
    });
    // The picture: real colors, whatever the theme.
    const CELL = 18, left = 211, top = 80;
    HEART.forEach((row, r) => [...row].forEach((dot, k) => shapes.add('rect', {
      x: left + k * CELL, y: top + r * CELL, width: CELL - 1, height: CELL - 1, class: 'plain', style: `fill:${dot === '1' ? `rgb(${bytes})` : 'rgb(236,232,222)'}`,
    })));
    shapes.add('rect', { x: left + 3 * CELL - 1, y: top + 2 * CELL - 1, width: CELL + 1, height: CELL + 1, class: 'heavy', style: 'stroke:var(--card);stroke-width:6' });
    shapes.add('rect', { x: left + 3 * CELL - 1, y: top + 2 * CELL - 1, width: CELL + 1, height: CELL + 1, class: 'bold', style: 'stroke:var(--text)' });
    shapes.add('text', { x: 283, y: 246, class: 'middle' }, 'one dot of it:');
    shapes.add('text', { x: 283, y: 266, class: 'strong middle' }, bytes.join(', '));
  }
  stage.drawn(draw);
  BARS.forEach(([, , name], i) => stage.handle({
    at: () => [X(i), Y(bytes[i])], way: 'upright',
    to: (x, y) => { chosen = i; bytes[i] = limit(Math.round((FOOT - y) / (FOOT - TOP) * 255), 0, 255); },
    axes: [{ label: `Byte for ${name}`, min: 0, max: 255, step: 1, get: () => bytes[i], set: (v) => { chosen = i; bytes[i] = v; } }],
  }));
  stage.choice({ label: 'Which byte the buttons change', options: ['First', 'Second', 'Third'], get: () => chosen, set: (i) => { chosen = i; } });
  stage.stepper({ label: 'One up or down', max: 255, get: () => bytes[chosen], set: (v) => { bytes[chosen] = v; } });
  const set = (...list) => () => { bytes = list; stage.update(); };
  return {
    checks: {
      ho: () => bytes.join() === '72,111,33',
      yellow: () => bytes[0] >= 225 && bytes[1] >= 225 && bytes[2] <= 30,
      gray: () => Math.max(...bytes) - Math.min(...bytes) <= 6 && bytes[0] >= 60 && bytes[0] <= 200,
    },
    solve: { ho: set(72, 111, 33), yellow: set(255, 255, 0), gray: set(128, 128, 128) },
  };
});
