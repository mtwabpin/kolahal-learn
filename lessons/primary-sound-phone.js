// A telephone of two cups and a string: it works while the string is tight and nothing touches it. A finger pulls one cup, and lays a hand on the string.
visual('primary-sound-phone', (stage) => {
  const W = 360, H = 300, LONG = 200, A = [86, 120];
  const cup = { x: 236, y: 150 }, hand = { x: 196, y: 262 };
  let t = 0.35;
  const length = () => Math.hypot(cup.x - A[0], cup.y - A[1]), tight = () => length() > LONG - 2;
  /** How deep the string hangs in its middle: as a parabola that is as long as the string. */
  function sag() {
    if (tight()) return 0;
    const d = length(), long = (s) => { const a = 4 * s / d; return a < 1e-3 ? d : d / 2 * (Math.sqrt(1 + a * a) + Math.asinh(a) / a); };
    let [low, high] = [0, LONG];
    for (let k = 0; k < 30; k++) { const m = (low + high) / 2; if (long(m) < LONG) low = m; else high = m; }
    return low;
  }
  /** A place on the string, from 0 at the left cup to 1. */
  const on = (u, s) => [A[0] + (cup.x - A[0]) * u, A[1] + (cup.y - A[1]) * u + 4 * s * u * (1 - u)];
  /** Where the hand lies on the string, or null. */
  function touch(s = sag()) {
    let best = null, near = 17;
    for (let k = 2; k <= 38; k++) { const [x, y] = on(k / 40, s), d = Math.hypot(x - hand.x, y - hand.y); if (d < near) [best, near] = [k / 40, d]; }
    return best;
  }
  /** How far the trembling gets: all the way, to the hand, or only a little way along a loose string. */
  const reach = (s = sag()) => (tight() ? touch(s) ?? 1 : Math.min(0.22, touch(s) ?? 1));
  const hears = () => reach() === 1;

  const svg = stage.svg(W, H, 'Two children hold cups with a string between them. One speaks into a cup, and the other holds a cup to the ear');
  const string = svg.add('path', { class: 'f', style: 'stroke-width:2.5' }), live = svg.add('path', { class: 'e heavy' });
  const beads = Array.from({ length: 7 }, () => svg.add('circle', { r: 4.5, class: 'e solid plain' }));
  /** A child's head that looks to the right, or to the left with flip, with its middle at 0, 0. */
  const face = (g, color, flip) => {
    const k = g.group({ transform: `scale(${flip ? -1 : 1} 1)` });
    k.add('path', { d: 'M-26 74q-2 -42 22 -46q24 2 24 46', class: `${color} solid plain` });
    k.add('circle', { r: 27, class: color, style: 'fill:var(--card);stroke-width:2.5' });
    k.add('path', { d: 'M-27 2q-4 -32 26 -32q20 0 25 18q-20 2 -32 -4q-4 14 -19 18Z', class: `${color} solid plain` });
    return k;
  };
  const talker = svg.group({ transform: `translate(36 ${A[1] - 6})` }), one = face(talker, 'a', false);
  one.add('circle', { cx: 13, cy: -2, r: 2.6, class: 'plain', style: 'fill:var(--text)' });
  const lips = one.add('ellipse', { cx: 20, cy: 11, rx: 4, class: 'c solid plain' });
  const CUP = 'M-20 -15L0 -11V11L-20 15Z';
  svg.add('path', { d: CUP, transform: `translate(${A[0]} ${A[1]})`, class: 'b solid', style: 'stroke:var(--card)' });
  const other = svg.group(), two = face(other.group({ transform: 'translate(42 4)' }), 'd', true);
  // The cup is at the ear, so this face is seen from the side of the cup.
  two.add('circle', { cx: 2, cy: 3, r: 2.6, class: 'plain', style: 'fill:var(--text)' });
  two.add('circle', { cx: -13, cy: 3, r: 2.6, class: 'plain', style: 'fill:var(--text)' });
  const smile = two.add('path', { class: 'bold', style: 'stroke:var(--text)' });
  other.add('path', { d: CUP, transform: 'scale(-1 1)', class: 'b solid', style: 'stroke:var(--card)' });
  other.add('circle', { cx: 10, r: 23, class: 'b halo' });
  const ear = other.add('path', { d: 'M14 -26q8 -6 16 -4M8 -34q12 -9 24 -6', class: 'e bold' });
  const palm = svg.group();
  palm.add('path', { d: 'M-6 20V6q-8 -4 -7 -11q1 -4 5 -2l3 4V-16q1 -5 5 -4q3 1 3 5V-5q9 -2 12 3q2 9 -4 15v7Z', class: 'c solid', style: 'stroke:var(--card);stroke-width:2' });
  palm.add('circle', { r: 25, class: 'c halo' });

  function draw() {
    const s = sag(), to = reach(s), line = (from, end) => {
      let d = '';
      for (let k = 0; k <= 24; k++) { const [x, y] = on(from + (end - from) * k / 24, s); d += `${k ? 'L' : 'M'}${round(x, 1)} ${round(y, 1)}`; }
      return d;
    };
    svg.set(string, { d: line(0, 1) });
    svg.set(live, { d: line(0, to) });
    beads.forEach((e, k) => {
      const u = (k + t % 1) / 7, [x, y] = on(u, s);
      svg.show(e, u < to);
      svg.set(e, { cx: x, cy: y, style: `fill-opacity:${round(tight() ? 1 : limit(1 - u / 0.22, 0, 1))}` });
    });
    svg.set(lips, { ry: stage.calm ? 5 : 3.5 + 2.5 * Math.sin(t * 9) });
    svg.set(other.root, { transform: `translate(${round(cup.x, 1)} ${round(cup.y, 1)})` });
    svg.set(smile, { d: to === 1 ? 'M-12 13q7 7 14 0' : 'M-10 15h9' });
    svg.show(ear, to === 1);
    svg.set(palm.root, { transform: `translate(${round(hand.x, 1)} ${round(hand.y + 6, 1)})` });
  }
  stage.motion((s) => { t += s * 1.1; stage.update(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => `String: **${tight() ? 'tight' : 'loose'}**${touch() === null ? '' : ', held'} | The friend hears: **${hears() ? 'the voice' : tight() ? 'nothing' : 'hardly anything'}**`);
  const pull = (x, y) => {
    [x, y] = [limit(x, 180, 292), limit(y, 40, 214)];
    // A string doesn't get longer.
    const d = Math.hypot(x - A[0], y - A[1]), k = d > LONG - 6 ? LONG / d : 1;
    [cup.x, cup.y] = [A[0] + (x - A[0]) * k, A[1] + (y - A[1]) * k];
  };
  const lay = (x, y) => {
    [x, y] = [limit(x, 112, 250), limit(y, 34, 270)];
    [hand.x, hand.y] = [x, y];
  };
  stage.handle({
    at: () => [cup.x + 10, cup.y], to: (x, y) => pull(x - 10, y),
    axes: [
      { label: 'Right cup, from left to right', min: 180, max: 292, step: 6, get: () => cup.x, set: (x) => pull(x, cup.y), say: () => (tight() ? 'string tight' : 'string loose') },
      { label: 'Right cup, from the top down', min: 40, max: 214, step: 6, get: () => cup.y, set: (y) => pull(cup.x, y), say: () => (tight() ? 'string tight' : 'string loose') },
    ],
  });
  stage.handle({
    at: () => [hand.x, hand.y], to: lay,
    axes: [
      { label: 'Hand, from left to right', min: 112, max: 250, step: 6, get: () => hand.x, set: (x) => lay(x, hand.y), say: () => (touch() === null ? 'not on the string' : 'on the string') },
      { label: 'Hand, from the top down', min: 34, max: 270, step: 6, get: () => hand.y, set: (y) => lay(hand.x, y), say: () => (touch() === null ? 'not on the string' : 'on the string') },
    ],
  });
  const middle = () => on(0.5, sag());
  return {
    checks: { tight: () => hears(), stop: () => !stage.held && tight() && touch() !== null, high: () => hears() && cup.y <= 78 },
    solve: {
      tight: () => { lay(196, 262); pull(300, 140); stage.update(); },
      stop: () => { pull(300, 140); lay(...middle()); stage.update(); },
      high: () => { lay(196, 262); pull(300, 52); stage.update(); },
    },
  };
});
