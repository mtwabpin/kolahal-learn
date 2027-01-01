// How tightly equal balls pack: three cubic crystals whose balls grow until they touch. The box can be seen whole, or one ball
// with those it touches, drawn small so that they can be counted.
visual('engineering-physics-ball-packing', (stage) => {
  const H = 0.5, both = [-H, H];
  const CORNERS = both.flatMap((x) => both.flatMap((y) => both.map((z) => [x, y, z])));
  const FACES = [0, 1, 2].flatMap((i) => both.map((v) => [0, 0, 0].map((_, k) => (k === i ? v : 0))));
  const EDGES = CORNERS.flatMap((p, i) => CORNERS.slice(i + 1).filter((q) => p.filter((v, k) => v !== q[k]).length === 1).map((q) => [p, q]));
  const KINDS = [
    { own: 1, touch: 1 / 2, along: 'along an edge', more: [], next: [0, 1, 2].flatMap((i) => [-1, 1].map((v) => [0, 0, 0].map((_, k) => (k === i ? v : 0)))) },
    { own: 2, touch: Math.sqrt(3) / 4, along: 'through the middle', more: [[0, 0, 0]], next: CORNERS },
    { own: 4, touch: Math.sqrt(2) / 4, along: 'across a face', more: FACES, next: [0, 1, 2].flatMap((i) => both.flatMap((u) => both.map((v) => { const p = [u, v]; p.splice(i, 0, 0); return p; }))) },
  ];
  const START = 0.25;
  let kind = 0, radius = START, close = false; // radius in parts of the edge
  const it = () => KINDS[kind], touch = () => radius > it().touch - 1e-6;
  /** The part of the box that is filled: a ball on a corner counts for an eighth, one on a face for a half. */
  const filled = () => it().own * 2 / 3 * TAU * radius ** 3;

  const model = stage.solid({ height: 280, label: 'A cube with equal balls on its corners, and more in its middle or on its faces', turn: [-0.42, 0.34], spin: false });
  function draw() {
    const bars = [], balls = [];
    if (close) {
      // Half as large as they are, with a bar to each that touches the one in the middle.
      balls.push({ p: [0, 0, 0], r: radius * 0.5, color: 'c', name: 'The ball in the middle' });
      for (const p of it().next) {
        balls.push({ p, r: radius * 0.5, color: 'a', name: touch() ? 'It touches the one in the middle' : 'It doesn\'t touch yet' });
        if (touch()) bars.push({ a: [0, 0, 0], b: p, r: 0.03, color: 'c', to: 'a', hidden: [radius * 0.5, radius * 0.5] });
      }
    } else {
      for (const p of CORNERS) balls.push({ p, r: radius, color: 'a', name: 'On a corner: an eighth of it is in this box' });
      for (const p of it().more) balls.push({ p, r: radius, color: 'b', name: kind === 1 ? 'In the middle: all of it is in this box' : 'On a face: half of it is in this box' });
      for (const [a, b] of EDGES) bars.push({ a, b, r: 0.014, color: 'text' });
    }
    model.load({ balls, bars, around: close ? 1.25 : 1.3 });
  }
  stage.drawn(draw);
  stage.numbers(() => (close
    ? `The [c:red] ball touches **${touch() ? it().next.length : 'none'}**${touch() ? '' : ' yet'}`
    : `${round(filled() * 100, 0)}% filled | ${touch() ? `**They touch** ${it().along}` : 'They don\'t touch'}`));
  stage.choice({ label: 'The crystal', options: ['Simple', 'Body', 'Face'], get: () => kind, set: (k) => { if (k !== kind) [kind, radius] = [k, START]; } });
  // A ball that touches can't grow any further.
  stage.slider({ label: 'Radius of a ball, in edges of the box', color: 'a', min: 0.2, max: 0.5, step: 0.005, get: () => radius, set: (v) => { radius = Math.min(v, it().touch); }, say: (v) => v.toFixed(3) });
  stage.choice({ label: 'What is shown', options: ['The box', 'One ball\'s neighbors'], get: () => (close ? 1 : 0), set: (k) => { close = k === 1; } });
  const packed = (k, near = false) => () => kind === k && touch() && (!near || close);
  const pack = (k, near) => () => { [kind, radius, close] = [k, KINDS[k].touch, near]; stage.update(); };
  return {
    checks: { simple: packed(0), body: packed(1), face: packed(2), count: packed(2, true) },
    solve: { simple: pack(0, false), body: pack(1, false), face: pack(2, false), count: pack(2, true) },
  };
});
