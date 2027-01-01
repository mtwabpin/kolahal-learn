// Parts that add up: two files set the same option, each on one of three shelves. The highest shelf with something on it counts, and what lies side by side is joined, or can't be.
visual('programming-system-modules', (stage) => {
  const W = 360, H = 318, INK = 'stroke:none;fill:var(--text)', SHELF = [38, 102, 166], X = [106, 232], WIDE = 114;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const LEVELS = [['mkForce', 50], ['as it is', 100], ['mkDefault', 1000]], FILES = ['web.nix', 'desk.nix'], HUES = ['a', 'b'];
  const OPTIONS = [['networking.hostName', ['"web"', '"desk"']], ['networking.firewall.allowedTCPPorts', ['[ 80 443 ]', '[ 22 ]']]], PORTS = [[80, 443], [22]];
  let option, on, pull = null; // on: the shelf of each file's line, 0 the highest. pull: { n, y }
  const start = () => { [option, on] = [0, [1, 1]]; };
  start();
  const wins = () => { const top = Math.min(...on); return [0, 1].filter((n) => on[n] === top); };
  /** What the option is in the end, or null for an error. */
  const value = () => { const w = wins(); return option ? `[ ${w.flatMap((n) => PORTS[n]).sort((a, b) => a - b).join(' ')} ]` : w.length > 1 ? null : OPTIONS[0][1][w[0]]; };
  const near = (y) => limit(Math.round((y - SHELF[0]) / 64), 0, 2);
  const svg = stage.svg(W, H, 'Three shelves, one above the other, with a line from each of two files, and the value that comes out at the bottom');
  const g = svg.group(), arrows = [svg.arrow('a bold'), svg.arrow('b bold')], over = svg.group();
  const text = (x, y, words, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, words);
  function draw() {
    if (pull && !stage.held) { on[pull.n] = near(pull.y); pull = null; }
    g.clear();
    over.clear();
    LEVELS.forEach(([name, p], l) => {
      g.add('rect', { x: 6, y: SHELF[l] - 30, width: 348, height: 60, rx: 10, class: Math.min(...on) === l && !pull ? 'd bold' : 'f' });
      text(14, SHELF[l] - 2, name, '', `${l === 1 ? 'stroke:none;font-weight:600;' : `${MONO};font-weight:700;`}fill:var(--text)`);
      text(14, SHELF[l] + 16, p);
    });
    const [name, values] = OPTIONS[option], w = wins(), v = value();
    FILES.forEach((file, n) => {
      const y = pull?.n === n ? pull.y : SHELF[on[n]], counts = w.includes(n) || pull;
      over.add('rect', { x: X[n], y: y - 24, width: WIDE, height: 48, rx: 8, style: 'fill:var(--card);stroke:none' });
      over.add('rect', { x: X[n], y: y - 24, width: WIDE, height: 48, rx: 8, class: counts ? `${HUES[n]} area` : 'f dashed' });
      text(X[n] + 34, y - 5, file, '', INK, over);
      text(X[n] + 34, y + 14, values[n], '', `${MONO};font-weight:700;fill:var(--text)`, over);
      over.add('circle', { cx: X[n] + 16, cy: y, r: 13, class: `${HUES[n]} halo` });
      over.add('circle', { cx: X[n] + 16, cy: y, r: 7, class: `${HUES[n]} grip` });
      arrows[n].to(X[n] + 70, y + 25, X[n] + 70, 226);
      arrows[n].show(!pull && w.includes(n));
    });
    g.add('rect', { x: 6, y: 228, width: 348, height: 84, rx: 10, class: pull ? 'f' : v ? 'd area' : 'c area' });
    text(16, 250, `${name} =`, '', `${MONO};font-size:12px;fill:var(--text)`);
    if (pull) return;
    if (v) text(16, 284, `${v};`, '', `${MONO};font-size:18px;font-weight:700;fill:var(--text)`);
    else { text(16, 276, 'error: conflicting definition values', '', `${MONO};font-weight:700;fill:var(--text)`); text(16, 298, '"web" or "desk"? Nix doesn\'t choose.', '', INK); }
  }
  stage.drawn(draw);
  FILES.forEach((file, n) => stage.handle({
    way: 'upright', at: () => [X[n] + 16, pull?.n === n ? pull.y : SHELF[on[n]]], to: (x, y) => { pull = { n, y: limit(y, SHELF[0], SHELF[2]) }; },
    axes: [{ label: `Shelf of ${file}`, min: 0, max: 2, step: 1, get: () => 2 - on[n], set: (v) => { on[n] = 2 - v; }, say: (v) => LEVELS[2 - v].join(', ') }],
  }));
  stage.choice({ label: 'The option', options: ['hostName', 'allowedTCPPorts'], get: () => option, set: (v) => { option = v; } });
  const go = (o, a, b) => () => { pull = null; [option, on] = [o, [a, b]]; stage.update(); };
  const drag = (film, n, l) => film.move([X[n] + 16, SHELF[on[n]]], [X[n] + 16, SHELF[l]], 1.1);
  return {
    checks: { name: () => !pull && !option && value() === '"web"', joined: () => !pull && !!option && value() === '[ 22 80 443 ]', only: () => !pull && !!option && value() === '[ 22 ]' },
    solve: { name: go(0, 0, 1), joined: go(1, 1, 1), only: go(1, 1, 0) },
    film: {
      name: (film) => drag(film, 0, 0),
      joined: async (film) => { await film.press('allowedTCPPorts'); await drag(film, 0, on[1]); },
      only: (film) => drag(film, 1, 0),
    },
  };
});
