// The steps of a build, each a layer on those before it. One step is pulled to another place, and a changed file shows how much has to be made again.
visual('programming-container-layers', (stage) => {
  const W = 360, H = 250, INK = 'stroke:none;fill:var(--text)', MONO = `${INK};font-family:var(--mono)`, TOP = 34, PITCH = 54, TALL = 44;
  const STEPS = { from: ['FROM node:24', 0], list: ['COPY package*.json ./', 1], install: ['RUN npm ci', 40], all: ['COPY . .', 1] };
  let place = 1, changed = '', pull = null; // place: where "COPY . ." is, 1 to 3. changed: 'app', 'list' or nothing yet. pull: y of the step that is held
  const order = () => { const o = ['from', 'list', 'install']; o.splice(place, 0, 'all'); return o; };
  /** The first step that has to be made again: COPY . . takes every file, the other only package.json. */
  const first = () => { if (!changed) return 4; const at = order().findIndex((s) => s === 'all' || changed === 'list' && s === 'list'); return at; };
  const seconds = () => order().slice(first()).reduce((n, s) => n + STEPS[s][1], 0);
  const Y = (i) => TOP + PITCH * i;
  function move(to) { if (to !== place) [place, changed] = [to, '']; }
  const svg = stage.svg(W, H, 'Four steps of a build, one under the other, each marked as kept or made again');
  const g = svg.group();
  function card(s, y, i, held) {
    const redo = i >= first(), c = redo ? 'b' : 'a';
    g.add('rect', { x: 10, y, width: 340, height: TALL, rx: 10, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: 10, y, width: 340, height: TALL, rx: 10, class: held ? 'e area bold' : redo ? `${c} area bold` : `${c} area` });
    g.add('text', { x: 52, y: y + 27, style: MONO }, STEPS[s][0]);
    g.add('text', { x: 340, y: y + 27, class: 'end', style: INK }, redo ? `again: ${STEPS[s][1]} s` : 'kept');
    if (s === 'all') {
      g.add('circle', { cx: 31, cy: y + 22, r: 13, class: 'e halo' });
      g.add('circle', { cx: 31, cy: y + 22, r: 7, class: 'e grip' });
    } else g.add('text', { x: 31, y: y + 27, class: 'middle', style: INK }, i + 1);
  }
  stage.drawn(() => {
    if (pull !== null && !stage.held) pull = null;
    g.clear();
    g.add('text', { x: 10, y: 20 }, changed ? `Built again after a change in ${changed === 'app' ? 'app.js' : 'package.json'}` : 'Built once, every layer is kept');
    order().forEach((s, i) => { if (s !== 'all' || pull === null) card(s, Y(i), i, false); });
    if (pull !== null) card('all', pull, place, true);
  });
  stage.handle({
    at: () => [31, (pull ?? Y(place)) + 22], way: 'upright', to: (x, y) => { pull = limit(y - 22, Y(1) - 8, Y(3) + 4); move(limit(Math.round((pull - TOP) / PITCH), 1, 3)); },
    axes: [{ label: 'Place of COPY . .', min: 1, max: 3, step: 1, get: () => place, set: (v) => { pull = null; move(Math.round(v)); }, say: (v) => `step ${v + 1}` }],
  });
  stage.numbers(() => `This build: **${changed ? `${seconds()} s` : 'nothing to do'}**`);
  stage.buttons([['Edit app.js', () => { changed = 'app'; }], ['Edit package.json', () => { changed = 'list'; }]]);
  const go = (p, c) => () => { [place, changed, pull] = [p, c, null]; stage.update(); };
  const down = (film) => film.move([31, Y(place) + 22], [31, Y(3) + 22], 1.3);
  return {
    checks: { slow: () => changed === 'app' && seconds() === 42, quick: () => changed === 'app' && seconds() === 1, rightly: () => place === 3 && changed === 'list' },
    solve: { slow: go(1, 'app'), quick: go(3, 'app'), rightly: go(3, 'list') },
    film: {
      slow: (film) => film.press('Edit app.js', 0.6),
      quick: async (film) => { if (place !== 3) await down(film); await film.press('Edit app.js', 0.6); },
      rightly: async (film) => { if (place !== 3) await down(film); await film.press('Edit package.json', 0.6); },
    },
  };
});
