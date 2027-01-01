// A home router that shares one address: it writes its own over the sender's, and keeps a table of ports to find the way back (NAPT, RFC 3022). A finger carries the packets.
visual('computers-addresses-one-for-many', (stage) => {
  const OUTSIDE = '203.0.113.7', FIRST = 40001, FIXED = 443;
  const INSIDE = [{ name: 'phone', ip: '192.168.1.21', port: 50000 }, { name: 'laptop', ip: '192.168.1.22', port: 50000 }, { name: 'home server', ip: '192.168.1.30', port: 443 }];
  const SITE = { ip: '198.51.100.5', port: 443 }, STRANGER = { ip: '192.0.2.66', port: 61000 };
  let who = 0, table = [], fixed = false, back = false, along = 0, home = [false, false, false], stopped = false; // who: 0 and 1 send, 2 is the stranger's packet
  const say_ = ({ ip, port }) => `${ip}:${port}`;
  /** The line for a device and its port. The first packet from there makes one, with a port that is free outside. */
  function lineFor(i) { let l = table.find((t) => t.i === i); if (!l) table.push(l = { i, out: FIRST + table.length }); return l; }
  /** Who gets a packet that comes to this port from outside. */
  const inside = (port) => (fixed && port === FIXED ? 2 : table.find((t) => t.out === port)?.i ?? null);
  const inbound = () => who === 2 || back, past = () => along > 0.5;
  /** What is written on the packet where it is now. */
  function label() {
    if (who === 2) { const i = inside(FIXED); return { from: STRANGER, to: past() && i !== null ? INSIDE[i] : { ip: OUTSIDE, port: FIXED } }; }
    const mine = INSIDE[who], out = { ip: OUTSIDE, port: lineFor.peek(who) };
    if (!back) return { from: past() ? out : mine, to: SITE };
    return { from: SITE, to: past() ? mine : out };
  }
  lineFor.peek = (i) => table.find((t) => t.i === i)?.out ?? null;
  const start = (w) => { [who, back, along, stopped] = [w, false, 0, false]; };

  const W = 360, H = 322, ROUTER = 186, DEV = [[36, 24], [36, 76], [36, 128]], SITE_AT = [328, 42], STRANGE_AT = [328, 118], GATE = [ROUTER, 78];
  const svg = stage.svg(W, H, 'Three devices at home, a router, a site and a stranger outside, what is written on the packet, and the table of the router');
  const shapes = svg.group();
  const ends = () => { const out = who === 2 ? STRANGE_AT : SITE_AT, i = who === 2 ? 2 : who; return inbound() ? [out, DEV[i]] : [DEV[i], out]; };
  function spot() {
    const [a, b] = ends(), [p, q, k] = along <= 0.5 ? [a, GATE, along * 2] : [GATE, b, along * 2 - 1];
    return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
  }
  const near = () => { const [a, b] = ends(); return [a[0] + (a[0] < 180 ? 36 : -36), b[0] + (b[0] < 180 ? 36 : -36)]; }; // the grip stays beside a device, not on it
  const grip = () => { const [from, to] = near(), [x, y] = spot(); return [limit(x, Math.min(from, to), Math.max(from, to)), y]; };
  function draw() {
    shapes.clear();
    shapes.add('rect', { x: 2, y: 2, width: ROUTER - 2, height: 161, rx: 14, class: 'a area plain', style: 'fill-opacity:.12' });
    for (const d of DEV) shapes.add('path', { d: `M${d[0]} ${d[1]}L${GATE.join(' ')}`, class: 'f', style: 'stroke-opacity:.45' });
    for (const d of [SITE_AT, STRANGE_AT]) shapes.add('path', { d: `M${d[0]} ${d[1]}L${GATE.join(' ')}`, class: 'f', style: 'stroke-opacity:.45' });
    DEV.forEach(([x, y], i) => {
      const c = ['a', 'b', 'd'][i];
      if (i === 0) shapes.add('rect', { x: x - 8, y: y - 15, width: 16, height: 28, rx: 3, class: `${c} bold`, style: 'fill:var(--card)' });
      else if (i === 1) { shapes.add('rect', { x: x - 14, y: y - 12, width: 28, height: 18, rx: 2, class: `${c} bold`, style: 'fill:var(--card)' }); shapes.add('path', { d: `M${x - 18} ${y + 10}h36`, class: `${c} heavy` }); }
      else { shapes.add('rect', { x: x - 12, y: y - 14, width: 24, height: 26, rx: 2, class: `${c} bold`, style: 'fill:var(--card)' }); shapes.add('path', { d: `M${x - 7} ${y - 7}h14M${x - 7} ${y - 1}h14`, class: c }); }
      shapes.add('text', { x: 4, y: y + 27, class: c }, `${['phone', 'laptop', 'server'][i]} .${INSIDE[i].ip.split('.')[3]}${home[i] ? ', has it' : ''}`);
    });
    shapes.add('rect', { x: ROUTER - 17, y: 34, width: 34, height: 92, rx: 10, class: `${stopped ? 'c' : 'e'} bold`, style: 'fill:var(--card)' });
    shapes.add('text', { x: ROUTER, y: 24, class: 'middle e' }, 'router');
    shapes.add('path', { d: `M${ROUTER - 8} 50h16l-5 -4m5 4l-5 4M${ROUTER + 8} 108h-16l5 -4m-5 4l5 4`, class: 'e' });
    for (const [[x, y], text, c] of [[SITE_AT, 'site', 'f'], [STRANGE_AT, 'stranger', 'c']]) { shapes.add('circle', { cx: x, cy: y, r: 14, class: `${c} bold`, style: 'fill:var(--card)' }); shapes.add('path', { d: `M${x - 14} ${y}h28M${x} ${y - 14}q-11 14 0 28q11 -14 0 -28`, class: c }); shapes.add('text', { x: Math.min(x, 330), y: y + 29, class: 'middle' }, text); }
    const [gx, gy] = grip();
    shapes.add('circle', { cx: gx, cy: gy, r: 18, class: 'e halo' });
    shapes.add('rect', { x: gx - 13, y: gy - 9, width: 26, height: 18, rx: 3, class: 'e bold', style: 'fill:var(--card)' });
    shapes.add('path', { d: `M${gx - 12} ${gy - 7}l12 9l12 -9`, class: 'e bold' });
    // What is written on the packet. What the router wrote stands out.
    const { from, to } = label(), wrote = past() && !(who === 2 && inside(FIXED) === null);
    shapes.add('rect', { x: 4, y: 169, width: 352, height: 48, rx: 10, class: 'e', style: 'fill:var(--card)' });
    shapes.add('text', { x: 14, y: 186, style: 'stroke:none' }, 'from');
    shapes.add('text', { x: 14, y: 206, style: 'stroke:none' }, 'to');
    const MONO = 'stroke:none;font-family:var(--mono);font-size:14px;';
    for (const [v, y, mark] of [[from, 186, wrote && !inbound()], [to, 206, wrote && inbound()]]) shapes.add('text', { x: 58, y, class: mark ? 'e' : '', style: `${MONO}${mark ? 'font-weight:700' : 'fill:var(--text)'}` }, say_(v));
    if (wrote) shapes.add('text', { x: 348, y: inbound() ? 206 : 186, class: 'end e', style: 'stroke:none' }, 'by the router');
    // The table.
    shapes.add('text', { x: 4, y: 240, class: 'strong' }, 'The router\'s table');
    shapes.add('text', { x: 348, y: 240, class: 'end' }, 'port outside');
    const rows = [...table.map(({ i, out }) => [INSIDE[i], out, ['a', 'b'][i]]), ...(fixed ? [[INSIDE[2], FIXED, 'd']] : [])];
    rows.forEach(([d, out, c], k) => {
      const y = 262 + k * 23;
      shapes.add('rect', { x: 2, y: y - 16, width: 354, height: 21, rx: 5, class: `${c} area plain`, style: 'fill-opacity:.18' });
      shapes.add('text', { x: 10, y, class: c, style: `${MONO}` }, say_(d));
      shapes.add('path', { d: `M226 ${y - 5}h40m-34 -5l-6 5l6 5m28 -10l6 5l-6 5`, class: c });
      shapes.add('text', { x: 348, y, class: `end ${c}`, style: MONO }, out);
    });
    if (!rows.length) shapes.add('text', { x: 10, y: 262 }, 'empty');
  }
  /** Carries the packet to the part [v] of its way. Nothing passes the router without a line in its table. */
  function carry(v) {
    if (who === 2 && v > 0.5 && inside(FIXED) === null) { along = 0.5; stopped = true; return; }
    stopped = false;
    along = v;
    if (v > 0.5 && !inbound()) lineFor(who);
  }
  /** When the finger lets go at the end of the way: the site answers, or a device has its packet. */
  function land() {
    if (along < 0.9) return;
    if (!inbound()) { [back, along] = [true, 0]; return; }
    along = 1;
    home[who === 2 ? 2 : who] = true;
  }
  stage.drawn(draw);
  const paint = stage.draw;
  let was = false;
  stage.draw = () => { if (was && !stage.held) land(); was = stage.held; paint(); };
  stage.handle({ at: grip, way: 'sideways', to: (x) => { const [a, b] = near(), mid = GATE[0]; const k = (x - a) / (b - a), m = (mid - a) / (b - a); carry(limit(k < m ? k / m / 2 : 0.5 + (k - m) / (1 - m) / 2, 0, 1)); },
    axes: [{ label: 'Carry the packet', min: 0, max: 1, step: 0.5, get: () => along, set: (v) => { carry(v); land(); }, say: () => `from ${say_(label().from)} to ${say_(label().to)}` }] });
  stage.numbers(() => (stopped ? '[c:No line for port 443: the router drops it]' : who === 2 ? (home[2] ? 'The server has the packet' : 'A packet that nobody at home asked for') : back ? (home[who] && along === 1 ? `The ${INSIDE[who].name} has its answer` : 'The site answers: carry it back') : `A question from the ${INSIDE[who].name}`));
  stage.choice({ label: 'Whose packet', options: ['Phone', 'Laptop', 'Stranger'], get: () => who, set: start });
  stage.buttons([[() => (fixed ? 'Remove the fixed line' : 'Fixed line: 443 to server'), () => { fixed = !fixed; if (who === 2) start(2); home[2] = false; }]]);
  const trip = (w) => { start(w); carry(1); land(); if (w < 2) { carry(1); land(); } };
  const solved = (list, open) => () => { [table, fixed, home] = [[], open, [false, false, false]]; list.forEach(trip); stage.update(); };
  const haul = async (film) => { const [a, b] = ends(), n = near(); await film.move([n[0], a[1] + (GATE[1] - a[1]) * Math.abs(n[0] - a[0]) / Math.abs(GATE[0] - a[0])], [n[1], b[1]], 1.3); };
  return {
    checks: { round: () => !stage.held && home[0], both: () => !stage.held && home[0] && home[1], server: () => !stage.held && home[2] },
    solve: { round: solved([0], false), both: solved([0, 1], false), server: solved([0, 1, 2], true) },
    film: {
      round: async (film) => { await haul(film); await film.wait(0.3); await haul(film); },
      both: async (film) => { await film.press('Laptop'); await haul(film); await film.wait(0.3); await haul(film); },
      server: async (film) => { await film.press('Stranger'); await film.press('Fixed line: 443 to server'); await haul(film); },
    },
  };
});
