// Who can read what on the way: a lens is pulled along the line from a phone to a site, and shows what can be read at that place.
visual('programming-lens-on-wire', (stage) => {
  const W = 360, H = 316, LINE = 74, SPOTS = [30, 105, 180, 255, 330];
  let mode = 0, lens = 30;
  const seen = [new Set(), new Set(), new Set()]; // for each mode, the places where the lens rested
  const spot = () => SPOTS.reduce((best, x, i) => (Math.abs(x - lens) < Math.abs(SPOTS[best] - lens) ? i : best), 0);
  const YOU = '192.0.2.77', SITE = 'shoes.example', FAKE = ['x7fK+0vTq9mL', 'Jd2%uYb#4s'];
  /** What the lens shows at place [i]: name, value, and whether it can be read. */
  function read(i) {
    const end = i === 0 || i === 4, vpn = mode === 2, before = vpn && i < 3;
    return [
      ['Sent by', vpn && i > 3 ? '192.0.2.200, the VPN' : `${YOU}, you`, true],
      ['Site', before && i > 0 ? 'the VPN, no more' : SITE, !(before && i > 0)],
      ['Page', mode === 0 || end ? '/size-42/red' : FAKE[0], mode === 0 || end],
      ['Password', mode === 0 || end ? 'blue-kite' : FAKE[1], mode === 0 || end],
    ];
  }
  const svg = stage.svg(W, H, 'A line from a phone over three stations to a site, with a lens on it, and below it what can be read there');
  const shapes = svg.group();
  function draw() {
    if (!stage.held) seen[mode].add(spot());
    shapes.clear();
    const [a, b] = [SPOTS[0], SPOTS[4]], at = spot();
    // The line, and around it the tunnels: one that reaches to the site, and a second one as far as the VPN.
    if (mode === 2) shapes.add('rect', { x: a, y: LINE - 17, width: SPOTS[3] - a, height: 34, rx: 8, class: 'b area' });
    if (mode > 0) shapes.add('rect', { x: a, y: LINE - 9, width: b - a, height: 18, rx: 6, class: 'd area' });
    shapes.add('line', { x1: a, x2: b, y1: LINE, y2: LINE, class: mode ? 'd bold' : 'c bold' });
    ['You', 'Wi-Fi', 'Provider', mode === 2 ? 'VPN' : 'Carrier', 'Site'].forEach((name, i) => {
      const x = SPOTS[i], end = i === 0 || i === 4;
      if (i === 0) shapes.add('rect', { x: x - 10, y: LINE - 18, width: 20, height: 36, rx: 5, class: 'e bold', style: 'fill:var(--card)' });
      else if (i === 4) for (const k of [-1, 0, 1]) shapes.add('rect', { x: x - 14, y: LINE + k * 12 - 6, width: 28, height: 12, rx: 3, class: 'e bold', style: 'fill:var(--card)' });
      else shapes.add('circle', { cx: x, cy: LINE, r: 9, class: mode === 2 && i === 3 ? 'b bold' : 'f bold', style: 'fill:var(--card)' });
      shapes.add('text', { x: limit(x, 18, W - 18), y: LINE + 42, class: `middle ${end ? 'strong' : ''}`, style: i === at ? 'fill:var(--text);font-weight:600' : '' }, name);
    });
    // The lens over it, with its grip above.
    shapes.add('circle', { cx: lens, cy: LINE, r: 23, class: 'a heavy' });
    shapes.add('line', { x1: lens, x2: lens, y1: LINE - 25, y2: 32, class: 'a heavy' });
    shapes.add('circle', { cx: lens, cy: 24, r: 14, class: 'a halo' });
    shapes.add('circle', { cx: lens, cy: 24, r: 8, class: 'a grip' });
    // What it shows.
    const y0 = 142, outside = at > 0 && at < 4;
    shapes.add('rect', { x: 6, y: y0 - 8, width: W - 12, height: 176, rx: 14, class: 'a area', style: 'fill-opacity:.1' });
    read(at).forEach(([name, value, open], k) => {
      const y = y0 + 24 + k * 40;
      shapes.add('text', { x: 24, y, style: 'stroke:none' }, name);
      shapes.add('text', { x: 98, y, class: open ? 'strong' : '', style: `stroke:none;font-family:var(--mono);font-size:15px;${open && outside ? 'fill:var(--bad)' : ''}` }, value);
      shapes.add('text', { x: W - 22, y, class: `end ${open ? outside ? 'c' : '' : 'd'}`, style: 'stroke:none' }, open ? 'open' : 'hidden');
    });
  }
  stage.drawn(draw);
  stage.handle({ at: () => [lens, 24], way: 'sideways', to: (x) => { lens = limit(x, SPOTS[0], SPOTS[4]); },
    axes: [{ label: 'Place of the lens', min: 0, max: 4, step: 1, get: spot, set: (v) => { lens = SPOTS[Math.round(v)]; }, say: (v) => ['You', 'Wi-Fi', 'Provider', mode === 2 ? 'VPN' : 'Carrier', 'Site'][Math.round(v)] }] });
  stage.choice({ label: 'How it is sent', options: ['http', 'https', 'https + VPN'], get: () => mode, set: (i) => { mode = i; } });
  const set = (m, ...list) => () => { mode = m; for (const i of list) { lens = SPOTS[i]; seen[m].add(i); } stage.update(); };
  const rests = (i) => !stage.held && spot() === i;
  return {
    checks: { open: () => mode === 0 && rests(1), ends: () => mode === 1 && seen[1].has(4) && [1, 2, 3].some((i) => seen[1].has(i)) && rests(4), trust: () => mode === 2 && rests(3) },
    solve: { open: set(0, 1), ends: set(1, 1, 4), trust: set(2, 3) },
    film: { ends: async (film) => { await film.press('https', 1); await film.set(0, 2); await film.wait(0.6); await film.set(0, 4); } },
  };
});
