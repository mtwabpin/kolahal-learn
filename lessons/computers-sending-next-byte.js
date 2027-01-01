// Pieces of a message that arrive in any order. A finger hands them to the receiver, which puts each at its number and answers with the first byte it still waits for.
visual('computers-sending-next-byte', (stage) => {
  const TEXT = 'MEET ME AT THE LAKE.', SIZE = 4, COUNT = TEXT.length / SIZE, ORDER = [2, 0, 4, 1, 3]; // ORDER: which piece lies at each place above
  let got = [], answers = [], held = null; // held: the piece under the finger, { i, x, y }
  const reset = () => { [got, answers, held] = [Array(COUNT).fill(false), [], null]; };
  /** The number of the first byte that is missing. All before it are there. This is the acknowledgment number of TCP. */
  const next = () => { const gap = got.indexOf(false); return (gap < 0 ? COUNT : gap) * SIZE; };
  const waiting = () => got.some((g, i) => g && i * SIZE > next());
  /** A piece arrives. One that is there already changes nothing, and is answered all the same. */
  const arrive = (i) => { got[i] = true; answers.push(next()); };
  reset();

  const W = 360, H = 312, HOME = (slot) => [38 + slot * 71, 46], CELL = 17, LEFT = 10, TOP = 142, LINE = 100;
  const svg = stage.svg(W, H, 'Five pieces of a message with their numbers, the receiver with a place for each of the 20 bytes, and the answers it sent');
  svg.add('text', { x: 10, y: 14 }, 'on the way, in no order');
  svg.add('rect', { x: 2, y: 112, width: 356, height: 88, rx: 14, class: 'a area plain', style: 'fill-opacity:.13' });
  svg.add('text', { x: 12, y: 131, class: 'a strong' }, 'Receiver');
  const shapes = svg.group(), cards = svg.group();
  const MONO = 'stroke:none;font-family:var(--mono);font-size:15px;font-weight:700';
  function card(g, x, y, i, copy) {
    g.add('rect', { x: x - 30, y: y - 20, width: 60, height: 40, rx: 8, class: copy ? 'f dashed' : 'b bold', style: `fill:var(--card)${copy ? ';stroke-opacity:.7' : ''}` });
    g.add('text', { x, y: y - 4, class: `middle ${copy ? 'f' : 'b'}`, style: 'stroke:none;font-weight:600' }, i * SIZE);
    g.add('text', { x, y: y + 13, class: 'middle', style: `${MONO};fill:var(--${copy ? 'muted' : 'text'});white-space:pre` }, TEXT.slice(i * SIZE, (i + 1) * SIZE).replace(/ /g, '·'));
  }
  function draw() {
    shapes.clear();
    cards.clear();
    const to = next();
    shapes.add('text', { x: 350, y: 131, class: 'end' }, to ? `reads ${to} bytes` : 'can\'t read anything yet');
    for (let n = 0; n < TEXT.length; n++) {
      const x = LEFT + n * CELL, has = got[Math.floor(n / SIZE)], read = n < to;
      shapes.add('rect', { x: x + 1, y: TOP, width: CELL - 2, height: 28, rx: 4, class: has ? `${read ? 'd' : 'b'} area` : 'f', style: has ? 'stroke-width:1' : 'stroke-opacity:.4;stroke-width:1' });
      if (has) shapes.add('text', { x: x + CELL / 2, y: TOP + 19, class: 'middle', style: `${MONO};fill:var(--text)` }, TEXT[n] === ' ' ? '·' : TEXT[n]);
      if (n % SIZE === 0) shapes.add('text', { x: x + 2, y: TOP + 46, class: has ? '' : 'f' }, n);
    }
    // The answer points at the first byte that is missing.
    const at = LEFT + to * CELL;
    shapes.add('path', { d: `M${at} ${TOP - 5}V${TOP + 33}`, class: 'e heavy' });
    shapes.add('text', { x: 10, y: 228 }, 'its answers, the last one on the right');
    const seen = answers.slice(-6);
    seen.forEach((a, k) => {
      const x = 36 + k * 57, last = k === seen.length - 1;
      shapes.add('path', { d: `M${x - 24} 260l10 -18h36v36h-36Z`, class: `e ${last ? 'area bold' : ''}`, style: last ? '' : 'stroke-opacity:.5' });
      shapes.add('text', { x: x + 3, y: 265, class: 'middle strong', style: 'stroke:none' }, a);
    });
    if (!seen.length) shapes.add('text', { x: 180, y: 264, class: 'middle' }, 'none yet');
    shapes.add('text', { x: 10, y: 302, class: 'e' }, to === TEXT.length ? `The last answer says: I have all ${to} bytes.` : seen.length ? `The last answer says: I wait for byte ${to}.` : 'It waits for byte 0.');
    ORDER.forEach((i, slot) => { if (held?.i !== i) card(cards, ...HOME(slot), i, got[i]); });
    if (held) card(cards, held.x, held.y, held.i, false);
  }
  stage.drawn(draw);
  ORDER.forEach((i, slot) => stage.handle({
    at: () => (held?.i === i ? [held.x, held.y] : HOME(slot)),
    to: (x, y) => { held = { i, x: limit(x, 30, W - 30), y: limit(y, 22, 180) }; },
    axes: [{ label: `The piece with number ${i * SIZE}, hand it over`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v >= 1) arrive(i); }, say: () => (got[i] ? 'has arrived' : 'on the way') }],
  }));
  // A piece counts when the finger lets go of it over the receiver.
  const draw0 = stage.draw;
  stage.draw = () => { if (held && !stage.held) { const { i, y } = held; held = null; if (y > LINE) arrive(i); } draw0(); };
  stage.numbers(() => `Last answer: [e:${answers.length ? answers.at(-1) : 'none'}] | pieces here: **${got.filter(Boolean).length}** of ${COUNT}`);
  stage.buttons([['Start again', reset]]);
  const same = () => answers.length > 2 && answers.slice(-3).every((a) => a === answers.at(-1)) && waiting();
  const put = (list) => () => { reset(); list.forEach(arrive); stage.update(); };
  const drag = (film, i) => { const [x, y] = HOME(ORDER.indexOf(i)); return film.move([x, y], [limit(LEFT + (i + 0.5) * SIZE * CELL, 32, 328), TOP + 14], 1); };
  return {
    checks: { first: () => got[0], same, jump: () => answers.length > 1 && answers.at(-1) - answers.at(-2) >= 2 * SIZE },
    solve: { first: put([0]), same: put([0, 2, 3]), jump: put([0, 2, 3, 1]) },
    film: {
      first: (film) => drag(film, 0),
      same: async (film) => { await drag(film, 2); await drag(film, 3); },
      jump: (film) => drag(film, 1),
    },
  };
});
