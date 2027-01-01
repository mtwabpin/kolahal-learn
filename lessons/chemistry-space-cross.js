// Drawn flat: a molecule as a cross on paper, where left and right come toward us and up and down go back. Groups change places under the finger, and the model beside it follows.
visual('chemistry-space-cross', (stage) => {
  const PALE = [0.86, 0.86, 0.9], GROUPS = [['OH', 'c', 0.34], ['COOH', 'd', 0.42], ['CH₃', 'b', 0.38], ['H', PALE, 0.26]]; // in the order of their rank
  const START = [1, 3, 2, 0], C = [94, 116], ARM = 62; // up, right, down, left: L-lactic acid
  const WAY = [[0, 1, -0.7], [1, 0, 0.7], [0, -1, -0.7], [-1, 0, 0.7]].map((v) => v.map((n) => n / Math.hypot(...v)));
  let order = [...START], last = '', drag = null, was = false, spin = 0;
  /** R or S of a drawing, from the places in space that it stands for. */
  const hand = (list) => { const [a, b, c] = [0, 1, 2].map((g) => WAY[list.indexOf(g)]); return (a[1] * b[2] - a[2] * b[1]) * c[0] + (a[2] * b[0] - a[0] * b[2]) * c[1] + (a[0] * b[1] - a[1] * b[0]) * c[2] > 0 ? 'S' : 'R'; };
  const spot = (i) => { const a = (i * 90 - spin) / 360 * TAU; return [C[0] + ARM * Math.sin(a), C[1] - ARM * Math.cos(a)]; };
  const swap = (i, k) => { [order[i], order[k]] = [order[k], order[i]]; last = 'swap'; };
  const near = ([x, y], i) => { let best = -1, far = 44; for (let k = 0; k < 4; k++) { const d = Math.hypot(spot(k)[0] - x, spot(k)[1] - y); if (k !== i && d < far) [best, far] = [k, d]; } return best; };

  const svg = stage.svg(360, 236, 'Lactic acid drawn as a cross, and the same molecule in space');
  svg.add('rect', { x: 2, y: 10, width: 184, height: 212, rx: 18, class: 'plain', style: 'fill:var(--tile)' });
  const picture = svg.group();
  const model = stage.solid({ height: 236, label: 'The molecule that is drawn, in 3D', turn: [0.35, 0.05], spin: false }), box = stage.box.lastElementChild;
  Object.assign(box.style, { position: 'absolute', left: '52%', top: '0', width: '48%', height: '100%' });
  const names = GROUPS.map(() => model.label([0, 0, 0], ''));
  let built = '';
  function build() {
    const now = order.join();
    if (now === built) return;
    built = now;
    const balls = [{ p: [0, 0, 0], r: 0.32, color: 'f', name: 'Carbon in the middle' }], bars = [];
    order.forEach((g, i) => {
      const [text, color, r] = GROUPS[g], p = WAY[i].map((v) => v * 1.2);
      balls.push({ p, r, color, name: text });
      bars.push({ a: [0, 0, 0], b: p, r: 0.09, color: 'f', to: color, hidden: [0.32, r] });
      names[g].move(WAY[i].map((v) => v * (1.45 + r)));
      names[g].say(text);
    });
    model.load({ balls, bars, around: 2.4 });
  }
  function draw() {
    if (stage.held) was = true;
    else if (was) { was = false; if (drag) { const k = near(drag.slice(1), drag[0]); if (k >= 0) swap(drag[0], k); drag = null; } }
    picture.clear();
    const aim = drag ? near(drag.slice(1), drag[0]) : -1;
    for (let i = 0; i < 4; i++) {
      const [x, y] = spot(i), l = Math.hypot(x - C[0], y - C[1]), [u, v] = [(x - C[0]) / l, (y - C[1]) / l];
      // Which bonds come forward is a matter of the place on the paper, not of the group.
      const flat = Math.abs(u) > Math.abs(v), at = (r, s) => `${round(C[0] + u * r - v * s, 1)} ${round(C[1] + v * r + u * s, 1)}`;
      if (flat) picture.add('path', { d: `M${at(4, 0)}L${at(42, 6)}L${at(42, -6)}Z`, class: 'solid plain', style: 'fill:var(--text)' });
      else for (let r = 8; r <= 42; r += 5.6) picture.add('path', { d: `M${at(r, 1 + r * 0.13)}L${at(r, -1 - r * 0.13)}`, class: 'bold', style: 'stroke:var(--text)' });
    }
    picture.add('circle', { cx: C[0], cy: C[1], r: 5, class: 'dot' });
    for (const i of [0, 1, 2, 3].sort((a, b) => (drag?.[0] === a) - (drag?.[0] === b))) {
      const [x, y] = drag?.[0] === i ? drag.slice(1) : spot(i), [text, color] = GROUPS[order[i]], c = typeof color === 'string' ? color : 'f';
      if (i === aim) picture.add('circle', { cx: x, cy: y, r: 27, class: 'e dashed bold' });
      picture.add('circle', { cx: x, cy: y, r: 22, class: `${c} bold`, style: 'fill:var(--card)' });
      picture.add('text', { x, y: y + 5, class: `${c} middle`, style: 'font-weight:600;stroke:none' }, text);
    }
    build();
  }
  stage.drawn(draw);
  const LETTER = ['Upper', 'Right', 'Lower', 'Left'];
  LETTER.forEach((name, i) => stage.handle({
    at: () => (drag?.[0] === i ? drag.slice(1) : spot(i)), to: (x, y) => { if (!spin && (!drag || drag[0] === i)) drag = [i, limit(x, 24, 166), limit(y, 32, 202)]; },
    axes: [{ label: `${name} group: change it for another`, min: 0, max: 3, step: 1, get: () => order[i], set: (v) => { const k = order.indexOf(Math.round(v)); if (k >= 0 && k !== i) swap(i, k); }, say: (v) => GROUPS[Math.round(v)][0] }],
  }));
  const motion = stage.motion((s) => { spin = Math.max(0, spin - s * 190); if (!spin) motion.rest(); stage.update(); }, { go: false });
  const turn = (n) => () => { if (spin) return; for (let k = 0; k < n; k++) order = [order[3], order[0], order[1], order[2]]; last = n === 1 ? 'quarter' : 'half'; if (!stage.calm) { spin = n * 90; motion.go(); } };
  stage.numbers(() => `this is the **${hand(order)}** form | ${order.join() === START.join() ? 'as at the start' : hand(order) === hand(START) ? 'same hand as at the start' : 'the other hand'}`);
  stage.buttons([['Turn by ¼', turn(1)], ['Turn by ½', turn(2)]]);
  const pull = (film, i, k) => film.move(spot(i), spot(k), 0.9);
  const reset = () => { order = [...START]; spin = 0; };
  return {
    checks: { swap: () => !stage.held && last === 'swap' && hand(order) !== hand(START), back: () => !stage.held && hand(order) === hand(START) && order.join() !== START.join(), quarter: () => last === 'quarter' && !spin },
    solve: { swap: () => { reset(); swap(1, 3); stage.update(); }, back: () => { reset(); swap(1, 3); swap(0, 2); stage.update(); }, quarter: () => { turn(1)(); stage.update(); } },
    film: { swap: (film) => pull(film, 1, 3), back: async (film) => { if (hand(order) === hand(START)) await pull(film, 1, 3); await pull(film, 0, 2); }, quarter: (film) => film.press('Turn by ¼', 1) },
  };
});
