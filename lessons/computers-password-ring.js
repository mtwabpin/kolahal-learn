// A passkey with tiny numbers: 33 numbers in a ring. The site asks one (outside), the phone answers with another (inside), worked out with its secret key. With the public key the answer has to lead back to the question.
visual('computers-password-ring', (stage) => {
  const N = 33, PUBLIC = 3, SECRET = 7; // RSA with 33 = 3 · 11, as 3 · 7 leaves 1 after dividing by 10 and by 2
  const power = (v, n) => { let r = 1; for (let i = 0; i < n; i++) r = r * v % N; return r; };
  // Numbers whose answer would be themselves: with a ring this small there are some. They are no questions here.
  const LAZY = Array.from({ length: N }, (_, v) => v).filter((v) => power(v, PUBLIC) === v), ASKED = Array.from({ length: N }, (_, v) => v).filter((v) => !LAZY.includes(v));
  let way = 0, ask = 5, tried = 20; // way: 0 with the key, 1 an old answer, 2 without the key
  const OLD = power(5, SECRET), reply = () => (way === 0 ? power(ask, SECRET) : way === 1 ? OLD : tried), back = () => power(reply(), PUBLIC), fits = () => back() === ask;
  const CX = 180, CY = 154, OUT = 133, NUM = 105, IN = 68;
  const at = (r, v) => { const a = v / N * TAU - TAU / 4; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; }, p = (r, v) => at(r, v).map((x) => round(x, 1)).join(' ');
  const svg = stage.svg(360, 306, 'A ring of the numbers 0 to 32, with a question outside, an answer inside, and the number that the check leads to');
  const shapes = svg.group(), there = svg.arrow('a bold'), goes = [svg.arrow('d bold'), svg.arrow('c bold')], texts = svg.group(), grips = svg.group();
  stage.drawn(() => {
    for (const g of [shapes, texts, grips]) g.clear();
    const s = reply(), b = back(), good = fits(), c = good ? 'd' : 'c';
    for (let v = 0; v < N; v++) {
      const [x, y] = at(NUM, v), color = v === ask ? 'b' : v === s ? 'a' : null;
      if (color) shapes.add('circle', { cx: x, cy: y, r: 12, class: `${color} area plain`, style: 'fill-opacity:.5' });
      if (v === b) shapes.add('circle', { cx: x, cy: y, r: 12, class: `${c} bold` });
      shapes.add('text', { x, y: y + 4.5, class: 'middle', style: `stroke:none;${color || v === b ? 'fill:var(--text);font-weight:700' : ''}` }, v);
    }
    // From the answer to where the check leads.
    const from = at(IN, s), to = at(NUM - 14, b);
    goes[good ? 1 : 0].show(false);
    goes[good ? 0 : 1].to(...from, ...to);
    there.show(false);
    const mark = (r, v, k, name) => {
      const [x, y] = at(r, v), held = name === 'ask' || way === 2;
      if (held) grips.add('circle', { cx: x, cy: y, r: 14, class: `${k} halo` });
      grips.add('circle', { cx: x, cy: y, r: held ? 8 : 7, class: held ? `${k} grip` : `${k} solid plain` });
    };
    shapes.add('path', { d: `M${p(OUT - 9, ask)}L${p(NUM + 13, ask)}`, class: 'b heavy' });
    shapes.add('path', { d: `M${p(IN + 8, s)}L${p(NUM - 13, s)}`, class: 'a heavy' });
    mark(OUT, ask, 'b', 'ask');
    mark(IN, s, 'a', 'answer');
    texts.add('text', { x: 6, y: 16, class: 'b strong', style: 'stroke:none' }, `Site asks ${ask}`);
    texts.add('text', { x: 354, y: 16, class: 'a strong end', style: 'stroke:none' }, `Answer ${s}`);
    texts.add('text', { x: CX, y: CY + 5, class: `middle strong ${c}` }, good ? 'fits' : 'doesn\'t fit');
  });
  stage.numbers(() => { const s = reply(), cube = s ** 3; return `[a:${s}]³ = ${String(cube).replace(/\B(?=(\d{3})+$)/g, cube >= 1e4 ? ' ' : '')} | divided by 33, remainder [${fits() ? 'd' : 'c'}:${back()}]`; });
  const around = (x, y) => { const v = Math.round((Math.atan2(y - CY, x - CX) + TAU / 4) / TAU * N); return ((v % N) + N) % N; };
  const near = (v) => ASKED.reduce((best, a) => { const d = (k) => Math.min(Math.abs(k - v), N - Math.abs(k - v)); return d(a) < d(best) ? a : best; }, ASKED[0]);
  stage.handle({ at: () => at(OUT, ask), to: (x, y) => { ask = near(around(x, y)); },
    axes: [{ label: 'The question', min: 0, max: ASKED.length - 1, step: 1, get: () => ASKED.indexOf(ask), set: (i) => { ask = ASKED[Math.round(i)]; }, say: (i) => String(ASKED[Math.round(i)]) }] });
  const answer = stage.handle({ at: () => at(IN, reply()), to: (x, y) => { if (way === 2) tried = around(x, y); },
    axes: [{ label: 'An answer without the key', min: 0, max: N - 1, step: 1, get: () => tried, set: (v) => { tried = Math.round(v); } }] });
  const change = (i) => { way = i; if (i === 2 && fits()) tried = (tried + 9) % N; answer.show(i === 2); };
  stage.choice({ label: 'Who answers', options: ['With the key', 'Old answer', 'No key'], get: () => way, set: change });
  answer.show(false);
  const free = () => !stage.held;
  return {
    checks: { ask: () => free() && way === 0 && ask === 8, old: () => free() && way === 1 && ask !== 5, guess: () => free() && way === 2 && fits() },
    solve: {
      ask: () => { change(0); ask = 8; stage.update(); }, old: () => { change(1); if (ask === 5) ask = 8; stage.update(); },
      guess: () => { change(2); tried = power(ask, SECRET); stage.update(); },
    },
    film: {
      ask: (film) => film.set(0, ASKED.indexOf(8)), old: async (film) => { await film.press('Old answer'); await film.wait(0.6); await film.set(0, ASKED.indexOf(16)); },
      guess: async (film) => { await film.press('No key'); await film.set(1, power(ask, SECRET)); },
    },
  };
});
