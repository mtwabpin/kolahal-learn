// Seven routers in a ring, and each knows only what a neighbor tells it: how many steps it is to Z. A tap lets a router tell its neighbors what it knows.
visual('computers-routers-neighbors', (stage) => {
  const P = { Z: [36, 140], A: [104, 52], C: [194, 40], E: [284, 58], F: [324, 140], H: [246, 226], B: [118, 226] };
  const RING = ['ZA', 'AC', 'CE', 'EF', 'FH', 'HB', 'BZ'], SHORT = 'ZF', NAMES = Object.keys(P), R = 20;
  let know, line = false, last = null; // know: for each router its steps to Z and the neighbor it goes through. last: who spoke
  const fresh = () => { know = { Z: { steps: 0, by: null } }; line = false; last = null; };
  fresh();
  const lines = () => (line ? [...RING, SHORT] : RING), beside = (r) => lines().filter((l) => l.includes(r)).map((l) => l.replace(r, ''));
  /** Router [r] tells each neighbor how far it is from Z. That is one step more for the neighbor, who takes it if it is less than before, or if it goes through r anyway. */
  function speak(r) {
    last = r;
    if (know[r]) for (const n of beside(r)) if (n !== 'Z' && (!know[n] || know[r].steps + 1 < know[n].steps || know[n].by === r)) know[n] = { steps: know[r].steps + 1, by: r };
    stage.update();
  }
  /** The true distance, as seen from above, for the check. */
  function best(r) {
    const far = { Z: 0 }, row = ['Z'];
    for (const p of row) for (const n of beside(p)) if (!(n in far)) { far[n] = far[p] + 1; row.push(n); }
    return far[r];
  }
  const all = () => NAMES.every((r) => know[r]?.steps === best(r));

  const svg = stage.svg(360, 272, 'Seven routers in a ring, each with the number of steps that it knows to Z'), under = svg.group();
  const spots = NAMES.map((r) => {
    const g = svg.group({ tabindex: 0, role: 'button' }), [x, y] = P[r];
    g.root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); speak(r); } });
    g.add('circle', { cx: x, cy: y, r: R, style: 'fill:var(--card);stroke:none' });
    return { r, g, ring: g.add('circle', { cx: x, cy: y, r: R }), number: g.add('text', { x, y: y + 6, class: 'middle strong' }), name: g.add('text', { x, y: y < 140 ? y - R - 7 : y + R + 17, class: 'middle' }, r) };
  });
  stage.tap((x, y) => { const r = NAMES.find((n) => Math.hypot(P[n][0] - x, P[n][1] - y) < 34); if (r) speak(r); });
  stage.drawn(() => {
    under.clear();
    const way = (from, to, a, b) => { const [x1, y1] = P[from], [x2, y2] = P[to], l = Math.hypot(x2 - x1, y2 - y1); return [x1 + (x2 - x1) * a / l, y1 + (y2 - y1) * a / l, x2 - (x2 - x1) * b / l, y2 - (y2 - y1) * b / l]; };
    for (const l of lines()) { const [x1, y1, x2, y2] = way(l[0], l[1], 0, 0); under.add('line', { x1, y1, x2, y2, class: 'grid', style: 'stroke-width:7' }); }
    // What was said last, as a light band on the lines it went along.
    if (last && know[last]) for (const n of beside(last)) { const [x1, y1, x2, y2] = way(last, n, 0, 0); under.add('line', { x1, y1, x2, y2, class: 'b', style: 'stroke-width:7;stroke-opacity:.45' }); }
    for (const r of NAMES) if (know[r]?.by) under.arrow('a bold').to(...way(r, know[r].by, R + 2, R + 4));
    for (const { r, g, ring, number } of spots) {
      const k = know[r];
      svg.set(ring, { class: `${r === 'Z' ? 'd area' : k ? 'a area' : 'f dashed'} bold` });
      svg.set(number, { class: `middle strong ${k ? '' : 'f'}`, style: 'stroke:none' }, k ? k.steps : '?');
      g.root.setAttribute('aria-label', `${r}: ${k ? `${k.steps} steps to Z${k.by ? ` through ${k.by}` : ''}` : 'knows no way to Z'}. Let it tell its neighbors`);
    }
  });
  stage.numbers(() => {
    if (!last) return 'Nobody has said anything yet';
    if (!know[last]) return `[b:${last}] knows no way to Z yet, so it has nothing to tell`;
    const to = beside(last), names = `${to.slice(0, -1).join(', ')} and ${to.at(-1)}`, s = know[last].steps;
    return `[b:${last}] tells ${names}: **${s ? `I am ${s} ${s > 1 ? 'steps' : 'step'} from Z` : 'I am Z'}**`;
  });
  stage.buttons([[() => (line ? 'Take the line away' : 'Lay a line from Z to F'), () => { if (line) fresh(); else { line = true; last = null; } }], ['Start again', fresh]]);
  const say_ = (list, more) => () => { if (more) line = true; for (const r of list) speak(r); stage.update(); };
  const film = (list, more) => async (f) => { if (more) { await f.press('Lay a line from Z to F'); await f.wait(0.5); } for (const r of list) { await f.tap(...P[r]); await f.wait(0.5); } await f.wait(0.6); };
  return {
    checks: { far: () => !!know.F, all: () => !line && all(), shorter: () => line && all() },
    solve: { far: say_(['Z', 'A', 'C', 'E']), all: say_(['Z', 'A', 'B', 'C', 'H']), shorter: say_(['Z', 'A', 'B', 'C', 'H', 'F'], true) },
    film: { far: film(['Z', 'A', 'C', 'E']), all: film(['B', 'H']), shorter: film(['Z', 'F'], true) },
  };
});
