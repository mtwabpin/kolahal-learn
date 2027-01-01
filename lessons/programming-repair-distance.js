// Words of three bits are the corners of a cube, and an edge is one flipped bit. Some corners are words, and what arrives at another corner goes to the nearest word.
visual('programming-repair-distance', (stage) => {
  const W = 360, H = 288, INK = 'stroke:none;fill:var(--text);font-weight:600;font-family:var(--mono);font-size:14px';
  const AT = Array.from({ length: 8 }, (_, n) => [52 + 152 * (n >> 2 & 1) + 104 * (n & 1), 258 - 152 * (n >> 1 & 1) - 66 * (n & 1)]);
  const bits = (n) => n.toString(2).padStart(3, '0'), far = (a, b) => [...(a ^ b).toString(2)].filter((c) => c === '1').length;
  let words = [0, 1], sent = 0, here = 0, pull = null; // sent: the word that the point was on last
  /** The smallest distance between two words, or null with fewer than two. */
  const apart = () => { let d = null; for (const a of words) for (const b of words) if (a < b) d = Math.min(d ?? 9, far(a, b)); return d; };
  /** The nearest words to a corner: one, or several that are equally near. */
  const nearest = (n) => { const d = Math.min(...words.map((w) => far(n, w))); return words.filter((w) => far(n, w) === d); };
  function toggle(n) {
    words = words.includes(n) ? words.filter((w) => w !== n) : [...words, n].sort((a, b) => a - b);
    if (words.includes(here)) sent = here; else if (!words.includes(sent)) sent = null;
  }
  const corner = (x, y) => AT.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0])[0][1];
  const go = (n) => { here = n; if (words.includes(n) && !stage.held) sent = n; };

  const svg = stage.svg(W, H, 'A cube. Its eight corners are the words of three bits, and each edge flips one of them'), g = svg.group(), keys = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { const n = corner(...pull); pull = null; go(n); }
    g.clear();
    for (let n = 0; n < 8; n++) for (const b of [1, 2, 4]) if (!(n & b)) {
      const m = n | b, near = (v, w) => !words.includes(v) && words.includes(w) && nearest(v).length === 1;
      g.add('line', { x1: AT[n][0], y1: AT[n][1], x2: AT[m][0], y2: AT[m][1], class: near(n, m) || near(m, n) ? 'd heavy' : 'f bold', style: near(n, m) || near(m, n) ? null : 'stroke-opacity:.5' });
    }
    AT.forEach(([cx, cy], n) => {
      const word = words.includes(n), sure = !word && words.length > 0 && nearest(n).length === 1;
      g.add('circle', { cx, cy, r: 21, style: 'fill:var(--card);stroke:none' });
      g.add('circle', { cx, cy, r: 21, class: word ? 'a area heavy' : sure ? 'd bold dashed' : 'f bold' });
      g.add('text', { x: cx, y: cy + 5, class: 'middle', style: INK }, bits(n));
    });
    const [x, y] = pull ?? AT[here];
    g.add('circle', { cx: x, cy: y, r: 27, class: 'e heavy' });
    if (!pull && words.length && !words.includes(here) && nearest(here).length === 1) {
      const [tx, ty] = AT[nearest(here)[0]], l = Math.hypot(tx - x, ty - y), [ux, uy] = [(tx - x) / l, (ty - y) / l];
      g.arrow('e heavy').to(x + ux * 30, y + uy * 30, tx - ux * 25, ty - uy * 25, 14);
    }
  });
  stage.handle({
    at: () => pull ?? AT[here], to: (x, y) => { pull = [limit(x, 28, W - 28), limit(y, 28, H - 28)]; },
    axes: [{ label: 'The word that arrives', min: 0, max: 7, step: 1, get: () => here, set: go, say: bits }],
  });
  // The grip lies over a corner, so a tap on it counts for the corner below.
  const box = stage.parts.at(-1).box;
  let from = null;
  box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY]; });
  box.addEventListener('pointerup', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 6) { pull = null; toggle(here); stage.update(); } from = null; });
  stage.tap((x, y) => { const n = corner(x, y); if (Math.hypot(x - AT[n][0], y - AT[n][1]) < 34) { toggle(n); stage.update(); } });
  AT.forEach(([cx, cy], n) => keys.add('circle', { cx, cy, r: 25, class: 'plain', style: 'fill:transparent', role: 'button', tabindex: 0, 'aria-label': `${bits(n)}: a word or not` })
    .addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(n); stage.update(); } }));
  stage.numbers(() => {
    const d = apart(), near = words.length ? nearest(here) : [];
    return `[a:words: **${words.length}**] | smallest distance: **${d ?? '–'}** | [e:${bits(here)}] ${words.includes(here) ? 'is a word' : near.length === 1 ? `→ **${bits(near[0])}**` : 'can\'t be mended'}`;
  });
  stage.buttons([['No words', () => { words = []; sent = null; }]]);
  const same = (list) => words.length === list.length && list.every((w) => words.includes(w));
  const solve = (list, n) => () => { words = [...list]; [sent, here, pull] = [list[0], n, null]; stage.update(); };
  const pick = async (film, list) => { for (let n = 0; n < 8; n++) if (words.includes(n) !== list.includes(n)) await film.tap(...AT[n]); };
  return {
    checks: {
      two: () => !stage.held && words.length === 4 && apart() === 2,
      three: () => !stage.held && apart() === 3,
      wrong: () => !stage.held && apart() === 3 && sent !== null && far(sent, here) === 2,
    },
    solve: { two: solve([0, 3, 5, 6], 0), three: solve([0, 7], 0), wrong: solve([0, 7], 3) },
    film: {
      two: (film) => pick(film, [0, 3, 5, 6]), three: (film) => pick(film, [0, 7]),
      wrong: async (film) => { await pick(film, [0, 7]); await film.move(AT[0], AT[1], 0.8); await film.wait(0.5); await film.move(AT[1], AT[3], 0.8); },
    },
  };
});
