// x² with a strip of b · x beside it. Half of the strip is pulled below the square, and what the large square still lacks is a
// corner of (b/2)².
visual('math-completing-the-square', (stage) => {
  const U = 24, X = 34, Y = 30, HEIGHT = 252;
  let x = 4, b = 6, piece = {}; // piece is {} at its first place, { x, y } where it was left, or { laid: true } below the square
  const svg = stage.svg(360, HEIGHT, 'A square with a strip beside it. Half of the strip can be moved below the square');
  const under = svg.group(), over = svg.group();
  /** The middle of the half strip at its first place, and below the square. */
  const first = () => ({ x: X + (x + b * 0.75) * U, y: Y + x / 2 * U }), below = () => ({ x: X + x / 2 * U, y: Y + (x + b / 4) * U, flat: true });
  const far = (s, t) => Math.hypot(s.x - t.x, s.y - t.y);
  const place = () => (piece.laid ? below() : piece.x === undefined ? first() : { ...piece, flat: far(piece, below()) < 80 });

  stage.drawn(() => {
    const s = x * U, half = b / 2 * U, h = say(b / 2), at = place();
    const box = (g, left, top, w, high, className) => g.add('rect', { x: left, y: top, width: w, height: high, class: className });
    const word = (left, top, text, color) => under.add('text', { x: left, y: top + 5, class: `${color} strong middle` }, text);
    under.clear();
    over.clear();
    box(under, X, Y, s, s, 'a area');
    box(under, X, Y, s, s, 'a bold');
    if (s > 30) word(X + s / 2, Y + s / 2, 'x²', 'a');
    word(X + s / 2, Y - 15, 'x', 'a');
    word(X - 18, Y + s / 2, 'x', 'a');
    box(under, X + s, Y, half, s, 'd area');
    box(under, X + s, Y, half, s, 'd bold');
    if (half > 42) word(X + s + half / 2, Y + s / 2, `${h}x`, 'd');
    word(X + s + half / 2, Y - 15, h, 'd');
    if (piece.laid) {
      word(X - 18, Y + s + half / 2, h, 'd');
      box(under, X + s, Y + s, half, half, 'c bold dashed');
      if (half > 30) word(X + s + half / 2, Y + s + half / 2, say(b * b / 4), 'c');
    } else {
      box(under, X, Y + s, s, half, 'f dashed');
      if (piece.x === undefined) word(X + s + half * 1.5, Y - 15, h, 'd');
      else box(under, X + s + half, Y, half, s, 'f dashed');
    }
    const [w, high] = at.flat ? [s, half] : [half, s], left = at.x - w / 2, top = at.y - high / 2;
    over.add('rect', { x: left, y: top, width: w, height: high, class: 'plain', style: 'fill:var(--card)' });
    box(over, left, top, w, high, 'd area');
    box(over, left, top, w, high, 'd bold');
    over.add('circle', { cx: at.x, cy: at.y, r: 14, class: 'e halo' });
    over.add('circle', { cx: at.x, cy: at.y, r: 8, class: 'e grip' });
  });
  stage.numbers(() => {
    const area = x * x + b * x, corner = b * b / 4;
    const start = `$\\a{x^2} + \\d{${b}x} = ${round(area)}$`;
    return piece.laid ? `${start} | $(x + \\d{${round(b / 2)}})^2 = ${round(area)} + \\c{${round(corner)}} = ${round(area + corner)}$` : start;
  });
  stage.handle({
    at: () => { const p = place(); return [p.x, p.y]; },
    to: (px, py) => {
      const p = { x: limit(px, 24, 336), y: limit(py, 24, HEIGHT - 24) };
      piece = far(p, below()) < 44 ? { laid: true } : far(p, first()) < 12 ? {} : p;
    },
    axes: [{ label: 'Place of the half strip', min: 0, max: 1, step: 1, get: () => (piece.laid ? 1 : 0), set: (v) => { piece = v ? { laid: true } : {}; }, say: (v) => ['at the side', 'below the square'][v] }],
  });
  // A piece that lies about goes back to its place when the sizes change.
  const again = () => { if (!piece.laid) piece = {}; };
  stage.slider({ letter: 'b', label: 'width of the strip', color: 'd', min: 2, max: 8, get: () => b, set: (v) => { b = v; again(); } });
  stage.slider({ letter: 'x', label: 'side of the square', color: 'a', min: 1, max: 5, step: 0.5, get: () => x, set: (v) => { x = v; again(); } });
  const set = (...to) => () => { [x, b] = to; piece = { laid: true }; stage.update(); };
  return {
    checks: { half: () => !!piece.laid, sixteen: () => !!piece.laid && b === 8, solve: () => b === 6 && x === 3 },
    solve: { half: set(4, 6), sixteen: set(4, 8), solve: set(3, 6) },
  };
});
