// Chance as a helper: numbers are asked whether a large number is a prime. For one that is no prime, most of them say so, and one is enough.
visual('programming-hard-witness', (stage) => {
  const W = 360, H = 262, LIST = [91, 83], U = 35.2, X0 = 4, TALL = 28, TOP = 4;
  let which = 0, at = 2, asked, last, chance, count, held = false; // asked: number -> its remainder. chance: how many were asked by chance
  const n = () => LIST[which], half = () => (n() - 1) / 2;
  /** a multiplied by itself, e times, and only the remainder kept each time. */
  const power = (a, e, m) => { let r = 1; for (let b = a % m; e; e >>= 1, b = b * b % m) if (e & 1) r = r * b % m; return r; };
  const witness = (r) => r !== 1 && r !== n() - 1;
  // The numbers by chance are the same on each visit, from a small generator.
  let seed = 20;
  const random = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const start = () => { [at, asked, last, chance, count] = [2, new Map(), null, 0, 0]; };
  const ask = (a) => { last = a; count++; asked.set(a, power(a, half(), n())); };
  start();
  const svg = stage.svg(W, H, 'The numbers from 1 to one less than the number that is tested, with a ring over one of them'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text)';
  const place = (a) => [X0 + ((a - 1) % 10 + 0.5) * U, TOP + (Math.floor((a - 1) / 10) + 0.5) * TALL];
  stage.drawn(() => {
    shapes.clear();
    for (let a = 1; a < n(); a++) {
      const [x, y] = place(a), r = asked.get(a), kind = r === undefined ? '' : witness(r) ? 'c' : 'a';
      shapes.add('rect', { x: x - U / 2 + 1.5, y: y - TALL / 2 + 1.5, width: U - 3, height: TALL - 3, rx: 6, class: kind ? `${kind} area ${kind === 'a' ? 'dashed' : 'bold'}` : 'grid' });
      shapes.add('text', { x, y: y + 5, class: 'middle', style: `${INK}${kind ? ';font-weight:700' : ''}` }, a);
    }
    const [cx, cy] = place(at);
    shapes.add('circle', { cx, cy, r: 18, class: 'e heavy' });
  });
  stage.handle({
    at: () => place(at), to: (x, y) => { held = true; at = limit(limit(Math.floor((y - TOP) / TALL), 0, 8) * 10 + limit(Math.floor((x - X0) / U), 0, 9) + 1, 1, n() - 1); },
    axes: [{ label: 'Number to ask', min: 1, max: 90, step: 1, get: () => at, set: (v) => { at = limit(v, 1, n() - 1); if (!stage.held) ask(at); } }],
  });
  stage.again.push(() => { if (held && !stage.held) { held = false; ask(at); stage.draw(); } });
  stage.numbers(() => {
    if (last === null) return `Is ${n()} a prime? | let go of the ring to ask a number`;
    const r = asked.get(last), proof = [...asked.values()].some(witness);
    return `$${last}^{${half()}}$ leaves ${r}: ${witness(r) ? `[c:${n()} is no prime]` : '[a:says nothing]'} | ${proof ? `[c:proven: ${n()} is no prime]` : `${chance} asked by chance, no proof`}`;
  });
  stage.choice({ label: 'The number that is tested', options: LIST.map((v) => `Test ${v}`), get: () => which, set: (i) => { which = i; start(); } });
  stage.buttons([['Ask one by chance', () => { at = 1 + Math.floor(random() * (n() - 1)); ask(at); chance++; }], ['Start again', start]]);
  const go = (i, list) => () => { if (which !== i) { which = i; start(); } for (const a of list) { at = a; ask(a); } stage.update(); };
  return {
    checks: { proof: () => !stage.held && which === 0 && [...asked.values()].some(witness), quiet: () => !stage.held && which === 0 && [...asked].some(([a, r]) => a > 1 && a < 90 && !witness(r)), ten: () => which === 1 && chance >= 10 },
    solve: { proof: go(0, [24]), quiet: go(0, [29]), ten: () => { which = 1; start(); for (let k = 0; k < 10; k++) { at = 1 + Math.floor(random() * 82); ask(at); chance++; } stage.update(); } },
    film: {
      proof: (film) => film.move(place(at), place(24), 1), quiet: (film) => film.move(place(at), place(29), 1),
      ten: async (film) => { await film.press('Test 83'); for (let k = 0; k < 10; k++) await film.press('Ask one by chance', 0.15); },
    },
  };
});
