// The foot of a branch is pulled to another commit. Its two commits are made again there, with names of their own, and the old ones stay behind.
visual('programming-git-rebase', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono);font-size:12px`;
  /** A commit: a circle with its short name under it, or over it with [up]. link() is the arrow to the one before it. */
  function commit(g, x, y, name, c, seen = 1, up = false) {
    const d = g.group({ style: `opacity:${seen}` });
    d.add('circle', { cx: x, cy: y, r: 11, style: 'fill:var(--card);stroke:none' });
    d.add('circle', { cx: x, cy: y, r: 11, class: `${c} area bold` });
    d.add('text', { x, y: up ? y - 18 : y + 26, class: 'middle', style: MONO }, name.slice(0, 7));
  }
  function link(g, [x1, y1], [x2, y2], c = 'f bold') {
    const l = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / l, uy = (y2 - y1) / l;
    g.arrow(c).to(x1 + ux * 13, y1 + uy * 13, x2 - ux * 14, y2 - uy * 14, 9);
  }
  /** A label in a pill, with its middle at x, y. */
  function tag(g, x, y, words, c) {
    const w = words.length * 7.3 + 16;
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 12, class: c === 'e' ? 'e solid' : `${c} area bold` });
    g.add('text', { x, y: y + 4.5, class: c === 'e' ? 'middle on' : 'middle', style: c === 'e' ? 'font-family:var(--mono);font-size:12px' : MONO }, words);
  }
  const X = (k) => 32 + 60 * k, Y = [84, 180, 262], BASE = ['d36b2ad', '15c8733', '927e8eb', 'e7b7a25'], OLD = ['211cf60', '196e5af'];
  const AGAIN = { 2: ['2c645cf', 'a155097'], 3: ['0b8620f', '5d6777e'] }; // the new names after each of two commits
  // The friend's commit, "Alarm", is one more line in game.js.
  let friend = 0, foot = 1, pull = null;
  const from = (b, [x, y]) => [X(b) + (x - X(b)) * 0.47, Y[0] + (y - Y[0]) * 0.47], first = () => (foot > 1 ? [X(4), Y[1]] : [X(2), Y[1]]), grip = () => pull ?? from(foot, first());
  const svg = stage.svg(360, 326, 'A chain of commits with the label main, and a branch idea of two commits. Its foot can be pulled to another commit'), g = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const [x, y] = pull; pull = null; foot = [1, 2, 3].reduce((best, b) => (Math.hypot(X(b) + 18 - x, 112 - y) < Math.hypot(X(best) + 18 - x, 112 - y) ? b : best), 1); }
    g.clear();
    const moved = foot > 1, old = moved && !friend ? 'f dashed' : 'b', gone = moved && !friend ? 'f dashed' : 'f bold';
    for (const k of [1, 2, 3]) link(g, [X(k), Y[0]], [X(k - 1), Y[0]]);
    const [x, y] = grip(), [fx, fy] = first(), c = moved ? 'd bold' : 'b bold', to = pull ? [x, y] : [X(foot), Y[0]];
    if (moved) { link(g, [X(2), Y[1]], [X(1), Y[0]], gone); link(g, [X(5), Y[1]], [X(4), Y[1]], 'd bold'); }
    link(g, [X(3), Y[1]], [X(2), Y[1]], moved ? gone : 'f bold');
    if (friend) link(g, [X(4), Y[2]], [X(3), Y[1]]);
    if (pull) g.add('path', { d: `M${fx} ${fy}L${x} ${y}`, class: c }); else link(g, [fx, fy], to, c);
    BASE.forEach((n, k) => commit(g, X(k), Y[0], n, 'a', 1, true));
    OLD.forEach((n, k) => commit(g, X(2 + k), Y[1], n, old, moved && !friend ? 0.75 : 1, k === 1 && friend === 1));
    if (moved) AGAIN[foot].forEach((n, k) => commit(g, X(4 + k), Y[1], n, 'd'));
    g.arrow('a bold').to(X(3), Y[0] - 36, X(3), Y[0] - 29, 7);
    tag(g, X(3), Y[0] - 48, 'main', 'a');
    const tip = moved ? X(5) : X(3);
    g.arrow('b bold').to(tip, Y[1] + 34, tip, Y[1] + 28, 6);
    tag(g, tip - (moved ? 2 : 0), Y[1] + 46, 'idea', 'b');
    tag(g, tip - (moved ? 2 : 0), Y[1] + 76, 'HEAD', 'e');
    if (friend) {
      commit(g, X(4), Y[2], '22f6133', 'c');
      tag(g, X(4), Y[2] + 46, 'friend', 'c');
    }
    g.add('circle', { cx: x, cy: y, r: 15, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 9, class: 'e grip' });
  });
  stage.handle({
    at: grip, to: (x, y) => { pull = [limit(x, 60, 320), limit(y, 80, 150)]; },
    axes: [{ label: 'The commit that idea starts from', min: 1, max: 3, step: 1, get: () => foot, set: (v) => { foot = v; }, say: (v) => BASE[v] }],
  });
  stage.numbers(() => `New names: **${foot > 1 ? 2 : 0}** | changes in two commits: **${foot > 1 && friend ? 2 : 0}**`);
  stage.choice({ label: 'Who has idea', options: ['Only you have it', 'A friend has it'], get: () => friend, set: (v) => { friend = v; foot = 1; } });
  const go = (f, b) => () => { [friend, foot, pull] = [f, b, null]; stage.update(); };
  const to = (b) => (film) => film.move(grip(), [X(b) + 18, 112], 1.5);
  return {
    checks: { moved: () => !stage.held && !friend && foot === 3, middle: () => !stage.held && !friend && foot === 2, friend: () => !stage.held && friend === 1 && foot === 3 },
    solve: { moved: go(0, 3), middle: go(0, 2), friend: go(1, 3) },
    film: { moved: to(3), middle: to(2), friend: async (film) => { await film.press('A friend has it', 0.5); await to(3)(film); } },
  };
});
