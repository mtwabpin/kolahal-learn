// Parity: seven bits and a check bit go over a wire. A finger brings a flash to one of them, which flips it, and the receiver counts the ones.
visual('programming-extra-bit', (stage) => {
  const W = 360, H = 250, N = 8, SLOT = 42, SENT = 54, WIRE = 124, GOT = 190, CHECK_AT = 7;
  let sent = [1, 0, 1, 0, 0, 1, 0, 0], hit = Array(N).fill(false), aim = 3, pull = null; // hit: flipped on the way. pull: where a finger has the flash
  const X = (i) => 27 + i * SLOT + (i === CHECK_AT ? 10 : 0);
  const got = () => sent.map((b, i) => (hit[i] ? 1 - b : b)), ones = (list) => list.reduce((s, b) => s + b, 0), even = (list) => ones(list) % 2 === 0;
  const errors = () => hit.filter(Boolean).length;
  const letter = (list) => { const n = parseInt(list.slice(0, 7).join(''), 2); return n > 32 && n < 127 ? String.fromCharCode(n) : 'no letter'; };
  const svg = stage.svg(W, H, 'Eight bits that are sent, a wire with a flash on it, and the eight bits that arrive');
  stage.view.root.setAttribute('role', 'group');
  const shapes = svg.group();
  const flip = (i) => { sent[i] = 1 - sent[i]; };
  const keys = sent.map((_, i) => {
    const e = svg.add('rect', { x: X(i) - SLOT / 2, y: SENT - 24, width: SLOT, height: 48, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': i === CHECK_AT ? 'Check bit' : `Bit ${i + 1} of the letter`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); flip(i); stage.update(); } });
    return e;
  });
  const nearest = (x) => limit(x > X(CHECK_AT) - 26 ? CHECK_AT : Math.round((x - 27) / SLOT), 0, CHECK_AT);
  stage.tap((x, y) => { if (Math.abs(y - SENT) < 25) { flip(nearest(x)); stage.update(); } });
  const strike = () => { hit[aim] = !hit[aim]; };
  const flash = (x, y, k, c) => shapes.add('path', { d: `M${x + 3 * k} ${y - 11 * k}L${x - 7 * k} ${y + 2 * k}H${x - k}L${x - 3 * k} ${y + 11 * k}L${x + 7 * k} ${y - 3 * k}H${x + k}Z`, class: c });
  function row(list, y, arrived) {
    list.forEach((b, i) => {
      const c = arrived && hit[i] ? 'c' : i === CHECK_AT ? 'b' : 'a';
      shapes.add('rect', { x: X(i) - 17, y: y - 19, width: 34, height: 38, rx: 8, class: `${c} ${b ? 'area' : ''} ${arrived && hit[i] ? 'heavy' : 'bold'}` });
      shapes.add('text', { x: X(i), y: y + 7, class: 'middle', style: 'stroke:none;fill:var(--text);font-family:var(--mono);font-size:20px;font-weight:600' }, b);
    });
  }
  function draw() {
    if (pull !== null && !stage.held) { strike(); pull = null; }
    shapes.clear();
    keys.forEach((e, i) => e.setAttribute('aria-checked', sent[i] === 1));
    sent.forEach((_, i) => {
      shapes.add('line', { x1: X(i), x2: X(i), y1: SENT + 21, y2: GOT - 21, class: hit[i] ? 'c bold dashed' : 'f' });
      if (hit[i] && !(i === aim)) flash(X(i), WIRE, 0.8, 'c solid');
    });
    row(sent, SENT, false);
    row(got(), GOT, true);
    shapes.add('text', { x: X(0) - 17, y: 22 }, `sent: ${letter(sent)}`);
    shapes.add('text', { x: X(CHECK_AT) + 17, y: 22, class: 'b end' }, 'check bit');
    const fine = even(got());
    shapes.add('text', { x: X(0) - 17, y: GOT + 43 }, `arrived: ${letter(got())}`);
    shapes.add('text', { x: X(CHECK_AT) + 17, y: GOT + 43, class: `strong end ${fine ? 'd' : 'c'}` }, `${ones(got())} ones: ${fine ? 'even' : 'odd'}`);
    const x = pull ?? X(aim);
    shapes.add('circle', { cx: x, cy: WIRE, r: 20, class: 'e', style: 'fill:var(--card)' });
    flash(x, WIRE, 1.05, 'e solid');
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [pull ?? X(aim), WIRE], way: 'sideways',
    to: (x) => { pull = limit(x, X(0), X(CHECK_AT)); aim = nearest(pull); },
    axes: [{ label: 'The bit that the flash is at', min: 0, max: CHECK_AT, step: 1, get: () => aim, set: (v) => { aim = v; }, say: (v) => (v === CHECK_AT ? 'check bit' : `bit ${v + 1}`) }],
  });
  stage.numbers(() => {
    const n = errors(), fine = even(got());
    if (!even(sent)) return 'Not ready: make the ones even';
    return `${n ? `${n} ${n === 1 ? 'bit' : 'bits'} flipped` : 'Nothing flipped'} | ${fine ? 'The receiver sees no error' : '[c:The receiver sees an error]'}`;
  });
  stage.buttons([['Hit this bit', strike], ['Send again', () => { hit.fill(false); }]]);
  const C = [1, 0, 0, 0, 0, 1, 1, 1];
  const set = (...places) => () => { sent = [...C]; hit = hit.map((_, i) => places.includes(i)); aim = places.at(-1) ?? aim; stage.update(); };
  return {
    checks: {
      ready: () => letter(sent) === 'C' && even(sent),
      one: () => even(sent) && errors() === 1 && !stage.held,
      two: () => even(sent) && errors() > 0 && even(got()) && !stage.held,
    },
    solve: { ready: set(), one: set(5), two: set(5, 2) },
    film: {
      ready: async (film) => { for (const [i, b] of C.entries()) if (sent[i] !== b) await film.tap(X(i), SENT); },
      one: (film) => film.move([X(aim), WIRE], [X(5), WIRE], 0.9),
      two: async (film) => { await film.move([X(aim), WIRE], [X(2), WIRE], 0.9); await film.wait(0.5); },
    },
  };
});
