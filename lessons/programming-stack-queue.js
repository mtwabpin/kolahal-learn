// Stack and queue: four balls are pulled into a tube and out again. The tube has one opening, or two, and that decides the order.
visual('programming-stack-queue', (stage) => {
  const W = 360, H = 250, R = 17, TOP = 36;
  let kind = 0, came = 0, inside = [], out = [], pull = null; // kind 0: stack, 1: queue. came: how many went in. pull: { what, x, y }
  const start = () => { [came, inside, out, pull] = [0, [], [], null]; };
  const put = () => { if (came < 4) inside.push(++came); };
  const take = () => { if (inside.length) out.push(kind ? inside.shift() : inside.pop()); };
  const svg = stage.svg(W, H, 'Balls with the numbers 1 to 4 that wait, a tube for them, and four places for the order in which they come out');
  const shapes = svg.group();
  const waits = (n) => [120 - (n - came - 1) * 34, TOP], leaves = (k) => [240 + k * 34, TOP];
  // In a stack the first one lies at the bottom; in a queue it is at the front, on the right.
  const within = (k) => (kind ? [276 - k * 48, 150] : [180, 218 - k * 38]);
  const nextIn = () => waits(came + 1), nextOut = () => within(kind ? 0 : inside.length - 1);
  const ball = ([x, y], n, c) => {
    shapes.add('circle', { cx: x, cy: y, r: R, class: c });
    shapes.add('text', { x, y: y + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:16px;font-weight:600' }, n);
  };
  const landed = () => (pull.what === 'in' ? pull.y > 74 : pull.y < 74);
  function draw() {
    if (pull && !stage.held) { if (landed()) { if (pull.what === 'in') put(); else take(); } pull = null; }
    shapes.clear();
    shapes.add('text', { x: 69, y: 12, class: 'middle' }, 'Waiting');
    shapes.add('text', { x: 291, y: 12, class: 'middle' }, 'Out, from the left');
    for (let k = 0; k < 4; k++) shapes.add('circle', { cx: leaves(k)[0], cy: TOP, r: R - 2, class: 'grid dashed' });
    if (kind) {
      shapes.add('path', { d: 'M100 124H308M100 176H308', class: 'bold' });
      shapes.add('path', { d: 'M52 150H84M78 144L85 150L78 156', class: 'f' });
      shapes.add('path', { d: 'M316 150H346M340 144L347 150L340 156', class: 'f' });
      shapes.add('text', { x: 68, y: 200, class: 'middle' }, 'back: in here');
      shapes.add('text', { x: 296, y: 200, class: 'middle' }, 'front: out here');
    } else {
      shapes.add('path', { d: 'M154 78V234Q154 242 162 242H198Q206 242 206 234V78', class: 'bold' });
      shapes.add('path', { d: 'M136 66V92M130 86L136 93L142 86M224 93V67M218 73L224 66L230 73', class: 'f' });
      shapes.add('text', { x: 124, y: 96, class: 'end' }, 'in at the top');
      shapes.add('text', { x: 236, y: 96 }, 'out at the top');
    }
    for (let n = came + 1; n <= 4; n++) if (!(pull?.what === 'in' && n === came + 1)) ball(waits(n), n, n === came + 1 ? 'e area bold' : 'f area');
    inside.forEach((n, k) => { const free = k === (kind ? 0 : inside.length - 1); if (!(pull?.what === 'out' && free)) ball(within(k), n, free ? 'b area bold' : 'a area'); });
    out.forEach((n, k) => ball(leaves(k), n, 'd area'));
    if (pull) ball([pull.x, pull.y], pull.what === 'in' ? came + 1 : inside[kind ? 0 : inside.length - 1], 'e area bold');
  }
  stage.drawn(draw);
  const drag = (what, home, any, label, act) => {
    const grip = stage.handle({
      at: () => (pull?.what === what ? [pull.x, pull.y] : any() ? home() : [180, 125]),
      to: (x, y) => { if (any()) pull = { what, x: limit(x, R, W - R), y: limit(y, R, H - R) }; },
      axes: [{ label: `${label}: 1 does it`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v) act(); } }],
    });
    stage.again.push(() => grip.show(any()));
    grip.show(any());
  };
  drag('in', nextIn, () => came < 4, 'Put the next ball in', put);
  drag('out', nextOut, () => inside.length > 0, 'Take a ball out', take);
  stage.numbers(() => (out.length ? `Out: **${out.join(', ')}**` : 'Nothing is out yet'));
  stage.buttons([['Put in', put], ['Take out', take]]);
  stage.buttons([['Start again', start]]);
  stage.choice({ label: 'Which one', options: ['Stack', 'Queue'], get: () => kind, set: (i) => { kind = i; start(); } });
  /** i puts one in, o takes one out. */
  const solve = (k, steps) => () => { kind = k; start(); for (const s of steps) if (s === 'i') put(); else take(); stage.update(); };
  const is = (k, order) => () => kind === k && out.join('') === order;
  /** For the film: one press of the finger, and the further ones quickly while it stays on the button. */
  const presses = async (film, words, times) => {
    await film.press(words, 0);
    const b = [...stage.controls.querySelectorAll('button')].find((x) => x.textContent.trim() === words);
    for (let n = 1; n < times; n++) {
      b.style.setProperty('--press', 1);
      await film.wait(0.12);
      b.style.setProperty('--press', 0);
      b.click();
      await film.wait(0.2);
    }
  };
  return {
    checks: { back: is(0, '4321'), line: is(1, '1234'), puzzle: is(0, '2431') },
    solve: { back: solve(0, 'iiiioooo'), line: solve(1, 'iiiioooo'), puzzle: solve(0, 'iioiiooo') },
    film: {
      back: async (film) => {
        await film.move(nextIn(), [180, 190], 0.6);
        await presses(film, 'Put in', 3);
        await presses(film, 'Take out', 4);
        await film.wait(0.5);
      },
      line: async (film) => {
        await film.press('Queue', 0);
        await presses(film, 'Put in', 4);
        await presses(film, 'Take out', 4);
        await film.wait(0.5);
      },
      puzzle: async (film) => {
        await film.press('Stack', 0);
        for (const [words, times] of [['Put in', 2], ['Take out', 1], ['Put in', 2], ['Take out', 3]]) await presses(film, words, times);
        await film.wait(0.4);
      },
    },
  };
});
