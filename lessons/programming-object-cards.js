// Things that belong together: four cats, kept in three lists or as four objects. A finger pulls one to another place, and in the lists only its name goes along.
visual('programming-object-cards', (stage) => {
  const W = 360, H = 292, ROW = { face: 46, name: 124, age: 180, coat: 236 };
  const CATS = [['Tom', 7, 'striped'], ['Ida', 2, 'gray'], ['Mia', 3, 'ginger'], ['Leo', 9, 'spotted']], MIA = 2;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let mode = 0, names, others, ages, chosen, pulled = null, last; // names and others: which cat each of the four places has its name from, and its age and coat
  function start() { [names, others, ages, chosen, last] = [[0, 1, 2, 3], [0, 1, 2, 3], CATS.map((c) => c[1]), 0, '']; }
  start();
  const moved = (list, from, to) => { const out = [...list]; out.splice(to, 0, ...out.splice(from, 1)); return out; };
  function move(from, to) {
    if (from !== to) {
      names = moved(names, from, to);
      if (mode) others = moved(others, from, to);
      last = `${mode ? 'cats' : 'names'}.insert(${to}, ${mode ? 'cats' : 'names'}.pop(${from}))`;
    }
    chosen = to;
  }
  const setAge = (v) => { ages[others[chosen]] = v; last = `cats[${chosen}].age = ${v}`; };

  const svg = stage.svg(W, H, 'Four cats with a name, an age and a coat each');
  const X = (i) => 46 + i * 89.3, shapes = svg.group(), near = (x) => limit(Math.round((x - X(0)) / 89.3), 0, 3);
  function face(x, y, coat) {
    const c = coat === 'ginger' ? 'b' : 'f', fill = coat === 'ginger' || coat === 'gray' ? 'fill:color-mix(in srgb, var(--c) 65%, var(--card))' : 'fill:var(--card)';
    shapes.add('path', { d: `M${x - 24} ${y}L${x - 23} ${y - 28}L${x - 9} ${y - 18}H${x + 9}L${x + 23} ${y - 28}L${x + 24} ${y}C${x + 24} ${y + 26} ${x - 24} ${y + 26} ${x - 24} ${y}Z`, class: c, style: `${fill};stroke-width:2.5` });
    if (coat === 'striped') shapes.add('path', { d: `M${x - 7} ${y - 17}v9M${x} ${y - 17}v12M${x + 7} ${y - 17}v9M${x - 23} ${y + 3}h7M${x - 21} ${y + 10}h7M${x + 23} ${y + 3}h-7M${x + 21} ${y + 10}h-7`, class: 'f', style: 'stroke-width:3.5' });
    if (coat === 'spotted') for (const [dx, dy, r] of [[-14, -10, 6], [13, -12, 4.5], [16, 8, 4], [-5, 14, 3.5]]) shapes.add('circle', { cx: x + dx, cy: y + dy, r, class: 'f solid plain' });
    for (const s of [-1, 1]) shapes.add('circle', { cx: x + s * 9, cy: y - 1, r: 3, style: 'fill:var(--text);stroke:none' });
    shapes.add('path', { d: `M${x - 5} ${y + 9}q2.5 3 5 0q2.5 3 5 0M${x} ${y + 6}v3`, style: 'stroke:var(--text)' });
  }
  const tile = (x, y, words, c, held) => {
    shapes.add('rect', { x: x - 38, y: y - 16, width: 76, height: 32, rx: 8, class: c, style: `fill:color-mix(in srgb, var(--c) ${held ? 45 : 22}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:15px;font-weight:600' }, words);
  };
  stage.drawn(() => {
    // Let go, it stands at the nearest of the four places.
    if (pulled && !stage.held) { move(pulled.i, near(pulled.x)); pulled = null; }
    shapes.clear();
    if (!mode) for (const [list, y] of [['names', ROW.name], ['ages', ROW.age], ['coats', ROW.coat]]) {
      shapes.add('rect', { x: 2, y: y - 19, width: W - 4, height: 38, rx: 11, class: 'f' });
      shapes.add('text', { x: 6, y: y - 25, style: 'font-family:var(--mono)' }, list);
    }
    const column = (i, x, held) => {
      const cat = others[i];
      if (mode) {
        shapes.add('rect', { x: x - 43, y: 2, width: 86, height: 262, rx: 14, class: i === chosen || held ? 'e' : 'f', style: `fill:color-mix(in srgb, var(--c) ${held ? 20 : 8}%, var(--card));stroke-width:${i === chosen || held ? 3 : 1.5}` });
        for (const [word, y] of [['name', ROW.name], ['age', ROW.age], ['coat', ROW.coat]]) shapes.add('text', { x: x - 36, y: y - 21, style: 'stroke:none' }, word);
      }
      face(x, ROW.face, CATS[cat][2]);
      tile(x, ROW.age, ages[cat], 'b');
      tile(x, ROW.coat, CATS[cat][2], 'd');
      if (mode || pulled?.i !== i) tile(x, ROW.name, CATS[names[i]][0], 'a', held);
    };
    [0, 1, 2, 3].filter((i) => i !== pulled?.i || !mode).forEach((i) => column(i, X(i), false));
    if (pulled && mode) column(pulled.i, pulled.x, true);
    if (pulled && !mode) tile(pulled.x, pulled.y, CATS[names[pulled.i]][0], 'a', true);
    shapes.add('text', { x: W / 2, y: 284, class: 'middle', style: MONO }, last || (mode ? `cats[${chosen}].name is "${CATS[names[chosen]][0]}"` : `names[0] is "${CATS[names[0]][0]}"`));
  });
  // A finger on a card chooses it, also where the handle lies over it.
  stage.box.addEventListener('pointerdown', (e) => { chosen = near(stage.place(e)[0]); last = ''; stage.update(); });
  stage.numbers(() => {
    const wrong = names.filter((n, i) => n !== others[i]).length;
    return wrong ? `**${wrong} names** stand over the age and coat of another cat` : 'Each name is with its own age and coat';
  });
  [0, 1, 2, 3].forEach((i) => stage.handle({
    at: () => (pulled?.i === i ? [pulled.x, pulled.y] : [X(i), ROW.name]), way: 'sideways',
    to: (x, y) => { pulled = { i, x: limit(x, X(0), X(3)), y: mode ? ROW.name : limit(y, ROW.name - 14, ROW.name + 14) }; },
    axes: [{ label: `The name or card at index ${i}: the index it goes to`, min: 0, max: 3, step: 1, get: () => i, set: (v) => move(i, v), say: (v) => `${v}, ${CATS[names[i]][0]}` }],
  }));
  stage.choice({ label: 'How the cats are kept', options: ['Three lists', 'Four objects'], get: () => mode, set: (i) => { mode = i; start(); } });
  const age = stage.stepper({ label: 'age of the chosen cat', color: 'b', min: 0, max: 20, get: () => ages[others[chosen]], set: setAge });
  const again = () => age.show(mode === 1);
  stage.again.push(again);
  again();
  const go = (m, old) => () => { mode = m; start(); move(MIA, 0); if (old) setAge(old); stage.update(); };
  const pull = (film) => film.move([X(names.indexOf(MIA)), ROW.name], [X(0), ROW.name], 1.2);
  return {
    checks: {
      apart: () => mode === 0 && names[0] === MIA, together: () => mode === 1 && names[0] === MIA,
      older: () => mode === 1 && CATS.every((c, i) => ages[i] === (i === MIA ? 4 : c[1])),
    },
    solve: { apart: go(0), together: go(1), older: go(1, 4) },
    film: { apart: pull, together: async (film) => { await film.press('Four objects', 0.3); await pull(film); }, older: async (film) => { await film.press('+', 0.5); } },
  };
});
