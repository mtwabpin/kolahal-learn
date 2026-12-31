// A list: a new card is pulled over the row and let go into it. The ones behind it move up by one place, and are counted.
visual('programming-list-insert', (stage) => {
  const W = 360, H = 212, ROOM = 8, SLOT = 43, NEW = 40, ROW = 122, FIRST = ['Ana', 'Ben', 'Cem', 'Dan', 'Eva'], WAITING = ['Zoe', 'Max', 'Lea', 'Tim', 'Ida', 'Jon', 'Kai', 'Uma'];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let list, come, aim, pull = null, last; // aim: the index the new card would get. last: what was done, { code, moved, at, size }
  function start() { [list, come, aim, last] = [[...FIRST], 0, 3, null]; }
  start();
  const full = () => list.length >= ROOM, name = () => WAITING[come % WAITING.length];
  function put(at) {
    if (full()) return;
    last = { code: `names.insert(${at}, "${name()}")`, moved: list.length - at, at, size: list.length };
    list.splice(at, 0, name());
    come++;
    aim = Math.min(aim, list.length);
  }
  function takeFirst() {
    if (list.length < 2) return;
    list.shift();
    last = { code: 'names.pop(0)', moved: list.length, at: -1 };
    aim = Math.min(aim, list.length);
  }
  const svg = stage.svg(W, H, 'A row of cards with the numbers 0, 1, 2 and so on, and a new card above it');
  const shapes = svg.group(), X = (i) => 29.5 + i * SLOT;
  const card = (x, y, text, c) => {
    shapes.add('rect', { x: x - 19.5, y: y - 20, width: 39, height: 40, rx: 7, class: c });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:14px;font-weight:600' }, text);
  };
  const newAt = () => (pull ? [pull[0], pull[1]] : [X(aim), NEW]);
  function draw() {
    // Let go over the row, the new card goes in; higher up, it stays where it is.
    if (pull && !stage.held) { if (pull[1] > NEW + 34) put(aim); pull = null; }
    shapes.clear();
    const gap = !full() && pull && pull[1] > NEW + 34;
    for (let i = 0; i < ROOM; i++) {
      shapes.add('rect', { x: X(i) - 19.5, y: ROW - 20, width: 39, height: 40, rx: 7, class: 'grid dashed' });
      shapes.add('text', { x: X(i), y: ROW + 38, class: `middle ${!full() && i === aim ? 'e' : ''}`, style: 'font-size:15px;font-weight:600;stroke:none' }, i);
    }
    list.forEach((text, i) => {
      const moves = gap ? i >= aim : last && i > last.at, put = !gap && last && i === last.at;
      card(X(i + (gap && i >= aim ? 1 : 0)), ROW, text, put ? 'e area bold' : moves ? 'b area bold' : 'a area');
    });
    if (!full()) {
      const [x, y] = newAt();
      shapes.add('path', { d: `M${X(aim)} ${NEW + 26}V${ROW - 32}M${X(aim) - 5} ${ROW - 38}L${X(aim)} ${ROW - 32}L${X(aim) + 5} ${ROW - 38}`, class: 'e' });
      card(x, y, name(), 'e area bold');
    } else shapes.add('text', { x: W / 2, y: NEW + 5, class: 'middle' }, 'No room left. Take one out, or start again');
    shapes.add('text', { x: W / 2, y: 196, class: 'middle', style: MONO }, gap ? `names.insert(${aim}, "${name()}")` : last ? last.code : `names[0] is "${list[0]}"`);
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: newAt,
    to: (x, y) => { if (full()) return; pull = [limit(x, 22, W - 22), limit(y, 24, ROW + 6)]; aim = limit(Math.round((pull[0] - X(0)) / SLOT), 0, list.length); },
    axes: [{ label: 'The index for the new card', min: 0, max: ROOM - 1, step: 1, get: () => aim, set: (v) => { aim = limit(v, 0, list.length); } }],
  });
  stage.again.push(() => grip.show(!full()));
  stage.numbers(() => (last ? `${last.moved ? `[b:${last.moved} ${last.moved === 1 ? 'card' : 'cards'}]` : 'No card'} had to move` : `${list.length} cards, with index 0 to ${list.length - 1}`));
  stage.buttons([['Put it in', () => put(aim)], ['Take the first', takeFirst]]);
  stage.buttons([['Start again', start]]);
  const set = (names, came, at) => () => { [list, come] = [names, came]; put(at); stage.update(); };
  /** For the film: the new card is pulled into the row at an index. */
  const pulled = async (film, at) => {
    await film.move([X(aim), NEW], [X(at), ROW], 1.3);
    await film.wait(1);
  };
  return {
    checks: {
      two: () => last?.at === 2 && list[2] === 'Zoe',
      none: () => last?.at >= 0 && last.moved === 0,
      all: () => last?.at === 0 && last.size >= 5 && last.moved === last.size,
    },
    solve: { two: set([...FIRST], 0, 2), none: set(['Ana', 'Ben', 'Zoe', 'Cem', 'Dan', 'Eva'], 1, 6), all: set(['Ana', 'Ben', 'Zoe', 'Cem', 'Dan', 'Eva', 'Max'], 2, 0) },
    film: {
      two: (film) => pulled(film, 2),
      none: (film) => pulled(film, list.length),
      all: (film) => pulled(film, 0),
    },
  };
});
