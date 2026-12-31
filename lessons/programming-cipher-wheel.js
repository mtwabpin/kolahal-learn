// Shifting the alphabet: a disc with all letters is turned inside a ring with the same letters. Each letter becomes the one outside it.
visual('programming-cipher-wheel', (stage) => {
  const W = 360, H = 292, CX = 132, CY = 146, OUT = 126, IN = 99, KNOB = 62, STEP = TAU / 26;
  const letter = (n) => String.fromCharCode(65 + ((n % 26) + 26) % 26), number = (c) => c.charCodeAt(0) - 65;
  const shift = (text, by) => [...text].map((c) => (c === ' ' ? c : letter(number(c) + by))).join('');
  const PLAIN = 'HELLO', CODED = shift('MEET AT SIX', 10); // the second was sent by somebody, with a key that isn't told
  let key = 0, turn = 0, read = false; // turn: where the disc is while a finger holds it
  const svg = stage.svg(W, H, 'A disc with the alphabet inside a ring with the alphabet, and a message letter by letter');
  svg.add('circle', { cx: CX, cy: CY, r: 141, class: 'b', style: 'fill:color-mix(in srgb, var(--warn) 14%, var(--card))' });
  const spin = svg.group(), shapes = svg.group();
  const at = (r, angle) => [CX + r * Math.sin(angle), CY - r * Math.cos(angle)];
  for (let i = 0; i < 26; i++) { const [x, y] = at(OUT, i * STEP); svg.add('text', { x, y: y + 5, class: 'b strong middle', style: 'stroke:none' }, letter(i)); }
  function draw() {
    if (!stage.held) turn = key;
    spin.clear();
    shapes.clear();
    spin.add('circle', { cx: CX, cy: CY, r: 113, class: 'a', style: 'fill:color-mix(in srgb, var(--info) 16%, var(--card))' });
    for (let i = 0; i < 26; i++) { const [x, y] = at(IN, (i + turn) * STEP); spin.add('text', { x, y: y + 5, class: 'a strong middle', style: 'stroke:none' }, letter(i)); }
    // The knob belongs to the A of the disc.
    const [x, y] = at(KNOB, turn * STEP), [x1, y1] = at(KNOB + 14, turn * STEP), [x2, y2] = at(IN - 11, turn * STEP);
    spin.add('line', { x1, y1, x2, y2, class: 'e bold' });
    spin.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    spin.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    spin.add('text', { x: CX, y: CY - 4, class: 'middle' }, 'key');
    spin.add('text', { x: CX, y: CY + 20, class: 'middle strong e', style: 'font-size:24px' }, key);
    // The message, one letter under the other.
    const from = read ? CODED : PLAIN, to = shift(from, read ? -key : key), tall = read ? 24 : 34;
    shapes.add('text', { x: 318, y: 14, class: 'middle' }, read ? 'received' : 'to send');
    let row = read ? 38 : 66;
    [...from].forEach((c, i) => {
      if (c === ' ') { row += 12; return; }
      shapes.add('text', { x: 296, y: row, class: `middle strong ${read ? 'b' : 'a'}` }, c);
      shapes.add('path', { d: `M309 ${row - 5}h14m-4 -4l4 4l-4 4`, class: 'f' });
      shapes.add('text', { x: 338, y: row, class: `middle strong ${read ? 'a' : 'b'}` }, to[i]);
      row += tall;
    });
  }
  stage.drawn(draw);
  stage.numbers(() => (read ? `**${CODED}** → [a:${shift(CODED, -key)}]` : `[a:${PLAIN}] → [b:${shift(PLAIN, key)}]`));
  stage.handle({
    at: () => at(KNOB, turn * STEP),
    to: (x, y) => { const a = Math.atan2(x - CX, CY - y) / STEP; turn = (a + 26) % 26; key = Math.round(turn) % 26; },
    axes: [{ label: 'Key', min: 0, max: 25, step: 1, get: () => key, set: (v) => { key = turn = Math.round(v); } }],
  });
  stage.choice({ label: 'What to do', options: ['Send', 'Read'], get: () => Number(read), set: (i) => { if (read !== (i === 1)) { read = i === 1; key = turn = 0; } } });
  const set = (r, k) => () => { [read, key, turn] = [r, k, k]; stage.update(); }, rests = (r, k) => read === r && key === k && !stage.held;
  return {
    checks: { three: () => rests(false, 3), crack: () => rests(true, 10), twice: () => rests(false, 13) },
    solve: { three: set(false, 3), crack: set(true, 10), twice: set(false, 13) },
  };
});
