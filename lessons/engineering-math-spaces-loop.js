// A walk made of whole arrows a, b and c, tip to tail. The flag is reached in two ways, and there is a walk that comes home: one arrow is too many.
visual('engineering-math-spaces-loop', (stage) => {
  const W = 360, H = 268, U = 24, CX = 180, CY = 134;
  const ARROWS = [{ name: 'a', v: [1, 1] }, { name: 'b', v: [1, -1] }, { name: 'c', v: [3, 1] }], FLAG = [4, 0];
  const n = [1, 0, 0], ways = new Set();
  const end = () => [0, 1].map((i) => ARROWS.reduce((t, { v }, k) => t + n[k] * v[i], 0));
  const isAt = (p) => end().every((v, i) => v === p[i]);

  const see = ([x, y]) => [CX + x * U, CY - y * U];
  const svg = stage.svg(W, H, 'A walk of arrows from a start, and a flag');
  for (let k = -7; k <= 7; k++) svg.add('path', { d: `M${CX + k * U} 0V${H}`, class: 'grid' });
  for (let k = -5; k <= 5; k++) svg.add('path', { d: `M0 ${CY + k * U}H${W}`, class: 'grid' });
  // One of each, apart from the walk.
  for (const [k, { name, v }] of ARROWS.entries()) {
    const o = [14, 46], tip = [o[0] + v[0] * U, o[1] - v[1] * U];
    svg.arrow(`${name} bold`).to(...o, ...tip);
    svg.add('text', { x: tip[0] + [3, 12, 11][k], y: tip[1] + [-4, 9, 5][k], class: `${name} strong middle` }, name);
  }
  const [fx, fy] = see(FLAG);
  svg.add('path', { d: `M${fx} ${fy}V${fy - 34}l20 8l-20 8`, class: 'd bold' });
  svg.add('circle', { cx: fx, cy: fy, r: 4, class: 'd solid' });
  const walk = svg.group(), here = svg.add('circle', { r: 11, class: 'e bold' });
  svg.add('circle', { cx: CX, cy: CY, r: 5, class: 'dot' });
  svg.add('text', { x: CX - 9, y: CY - 10, class: 'end' }, 'start');
  function draw() {
    if (isAt(FLAG)) ways.add(n.join());
    walk.clear();
    let at = [0, 0];
    ARROWS.forEach(({ name, v }, k) => {
      for (let i = 0; i < Math.abs(n[k]); i++) {
        const next = at.map((p, j) => p + Math.sign(n[k]) * v[j]);
        walk.arrow(`${name} heavy`).to(...see(at), ...see(next), 13);
        at = next;
      }
    });
    const [cx, cy] = see(at);
    svg.set(here, { cx, cy });
  }
  stage.drawn(draw);
  stage.numbers(() => `${ARROWS.map(({ name }, k) => `${k ? (n[k] < 0 ? '− ' : '+ ') : ''}[${name}:${say(k ? Math.abs(n[k]) : n[k])}${name}]`).join(' ')} = (${end().map((v) => say(v)).join(', ')})`);
  ARROWS.forEach(({ name }, k) => stage.stepper({ label: `Arrows ${name}`, color: name, min: k < 2 ? -2 : -1, max: k < 2 ? 2 : 1, get: () => n[k], set: (v) => { n[k] = v; } }));
  const go = (...v) => () => { v.forEach((p, k) => { n[k] = p; }); stage.update(); };
  return {
    checks: { flag: () => isAt(FLAG), again: () => isAt(FLAG) && ways.size === 2, home: () => isAt([0, 0]) && n.some((v) => v) },
    solve: { flag: go(2, 2, 0), again: () => go(...(ways.has('2,2,0') ? [0, 1, 1] : [2, 2, 0]))(), home: go(2, 1, -1) },
  };
});
