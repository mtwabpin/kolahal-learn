// An object that looks after its own values: songs are pulled through its method add, which keeps the total right, or straight into its list, which doesn't.
visual('programming-object-door', (stage) => {
  const W = 360, H = 300, SONGS = [['Rain', 4], ['Hills', 3], ['Blue', 5], ['Home', 2]], SHELF = 62, TRAY = 254, DOOR = [14, 98, 104, 66]; // x, y, width and height of the door
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px';
  let list, total, pull = null, line, past; // list: the songs in it, in their order. past: those that went in past the door
  const start = () => { [list, total, pull, line, past] = [[], 0, null, 'p = Playlist()', []]; };
  start();
  const sum = () => list.reduce((s, i) => s + SONGS[i][1], 0);
  const home = (i) => (list.includes(i) ? [46 + list.indexOf(i) * 89, SHELF] : [46 + i * 89, TRAY]);
  const zone = (x, y) => (y > 205 ? 'tray' : x < DOOR[0] + DOOR[2] + 14 && y > DOOR[1] - 8 ? 'door' : y < 100 ? 'list' : null);
  function drop(i, where) {
    const inside = list.includes(i), name = SONGS[i][0].toLowerCase();
    if (where === 'door' && !inside) { list.push(i); total += SONGS[i][1]; line = `p.add(${name})`; }
    if (where === 'list' && !inside) { list.push(i); past.push(i); line = `p.songs.append(${name})`; }
    if (where === 'tray' && inside) { list = list.filter((s) => s !== i); past = past.filter((s) => s !== i); line = `p.songs.remove(${name})`; }
  }
  const svg = stage.svg(W, H, 'A playlist with a door called add, its list of songs and its total, and four songs below it'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { drop(pull.i, zone(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const good = total === sum(), aim = pull && zone(pull.x, pull.y), here = pull && list.includes(pull.i);
    shapes.add('rect', { x: 2, y: 2, width: 356, height: 176, rx: 18, class: 'f bold', style: 'fill:var(--tile)' });
    shapes.add('text', { x: 14, y: 24, style: MONO }, 'songs');
    shapes.add('rect', { x: 8, y: 32, width: 344, height: 60, rx: 12, class: aim === 'list' && !here ? 'e bold' : 'f dashed' });
    const [dx, dy, dw, dh] = DOOR;
    shapes.add('rect', { x: dx, y: dy, width: dw, height: dh, rx: 12, class: `e ${aim === 'door' && !here ? 'heavy' : 'bold'} area` });
    shapes.add('text', { x: dx + dw / 2, y: dy + 29, class: 'middle', style: `${MONO};font-weight:700` }, 'add(song)');
    shapes.add('text', { x: dx + dw / 2, y: dy + 48, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'the door');
    shapes.add('text', { x: 140, y: 137, style: MONO }, 'total');
    shapes.add('rect', { x: 190, y: 112, width: 60, height: 38, rx: 10, class: `${good ? 'd' : 'c'} area bold` });
    shapes.add('text', { x: 220, y: 138, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:19px;font-weight:600' }, total);
    shapes.add('text', { x: 260, y: 137, class: good ? 'd' : 'c', style: 'font-weight:600' }, good ? 'right' : `should be ${sum()}`);
    shapes.add('text', { x: W / 2, y: 199, class: 'middle', style: MONO }, line);
    const order = SONGS.map((_, i) => i).sort((a, b) => (a === pull?.i) - (b === pull?.i));
    for (const i of order) {
      const held = pull?.i === i, [x, y] = held ? [pull.x, pull.y] : home(i), c = past.includes(i) ? 'b' : 'a';
      shapes.add('rect', { x: x - 38, y: y - 23, width: 76, height: 46, rx: 11, class: c, style: `fill:color-mix(in srgb, var(--c) ${held ? 45 : 26}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
      shapes.add('text', { x, y: y - 3, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, SONGS[i][0]);
      shapes.add('text', { x, y: y + 14, class: 'middle', style: 'stroke:none;fill:var(--text)' }, `${SONGS[i][1]} min`);
    }
  });
  SONGS.forEach(([name], i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : home(i)),
    to: (x, y) => { if (!pull || pull.i === i) pull = { i, x: limit(x, 40, W - 40), y: limit(y, 26, H - 26) }; },
    axes: [{ label: `${name}: 0 outside, 1 through the door, 2 straight into the list`, min: 0, max: 2, step: 1, get: () => (list.includes(i) ? (past.includes(i) ? 2 : 1) : 0),
      set: (v) => { const w = ['tray', 'door', 'list'][Math.round(v)]; if (w !== 'tray' && list.includes(i)) drop(i, 'tray'); drop(i, w); }, say: (v) => ['outside', 'in, through the door', 'in, past the door'][Math.round(v)] }],
  }));
  stage.numbers(() => `\`p.total\` says ${total} min | the songs last ${sum()} min`);
  stage.buttons([['Start again', start]]);
  const go = (...steps) => () => { start(); for (const [i, w] of steps) drop(i, w); stage.update(); };
  const DOORAT = [66, 131], LISTAT = [310, SHELF];
  return {
    checks: {
      door: () => !stage.held && list.some((i) => !past.includes(i)) && total === sum(),
      past: () => !stage.held && past.length > 0 && total !== sum(),
      agree: () => !stage.held && list.length > 1 && total === sum() && !past.length,
    },
    solve: { door: go([0, 'door']), past: go([0, 'door'], [1, 'list']), agree: go([0, 'door'], [1, 'door']) },
    film: {
      door: (film) => film.move(home(0), DOORAT, 1), past: (film) => film.move(home(1), LISTAT, 1),
      // A short film leaves out the task before: then the song goes past the door here.
      agree: async (film) => { if (!past.length) { await film.move(home(1), LISTAT, 0.8); await film.wait(0.5); } await film.move(home(1), [135, TRAY], 1); await film.move(home(1), DOORAT, 1); },
    },
  };
});
