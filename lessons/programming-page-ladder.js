// Opening a page as a ladder: messages go back and forth between a phone and a server while time goes down. The phone is pulled through time, the server away.
visual('programming-page-ladder', (stage) => {
  const W = 360, H = 326, YOU = 152, FAR = 344, TOP = 60, UNIT = 0.56, LAST = 440, MOST = 10000;
  let far = 6000, time = 100, again = false; // far in km, time in ms
  // Light in a glass fiber goes about 200 km in a millisecond.
  const oneWay = () => far / 200, trip = () => 2 * oneWay();
  const trips = () => (again ? 3 : 4), whole = () => trips() * trip();
  const X = (km) => YOU + 16 + km / MOST * (FAR - YOU - 16), Y = (ms) => TOP + ms * UNIT;
  const svg = stage.svg(W, H, 'A phone on the left, a server on the right, and the messages between them, with time going down');
  const shapes = svg.group();
  function draw() {
    shapes.clear();
    const s = X(far), a = oneWay();
    shapes.add('line', { x1: YOU, x2: YOU, y1: TOP - 8, y2: H - 6, class: 'a bold' });
    shapes.add('line', { x1: s, x2: s, y1: TOP - 8, y2: H - 6, class: 'b bold' });
    shapes.add('text', { x: YOU, y: TOP - 16, class: 'middle strong a' }, 'You');
    shapes.add('text', { x: s - 20, y: 23, class: 'end strong b' }, 'Server');
    shapes.add('circle', { cx: s, cy: 18, r: 14, class: 'b halo' });
    shapes.add('circle', { cx: s, cy: 18, r: 8, class: 'b grip' });
    /** A message from [x1] at time [t] to [x2]: what has happened by now is drawn full. */
    const message = (x1, x2, t, c) => {
      const part = limit((time - t) / a, 0, 1), y = Y(t), xm = x1 + (x2 - x1) * part, ym = Y(t + a * part);
      shapes.add('line', { x1, y1: y, x2, y2: Y(t + a), class: 'f', style: 'stroke-opacity:.35' });
      if (part > 0) shapes.add('line', { x1, y1: y, x2: xm, y2: ym, class: `${c} bold` });
      if (part > 0 && part < 1) shapes.add('circle', { cx: xm, cy: ym, r: 6, class: `${c} dot` });
    };
    // The line of now, under the words.
    const y = Y(time);
    shapes.add('line', { x1: 60, x2: Math.max(s, YOU + 20), y1: y, y2: y, class: 'e dashed bold' });
    for (let k = 0; k < trips(); k++) {
      message(YOU, s, k * trip(), 'a');
      message(s, YOU, k * trip() + a, 'b');
      const here = Y((k + 1) * trip()), words = ['connected', 'secured', 'text', 'pictures'][k], done = time >= (k + 1) * trip();
      // Close to the server the answers follow each other too quickly for words: then only the last has its own.
      if (trip() * UNIT > 15 || k === trips() - 1) shapes.add('text', { x: YOU - 8, y: here + 4, class: 'end', style: done ? 'fill:var(--text)' : 'fill-opacity:.75' }, words);
    }
    const P = 35, up = limit(y - 45, 4, H - 94);
    // The phone, with what it shows at this time.
    shapes.add('rect', { x: P - 27, y: up, width: 54, height: 90, rx: 9, class: 'e bold', style: 'fill:var(--card)' });
    if (time >= 3 * trip()) for (let k = 0; k < 4; k++) shapes.add('line', { x1: P - 18, x2: P + (k === 3 ? 4 : 18), y1: up + 14 + k * 8, y2: up + 14 + k * 8, class: 'f bold' });
    else shapes.add('text', { x: P, y: up + 48, class: 'middle', style: 'font-size:12px' }, 'blank');
    if (time >= whole()) {
      shapes.add('rect', { x: P - 19, y: up + 48, width: 38, height: 32, rx: 4, class: 'd area' });
      shapes.add('path', { d: `M${P - 16} ${up + 76}l11 -15l8 9l5 -5l8 11`, class: 'd bold' });
    }
    shapes.add('circle', { cx: 68, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: 68, cy: y, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => `[b:Server] ${say(far)} km away | there and back ${say(trip())} ms | now [e:${say(time)} ms]${time >= whole() ? ', page complete' : ''}`);
  stage.handle({ at: () => [68, Y(time)], way: 'upright', to: (x, y) => { time = limit(snap((y - TOP) / UNIT, 5), 0, LAST); }, axes: [{ label: 'Time in milliseconds', min: 0, max: LAST, step: 5, get: () => time, set: (v) => { time = v; } }] });
  stage.handle({ at: () => [X(far), 18], way: 'sideways', to: (x) => { far = limit(snap((x - YOU - 16) / (FAR - YOU - 16) * MOST, 500), 500, MOST); }, axes: [{ label: 'Distance to the server in kilometers', min: 500, max: MOST, step: 500, get: () => far, set: (v) => { far = v; } }] });
  stage.choice({ label: 'Visit', options: ['First visit', 'Second visit'], get: () => Number(again), set: (i) => { again = i === 1; } });
  const set = (km, t, second) => () => { [far, time, again] = [km, t, second]; stage.update(); };
  return {
    checks: { complete: () => !again && time >= whole(), near: () => !again && whole() <= 100 && time >= whole(), again: () => far === MOST && whole() <= 300 && time >= whole() },
    solve: { complete: set(6000, 250, false), near: set(2500, 250, false), again: set(MOST, 300, true) },
  };
});
