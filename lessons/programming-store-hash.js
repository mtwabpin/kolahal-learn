// What goes into a package, and the hash in its path. Each input has two forms: another one gives another path, and the old one gives the old path again.
visual('programming-store-hash', (stage) => {
  const W = 360, H = 306, ROW = 26, PITCH = 49, AT = [88, 224], PILL = 130, GRIP = 15, PATH = 226, SHELF = 282;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:';
  const INPUTS = [['Source', 'as released', 'one more fix'], ['Library', 'glibc 2.41', 'glibc 2.42'], ['Compiler', 'gcc 14', 'gcc 15'], ['Script', '4 lines', '+ a comment']];
  const LETTERS = '0123456789abcdfghijklmnpqrsvwxyz', COLORS = ['a', 'b', 'd', 'e'], WEIGHT = [1, 2, 3, 1];
  let has = [0, 0, 0, 0], seen = ['0000'], again = false, pull = null; // seen: every state that was built, as a key. again: whether the last change led to one that was there
  /** Four letters worked out of all inputs: a small hash (FNV-1a), not the one of Nix. */
  function hash(key) {
    let h = 2166136261;
    for (const c of INPUTS.map((list, i) => list[1 + Number(key[i])]).join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
    return [0, 7, 14, 21].map((s) => LETTERS[(h >>> s) % 32]).join('');
  }
  const hue = (key) => COLORS[WEIGHT.reduce((n, w, i) => n + w * Number(key[i]), 0) % 4];
  const key = () => has.join('');
  function change(i, v) {
    if (has[i] === v) return;
    has[i] = v;
    again = seen.includes(key());
    if (!again) seen.push(key());
  }
  const Y = (i) => ROW + i * PITCH, X = (i) => (pull?.i === i ? pull.x : AT[has[i]] + GRIP);
  const svg = stage.svg(W, H, 'Four inputs with two forms each, the path that is worked out of them, and the packages that are in the store');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function draw() {
    if (pull && !stage.held) { const { i, x } = pull; pull = null; change(i, x > (AT[0] + AT[1]) / 2 + GRIP ? 1 : 0); }
    g.clear();
    INPUTS.forEach(([name, ...forms], i) => {
      text(6, Y(i) + 5, name);
      forms.forEach((form, v) => {
        const on = has[i] === v;
        g.add('rect', { x: AT[v], y: Y(i) - 18, width: PILL, height: 36, rx: 12, class: on ? 'f area bold' : 'f', style: on ? null : 'stroke-opacity:.5' });
        text(AT[v] + 33, Y(i) + 5, form, '', `stroke:none;fill:var(${on ? '--text' : '--muted'})`);
      });
      g.add('circle', { cx: X(i), cy: Y(i), r: 12, class: 'e halo' });
      g.add('circle', { cx: X(i), cy: Y(i), r: 7, class: 'e grip' });
    });
    const c = hue(key()), h = hash(key());
    g.add('path', { d: 'M180 194v9m-6 -6l6 6l6 -6', class: 'f bold' });
    g.add('rect', { x: 5, y: PATH - 19, width: 350, height: 38, rx: 12, class: `${c} area`, style: 'fill-opacity:.16' });
    const path = text(180, PATH + 6, '/nix/store/', 'middle', `${MONO}16px`), part = (words, attributes) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      e.textContent = words;
      path.append(g.set(e, attributes));
    };
    part(h, { class: c, style: 'fill:var(--c);font-weight:700;font-size:19px' });
    part('…-hello-2.12');
    // The first one stays, and the newest beside it.
    const list = [seen[0], ...seen.slice(1).slice(-3)];
    if (!list.includes(key())) list[1] = key();
    for (let k = 0; k < 4; k++) {
      const x = 5 + k * 89, one = list[k];
      if (!one) { g.add('rect', { x, y: SHELF - 22, width: 83, height: 44, rx: 12, class: 'f dashed' }); continue; }
      const on = one === key();
      g.add('rect', { x, y: SHELF - 22, width: 83, height: 44, rx: 12, class: `${hue(one)} area ${on ? 'heavy' : ''}` });
      text(x + 41.5, SHELF - 4, hash(one), `${hue(one)} middle`, `${MONO}13px;fill:var(--c);font-weight:700`);
      text(x + 41.5, SHELF + 14, 'hello 2.12', 'middle', 'stroke:none;fill:var(--text)');
    }
  }
  stage.drawn(draw);
  INPUTS.forEach(([name, ...forms], i) => stage.handle({
    at: () => [X(i), Y(i)], way: 'sideways', to: (x) => { pull = { i, x: limit(x, AT[0] + GRIP, AT[1] + GRIP) }; },
    axes: [{ label: name, min: 0, max: 1, step: 1, get: () => has[i], set: (v) => change(i, v), say: (v) => forms[v] }],
  }));
  stage.numbers(() => `Built: **${seen.length}** | ${again ? 'this one **was there already**' : seen.length > 1 ? 'this one **is new**' : 'the first one'}`);
  const go = (to, list, a) => () => { [has, seen, again, pull] = [[...to].map(Number), [...list], a, null]; stage.update(); };
  const turn = (film, i) => film.move([X(i), Y(i)], [AT[1 - has[i]] + GRIP, Y(i)], 1);
  return {
    checks: { other: () => !pull && seen.length > 1 && has[1] === 1, back: () => !pull && seen.length > 1 && key() === '0000', comment: () => !pull && key() === '0001' },
    solve: { other: go('0100', ['0000', '0100'], false), back: go('0000', ['0000', '0100'], true), comment: go('0001', ['0000', '0100', '0001'], false) },
    film: {
      other: (film) => turn(film, 1),
      back: async (film) => { for (const i of [0, 1, 2, 3]) if (has[i]) await turn(film, i); },
      comment: (film) => turn(film, 3),
    },
  };
});
