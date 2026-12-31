// The way from a name to an address: a question is pulled from one name server to the next, and what was learned is remembered for a while.
visual('programming-name-servers', (stage) => {
  const W = 360, H = 318, HOME = [180, 262];
  // Each server: its place, its name, and what is asked of it.
  const SERVERS = { root: [180, 28, 'root'], org: [82, 98, '.org'], net: [278, 98, '.net'], exampleorg: [82, 176, 'example.org'], examplenet: [278, 176, 'example.net'] };
  const BELOW = [['root', 'org'], ['root', 'net'], ['org', 'exampleorg'], ['net', 'examplenet']];
  const NAMES = [
    { name: 'www.example.org', way: ['root', 'org', 'exampleorg'] },
    { name: 'mail.example.org', way: ['root', 'org', 'exampleorg'] },
    { name: 'www.example.net', way: ['root', 'net', 'examplenet'] },
  ];
  const ADDRESS = ['192.0.2.10', '192.0.2.25', '192.0.2.130'], NEW = '192.0.2.80';
  const KEYS = ['examplenet', 'exampleorg', null, 'root', 'org', 'net']; // for the arrow keys: the card lies at the third place
  let which = 0, moved = false, ever = false, pull = null, said = '', key = 0; // moved: whether www.example.org has its second address now. key: the server that the arrow keys are at
  let known, found, asked; // known: servers whose address is remembered. found: addresses that are. asked: questions for the name of now
  const forget = () => { known = new Set(['root']); found = {}; asked = key = 0; };
  const truth = (i) => (i === 0 && moved ? NEW : ADDRESS[i]);
  const answer = () => found[which];
  const fresh = () => {
    asked = key = 0;
    said = answer() ? 'Answered from memory, 0 questions' : '';
  };
  /** The question comes to server [s]: it knows the address, or who is nearer to it, or nothing about it. */
  function ask(s) {
    const { name, way } = NAMES[which], at = way.indexOf(s);
    if (!known.has(s)) { said = `You don't know yet where the server for ${SERVERS[s][2]} is`; return; }
    asked++;
    if (at < 0) said = `The server for ${SERVERS[s][2]} knows nothing about ${name}`;
    else if (at < way.length - 1) { known.add(way[at + 1]); said = `"Ask the server for ${SERVERS[way[at + 1]][2]}"`; }
    else { found[which] = truth(which); said = `"It is ${found[which]}"`; }
  }
  const over = () => Object.keys(SERVERS).find((s) => pull && Math.abs(pull[0] - SERVERS[s][0]) < 66 && Math.abs(pull[1] - SERVERS[s][1]) < 34);
  forget();
  const svg = stage.svg(W, H, 'Five name servers in a tree, and a card with a name that is looked for');
  const shapes = svg.group();
  function draw() {
    if (pull && !stage.held) { const s = over(); if (s && !answer()) ask(s); pull = null; }
    shapes.clear();
    const now = over();
    for (const [a, b] of BELOW) {
      const [x1, y1] = SERVERS[a], [x2, y2] = SERVERS[b];
      shapes.add('path', { d: `M${x1} ${y1 + 18}C${x1} ${y1 + 44} ${x2} ${y2 - 44} ${x2} ${y2 - 18}`, class: known.has(b) ? 'a bold' : 'f dashed' });
    }
    for (const [s, [x, y, name]] of Object.entries(SERVERS)) {
      const on = known.has(s), wide = 108;
      shapes.add('rect', { x: x - wide / 2, y: y - 18, width: wide, height: 36, rx: 8, class: s === now ? 'e bold' : on ? 'a bold' : 'f dashed', style: 'fill:var(--card)' });
      if (on) shapes.add('rect', { x: x - wide / 2, y: y - 18, width: wide, height: 36, rx: 8, class: 'a area plain', style: 'fill-opacity:.18' });
      shapes.add('text', { x, y: y + 5, class: on ? 'middle strong a' : 'middle', style: 'stroke:none' }, name);
    }
    // What is known about the two names of example.org, and the one of example.net.
    [[0, 82, 212], [1, 82, 230], [2, 278, 212]].forEach(([i, x, y]) => { if (found[i]) shapes.add('text', { x, y, class: 'middle d' }, `${NAMES[i].name.split('.')[0]}: ${found[i]}`); });
    const got = answer(), [x, y] = pull ?? HOME, wide = 142;
    if (!pull && !got) shapes.add('path', { d: `M${HOME[0]} ${HOME[1] - 24}v-18m-5 5l5 -5l5 5`, class: 'e' });
    shapes.add('rect', { x: x - wide / 2, y: y - 18, width: wide, height: 36, rx: 18, class: got ? 'd bold' : 'e bold', style: 'fill:var(--card)' });
    shapes.add('text', { x, y: y + 5, class: `middle strong ${got ? 'd' : 'e'}`, style: 'stroke:none' }, NAMES[which].name);
    if (!pull) shapes.add('text', { x: HOME[0], y: HOME[1] + 40, class: got ? 'middle d strong' : 'middle' }, got ? `= ${got}` : 'Which address has it?');
  }
  stage.drawn(draw);
  const card = stage.handle({
    at: () => pull ?? HOME, to: (x, y) => { if (!answer()) pull = [limit(x, 74, W - 74), limit(y, 20, H - 20)]; },
    axes: [{ label: 'Ask a server: right for root, .org, .net, left for example.org, example.net', min: -2, max: 3, step: 1, get: () => key, set: (v) => { key = Math.round(v); if (key && !answer()) ask(KEYS[key + 2]); },
      say: (v) => (v ? SERVERS[KEYS[v + 2]][2] : 'none') }],
  });
  stage.again.push(() => card.show(!answer()));
  stage.numbers(() => `${said || 'Not asked yet'} | asked: ${asked}`);
  stage.buttons([
    ['Next name', () => { which = (which + 1) % 3; fresh(); }],
    ['Site moves', () => {
      // While the memory still has the old address, it stays at the new one.
      if (!found[0] || found[0] === truth(0)) moved = !moved;
      ever = true; which = 0; fresh();
      said = answer() ? `www.example.org is now ${truth(0)}, but the memory says ${answer()}` : 'www.example.org has another address now';
    }],
  ]);
  stage.buttons([['A day later', () => { forget(); said = 'The memory ran out'; }]]);
  const run = (before) => () => { before(); while (!answer()) ask([...NAMES[which].way].reverse().find((s) => known.has(s))); stage.update(); };
  const drag = (film, s) => film.move(HOME, [SERVERS[s][0], SERVERS[s][1]], 0.9);
  return {
    checks: { first: () => which === 0 && Boolean(answer()), once: () => which === 1 && Boolean(answer()) && asked === 1, moved: () => ever && which === 0 && answer() === truth(0) },
    solve: {
      first: run(() => { which = 0; moved = ever = false; forget(); }),
      once: run(() => { forget(); ['org', 'exampleorg'].forEach((s) => known.add(s)); found[0] = truth(0); which = 1; }),
      moved: run(() => { moved = ever = true; which = 0; forget(); }),
    },
    film: {
      first: async (film) => { for (const s of ['root', 'org', 'exampleorg']) await drag(film, s); },
      once: async (film) => { await film.press('Next name'); await drag(film, 'exampleorg'); },
      moved: async (film) => { await film.press('Site moves', 0.6); await film.press('A day later', 0.2); for (const s of ['root', 'org', 'exampleorg']) await film.move(HOME, [SERVERS[s][0], SERVERS[s][1]], 0.5); },
    },
  };
});
