// Attention: the last word of a sentence asks, and each word gets a share by how well its arrow fits the asking one (a dot product, then a softmax). The
// shares add up to 1. The arrows are chosen by hand, two numbers each, so that they mean something one can read.
visual('learning-machines-attention', (stage) => {
  const W = 360, H = 328, S = 36, CX = 180, CY = 256, MOST = 2;
  const ENDS = ['big', 'small'], ASK = [[1.1, 1], [-1.1, 1]];
  const LITTLE = [0, -1];
  // Each word with its arrow: to the right what is put in, to the left what holds something, up for things, down for the little words.
  const WORDS = [['The', LITTLE], ['box', [2, 1.6]], ['does', LITTLE], ['not', LITTLE], ['fit', [0.4, 0.3]], ['in', LITTLE], ['the', LITTLE], ['bag', [-2, 1.6]], ['.', LITTLE], ['It', [0, 1.6]], ['is', LITTLE], ['too', LITTLE], ['', LITTLE]];
  const ME = WORDS.length - 1;
  let end = 0, ask = [...ASK[0]];
  const softmax = (s) => { const m = Math.max(...s), e = s.map((v) => Math.exp(v - m)), all = e.reduce((a, b) => a + b); return e.map((v) => v / all); };
  const shares = () => softmax(WORDS.map(([, k]) => k[0] * ask[0] + k[1] * ask[1]));

  const svg = stage.svg(W, H, 'A sentence, lines from its last word to the others, thicker for a larger share, and below the arrow of the asking word among the places of the others');
  const lines = svg.group(), shapes = svg.group();
  // Where each word stands: two lines of text, as wide as the letters need.
  const wide = (w) => (w === '.' ? 8 : w.length * 9 + 10), PLACES = [];
  let x = 8;
  WORDS.forEach(([w], i) => { if (i === 9) x = 78; const l = wide(w || 'small'); PLACES.push([x, i < 9 ? 24 : 112, l]); x += l + (w === 'bag' ? 0 : 5); });
  const mid = (i) => PLACES[i][0] + PLACES[i][2] / 2;
  const box = WORDS.map((_, i) => { const [px, py, l] = PLACES[i]; return shapes.add('rect', { x: px, y: py, width: l, height: 28, rx: 8, class: i === ME ? 'e area bold' : 'a area plain' }); });
  const names = WORDS.map(([w], i) => shapes.add('text', { x: mid(i), y: PLACES[i][1] + 20, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:17px;font-weight:500' }, w));
  const parts = WORDS.map((_, i) => shapes.add('text', { x: mid(i), y: i < 9 ? 16 : 156, class: `${i === ME ? 'e' : 'a'} middle`, style: 'stroke:none;fill:var(--c);font-weight:600' }));
  const ties = WORDS.map((_, i) => lines.add('path', { class: 'a' }));
  // Below: the places of the words, and the arrow that asks.
  const X = (v) => CX + v * S, Y = (v) => CY - v * S;
  shapes.add('rect', { x: 2, y: 164, width: W - 4, height: H - 166, rx: 12, class: 'grid' });
  shapes.add('path', { d: `M${X(-4.6)} ${Y(0)}H${X(4.6)}M${X(0)} ${170}V${H - 6}`, class: 'grid' });
  shapes.add('text', { x: 10, y: Y(0) - 6 }, 'holds things');
  shapes.add('text', { x: W - 10, y: Y(0) - 6, class: 'end' }, 'is put in');
  // Each name has a few places beside its dot, and takes the first one that the ring of the arrow doesn't cover.
  const dots = [[1, 'box', [0, 25], [0, -16], [17, 5]], [7, 'bag', [0, 25], [0, -16], [-17, 5]], [9, 'It', [-11, -4], [12, -4], [-11, 20]], [4, 'fit', [11, 14], [12, -6], [-11, 14], [-12, -6]], [0, 'all little words', [12, 5], [-12, 5]]].map(([i, w, ...spots]) => {
    const [a, b] = WORDS[i][1], name = shapes.add('text', {}, w);
    return [i, shapes.add('circle', { cx: X(a), cy: Y(b), class: 'a dot' }), name, spots.map(([dx, dy]) => [X(a) + dx, Y(b) + dy, dx < 0 ? ' end' : dx ? '' : ' middle', w.length * 8 * (dx < 0 ? -0.5 : dx ? 0.5 : 0), w.length * 4])];
  });
  const clear = ([x, y, , mid, half]) => Math.max(0, Math.abs(X(ask[0]) - x - mid) - half) ** 2 + Math.max(0, Math.abs(Y(ask[1]) - y + 5) - 6) ** 2 > 15 ** 2;
  const arrow = svg.arrow('e bold'), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const p = shares();
    svg.set(names[ME], {}, ENDS[end]);
    p.forEach((v, i) => {
      if (i !== ME) svg.set(box[i], { style: `fill-opacity:${round(0.06 + v * 0.75, 3)}` });
      svg.set(parts[i], {}, v >= 0.045 && WORDS[i][0] !== '.' ? `${say(v * 100, 0)}%` : '');
      if (i === ME) return;
      const a = mid(ME), b = mid(i), up = i < 9;
      svg.set(ties[i], { d: up ? `M${a} 112C${a} 76 ${b} 92 ${b} 53` : `M${a} 112C${a} 92 ${b} 92 ${b} 112`, style: `stroke-width:${round(0.6 + v * 15, 2)};stroke-opacity:${round(0.25 + v * 0.6, 2)};stroke-linecap:butt` });
    });
    for (const [i, c, name, spots] of dots) { const [x, y, side] = spots.find(clear) ?? spots[0]; svg.set(c, { r: 5 + p[i] * 7 }); svg.set(name, { x, y, class: `a strong${side}` }); }
    arrow.to(X(0), Y(0), X(ask[0]), Y(ask[1]));
    for (const c of [halo, grip]) svg.set(c, { cx: X(ask[0]), cy: Y(ask[1]) });
  });
  /** Close to the middle it goes to the middle: a finger can't hit one point. */
  const put = (a, b) => { ask = Math.hypot(a, b) < 0.28 ? [0, 0] : [limit(snap(a, 0.1), -MOST, MOST), limit(snap(b, 0.1), -1.7, MOST)]; };
  stage.handle({
    at: () => [X(ask[0]), Y(ask[1])], to: (a, b) => put((a - CX) / S, (CY - b) / S),
    axes: [
      { label: 'The asking arrow, sideways', min: -MOST, max: MOST, step: 0.1, get: () => ask[0], set: (v) => put(v, ask[1]) },
      { label: 'The asking arrow, up and down', min: -1.7, max: MOST, step: 0.1, get: () => ask[1], set: (v) => put(ask[0], v) },
    ],
  });
  stage.choice({ label: 'The last word', options: ENDS, get: () => end, set: (v) => { end = v; ask = [...ASK[v]]; } });
  const go = (e, a, b) => () => { end = e; ask = [a, b]; stage.update(); };
  return {
    checks: {
      other: () => !stage.held && end === 1 && ask.every((v, a) => v === ASK[1][a]),
      even: () => !stage.held && Math.hypot(...ask) < 0.15,
      sure: () => !stage.held && Math.max(...shares()) > 0.95,
    },
    solve: { other: go(1, ...ASK[1]), even: go(1, 0, 0), sure: go(1, -2, 2) },
  };
});
