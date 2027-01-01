// Two messages are sent as two waves a quarter apart, so each moment is one of four points in a plane. The finger turns the two axes that the receiver reads by.
visual('engineering-radio-axes', (stage) => {
  const AWAY = 50; // how far the way through the air has turned the plane, in degrees
  const A = [1, 1, -1, 1, -1, -1], B = [1, -1, -1, 1, 1, -1];
  let turned = 0;
  const at = (a, b) => { const w = AWAY * Math.PI / 180; return [a * Math.cos(w) - b * Math.sin(w), a * Math.sin(w) + b * Math.cos(w)]; };
  /** What is read on the axis that stands at [angle] degrees. */
  const read = (a, b, angle) => { const [x, y] = at(a, b), w = angle * Math.PI / 180; return x * Math.cos(w) + y * Math.sin(w); };

  const svg = stage.svg(360, 262, 'Left a plane with four points and the two axes of the receiver. Right the two messages that were sent, and what each axis reads');
  const CX = 116, CY = 134, U = 42, R = 84;
  svg.add('circle', { cx: CX, cy: CY, r: R, class: 'grid' });
  const axes = ['e bold', 'a bold'].map((c) => svg.arrow(c)), drops = svg.add('path', { class: 'e dashed' });
  const points = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(() => svg.add('circle', { r: 7, class: 'dot' })), feet = points.map(() => svg.add('circle', { r: 4, class: 'e solid' }));
  const names = [svg.add('text', { class: 'e strong middle' }, 'I'), svg.add('text', { class: 'a strong middle' }, 'Q')];
  const grips = [svg.add('circle', { r: 14, class: 'e halo' }), svg.add('circle', { r: 8, class: 'e grip' })];
  const rows = [['A, as sent', 'd', A], ['B, as sent', 'b', B], ['I reads', 'e', null], ['Q reads', 'a', null]].map(([words, c, bits], i) => {
    const y = 38 + i * 62 + (i > 1 ? 8 : 0), x = (k) => 240 + k * 18;
    svg.add('text', { x: 240, y: y - 21, class: c }, words);
    svg.add('path', { d: `M238 ${y}H350`, class: 'grid' });
    const bars = A.map((_, k) => svg.add('rect', { x: x(k) + 1, width: 15, rx: 2, class: `${c} area` }));
    return { y, bars, bits };
  });

  stage.drawn(() => {
    const ways = [turned, turned + 90], dir = (deg) => [Math.cos(deg * Math.PI / 180), -Math.sin(deg * Math.PI / 180)];
    ways.forEach((deg, i) => { const [x, y] = dir(deg), l = i ? R - 4 : R - 10; axes[i].to(CX - x * l, CY - y * l, CX + x * l, CY + y * l, 9); svg.set(names[i], { x: CX + x * (R + 20), y: CY + y * (R + 20) + 5 }); });
    let d = '';
    [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], i) => {
      const [x, y] = at(a, b), r = read(a, b, turned), [ux, uy] = dir(turned);
      svg.set(points[i], { cx: CX + x * U, cy: CY - y * U });
      svg.set(feet[i], { cx: CX + ux * r * U, cy: CY + uy * r * U });
      d += `M${round(CX + x * U, 1)} ${round(CY - y * U, 1)}L${round(CX + ux * r * U, 1)} ${round(CY + uy * r * U, 1)}`;
    });
    svg.set(drops, { d });
    const [x, y] = dir(turned);
    for (const g of grips) svg.set(g, { cx: CX + x * R, cy: CY + y * R });
    rows.forEach((row, i) => row.bars.forEach((bar, k) => {
      const v = (row.bits ? row.bits[k] : read(A[k], B[k], ways[i - 2])) * 12;
      svg.set(bar, { y: row.y - Math.max(0, v), height: Math.max(1, Math.abs(v)) });
    }));
  });
  stage.numbers(() => `The [e:axes] are turned by ${turned}°`);
  const set = (v) => { turned = ((Math.round(v / 5) * 5) % 360 + 360) % 360; };
  stage.handle({
    at: () => [CX + R * Math.cos(turned * Math.PI / 180), CY - R * Math.sin(turned * Math.PI / 180)],
    to: (x, y) => { if (Math.hypot(x - CX, y - CY) > 12) set(Math.atan2(CY - y, x - CX) * 180 / Math.PI); },
    axes: [{ label: 'How far the axes are turned', min: 0, max: 355, step: 5, get: () => turned, set, say: (v) => `${v}°` }],
  });
  const put = (v) => () => { set(v); stage.update(); }, is = (v) => !stage.held && turned === v;
  return { checks: { apart: () => is(AWAY), other: () => is(AWAY + 90), upside: () => is(AWAY + 180) }, solve: { apart: put(AWAY), other: put(AWAY + 90), upside: put(AWAY + 180) } };
});
