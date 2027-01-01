// Nim: a finger pulls stones off one of the piles, and the table beside them says at once which of the sizes 4, 2 and 1 appear an even number of times. The other side makes no mistake.
visual('math-wins-nim', (stage) => {
  const W = 360, H = 262, SETS = [[4, 7], [3, 4, 5], [2, 4, 6]], PARTS = [4, 2, 1], STEP = 26, HIGH = 62;
  let which = 0, piles, taken, turns, last, pull = null, keys = false; // keys: pull comes from the keyboard, and Enter takes the stones. taken: who took each stone, by pile and place. last: who took the last one. pull: { pile, to }
  function fresh() { piles = [...SETS[which]]; taken = piles.map(() => []); [turns, last, pull, keys] = [0, -1, null, false]; }
  fresh();
  const xor = (list) => list.reduce((a, b) => a ^ b, 0), over = () => xor(piles.map((p) => (p ? 1 : 0))) === 0 && !piles.some(Boolean);
  function take(who, pile, to) {
    for (let k = to; k < piles[pile]; k++) taken[pile][k] = who;
    piles[pile] = to;
    turns++;
    if (over()) last = who;
  }
  /** A move after which each size appears an even number of times, or null if there is none. */
  const good = () => { const x = xor(piles), pile = piles.findIndex((p) => (p ^ x) < p); return pile < 0 ? null : [pile, piles[pile] ^ x]; };
  const any = () => { const pile = piles.indexOf(Math.max(...piles)); return [pile, Math.floor(piles[pile] / 2)]; };
  const answer = () => { if (!over()) take(1, ...(good() ?? any())); };
  function play(pile, to) { if (over() || to >= piles[pile]) return; take(0, pile, to); answer(); }
  const svg = stage.svg(W, H, 'Piles of stones, and beside each pile the sizes 4, 2 and 1 that it is made of');
  const shapes = svg.group(), Y = (i) => 52 + i * HIGH + (piles.length === 2 ? 20 : 0), X = (k) => 18 + k * STEP, edge = (n) => X(n) - STEP / 2 + 6, COL = (k) => 244 + k * 42;
  const shown = () => piles.map((p, i) => (pull?.pile === i ? pull.to : p));
  stage.drawn(() => {
    if (pull && !stage.held && !keys) { const { pile, to } = pull; pull = null; play(pile, to); }
    shapes.clear();
    const now = shown(), foot = 244;
    PARTS.forEach((v, k) => shapes.add('text', { x: COL(k), y: 16, class: 'middle strong' }, v));
    now.forEach((n, i) => {
      const y = Y(i);
      for (let k = 0; k < SETS[which][i]; k++) {
        const who = taken[i][k], gone = who !== undefined, aim = !gone && k >= n;
        shapes.add('circle', { cx: X(k), cy: y, r: gone ? 7 : 10.5, class: gone ? `${who ? 'c' : 'a'} dashed` : aim ? 'a area' : 'b solid plain' });
      }
      PARTS.forEach((v, k) => {
        const on = !!(n & v);
        shapes.add('rect', { x: COL(k) - 17, y: y - 17, width: 34, height: 34, rx: 8, class: on ? 'e area' : 'grid dashed' });
        if (on) shapes.add('text', { x: COL(k), y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600;font-size:15px' }, v);
      });
      if (piles[i] && !over()) {
        const x = edge(n);
        shapes.add('line', { x1: x, x2: x, y1: y - 20, y2: y + 20, class: 'e bold' });
        shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
      }
    });
    PARTS.forEach((v, k) => { const count = now.filter((n) => n & v).length, odd = count % 2; shapes.add('text', { x: COL(k), y: foot, class: `middle strong ${odd ? 'c' : 'd'}` }, odd ? 'odd' : 'even'); });
    shapes.add('path', { d: `M${COL(0) - 17} ${foot - 20}H${COL(2) + 17}`, class: 'f', style: 'stroke-opacity:.5' });
    shapes.add('text', { x: 8, y: foot }, pull && pull.to < piles[pull.pile] ? 'if you let go here:' : 'times each size is there:');
  });
  const grips = [0, 1, 2].map((i) => stage.handle({
    at: () => [edge(shown()[i] ?? 0), Y(i)], way: 'sideways',
    to: (x) => { if (keys) [pull, keys] = [null, false]; if (!over() && (!pull || pull.pile === i)) pull = { pile: i, to: limit(Math.round((x - edge(0)) / STEP), 0, piles[i]) }; },
    axes: [{ label: `Stones you leave in pile ${i + 1}. Enter takes the others`, min: 0, max: 7, step: 1, get: () => shown()[i] ?? 0, set: (v) => { if (piles[i] !== undefined) [pull, keys] = [{ pile: i, to: limit(Math.round(v), 0, piles[i]) }, true]; } }],
  }));
  stage.parts.slice(-3).forEach(({ box }) => box.addEventListener('keydown', (e) => { if (e.key === 'Enter' && keys) { keys = false; stage.update(); } }));
  stage.again.push(() => grips.forEach((g, i) => g.show(!over() && !!piles[i])));
  stage.numbers(() => (over() ? (last ? '[c:The other side] took the last stone' : '[a:You] took the last stone: **you win**') : `piles: **${shown().join(', ')}** | ${turns ? 'your turn' : 'begin, or let the other begin'}`));
  stage.choice({ label: 'The piles', options: SETS.map((s) => s.join(', ')), get: () => which, set: (i) => { which = i; fresh(); } });
  stage.buttons([['Let the other begin', () => { if (turns) fresh(); answer(); }], ['New game', fresh]]);
  const game = (i, other) => () => { which = i; fresh(); if (other) answer(); while (!over()) play(...good()); stage.update(); };
  const won = (i) => () => !stage.held && which === i && over() && last === 0;
  const pulls = async (film) => { while (!over()) { const [pile, to] = good(); await film.move([edge(piles[pile]), Y(pile)], [edge(to), Y(pile)], 0.7); } };
  return {
    checks: { two: won(0), three: won(1), other: won(2) },
    solve: { two: game(0), three: game(1), other: game(2, true) },
    film: {
      two: async (film) => { if (turns) await film.press('New game'); await pulls(film); },
      three: async (film) => { await film.press('3, 4, 5'); await pulls(film); },
      other: async (film) => { await film.press('2, 4, 6'); await film.press('Let the other begin'); await pulls(film); },
    },
  };
});
