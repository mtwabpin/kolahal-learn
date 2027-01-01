// A short text of HTML, and the tree that a browser makes of it. A tap takes a tag out or puts it back, and a slider says how far the browser has read.
visual('computers-browser-tree', (stage) => {
  const TEXT = ['<ul>', '<li>', 'Tea', '</li>', '<li>', 'Milk', '</li>', '</ul>', '<p>', 'Bye', '</p>'], ALL = TEXT.length;
  const gone = new Set();
  let read = ALL, sliding = false; // sliding: a finger is still on the slider
  /** The rules of the HTML standard for these three elements: a stack of open elements, and what each tag does to it. Gives the tree and what is still open. */
  function build(upTo = read, out = gone) {
    const body = { name: 'body', kids: [] }, open = [body];
    const into = (node) => { open.at(-1).kids.push(node); return node; };
    /** Closes the innermost open [name], and all that is open inside it. An item is looked for only up to its list. */
    const close = (name) => {
      for (let i = open.length - 1; i > 0; i--) { if (open[i].name === name) { open.length = i; return true; } if (name === 'li' && open[i].name === 'ul') return false; }
      return false;
    };
    TEXT.slice(0, upTo).forEach((t, i) => {
      if (out.has(i)) return;
      const name = /^<\/?(\w+)>$/.exec(t)?.[1];
      if (!name) { const last = open.at(-1).kids.at(-1); if (last?.text) last.text += ` ${t}`; else into({ text: t, kids: [] }); } // text right after text is one piece
      else if (t[1] !== '/') { if (name === 'li') close('li'); close('p'); open.push(into({ name, kids: [] })); }
      else if (!close(name) && name === 'p') into({ name, kids: [] }); // the standard has it so: an end tag </p> alone makes an empty p
    });
    return { body, open: upTo < ALL ? open : [] }; // at the end of the text all is closed
  }
  const write = (n) => n.text ?? `${n.name}(${n.kids.map(write).join(',')})`, whole = write(build(ALL, new Set()).body);
  /** The names of the elements around the word Bye, from the outside. */
  const around = (n = build().body, over = []) => (n.text?.includes('Bye') ? over : n.kids.map((k) => around(k, n.name ? [...over, n.name] : over)).find(Boolean));

  const svg = stage.svg(360, 326, 'Above, a text of HTML in tags. Below, the tree that the browser makes of it');
  const PLACE = [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2]], MONO = 'font-family:var(--mono)';
  const flip = (i) => { if (!gone.delete(i)) gone.add(i); read = ALL; };
  const cells = TEXT.map((t, i) => {
    const [c, r] = PLACE[i], x = 4 + c * 89, y = 3 + r * 46, g = svg.group(), tag = t[0] === '<';
    const box = tag ? g.add('rect', { x, y, width: 84, height: 38, rx: 10 }) : null, word = g.add('text', { x: x + 42, y: y + 25, class: 'middle strong', style: `${MONO};stroke:none` }, t), cut = g.add('path', { d: `M${x + 12} ${y + 19}H${x + 72}`, class: 'c bold' });
    if (tag) {
      Object.entries({ tabindex: 0, role: 'button' }).forEach(([k, v]) => g.root.setAttribute(k, v));
      g.root.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(i); stage.update(); } });
    }
    return { g, box, word, cut };
  });
  const tree = svg.group();
  stage.tap((x, y) => {
    const i = PLACE.findIndex(([c, r]) => x >= 2 + c * 89 && x < 91 + c * 89 && y >= r * 46 - 1 && y < 45 + r * 46);
    if (i >= 0 && TEXT[i][0] === '<') { flip(i); stage.update(); }
  });
  function draw() {
    cells.forEach(({ g, box, word, cut }, i) => {
      const out = gone.has(i);
      g.root.style.opacity = i < read ? 1 : 0.35;
      if (box) { svg.set(box, { class: out ? 'c dashed' : 'a area' }); g.root.setAttribute('aria-label', `${TEXT[i]}, ${out ? 'taken out' : 'in the text'}`); }
      svg.set(word, { class: `middle strong ${box ? (out ? 'f' : 'a') : 'b'}` });
      svg.show(cut, out);
    });
    tree.clear();
    const { body, open } = build(), leaves = [];
    const place = (n, depth) => {
      n.y = 164 + depth * 36;
      for (const k of n.kids) place(k, depth + 1);
      if (!n.kids.length) leaves.push(n);
    };
    place(body, 0);
    leaves.forEach((n, i) => { n.x = 180 + (i - (leaves.length - 1) / 2) * Math.min(100, 340 / leaves.length); });
    const middle = (n) => { if (n.kids.length) { n.kids.forEach(middle); n.x = (n.kids[0].x + n.kids.at(-1).x) / 2; } };
    middle(body);
    const lines = (n) => n.kids.forEach((k) => { tree.add('path', { d: `M${round(n.x)} ${n.y}L${round(k.x)} ${k.y}`, class: 'f' }); lines(k); });
    lines(body);
    const nodes = (n) => {
      const on = open.includes(n), w = n.text ? Math.max(46, 14 + n.text.length * 9) : 58;
      tree.add('rect', { x: n.x - w / 2, y: n.y - 13, width: w, height: 26, rx: n.text ? 4 : 13, style: 'fill:var(--card);stroke:none' });
      tree.add('rect', { x: n.x - w / 2, y: n.y - 13, width: w, height: 26, rx: n.text ? 4 : 13, class: n.text ? 'b area' : on ? 'e area heavy' : 'a area' });
      tree.add('text', { x: n.x, y: n.y + 5, class: `middle strong ${n.text ? 'b' : on ? 'e' : 'a'}`, style: 'stroke:none' }, n.text ?? n.name);
      n.kids.forEach(nodes);
    };
    nodes(body);
  }
  stage.drawn(draw);
  const names = () => build().open.map((n) => n.name);
  stage.numbers(() => (read < ALL ? `[e:still open:] ${names().join(', ')}` : 'read to the end, all closed'));
  stage.slider({ label: 'Read so far', color: 'e', min: 0, max: ALL, get: () => read, set: (v) => { read = v; }, say: (v) => (v === ALL ? 'all' : `${v} of ${ALL} pieces`) });
  // A task counts when the finger lets go, not while it passes the place.
  stage.parts.at(-1).box.addEventListener('input', () => { sliding = true; }, true);
  stage.parts.at(-1).box.addEventListener('change', () => { sliding = false; stage.update(); });
  stage.buttons([['Put all tags back', () => { gone.clear(); read = ALL; }]]);
  const put = (n, ...out) => () => { read = n; gone.clear(); for (const i of out) gone.add(i); stage.update(); };
  return {
    checks: {
      open: () => !sliding && names().join() === 'body,ul,li',
      same: () => read === ALL && gone.size > 0 && write(build().body) === whole,
      inside: () => read === ALL && !!around()?.includes('ul'),
    },
    solve: { open: put(5), same: put(ALL, 3), inside: put(ALL, 3, 7) },
    film: {
      same: async (f) => { await f.set(0, ALL); await f.tap(313, 22); await f.wait(1); },
      inside: async (f) => { await f.tap(313, 68); await f.wait(1.2); },
    },
    test: { build, write, TEXT, ALL },
  };
});
