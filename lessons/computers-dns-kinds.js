// The records of a small domain as lines from names to machines. A finger pulls the lines: a name can point to a machine (A) or to another name (CNAME), and letters take a way of their own (MX).
visual('computers-dns-kinds', (stage) => {
  const MACHINES = [{ y: 44, ip: '192.0.2.10' }, { y: 122, ip: '192.0.2.20' }, { y: 200, ip: '192.0.2.25' }], EDGE = 312;
  const Y = { site: 44, www: 122, mail: 200 }, LANES = { site: 160, www: 219, mail: 278 }, NAME = -1, ONTO = [100, 82]; // each line has a lane of its own, so that no two handles meet
  let to = { site: 0, www: NAME, mail: 2 }, pull = null; // to: the machine of each name, or NAME for www as another name of example.org
  const place = (n) => (to[n] === NAME ? ONTO : [LANES[n], MACHINES[to[n]].y]);
  const page = () => to.site, www = () => (to.www === NAME ? to.site : to.www), letter = () => to.mail;
  const svg = stage.svg(360, 318, 'Three names, three machines, and the lines between them'), shapes = svg.group(), over = svg.group();
  function draw() {
    if (pull && !stage.held) {
      const { n, at: [x, y] } = pull;
      const near = MACHINES.map((m, i) => [i, Math.abs(m.y - y) + Math.max(0, 150 - x) * 2]);
      if (n === 'www') near.push([NAME, Math.hypot(ONTO[0] - x, ONTO[1] - y) * 0.9]);
      to[n] = near.sort((a, b) => a[1] - b[1])[0][0];
      pull = null;
    }
    shapes.clear(); over.clear();
    const MONO = 'font-family:var(--mono);stroke:none', line = (d, c, style) => shapes.add('path', { d, class: `${c} bold`, style });
    // The machines, and what comes to each.
    MACHINES.forEach((m, i) => {
      const gets = [page() === i || www() === i ? 'a' : null, letter() === i ? 'b' : null].filter(Boolean);
      shapes.add('rect', { x: EDGE, y: m.y - 22, width: 42, height: 44, rx: 7, class: gets.length ? `${gets[0]} bold` : 'f bold', style: 'fill:var(--card)' });
      gets.forEach((c, k) => {
        const y = m.y + (gets.length > 1 ? (k ? 10 : -10) : 0), x = EDGE + 21;
        if (c === 'a') { shapes.add('rect', { x: x - 9, y: y - 8, width: 18, height: 16, rx: 2, class: 'a' }); shapes.add('path', { d: `M${x - 9} ${y - 3}h18m-14 4h10m-10 3h7`, class: 'a' }); } else { shapes.add('rect', { x: x - 10, y: y - 7, width: 20, height: 14, rx: 2, class: 'b' }); shapes.add('path', { d: `M${x - 10} ${y - 6}l10 8l10 -8`, class: 'b' }); }
      });
      shapes.add('text', { x: 354, y: m.y + 37, class: 'end' }, m.ip);
    });
    // The letters go from the name over MX to another name.
    line(`M26 ${Y.site + 15}V${Y.mail - 15}`, 'b');
    shapes.add('path', { d: `M20 ${Y.mail - 23}l6 7l6 -7`, class: 'b bold' });
    shapes.add('text', { x: 33, y: 165, class: 'b' }, 'MX');
    for (const n of ['site', 'www', 'mail']) {
      const c = n === 'mail' ? 'b' : 'a', [x, y] = pull?.n === n ? pull.at : place(n), from = [n === 'site' ? 126 : n === 'www' ? 106 : 102, Y[n]];
      if (pull?.n !== n && to[n] === NAME) line(`M${x} ${Y.www - 15}V${Y.site + 15}`, c);
      else line(`M${from[0]} ${from[1]}C${from[0] + 30} ${from[1]} ${x - 40} ${y} ${x} ${y}${pull?.n === n ? '' : `H${EDGE - 2}`}`, c);
      over.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      over.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    }
    for (const [n, x, w, text] of [['site', 6, 120, 'example.org'], ['www', 52, 54, 'www'], ['mail', 6, 96, 'mail']]) {
      shapes.add('rect', { x, y: Y[n] - 15, width: w, height: 30, rx: 15, class: n === 'mail' ? 'b bold' : 'a bold', style: 'fill:var(--card)' });
      shapes.add('text', { x: x + w / 2, y: Y[n] + 5, class: 'middle strong', style: 'stroke:none' }, text);
    }
    // The same as lines of a zone.
    const rows = [['example.org', 'A', MACHINES[to.site].ip, 'a'], ['www', to.www === NAME ? 'CNAME' : 'A', to.www === NAME ? 'example.org' : MACHINES[to.www].ip, 'a'], ['example.org', 'MX', '10 mail.example.org', 'b'], ['mail', 'A', MACHINES[to.mail].ip, 'b']];
    shapes.add('rect', { x: 4, y: 246, width: 352, height: 70, rx: 8, class: 'f area plain', style: 'fill-opacity:.1' });
    rows.forEach(([a, k, v, c], i) => { const y = 262 + i * 16; for (const [x, t, q] of [[12, a, ''], [118, k, c], [176, v, '']]) shapes.add('text', { x, y, class: q, style: `${MONO}${q ? ';font-weight:700' : ''}` }, t); });
  }
  stage.drawn(draw);
  for (const [n, name] of [['site', 'example.org'], ['www', 'www'], ['mail', 'mail']]) {
    stage.handle({
      at: () => (pull?.n === n ? pull.at : place(n)), to: (x, y) => { pull = { n, at: [limit(x, 20, 300), limit(y, 20, 226)] }; },
      axes: [{ label: `Where ${name} points`, min: n === 'www' ? -1 : 0, max: 2, step: 1, get: () => to[n], set: (v) => { to[n] = Math.round(v); }, say: (v) => (v < 0 ? 'to the name example.org' : `to ${MACHINES[v].ip}`) }],
    });
  }
  const last = (i) => `.${MACHINES[i].ip.split('.')[3]}`;
  stage.numbers(() => `[a:pages]: ${page() === www() ? `both from ${last(page())}` : `from ${last(page())}, www ${last(www())}`} | [b:email]: to ${last(letter())}`);
  const put = (site, w, mail) => () => { to = { site, www: w, mail }; pull = null; stage.update(); };
  const drag = async (film, n, i) => { await film.move(place(n), i === NAME ? ONTO : [LANES[n], MACHINES[i].y], 1.1); await film.wait(1); };
  return {
    checks: {
      move: () => !stage.held && to.site === 1 && to.www === NAME && to.mail === 2, own: () => !stage.held && to.www >= 0 && www() !== page(),
      letters: () => !stage.held && letter() === 1,
    },
    solve: { move: put(1, NAME, 2), own: put(1, 0, 2), letters: put(1, 0, 1) },
    film: { move: (film) => drag(film, 'site', 1), own: (film) => drag(film, 'www', 0), letters: (film) => drag(film, 'mail', 1) },
  };
});
