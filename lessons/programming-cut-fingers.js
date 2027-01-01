// Two fingers on one list: a pair with a given sum among sorted numbers. Under them all pairs; each look takes away a piece of a row or of a column.
visual('programming-cut-fingers', (stage) => {
  const W = 360, H = 316, U = 35, X0 = 5, LIST = [6, 7, 10, 13, 22, 29, 31, 37, 41, 46], N = LIST.length, ROW = 47, UP = 20, DOWN = 104, TOP = 130, TALL = 18.5;
  const X = (i) => X0 + (i + 0.5) * U, SUMS = [50, 55];
  let which = 0, l, r, looks, moved = false;
  const goal = () => SUMS[which], start = () => { [l, r, looks] = [0, N - 1, [[0, N - 1]]]; };
  start();
  const sum = (i, j) => LIST[i] + LIST[j];
  /** What the looks say about the pair i, j. A sum that is too small is too small with every smaller right number as well, and the same the other way round. */
  function known(i, j) {
    for (const [a, b] of looks) {
      const s = sum(a, b);
      if (s === goal() && a === i && b === j) return 'd';
      if (s < goal() && i <= a && j <= b) return 'a';
      if (s > goal() && i >= a && j >= b) return 'b';
    }
    return '';
  }
  const pairs = LIST.flatMap((_, i) => LIST.map((_, j) => [i, j]).filter(([a, b]) => a < b)), left = () => pairs.filter(([i, j]) => !known(i, j)).length, found = () => pairs.some(([i, j]) => known(i, j) === 'd');
  const look = () => { if (!looks.some(([a, b]) => a === l && b === r)) looks.push([l, r]); };
  const svg = stage.svg(W, H, 'Ten numbers in order with a finger at each end, and under them a field for each pair'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    LIST.forEach((v, i) => {
      const on = i === l || i === r;
      shapes.add('rect', { x: X(i) - U / 2 + 1.5, y: ROW, width: U - 3, height: 30, rx: 6, class: on ? 'e area bold' : 'f area', style: on ? null : 'fill-opacity:.12' });
      shapes.add('text', { x: X(i), y: ROW + 20, class: 'middle', style: INK }, v);
    });
    for (const [i, y, dir] of [[r, UP, 1], [l, DOWN, -1]]) {
      shapes.add('path', { d: `M${X(i)} ${y + dir * 24}l-7 ${-dir * 10}h14z`, class: 'e solid' });
      shapes.add('circle', { cx: X(i), cy: y, r: 14, class: 'e halo' });
      shapes.add('circle', { cx: X(i), cy: y, r: 8, class: 'e grip' });
    }
    for (const [i, j] of pairs) {
      const k = known(i, j), here = i === l && j === r;
      shapes.add('rect', { x: X(j) - U / 2 + 1.5, y: TOP + i * TALL + 1, width: U - 3, height: TALL - 2, rx: 4, class: k ? `${k} ${k === 'd' ? 'solid' : 'area'}` : 'f', style: k ? null : 'stroke-opacity:.6' });
      if (k === 'a' || k === 'b') shapes.add('path', { d: `M${X(j) - 5} ${TOP + (i + 0.5) * TALL}h10${k === 'b' ? `M${X(j)} ${TOP + (i + 0.5) * TALL - 5}v10` : ''}`, class: k, style: 'stroke-width:2' });
      if (here) shapes.add('rect', { x: X(j) - U / 2, y: TOP + i * TALL - 0.5, width: U, height: TALL + 1, rx: 5, class: 'e bold' });
    }
    for (let i = 1; i < N - 1; i++) shapes.add('text', { x: X(i), y: TOP + (i + 0.5) * TALL + 5, class: 'middle' }, LIST[i]);
  });
  stage.handle({ at: () => [X(l), DOWN], way: 'sideways', to: (x) => { moved = true; l = limit(Math.floor((x - X0) / U), 0, r - 1); },
    axes: [{ label: 'Left finger', min: 0, max: N - 1, step: 1, get: () => l, set: (v) => { l = limit(v, 0, r - 1); if (!stage.held) look(); }, say: (v) => String(LIST[v]) }] });
  stage.handle({ at: () => [X(r), UP], way: 'sideways', to: (x) => { moved = true; r = limit(Math.floor((x - X0) / U), l + 1, N - 1); },
    axes: [{ label: 'Right finger', min: 0, max: N - 1, step: 1, get: () => r, set: (v) => { r = limit(v, l + 1, N - 1); if (!stage.held) look(); }, say: (v) => String(LIST[v]) }] });
  stage.again.push(() => { if (moved && !stage.held) { moved = false; look(); stage.draw(); } });
  stage.numbers(() => {
    const s = sum(l, r), k = s === goal() ? '[d:found]' : s < goal() ? '[a:too small]' : '[b:too large]';
    return `${LIST[l]} + ${LIST[r]} = **${s}**: ${k} | ${looks.length} ${looks.length === 1 ? 'look' : 'looks'}, ${left()} ${left() === 1 ? 'pair' : 'pairs'} left`;
  });
  stage.choice({ label: 'The sum to look for', options: SUMS.map((s) => `Sum ${s}`), get: () => which, set: (i) => { which = i; start(); } });
  stage.buttons([['Start again', start]]);
  /** The fingers by the rule: too small, the left one goes on; too large, the right one comes back. */
  function* way() { while (r - l > 1 && sum(l, r) !== goal()) { const small = sum(l, r) < goal(); yield small ? [0, l + 1] : [1, r - 1]; } }
  const solve = (i) => () => { which = i; start(); for (const [hand, to] of way()) { if (hand) r = to; else l = to; look(); } stage.update(); };
  const film = (i) => async (film) => { if (which !== i) await film.press(`Sum ${SUMS[i]}`); for (const [hand, to] of way()) await film.move([X(hand ? r : l), hand ? UP : DOWN], [X(to), hand ? UP : DOWN], 0.25); };
  return {
    checks: { pair: () => !stage.held && which === 0 && found(), none: () => !stage.held && which === 1 && !left() && looks.length <= 9 },
    solve: { pair: solve(0), none: solve(1) },
    film: { pair: film(0), none: film(1) },
  };
});
