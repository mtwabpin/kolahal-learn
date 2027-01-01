// One riddle in three dresses: guards so that each corridor is watched, guests of whom no two quarrel, friends who all know each other. The same seven points answer all three.
visual('programming-hard-guards', (stage) => {
  const W = 360, H = 308, R = 118, CX = 180, CY = 156, N = 7, NAMES = 'ABCDEFG', BIG = 22;
  const LINES = [[2, 4], [0, 2], [3, 6], [2, 5], [1, 3], [1, 6], [4, 6], [0, 1], [4, 5], [0, 3]];
  const AT = [...NAMES].map((_, i) => { const a = (i / N - 0.25) * TAU; return [round(CX + R * 1.18 * Math.cos(a), 1), round(CY + 6 + R * Math.sin(a), 1)]; });
  const joined = (a, b) => LINES.some(([p, q]) => (p === a && q === b) || (p === b && q === a));
  const OTHER = [...NAMES].flatMap((_, a) => [...NAMES].map((_, b) => [a, b]).filter(([p, q]) => p < q && !joined(p, q)));
  let guard = [1, 0, 0, 0, 0, 0, 0], dress = 0; // guard: 1 for each room with a guard. The guests and the friends are those without one
  const open = () => LINES.filter(([a, b]) => !guard[a] && !guard[b]), count = () => guard.reduce((a, b) => a + b, 0), rest = () => [...NAMES].filter((_, i) => !guard[i]);
  const svg = stage.svg(W, H, 'Seven points in a ring, joined by lines'), shapes = svg.group(), INK = 'stroke:none;fill:var(--text);font-weight:600;font-size:15px';
  stage.drawn(() => {
    shapes.clear();
    const picked = (i) => (dress ? !guard[i] : !!guard[i]), kind = ['b', 'd', 'a'][dress];
    for (const [a, b] of dress === 2 ? OTHER : LINES) {
      const both = !guard[a] && !guard[b], [[x1, y1], [x2, y2]] = [AT[a], AT[b]];
      const style = dress === 2 ? (both ? 'a heavy' : 'f') : both ? 'c heavy' : dress ? 'f' : 'b';
      shapes.add('line', { x1, y1, x2, y2, class: style, style: style === 'f' ? 'stroke-opacity:.5' : style === 'b' ? 'stroke-width:3;stroke-opacity:.75' : null });
    }
    AT.forEach(([cx, cy], i) => {
      shapes.add('circle', { cx, cy, r: BIG, style: 'fill:var(--card);stroke:none' });
      shapes.add('circle', { cx, cy, r: BIG, class: picked(i) ? `${kind} area heavy` : 'f' });
      shapes.add('text', { x: cx, y: cy + 5, class: 'middle', style: INK }, NAMES[i]);
    });
  });
  const zones = AT.map(([x, y], i) => {
    const b = Object.assign(make('button'), { type: 'button' }), half = 30;
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;min-width:0;border:0;background:none;border-radius:50%;left:${(x - half) / W * 100}%;top:${(y - half) / H * 100}%;width:${2 * half / W * 100}%;height:${2 * half / H * 100}%`;
    b.setAttribute('aria-label', `Point ${NAMES[i]}`);
    press(b, () => { guard[i] = guard[i] ? 0 : 1; stage.update(); });
    stage.box.append(b);
    return b;
  });
  stage.again.push(() => zones.forEach((b, i) => b.setAttribute('aria-pressed', dress ? !guard[i] : !!guard[i])));
  stage.numbers(() => {
    const bad = open().length, who = rest(), names = who.join(', ') || 'nobody';
    if (!dress) return `[b:${count()} ${count() === 1 ? 'guard' : 'guards'}] | ${bad ? `[c:${bad} ${bad === 1 ? 'corridor' : 'corridors'} without a guard]` : '[d:every corridor is watched]'}`;
    if (dress === 1) return `[d:${who.length} invited]: ${names} | ${bad ? `[c:${bad} ${bad === 1 ? 'quarrel' : 'quarrels'}]` : '[d:no quarrel]'}`;
    return `[a:${who.length} in the team]: ${names} | ${bad ? `[c:${bad} ${bad === 1 ? 'pair doesn\'t' : 'pairs don\'t'} know each other]` : '[d:all know each other]'}`;
  });
  stage.choice({ label: 'The riddle', options: ['Guards', 'Guests', 'Team'], get: () => dress, set: (i) => { dress = i; } });
  const BEST = [0, 1, 1, 1, 1, 0, 0], FIRST = [1, 1, 1, 1, 1, 0, 0];
  const set = (list, d) => () => { guard = [...list]; dress = d; stage.update(); };
  const film = (list, d) => async (film) => { for (const [i, g] of list.entries()) if (guard[i] !== g) await film.press(`Point ${NAMES[i]}`, 0.3); if (dress !== d) { await film.press(['Guards', 'Guests', 'Team'][d], 1.2); } };
  const good = (most) => !open().length && count() <= most;
  return {
    checks: { watch: () => dress === 0 && good(5), four: () => dress === 0 && good(4), guests: () => dress === 1 && good(4), team: () => dress === 2 && good(4) },
    solve: { watch: set(FIRST, 0), four: set(BEST, 0), guests: set(BEST, 1), team: set(BEST, 2) },
    film: { watch: film(FIRST, 0), four: film(BEST, 0), guests: film(BEST, 1), team: film(BEST, 2) },
  };
});
