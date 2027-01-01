// What a process sees: four curtains, one for each kind of namespace. A curtain hides what belongs to others, and the program gets a list of its own.
visual('programming-container-sees', (stage) => {
  const W = 360, H = 300, INK = 'stroke:none;fill:var(--text)', PITCH = 68, OPEN = 334, SHUT = 176, ROW = 24;
  const ROWS = [
    { name: 'Processes', own: ['web 2041', 'log 2042'], alone: ['web 1', 'log 2'], others: ['init 1', 'editor 880'] },
    { name: 'Files', own: ['app', 'bin'], alone: ['app', 'bin'], others: ['photos', 'letters'] },
    { name: 'Network', own: ['port 80 taken'], alone: ['its own port 80'], others: ['server on port 80'] },
    { name: 'Name of the computer', own: [], alone: ['web-1'], others: ['laptop'] },
  ];
  const shut = [false, false, false, false];
  let outside = 0, pull = null; // pull: { k, x }
  const svg = stage.svg(W, H, 'Four rows with what a web server finds: processes, files, the network and the name of the computer, each with a curtain before what belongs to others');
  const g = svg.group();
  const at = (k) => (pull?.k === k && stage.held ? pull.x : shut[k] ? SHUT : OPEN), Y = (k) => ROW + PITCH * k;
  function chips(list, from, to, y, c, dim) {
    const w = (to - from - 6 * (list.length - 1)) / list.length;
    list.forEach((words, i) => {
      g.add('rect', { x: from + i * (w + 6), y, width: w, height: 32, rx: 8, class: `${c} area`, style: dim ? 'opacity:.5' : null });
      g.add('text', { x: from + i * (w + 6) + w / 2, y: y + 21, class: 'middle', style: INK }, words);
    });
  }
  stage.drawn(() => {
    if (pull && !stage.held) { shut[pull.k] = pull.x < 255; pull = null; }
    g.clear();
    g.add('text', { x: 180, y: 15, class: 'strong middle' }, outside ? 'What the computer sees' : 'What the web server sees');
    ROWS.forEach((row, k) => {
      const y = Y(k) + 22, x = at(k), closed = shut[k];
      g.add('text', { x: 10, y: y - 7 }, row.name);
      // Only the numbers of processes are others when seen from outside.
      const mine = closed && !(outside && k === 0) ? row.alone : row.own;
      if (mine.length) chips(mine, 10, 158, y, k === 2 && !closed ? 'c' : 'a'); else g.add('text', { x: 10, y: y + 21 }, 'none of its own');
      chips(row.others, 182, 318, y, 'b');
      if (x < OPEN) {
        if (!outside) g.add('rect', { x, y: y - 5, width: 350 - x, height: 42, rx: 6, style: 'fill:var(--card);stroke:none' });
        g.add('rect', { x, y: y - 5, width: 350 - x, height: 42, rx: 6, class: 'e area', style: outside ? 'fill-opacity:.08' : null });
        if (!outside) for (let f = x + 22; f < 346; f += 14) g.add('line', { x1: f, x2: f, y1: y - 1, y2: y + 33, class: 'e', style: 'stroke-opacity:.45' });
      }
      g.add('line', { x1: x, x2: x, y1: y - 7, y2: y + 39, class: 'e heavy' });
      g.add('circle', { cx: x, cy: y + 16, r: 13, class: 'e halo' });
      g.add('circle', { cx: x, cy: y + 16, r: 7, class: 'e grip' });
    });
  });
  ROWS.forEach((row, k) => stage.handle({
    at: () => [at(k), Y(k) + 38], way: 'sideways', to: (x) => { pull = { k, x: limit(x, SHUT, OPEN) }; },
    axes: [{ label: `Curtain: ${row.name}`, min: 0, max: 1, step: 1, get: () => (shut[k] ? 1 : 0), set: (v) => { pull = null; shut[k] = v > 0.5; }, say: (v) => (v ? 'closed' : 'open') }],
  }));
  stage.choice({ label: 'Who looks', options: ['From inside', 'From outside'], get: () => outside, set: (v) => { outside = v; } });
  const go = (list, o) => () => { list.forEach((v, k) => { if (v !== null) shut[k] = v; }); [outside, pull] = [o, null]; stage.update(); };
  const draw = (film, k) => film.move([OPEN, Y(k) + 38], [SHUT, Y(k) + 38], 0.9);
  return {
    checks: { first: () => shut[0] && !outside && !pull, port: () => shut[2] && !outside && !pull, outside: () => shut.every(Boolean) && outside === 1 },
    solve: { first: go([true, null, null, null], 0), port: go([null, null, true, null], 0), outside: go([true, true, true, true], 1) },
    film: {
      first: (film) => draw(film, 0),
      port: (film) => draw(film, 2),
      outside: async (film) => { for (const k of [0, 1, 2, 3]) if (!shut[k]) await draw(film, k); await film.press('From outside', 0.5); },
    },
  };
});
