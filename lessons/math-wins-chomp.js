// Chomp: a finger pulls a bite out of a bar of chocolate, always with all that is above and to the right. The other side makes no mistake, and its first answer stays marked for the next game.
visual('math-wins-chomp', (stage) => {
  const W = 360, H = 262, CELL = 48, LEFT = 38, FOOT = 248, SIZES = [[4, 4], [4, 5]];
  let which = 0, bar, bites, loser, mark = null, pull = null, key = 0, help = null; // key: the square chosen with the keyboard, from 1. help: a bite that wins, once it was asked for, or 0 if there is none. bar: how many squares each row has, from the bottom. bites: { who, r, c }. mark: how the other side answered the smallest bite
  const fresh = () => { bar = Array(SIZES[which][0]).fill(SIZES[which][1]); [bites, loser, pull] = [[], -1, null]; [key, help] = [0, null]; };
  fresh();
  const after = (b, r, c) => b.map((n, i) => (i >= r ? Math.min(n, c) : n)), count = (b) => b.reduce((x, y) => x + y, 0);
  const moves = (b) => b.flatMap((n, r) => Array.from({ length: n }, (_, c) => [r, c])).filter(([r, c]) => r || c);
  const known = new Map();
  /** Whether the one who has to bite can win. With only the bitter square left, that one has lost. */
  function wins(b) { const key = b.join(); if (!known.has(key)) known.set(key, moves(b).some(([r, c]) => !wins(after(b, r, c)))); return known.get(key); }
  const good = () => moves(bar).find(([r, c]) => !wins(after(bar, r, c)));
  function bite(who, [r, c]) { [key, help] = [0, null]; bites.push({ who, r, c, before: bar }); bar = after(bar, r, c); if (count(bar) === 1) loser = 1 - who; }
  /** The other side: a bite that wins, or else the smallest there is. */
  function answer() {
    if (loser >= 0) return;
    const b = good() ?? moves(bar).sort((p, q) => count(after(bar, ...q)) - count(after(bar, ...p)))[0];
    bite(1, b);
    if (which && bites.length === 2 && corner(bites[0])) mark = { r: b[0], c: b[1] };
  }
  const corner = ({ r, c }) => r === SIZES[which][0] - 1 && c === SIZES[which][1] - 1;
  function play(r, c) { if (loser >= 0 || !(r || c) || !(c < bar[r])) return; bite(0, [r, c]); answer(); }
  const svg = stage.svg(W, H, 'A bar of chocolate. The square at the bottom left is bitter, and whoever has to take it loses');
  const shapes = svg.group(), X = (c) => LEFT + (c + 0.5) * CELL, Y = (r) => FOOT - (r + 0.5) * CELL;
  const home = () => [LEFT + SIZES[which][1] * CELL + 26, FOOT - SIZES[which][0] * CELL - 20];
  /** The square under a point, or null. Only one that is still there and isn't the bitter one can be bitten. */
  const under = ([x, y]) => { const c = Math.floor((x - LEFT) / CELL), r = Math.floor((FOOT - y) / CELL); return r >= 0 && c >= 0 && r + c > 0 && c < (bar[r] ?? 0) ? [r, c] : null; };
  const chosen = () => { const cols = SIZES[which][1], r = Math.floor((key - 1) / cols), c = (key - 1) % cols; return key > 1 && c < bar[r] ? [r, c] : null; };
  stage.drawn(() => {
    if (pull && !stage.held) { const b = under(pull); pull = null; if (b) play(...b); }
    shapes.clear();
    const aim = pull ? under(pull) : chosen(), [rows, cols] = SIZES[which];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const by = bites.find((b) => r >= b.r && c >= b.c), on = !by, bad = !r && !c, hit = on && aim && r >= aim[0] && c >= aim[1];
      const [x, y] = [X(c) - CELL / 2 + 2, Y(r) - CELL / 2 + 2];
      shapes.add('rect', { x, y, width: CELL - 4, height: CELL - 4, rx: 7, class: on ? `${bad ? 'f' : hit ? 'a' : 'b'} area ${hit ? 'bold' : ''}` : `${by.who ? 'c' : 'a'} area plain`, style: on ? (hit ? 'fill-opacity:.25' : 'fill-opacity:.5') : 'fill-opacity:.1' });
      if (bad) shapes.add('text', { x: X(0), y: Y(0) + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, 'bitter');
    }
    bites.forEach((b, k) => shapes.add('text', { x: X(b.c), y: Y(b.r) + 6, class: `middle strong ${b.who ? 'c' : 'a'}`, style: 'font-size:17px' }, k + 1));
    if (which && mark && !(bites.length > 1 && corner(bites[0]))) shapes.add('rect', { x: X(mark.c) - 17, y: Y(mark.r) - 17, width: 34, height: 34, rx: 8, class: 'c bold dashed' });
    if (help) shapes.add('rect', { x: X(help[1]) - 17, y: Y(help[0]) - 17, width: 34, height: 34, rx: 8, class: 'd bold' });
    if (loser < 0) {
      const [x, y] = pull ?? home();
      if (!pull) shapes.add('path', { d: `M${x - 11} ${y + 11}l-9 9m1 -7l-1 7l7 -1`, class: 'e bold' });
      shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
      shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    }
  });
  const grip = stage.handle({
    at: () => pull ?? home(), to: (x, y) => { key = 0; if (loser < 0) pull = [limit(x, 12, W - 12), limit(y, 12, H - 10)]; },
    axes: [{ label: 'The square to bite, counted from the bottom left, row by row. Enter bites', min: 0, max: 20, step: 1, get: () => key, set: (v) => { key = Math.round(v); } }],
  });
  stage.parts.at(-1).box.addEventListener('keydown', (e) => { const b = chosen(); if (e.key === 'Enter' && b) { play(...b); stage.update(); } });
  stage.again.push(() => grip.show(loser < 0));
  stage.numbers(() => (loser >= 0 ? (loser ? '[c:The other side] has to take the bitter one: **you win**' : '[a:You] have to take the bitter one') : pull && under(pull) ? `this bite takes [a:${count(bar) - count(after(bar, ...under(pull)))}]` : help === 0 ? 'No bite wins from here' : help ? 'The [d:green] square wins' : `**${count(bar)}** squares left, your turn`));
  stage.choice({ label: 'The bar', options: ['4 by 4', '4 by 5'], get: () => which, set: (i) => { which = i; fresh(); } });
  stage.buttons([['New game', fresh], ['Show a good bite', () => { if (loser < 0) help = good() ?? 0; }]]);
  const steal = () => !stage.held && which === 1 && mark && bites[0]?.who === 0 && bites[0].r === mark.r && bites[0].c === mark.c;
  const pulls = async (film, [r, c]) => { await film.move(home(), [X(c), Y(r)], 0.9); await film.wait(0.5); };
  return {
    checks: { corner: () => !stage.held && which === 1 && bites.length > 1 && corner(bites[0]), steal: () => !!steal(), square: () => !stage.held && which === 0 && loser === 1 },
    solve: {
      corner: () => { which = 1; fresh(); play(3, 4); stage.update(); },
      steal: () => { which = 1; fresh(); play(3, 4); fresh(); play(mark.r, mark.c); stage.update(); },
      square: () => { which = 0; fresh(); while (loser < 0) play(...good()); stage.update(); },
    },
    film: {
      corner: async (film) => { await film.press('4 by 5'); await pulls(film, [3, 4]); },
      steal: async (film) => { await film.press('4 by 5'); await pulls(film, [3, 4]); await film.press('New game'); await pulls(film, [mark.r, mark.c]); },
      square: async (film) => { if (bites.length) await film.press('New game'); while (loser < 0) await pulls(film, good()); },
    },
  };
});
