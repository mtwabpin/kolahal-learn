// An opponent that looks ahead: tic-tac-toe against a program that tries out all moves, as many moves deep as is chosen. Each free square says what it sees there.
visual('programming-looks-ahead', (stage) => {
  const W = 360, H = 252, CELL = 80, LEFT = 60, TOP = 6, DEPTHS = [0, 1, 2, 3, 9];
  const ROWS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let depth = 0, moves = [], blocked = false; // moves: the squares in the order they were taken. X is the person and begins

  const boardOf = (list) => { const b = '.........'.split(''); list.forEach((at, i) => { b[at] = i % 2 ? 'O' : 'X'; }); return b.join(''); };
  const put = (board, at, who) => board.slice(0, at) + who + board.slice(at + 1);
  const free = (board) => [...board].flatMap((c, i) => (c === '.' ? [i] : []));
  const row = (board) => ROWS.find(([a, b, c]) => board[a] !== '.' && board[a] === board[b] && board[a] === board[c]);
  const winner = (board) => { const r = row(board); return r ? board[r[0]] : null; };
  const over = (board) => !!winner(board) || !free(board).length;

  const known = new Map();
  /**
   * What a board is worth for X when [who] is next and [left] more moves are looked at: above 0 X wins, below 0 O wins, the sooner the
   * farther from 0. sure is false where the look ended before the game did. count is how many moves were tried, this one too.
   */
  function look(board, who, left) {
    const key = board + who + left;
    if (known.has(key)) return known.get(key);
    const won = winner(board), places = free(board);
    let out;
    if (won) out = { worth: won === 'X' ? places.length + 1 : -places.length - 1, sure: true, count: 1 };
    else if (!places.length) out = { worth: 0, sure: true, count: 1 };
    else if (!left) out = { worth: 0, sure: false, count: 1 };
    else {
      const all = places.map((at) => look(put(board, at, who), who === 'X' ? 'O' : 'X', left - 1)), sign = who === 'X' ? 1 : -1;
      const best = all.reduce((a, b) => (b.worth * sign > a.worth * sign ? b : a));
      out = { worth: best.worth, sure: all.every((o) => o.sure) || best.worth * sign > 0, count: 1 + all.reduce((n, o) => n + o.count, 0) };
    }
    known.set(key, out);
    return out;
  }
  /** What the program sees for each free square when [who] takes it. It looks no further than its number of moves. */
  const seen = (board, who) => free(board).map((at) => ({ at, ...(depth ? look(put(board, at, who), who === 'X' ? 'O' : 'X', depth - 1) : { worth: 0, sure: false, count: 0 }) }));
  /** The program's move: the best that it sees, and the first of several that are equally good. */
  const reply = (board) => seen(board, 'O').reduce((a, b) => (b.worth < a.worth ? b : a)).at;
  let looked = 0;
  function take(at) {
    const board = boardOf(moves);
    if (over(board) || board[at] !== '.') return;
    moves.push(at);
    const now = put(board, at, 'X');
    blocked = false;
    looked = 0;
    if (over(now)) return;
    const back = reply(now);
    looked = seen(now, 'O').reduce((n, o) => n + o.count, 0);
    blocked = winner(put(now, back, 'X')) === 'X' && winner(put(now, back, 'O')) !== 'O';
    moves.push(back);
  }
  const fresh = () => { moves = []; blocked = false; looked = 0; };

  const svg = stage.svg(W, H, 'A board for tic-tac-toe. Each free square says how the game ends if you take it, as far as the program sees');
  const X = (at) => LEFT + (at % 3 + 0.5) * CELL, Y = (at) => TOP + (Math.floor(at / 3) + 0.5) * CELL;
  const shapes = svg.group();
  const squares = Array.from({ length: 9 }, (_, at) => {
    const b = svg.add('rect', { x: X(at) - CELL / 2 + 2, y: Y(at) - CELL / 2 + 2, width: CELL - 4, height: CELL - 4, rx: 12, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    b.addEventListener('mousedown', (e) => e.preventDefault()); // a tap leaves no frame around the square
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); take(at); stage.update(); } });
    return b;
  });
  function draw() {
    shapes.clear();
    const board = boardOf(moves), end = over(board), line = row(board), signs = end ? [] : seen(board, 'X');
    for (let at = 0; at < 9; at++) {
      const x = X(at), y = Y(at), who = board[at], sign = signs.find((s) => s.at === at), last = moves.at(-1) === at;
      const color = who === 'X' ? 'a' : who === 'O' ? 'c' : 'f';
      shapes.add('rect', { x: x - CELL / 2 + 3, y: y - CELL / 2 + 3, width: CELL - 6, height: CELL - 6, rx: 12, class: `${color} area ${line?.includes(at) ? 'heavy' : last ? 'bold' : 'plain'}`, style: `fill-opacity:${who === '.' ? 0.12 : 0.22}` });
      if (who === 'X') shapes.add('path', { d: `M${x - 17} ${y - 17}L${x + 17} ${y + 17}M${x + 17} ${y - 17}L${x - 17} ${y + 17}`, class: 'a', style: 'stroke-width:7' });
      else if (who === 'O') shapes.add('circle', { cx: x, cy: y, r: 19, class: 'c', style: 'stroke-width:7' });
      const words = !sign ? '' : sign.worth > 0 ? 'you win' : sign.worth < 0 ? 'you lose' : sign.sure ? 'draw' : '?';
      if (words) shapes.add('text', { x, y: y + 5, class: `middle ${sign.worth > 0 ? 'd' : sign.worth < 0 ? 'c' : ''}`, style: `stroke:none;font-size:${words === '?' ? 18 : 14}px;font-weight:600${words === '?' || words === 'draw' ? ';fill:var(--text)' : ''}` }, words);
      squares[at].setAttribute('aria-label', `Row ${Math.floor(at / 3) + 1}, column ${at % 3 + 1}: ${who === '.' ? `free ${words}` : who}`);
    }
  }
  stage.drawn(draw);
  stage.tap((x, y) => {
    const c = Math.floor((x - LEFT) / CELL), r = Math.floor((y - TOP) / CELL);
    if (c >= 0 && c < 3 && r >= 0 && r < 3) { take(r * 3 + c); stage.update(); }
  });
  stage.numbers(() => {
    const board = boardOf(moves), won = winner(board);
    if (won) return won === 'X' ? '**You have won**' : 'The program has won. Take a move back, or start again';
    if (over(board)) return '**A draw**: nobody has won';
    if (!moves.length || (depth && !looked)) return 'You are X. Tap a square';
    if (blocked && depth > 1) return 'It took the square you need to win';
    return depth ? `It tried ${looked.toLocaleString('en-US').replace(',', ' ')} moves in its memory` : 'It took the first free square';
  });
  const name = make('p', 'small', 'How many moves the program looks ahead');
  stage.controls.append(name);
  stage.choice({ label: 'How many moves the program looks ahead', options: ['0', '1', '2', '3', 'all'], get: () => DEPTHS.indexOf(depth), set: (i) => { depth = DEPTHS[i]; fresh(); } });
  for (const b of stage.controls.lastElementChild.children) b.style.cssText = 'min-width:48px;padding:0 8px';
  stage.buttons([['Take back', () => { moves.splice(moves.length % 2 ? -1 : -2); blocked = false; looked = 0; }], ['New game', fresh]]);

  /** The best square for X that the program sees, for the tests and the film. */
  const best = () => seen(boardOf(moves), 'X').reduce((a, b) => (b.worth > a.worth ? b : a)).at;
  const game = (d, list) => () => { depth = d; fresh(); if (list) list.forEach(take); else while (!over(boardOf(moves))) take(best()); stage.update(); };
  const tap = (film, at) => film.tap(X(at), Y(at));
  return {
    checks: {
      win: () => depth === 0 && winner(boardOf(moves)) === 'X',
      block: () => depth >= 2 && blocked,
      draw: () => depth === 9 && over(boardOf(moves)) && winner(boardOf(moves)) !== 'O',
    },
    solve: { win: game(0, [6, 7, 8]), block: game(2, [4, 1]), draw: game(9) },
    film: {
      win: async (film) => { for (const at of [6, 7, 8]) await tap(film, at); },
      block: async (film) => { await film.press('2'); for (const at of [4, 1]) await tap(film, at); },
      draw: async (film) => { await film.press('all', 0.1); for (let i = 0; i < 5 && !over(boardOf(moves)); i++) await tap(film, best()); },
    },
  };
});
