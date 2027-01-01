// One door to the kernel: a wish of a program is pulled toward a file. The wall stops it, the door leads to the kernel, and that one looks up who is asking.
visual('programming-memory-kernel', (stage) => {
  const W = 360, H = 318, HOME = [70, 74], WALL = 132, DOOR = 180, GAP = 30, STRIP = 276, FILES = [['songs.db', 'a', 82], ['history.db', 'b', 278]], INK = 'stroke:none;fill:var(--text)';
  const TIME = { go: [['a', 5], ['e', 3], ['', 7], ['e', 2], ['a', 7]], no: [['a', 5], ['e', 3], ['a', 16]], hit: [['a', 5], ['e', 3]] }, ALL = 24; // parts of the strip: Music, the kernel, nobody of the two
  let file = 0, ball = [...HOME], state = '', t = 1, taken = false; // taken: the kernel took the wish from a finger that is still down.
  // state: '' nothing asked yet, 'hit' the wall, 'go' the file came, 'no' refused. t: how far the answer is, 0 to 1

  const ask = () => { taken = stage.held; state = file ? 'no' : 'go'; ball = [...HOME]; if (stage.calm) t = 1; else { t = 0; motion.go(); } };
  /** Takes the wish to a place. Beside the door the wall stops it; in the door the kernel takes over. */
  function pull(x, y) {
    if (t < 1 || taken) return;
    if (y > WALL - 14 && Math.abs(x - DOOR) < GAP) { ask(); return; }
    if (y > WALL - 14) { state = 'hit'; y = WALL - 14; } else if (state !== 'hit' || y < WALL - 40) state = '';
    ball = [limit(x, 16, W - 16), limit(y, 16, WALL - 14)];
  }
  const svg = stage.svg(W, H, 'A program above a wall with one door, the kernel behind it, and two files below');
  const g = svg.group(), way = [0, 1].map(() => svg.arrow('e bold')), answer = svg.arrow('d bold'), top = svg.group();
  stage.drawn(() => {
    if (!stage.held) taken = false;
    g.clear();
    top.clear();
    const kernel = t < 1 || state === 'go' || state === 'no', [, c, fx] = FILES[file];
    g.add('rect', { x: 16, y: 8, width: 108, height: 32, rx: 16, class: `a ${state === 'hit' ? 'dashed' : 'area bold'}` });
    g.add('text', { x: 70, y: 29, class: 'strong middle', style: INK }, 'Music');
    for (const [l, r] of [[2, DOOR - GAP], [DOOR + GAP, W - 2]]) g.add('rect', { x: l, y: WALL, width: r - l, height: 14, rx: 3, class: state === 'hit' ? 'c area bold' : 'f area bold' });
    if (!kernel) g.add('text', { x: DOOR, y: 118, class: 'middle' }, 'the door');
    g.add('rect', { x: DOOR - 48, y: 156, width: 96, height: 34, rx: 10, class: kernel ? 'e area heavy' : 'e area' });
    g.add('text', { x: DOOR, y: 178, class: 'strong middle', style: INK }, 'Kernel');
    FILES.forEach(([name, k, x], i) => {
      g.add('rect', { x: x - 58, y: 214, width: 116, height: 36, rx: 8, class: `${k} area${i === file ? ' bold' : ''}` });
      g.add('text', { x, y: 229, class: 'middle', style: INK }, name);
      g.add('text', { x, y: 244, class: 'middle', style: 'stroke:none' }, i ? 'of Browser' : 'of Music');
    });
    // The way of the wish once the kernel has it.
    way[0].show(false); way[1].show(false); answer.show(false);
    if (kernel) {
      way[0].to(DOOR - 10, WALL - 20, DOOR - 10, 154, 9);
      if (state === 'go' && t > 0.3) way[1].to(DOOR - 30, 192, fx + 20, 212, 9);
      if (state === 'go' && t > 0.7) answer.to(DOOR + 12, 154, DOOR + 12, WALL - 20, 9);
      if (t >= 0.7) {
        const good = state === 'go';
        top.add('text', { x: 250, y: 58, class: `strong middle ${good ? 'd' : 'c'}` }, good ? 'Here is the content' : 'Permission denied');
      }
    } else top.add('text', { x: 250, y: 58, class: `middle ${state ? 'c strong' : ''}` }, state ? 'Stopped' : `wants ${FILES[file][0]}`);
    // Who has the processor meanwhile.
    g.add('text', { x: 14, y: STRIP - 6 }, 'Time');
    g.add('rect', { x: 14, y: STRIP, width: 332, height: 24, rx: 2, class: 'f dashed', style: 'stroke-opacity:.6' });
    let from = 0;
    for (const [who, long] of TIME[state] ?? []) {
      const end = Math.min(from + long, t * ALL);
      if (end > from) {
        const x = 14 + from / ALL * 332, wide = (end - from) / ALL * 332;
        g.add('rect', { x, y: STRIP, width: wide, height: 24, class: who ? `${who} solid plain` : 'f area plain', style: who ? null : 'fill-opacity:.15' });
        const word = { a: 'Music', e: '', '': 'waits' }[who];
        if (word && end === from + long) g.add('text', { x: x + wide / 2, y: STRIP + 17, class: who ? 'middle on' : 'middle', style: who ? null : 'stroke:none' }, word);
      }
      from += long;
    }
    if (TIME[state]) g.add('text', { x: 14 + 6.5 / ALL * 332, y: STRIP + 38, class: 'e middle' }, 'kernel');
    if (t >= 1) {
      top.add('circle', { cx: ball[0], cy: ball[1], r: 14, class: 'e halo' });
      top.add('circle', { cx: ball[0], cy: ball[1], r: 8, class: 'e grip' });
    }
  });
  const motion = stage.motion((seconds) => {
    t = Math.min(1, t + seconds / 1.8);
    if (t >= 1) motion.rest();
    stage.update();
  }, { go: false, held: false });
  stage.handle({
    at: () => ball, to: pull,
    axes: [
      { label: 'The wish, sideways', min: 16, max: W - 16, step: 2, get: () => ball[0], set: (v) => pull(v, ball[1]) },
      { label: 'The wish, down to the wall', min: 16, max: WALL - 10, step: 2, get: () => ball[1], set: (v) => pull(ball[0], v) },
    ],
  });
  stage.choice({ label: 'What Music wants to read', options: ['Its own file', 'A file of Browser'], get: () => file, set: (v) => { if (v !== file) { file = v; [state, t, ball] = ['', 1, [...HOME]]; } } });
  const go = (f, s) => () => { [file, state, t, ball] = [f, s, 1, s === 'hit' ? [70, WALL - 14] : [...HOME]]; stage.update(); };
  const door = async (film) => { await film.move(film.stage.parts[0].at(), [DOOR, WALL], 1.1); await film.wait(1.9); };
  return {
    checks: { wall: () => state === 'hit', door: () => state === 'go' && t >= 1, other: () => state === 'no' && t >= 1 },
    solve: { wall: go(0, 'hit'), door: go(0, 'go'), other: go(1, 'no') },
    film: {
      wall: async (film) => { await film.move(HOME, [82, 200], 1); await film.wait(0.5); },
      door, other: async (film) => { await film.press('A file of Browser'); await door(film); },
    },
  };
});
