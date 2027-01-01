// What waits for what: five services start as soon as the one they wait for is ready. A finger pulls each to the row it should wait for, and the start gets shorter, or never ends.
visual('computers-boot-waits', (stage) => {
  const W = 360, ROW = 53, TOP = 8, FOOT = TOP + 5 * ROW, H = FOOT + 24, DOT = 116, LEFT = 136, U = (W - LEFT - 10) / 13, INK = 'stroke:none;fill:var(--text)'; // U: units for a second
  const ALL = [{ name: 'Disks', takes: 2, needs: -1 }, { name: 'Network', takes: 3, needs: -1 }, { name: 'Database', takes: 4, needs: 0 }, { name: 'Website', takes: 3, needs: 2 }, { name: 'Login', takes: 1, needs: 0 }];
  let waits = [-1, 0, 1, 2, 3], pulled = -1, to = [0, 0]; // waits: the service that each one waits for, or −1

  // ---- The times ----

  /** When each begins and ends, and whether it works: what it needs has to be ready. Those in a circle, or behind one, never begin: end is Infinity. */
  function times() {
    const out = [];
    const visit = (i, way) => {
      if (out[i]) return out[i];
      if (way.includes(i)) return { from: Infinity, end: Infinity };
      const from = waits[i] < 0 ? 0 : visit(waits[i], [...way, i]).end;
      return (out[i] = { from, end: from + ALL[i].takes });
    };
    ALL.forEach((_, i) => visit(i, []));
    const works = (i) => { const n = ALL[i].needs; return Number.isFinite(out[i].end) && (n < 0 || (works(n) && out[n].end <= out[i].from)); };
    return out.map((t, i) => ({ ...t, works: works(i), never: !Number.isFinite(t.end) }));
  }
  const ready = () => Math.max(...times().map((t) => t.end));
  const fine = () => times().every((t) => t.works);

  // ---- The picture ----

  const X = (t) => LEFT + t * U, Y = (i) => TOP + i * ROW + ROW / 2;
  const svg = stage.svg(W, H, 'Five services, each with a bar from when it begins to when it is ready, and arrows from what it waits for');
  const g = svg.group(), arrows = ALL.map(() => svg.arrow('e bold')), line = svg.arrow('e dashed bold'), dots = svg.group();
  stage.drawn(() => {
    g.clear();
    dots.clear();
    const t = times();
    for (let s = 0; s <= 12; s += 3) {
      g.add('path', { d: `M${X(s)} ${TOP}V${FOOT}`, class: 'grid' });
      g.add('text', { x: X(s), y: FOOT + 17, class: 'middle' }, s === 12 ? '12 s' : s);
    }
    ALL.forEach(({ name, needs }, i) => {
      const y = Y(i), { from, works, never } = t[i];
      g.add('text', { x: 4, y: y - 3, class: 'strong' }, name);
      g.add('text', { x: 4, y: y + 15 }, needs < 0 ? 'needs nothing' : `needs ${ALL[needs].name}`);
      if (never) {
        g.add('rect', { x: X(0), y: y - 13, width: X(13) - X(0), height: 26, rx: 7, class: 'c dashed' });
        g.add('text', { x: X(6.5), y: y + 5, class: 'c middle' }, 'waits forever');
      } else {
        g.add('rect', { x: X(from), y: y - 13, width: ALL[i].takes * U, height: 26, rx: 7, class: `${works ? 'd' : 'c'} area bold` });
        if (!works) { const late = X(from + ALL[i].takes) > 262; g.add('text', { x: late ? X(from) - 8 : X(from + ALL[i].takes) + 8, y: y + 5, class: late ? 'c end' : 'c' }, 'too early: fails'); }
      }
      const w = waits[i];
      if (w < 0) arrows[i].show(false);
      else {
        const x = never ? X(i > w ? 10.5 : 12) : X(from) + 5; // two that wait for each other have both arrows, side by side
        arrows[i].to(x, Y(w) + (i > w ? 13 : -13), x, y + (i > w ? -14 : 14), 9);
      }
      dots.add('circle', { cx: DOT, cy: y, r: 14, class: 'e halo' });
      dots.add('circle', { cx: DOT, cy: y, r: 8, class: 'e grip' });
    });
    if (pulled < 0) line.show(false); else line.to(DOT, Y(pulled), ...to, 12);
  });
  const settle = stage.draw;
  const join = (i, row) => { waits[i] = row === i ? -1 : row; };
  // A service waits for the row where the finger lets go. On its own row it waits for nobody.
  stage.draw = () => {
    if (!stage.held && pulled >= 0) { join(pulled, limit(Math.floor((to[1] - TOP) / ROW), 0, 4)); pulled = -1; }
    settle();
  };
  ALL.forEach(({ name }, i) => stage.handle({
    at: () => [DOT, Y(i)], way: 'upright', to: (x, y) => { pulled = i; to = [DOT, limit(y, TOP, FOOT - 1)]; },
    axes: [{ label: `What ${name} waits for`, min: 0, max: 4, step: 1, get: () => (waits[i] < 0 ? i : waits[i]), set: (v) => join(i, Math.round(v)), say: (v) => (v === i ? 'nobody' : ALL[v].name) }],
  }));
  const tell = () => { const t = times(); return Number.isFinite(ready()) ? `Login after **${t[4].end} s** | all after **${ready()} s** | ${fine() ? 'all work' : 'not all work'}` : `**${t.filter((x) => x.never).length} of 5** wait forever`; };
  stage.numbers(tell);
  stage.buttons([['Start again', () => { waits = [-1, 0, 1, 2, 3]; }]]);
  const go = (list) => () => { waits = list; stage.update(); };
  const drag = (film, i, j) => film.move([DOT, Y(i)], [DOT, Y(j)], 1);
  return {
    checks: {
      login: () => !stage.held && times()[4].works && times()[4].end === 3,
      short: () => !stage.held && fine() && ready() === 9,
      circle: () => !stage.held && waits.some((w, i) => w >= 0 && waits[w] === i),
    },
    solve: { login: go([-1, 0, 1, 2, 0]), short: go([-1, 0, 0, 2, 0]), circle: go([-1, 0, 3, 2, 0]) },
    film: {
      login: async (film) => { await drag(film, 4, 0); await film.wait(0.5); },
      short: async (film) => { await drag(film, 2, 0); await film.wait(0.5); },
      circle: async (film) => { await drag(film, 2, 3); await film.wait(0.5); },
    },
  };
});
