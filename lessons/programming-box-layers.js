// The room in and around a box: the edge of a card is pulled away from its words (padding), and the next card away from it (margin). The CSS shows the numbers.
visual('programming-box-layers', (stage) => {
  const W = 360, H = 250, L = 6, T = 8, WIDE = 232, CONTENT = 120, TALL = 76, NEXT = 42, CODE = 248;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  const has = { padding: 0, border: 2, margin: 0 }, MOST = { padding: 28, border: 8, margin: 20 };
  const across = () => CONTENT + 2 * has.padding + 2 * has.border, down = () => TALL + 2 * has.padding + 2 * has.border;

  const svg = stage.svg(W, H, 'A page with two cards on the left, and the CSS of the first card on the right');
  const shapes = svg.group();
  const rightEdge = () => [L + has.margin + across(), T + has.margin + down() / 2];
  const nextTop = () => [L + 205, T + 2 * has.margin + down()];
  const grip = ([x, y], c) => { shapes.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); shapes.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` }); };
  function draw() {
    const { padding: p, border: b, margin: m } = has, x = L + m, y = T + m, w = across(), h = down();
    shapes.clear();
    shapes.add('rect', { x: L - 2, y: T - 2, width: WIDE + 4, height: H - T - 2, rx: 6, class: 'f' });
    // Margin: outside, with the page showing through.
    if (m) shapes.add('path', { d: `M${L} ${T}h${w + 2 * m}v${h + 2 * m}h${-w - 2 * m}Z`, class: 'b dashed area', style: 'fill-opacity:.12' });
    // Border, then padding, then what is in the card.
    shapes.add('rect', { x, y, width: w, height: h, class: 'e solid plain' });
    shapes.add('rect', { x: x + b, y: y + b, width: w - 2 * b, height: h - 2 * b, class: 'plain', style: 'fill:var(--card)' });
    shapes.add('rect', { x: x + b, y: y + b, width: w - 2 * b, height: h - 2 * b, class: 'd area plain', style: 'fill-opacity:.4' });
    const cx = x + b + p, cy = y + b + p;
    shapes.add('rect', { x: cx, y: cy, width: CONTENT, height: TALL, class: 'plain', style: 'fill:var(--card)' });
    shapes.add('rect', { x: cx, y: cy, width: CONTENT, height: TALL, class: 'd area plain', style: 'fill-opacity:.15' });
    shapes.add('text', { x: cx, y: cy + 15, style: 'stroke:none;font-size:18px;font-weight:700;fill:var(--text)' }, 'Miso');
    ['Gray, white paws.', 'Comes when you', 'open a can.'].forEach((t, i) => shapes.add('text', { x: cx, y: cy + 34 + i * 18, style: 'stroke:none;font-size:13.5px;fill:var(--text)' }, t));
    const ny = nextTop()[1];
    shapes.add('rect', { x: L + 1, y: ny + 1, width: WIDE - 2, height: NEXT - 2, class: 'f area' });
    shapes.add('text', { x: L + 14, y: ny + 26, style: 'stroke:none;font-size:14px;fill:var(--text)' }, 'Fig, black, 3 years');
    // The code: the numbers have the colors of the drawing.
    const line = (k, words) => shapes.add('text', { x: CODE, y: 60 + k * 28, style: MONO }, words);
    line(0, '.card {');
    line(1, ' width: 120px;');
    [['padding', 'd', 2], ['border', 'e', 3], ['margin', 'b', 4]].forEach(([key, c, k]) => {
      shapes.add('rect', { x: CODE - 3, y: 60 + k * 28 - 18, width: 113, height: 26, rx: 6, class: `${c} area plain` });
      line(k, ` ${key}: ${has[key]}px;`);
    });
    line(5, '}');
    grip(rightEdge(), 'd');
    grip(nextTop(), 'b');
  }
  stage.drawn(draw);
  stage.numbers(() => `**${across()} px** wide = 120 + 2 · [d:${has.padding}] + 2 · [e:${has.border}]`);
  const axis = (key, label) => ({ label, min: 0, max: MOST[key], step: 1, get: () => has[key], set: (v) => { has[key] = v; } });
  // Each pixel is there twice, left and right or above and below, so the edge goes two for each.
  stage.handle({ at: rightEdge, way: 'sideways', to: (x) => { has.padding = limit(Math.round((x - L - has.margin - 2 * has.border - CONTENT) / 2), 0, MOST.padding); }, axes: [axis('padding', 'Padding in pixels')] });
  stage.handle({ at: nextTop, way: 'upright', to: (x, y) => { has.margin = limit(Math.round((y - T - down()) / 2), 0, MOST.margin); }, axes: [axis('margin', 'Margin in pixels')] });
  stage.stepper({ label: 'border', color: 'e', max: MOST.border, get: () => has.border, set: (v) => { has.border = v; } });
  const set = (padding, border, margin) => () => { Object.assign(has, { padding, border, margin }); stage.update(); };
  return {
    checks: {
      room: () => !stage.held && has.padding === 16,
      apart: () => !stage.held && has.margin === 12 && has.padding > 0,
      whole: () => !stage.held && has.border === 4 && across() === 176,
    },
    solve: { room: set(16, 2, 0), apart: set(16, 2, 12), whole: set(24, 4, 12) },
  };
});
