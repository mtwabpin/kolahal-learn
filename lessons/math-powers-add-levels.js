// A tree that splits again at each level: first the blue levels, then the yellow ones. Every blue tip carries a whole yellow tree, so the tips multiply while the levels add.
visual('math-powers-add-levels', (stage) => {
  const TOP = 34, FOOT = 262, LEFT = 20, RIGHT = 340, FROM = 52, TO = 308, MOST = { 2: 6, 3: 4 };
  let base = 2, blue = 1, all = 4; // how many branches each level gives, the blue levels, and all levels
  const high = () => (FOOT - TOP) / MOST[base], Y = (l) => TOP + l * high(), yellow = () => all - blue;
  /** The place of node i of level l. */
  const at = (l, i) => FROM + (i + 0.5) * (TO - FROM) / base ** l;

  const svg = stage.svg(360, 284, 'A tree that splits at each level, with blue levels above and yellow levels below');
  const tree = svg.group(), sides = svg.group();
  const grips = [[LEFT, 'a'], [RIGHT, 'e']].map(([x, c]) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return [x, g]; });
  stage.drawn(() => {
    tree.clear();
    sides.clear();
    tree.add('path', { d: `M${(FROM + TO) / 2} ${TOP - 18}V${TOP}`, class: `${blue ? 'a' : 'b'} bold` });
    for (let l = 0; l < all; l++) {
      // The lines of a level, as one path. The yellow tree on the first blue tip is drawn stronger than its copies.
      const path = (from, to) => Array.from({ length: to - from }, (_, k) => { const i = from + k; return `M${round(at(l, Math.floor(i / base)), 1)} ${round(Y(l), 1)}L${round(at(l + 1, i), 1)} ${round(Y(l + 1), 1)}`; }).join('');
      const many = base ** (l + 1), thin = many > 30 ? 1 : 1.5;
      if (l < blue) tree.add('path', { d: path(0, many), class: 'a', style: 'stroke-width:2.5' });
      else {
        const first = base ** (l + 1 - blue);
        if (many > first) tree.add('path', { d: path(first, many), class: 'b', style: `stroke-width:${thin};stroke-opacity:.6` });
        tree.add('path', { d: path(0, first), class: 'b', style: 'stroke-width:2.5' });
      }
    }
    const dots = (l, color, r) => { for (let i = 0; i < base ** l; i++) tree.add('circle', { cx: at(l, i), cy: Y(l), r, class: `${color} solid plain` }); };
    if (yellow()) dots(all, 'b', all * Math.log2(base) > 5 ? 1.7 : 3);
    dots(blue, 'a', blue * Math.log2(base) > 5 ? 2 : 4.5);
    // How many levels, at the sides.
    const line = (x, from, to, color, side, n) => {
      if (to <= from) return;
      sides.add('line', { x1: x, x2: x, y1: Y(from), y2: Y(to), class: `${color} heavy` });
      sides.add('text', { x: x + side * 20, y: (Y(from) + Y(to)) / 2 + 5, class: `${color} strong middle` }, n);
    };
    line(LEFT, 0, blue, 'a', 1, blue);
    line(LEFT, blue, all, 'b', 1, yellow());
    line(RIGHT, 0, all, 'e', -1, all);
    grips.forEach(([x, g], k) => svg.set(g.root, { transform: `translate(${x} ${Y(k ? all : blue)})` }));
  });
  stage.numbers(() => `$\\a{${base}^{${blue}}} \\cdot \\b{${base}^{${yellow()}}} = \\e{${base}^{${all}}}$ | [a:${base ** blue}] · [b:${base ** yellow()}] = **[e:${base ** all}]** tips`);
  const setBlue = (v) => { blue = limit(Math.round(v), 0, all); }, setAll = (v) => { all = limit(Math.round(v), Math.max(blue, 1), MOST[base]); };
  stage.handle({ at: () => [LEFT, Y(blue)], to: (x, y) => setBlue((y - TOP) / high()), way: 'upright', axes: [{ label: 'Blue levels', min: 0, max: 6, step: 1, get: () => blue, set: setBlue }] });
  stage.handle({ at: () => [RIGHT, Y(all)], to: (x, y) => setAll((y - TOP) / high()), way: 'upright', axes: [{ label: 'All levels', min: 1, max: 6, step: 1, get: () => all, set: setAll }] });
  stage.choice({ label: 'Branches at each level', options: ['Splits in 2', 'Splits in 3'], get: () => base - 2, set: (v) => { base = v + 2; all = Math.min(all, MOST[base]); blue = Math.min(blue, all); } });
  const go = (b, m, n) => () => { base = b; blue = m; all = n; stage.update(); }, still = () => !stage.held;
  return {
    checks: { five: () => still() && base === 2 && blue === 3 && all === 5, none: () => still() && blue > 0 && yellow() === 0, square: () => still() && base === 2 && blue === 3 && all === 6 },
    solve: { five: go(2, 3, 5), none: go(2, 3, 3), square: go(2, 3, 6) },
    film: { five: async (f) => { await f.set(1, 5); await f.set(0, 3); } },
  };
});
