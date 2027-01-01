// A quarter of a quarter of a quarter …: a square is cut into equal squares, each gets a color, and the one that is left is cut again. Pulling the corner
// of the square that is left makes it as large as the whole was, and the picture is the same.
visual('math-picture-third', (stage) => {
  const SIDE = 264, X = 48, Y = 10, MOST = 8;
  let parts = 2, zoom = 0, hold = null; // parts on a side: 2 (into 4) or 3 (into 9). zoom: how many times the square that is left was made as large as the whole
  const done = () => Math.floor(zoom + 1e-9), share = () => parts * parts - 1; // how many squares a cut gives away
  const long = (n) => (n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0')); // 10 000 with a space that doesn't break
  const corner = [X + SIDE, Y]; // what is left is always at the top right
  /** The place of the point: the lower left corner of the square that is left, in the picture as it is now. */
  const at = (z = zoom) => { const k = parts ** (z - Math.floor(z + 1e-9)) / parts; return [corner[0] - SIDE * k, corner[1] + SIDE * k]; };
  function pull(x, y) {
    const d = Math.max(20, ((corner[0] - x) + (y - corner[1])) / 2); // along the diagonal
    if (!hold) { const p = at(); hold = { zoom, d: corner[0] - p[0] }; }
    let z = hold.zoom + Math.log(d / hold.d) / Math.log(parts);
    const near = Math.round(z);
    if (Math.abs(z - near) < 0.07) z = near;
    zoom = limit(z, 0, MOST);
  }
  const svg = stage.svg(360, 284, 'A square cut into equal squares again and again, always in its corner');
  const clip = svg.add('clipPath', { id: 'picture-third-frame' });
  clip.append(svg.add('rect', { x: X, y: Y, width: SIDE, height: SIDE }));
  const inside = svg.group({ 'clip-path': 'url(#picture-third-frame)' });
  svg.add('rect', { x: X, y: Y, width: SIDE, height: SIDE, class: 'bold', style: 'stroke:var(--text)' });
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    // Let go near a whole step, and it is one.
    if (!stage.held && hold) { if (Math.abs(zoom - Math.round(zoom)) < 0.2) zoom = Math.round(zoom); hold = null; }
    inside.clear();
    const first = Math.max(0, done() - 1);
    for (let k = first; k < first + 9; k++) {
      // What is left after k cuts has this side now; its top right corner never moves.
      const side = SIDE * parts ** (zoom - k), s = side / parts;
      if (s < 1.2) { inside.add('rect', { x: corner[0] - side, y: corner[1], width: side, height: side, class: 'f solid plain' }); break; }
      for (let i = 0; i < parts; i++) for (let j = 0; j < parts; j++) {
        if (i === parts - 1 && j === 0) continue;
        const x = corner[0] - side + i * s, y = corner[1] + j * s, blue = i === 0 && j === 0, c = blue ? 'a' : parts === 3 ? 'f' : i === 0 ? 'b' : 'c';
        inside.add('rect', { x: round(x, 2), y: round(y, 2), width: round(s, 2), height: round(s, 2), class: `${c} area`, style: `fill-opacity:${blue ? 0.6 : c === 'f' ? 0.12 : 0.3};stroke-width:1.5` });
        if (blue && s > 52 && x > X - 1 && y > Y - 1 && y + s < Y + SIDE + 1) { const t = `1/${long((parts * parts) ** (k + 1))}`; inside.add('text', { x: x + s / 2, y: y + s / 2 + 5, class: 'middle strong', style: `fill:var(--text);font-size:${round(Math.min(15, s * 1.65 / t.length), 1)}px` }, t); } // a long number still fits its square
      }
    }
    svg.set(grip.root, { transform: `translate(${at().map((v) => round(v, 1)).join(' ')})` });
  });
  const left = () => (parts * parts) ** done();
  /** The share of blue so far. It is less than an eighth or a third at every step, so it isn't rounded up to that. */
  const blue = () => { const v = (1 - 1 / left()) / share(), near = round(v, 6), n = near < 1 / share() ? near : Math.floor(v * 1e6) / 1e6; return `${Math.abs(v - n) < 1e-12 ? '=' : '≈'} ${n}`; };
  stage.numbers(() => (done() ? `left: 1/${long(left())} of the whole | [a:blue ${blue()}]` : `[a:blue gets one of ${parts * parts} parts], and one is left`));
  stage.handle({ at, to: pull, axes: [{ label: 'How many times the corner was made larger', min: 0, max: MOST, step: 1, get: () => zoom, set: (v) => { zoom = v; } }] });
  stage.choice({ label: 'Each cut gives', options: ['4 parts', '9 parts'], get: () => parts - 2, set: (i) => { parts = i + 2; zoom = 0; } });
  const pulls = async (film, n) => { for (let k = 0; k < n; k++) { const p = at(); await film.move(p, [corner[0] - SIDE, corner[1] + SIDE], 0.8); await film.wait(0.3); } };
  const go = (p, z) => () => { parts = p; zoom = z; stage.update(); };
  return {
    checks: { again: () => !stage.held && parts === 2 && zoom === done() && zoom >= 1, small: () => !stage.held && parts === 2 && done() >= 5, nine: () => !stage.held && parts === 3 && done() >= 2 },
    solve: { again: go(2, 1), small: go(2, 5), nine: go(3, 2) },
    film: { again: (film) => pulls(film, 1), small: (film) => pulls(film, 4), nine: async (film) => { await film.press('9 parts', 0.5); await pulls(film, 2); } },
  };
});
