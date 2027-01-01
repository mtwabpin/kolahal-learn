// Eight tiles in a square with one gap. Under it stand the tiles in a row, with an arc for each pair that is in the wrong order. A slide changes their number by 0 or 2.
visual('math-puzzles-tiles', (stage) => {
  const W = 360, H = 322, CELL = 58, LEFT = 14, TOP = 6, GOAL = [1, 2, 3, 4, 5, 6, 7, 8, 0], START = [1, 2, 3, 0, 4, 6, 7, 5, 8];
  let board = [...START], slides = 0, swaps = 0, since = 0, swap = false, chosen = null; // slides since the start, swaps, slides since the last swap; whether a tap swaps; the tile tapped first
  const order = (b = board) => b.filter((t) => t);
  /** The pairs where the larger number stands first. */
  const wrong = (b = board) => { const o = order(b); return o.flatMap((t, i) => o.slice(i + 1).flatMap((u, j) => (u < t ? [[i, i + 1 + j]] : []))); };
  const next = (i, j) => Math.abs(i % 3 - j % 3) + Math.abs(Math.floor(i / 3) - Math.floor(j / 3)) === 1;
  const slide = (i) => { const g = board.indexOf(0); if (!next(i, g)) return; [board[g], board[i]] = [board[i], 0]; slides++; since++; };
  const change = (i, j) => { [board[i], board[j]] = [board[j], board[i]]; swaps++; since = 0; };
  const press = (i) => {
    if (!swap) return slide(i);
    if (!board[i]) return;
    if (chosen === null) chosen = i; else { if (chosen !== i) change(chosen, i); chosen = null; }
  };
  const fresh = () => { board = [...START]; slides = swaps = since = 0; chosen = null; };
  const home = () => board.join() === GOAL.join();

  const svg = stage.svg(W, H, 'A square with eight tiles and a gap, and the tiles in a row with arcs between those in the wrong order');
  svg.add('rect', { x: LEFT - 5, y: TOP - 4, width: CELL * 3 + 10, height: CELL * 3 + 10, rx: 12, class: 'f area', style: 'fill-opacity:.12' });
  const tiles = Array.from({ length: 9 }, () => ({ box: svg.add('rect', { width: CELL - 6, height: CELL - 6, rx: 9 }), text: svg.add('text', { class: 'middle on', style: 'font-size:22px' }) }));
  const big = svg.add('text', { x: 280, y: 84, class: 'middle strong', style: 'font-size:38px' });
  const pair = svg.add('text', { x: 280, y: 112, class: 'middle' }), even = svg.add('text', { x: 280, y: 142, class: 'middle strong', style: 'font-size:19px' });
  const LINE = 300, SX = (i) => 40 + i * 40;
  const arcs = Array.from({ length: 28 }, () => svg.add('path', { class: 'c bold', style: 'stroke-opacity:.8' }));
  const row = Array.from({ length: 8 }, (_, i) => svg.add('text', { x: SX(i), y: LINE + 6, class: 'middle strong', style: 'font-size:17px;fill:var(--text)' }));

  // A pad over the square: each cell is a button, for a finger and for a keyboard. A swipe on a tile counts as a tap on it.
  const pad = document.createElement('div');
  pad.style.cssText = `position:absolute;touch-action:none;left:${LEFT / W * 100}%;top:${TOP / H * 100}%;width:${CELL * 3 / W * 100}%;height:${CELL * 3 / H * 100}%;display:grid;grid-template:repeat(3,1fr)/repeat(3,1fr)`;
  const cells = Array.from({ length: 9 }, (_, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.style.cssText = 'all:unset;cursor:pointer;border-radius:12px;min-width:0;min-height:0';
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) b.style.outline = '3px solid var(--accent)'; });
    b.addEventListener('blur', () => { b.style.outline = 'none'; });
    let down = false;
    b.addEventListener('pointerdown', () => { down = true; });
    for (const e of ['pointerup', 'pointercancel']) b.addEventListener(e, () => { if (down && e === 'pointerup') { press(i); stage.update(); } down = false; });
    b.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); press(i); stage.update(); } });
    pad.append(b);
    return b;
  });
  stage.box.append(pad);

  stage.drawn(() => {
    const gap = board.indexOf(0), list = wrong(), odd = list.length % 2 === 1;
    tiles.forEach(({ box, text }, i) => {
      const t = board[i], x = LEFT + (i % 3) * CELL + 3, y = TOP + Math.floor(i / 3) * CELL + 3, can = swap || next(i, gap);
      for (const e of [box, text]) svg.show(e, t > 0);
      svg.set(box, { x, y, class: `${swap ? 'b' : 'a'} solid`, style: `fill-opacity:${can ? 1 : 0.72};stroke:${chosen === i ? 'var(--text)' : 'none'};stroke-width:4` });
      svg.set(text, { x: x + CELL / 2 - 3, y: y + CELL / 2 + 5 }, t);
      cells[i].setAttribute('aria-label', t ? `Tile ${t}, row ${Math.floor(i / 3) + 1}, place ${i % 3 + 1}` : 'The gap');
    });
    svg.set(big, { class: `middle strong ${odd ? 'c' : 'd'}` }, list.length);
    svg.set(pair, {}, list.length === 1 ? 'pair in wrong order' : 'pairs in wrong order');
    svg.set(even, { class: `middle strong ${odd ? 'c' : 'd'}` }, odd ? 'odd' : 'even');
    order().forEach((t, i) => svg.set(row[i], {}, t));
    arcs.forEach((a, k) => {
      const p = list[k];
      svg.show(a, !!p);
      if (!p) return;
      const [x, u] = p.map(SX), up = 20 + (p[1] - p[0]) * 11;
      svg.set(a, { d: `M${x} ${LINE - 12}C${x + 4} ${LINE - 12 - up} ${u - 4} ${LINE - 12 - up} ${u} ${LINE - 12}` });
    });
  });
  stage.numbers(() => (home() ? '[d:All tiles are in order]' : swap ? (chosen === null ? 'Tap two tiles: they change places' : `Tap another tile for the ${board[chosen]}`) : `slides: **${swaps ? since : slides}**${swaps ? ' since the swap' : ''}`));
  stage.choice({ label: 'What a tap does', options: ['Slide', 'Swap two'], get: () => (swap ? 1 : 0), set: (i) => { swap = i === 1; chosen = null; } });
  stage.buttons([['Start over', fresh]]);

  /** The shortest way home from a board, as places to tap. */
  function ways(from) {
    const seen = new Map([[from.join(), null]]), list = [from];
    for (const b of list) {
      if (b.join() === GOAL.join()) { const out = []; for (let k = b.join(); seen.get(k); k = seen.get(k)[0]) out.unshift(seen.get(k)[1]); return out; }
      const g = b.indexOf(0);
      for (let i = 0; i < 9; i++) if (next(i, g)) { const c = [...b]; [c[g], c[i]] = [c[i], 0]; if (!seen.has(c.join())) { seen.set(c.join(), [b.join(), i]); list.push(c); } }
    }
    return null;
  }
  const AROUND = [5, 4, 7, 8]; // four slides in a ring, from the goal
  const middle = (i) => [LEFT + (i % 3 + 0.5) * CELL, TOP + (Math.floor(i / 3) + 0.5) * CELL];
  const at = (t) => board.indexOf(t);
  const solve = {
    home: () => { fresh(); swap = false; for (const i of ways(board)) slide(i); stage.update(); },
    odd: () => { solve.home(); change(at(7), at(8)); for (const i of AROUND) slide(i); swap = false; stage.update(); },
    again: () => { solve.odd(); change(at(1), at(2)); swap = false; stage.update(); },
  };
  const film = {
    home: async (film) => { if (slides || swaps) await film.press('Start over', 0.2); for (const i of ways(board)) await film.tap(...middle(i)); },
    odd: async (film) => { await film.press('Swap two', 0.2); await film.tap(...middle(at(7))); await film.tap(...middle(at(8))); await film.press('Slide', 0.2); for (const i of AROUND) await film.tap(...middle(i)); },
    // A film may leave out the task before: then the first of the two swaps is shown here.
    again: async (film) => { await film.press('Swap two', 0.2); if (!swaps) { await film.tap(...middle(at(7))); await film.tap(...middle(at(8))); await film.wait(0.8); } await film.tap(...middle(at(1))); await film.tap(...middle(at(2))); },
  };
  return {
    checks: { home, odd: () => wrong().length % 2 === 1 && since >= 4, again: () => swaps > 1 && wrong().length % 2 === 0 },
    solve, film,
  };
});
