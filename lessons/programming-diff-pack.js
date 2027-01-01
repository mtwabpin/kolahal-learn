// Copy this, add that: a new text is built from an old one. A ring is pulled over the old text, and lights how long a piece from there fits. Each copy is one short
// instruction, and its bytes are counted as in Git's packs.
visual('programming-diff-pack', (stage) => {
  const W = 360, PER = 16, CELL = 21.5, LEFT = 8, OLD = 'open the door, feed the cat, sit', OY = 40, NY = 142, ROW = 30, LY = 226, H = 322;
  const TEXTS = ['feed the cat, open the door, run', 'feed the cat, feed the cat, feed'];
  let which = 0, done = [], ring = 0; // done: the instructions so far, { from, size } for a copy and { text } for letters of its own
  const size = (d) => d.size ?? d.text.length, built = () => done.reduce((sum, d) => sum + size(d), 0), text = () => TEXTS[which];
  /** How many letters are the same from place [from] of the old text and from [to] of the new one on. */
  function fits(from, to) { let n = 0; while (from + n < OLD.length && to + n < text().length && OLD[from + n] === text()[to + n]) n++; return n; }
  /** The bytes of an instruction. A copy has one byte, and one more for each byte of its place and size that isn't 0. Letters have one byte before them. */
  function bytes(d) {
    if (d.text) return [d.text.length, ...[...d.text].map((c) => c.charCodeAt(0))];
    const rest = []; let first = 128;
    for (let k = 0; k < 4; k++) { const b = (d.from >> (8 * k)) & 255; if (b) { first |= 1 << k; rest.push(b); } }
    for (let k = 0; k < 3; k++) { const b = (d.size >> (8 * k)) & 255; if (b) { first |= 16 << k; rest.push(b); } }
    return [first, ...rest];
  }
  const total = () => 2 + done.reduce((sum, d) => sum + bytes(d).length, 0); // 2 more say how long the two texts are
  const finished = () => built() === text().length;
  const X = (i) => LEFT + (i % PER + 0.5) * CELL, Y = (top, i) => top + Math.floor(i / PER) * ROW;
  const svg = stage.svg(W, H, 'The old text at the top, the new one below it, and the list of instructions that make one from the other'), g = svg.group();
  /** A box behind letters [from] to [to] of a text, in one piece for each row. */
  function band(top, from, to, style) {
    for (let r = 0; r < 2; r++) {
      const a = Math.max(from, r * PER), b = Math.min(to, (r + 1) * PER);
      if (a < b) g.add('rect', { x: X(a) - CELL / 2 + 1, y: top + r * ROW - 12, width: (b - a) * CELL - 2, height: 24, rx: 7, class: style });
    }
  }
  stage.drawn(() => {
    g.clear();
    const at = built(), n = finished() ? 0 : fits(ring, at), letter = 'font-family:var(--mono);font-size:16px;stroke:none;fill:var(--text)';
    g.add('text', { x: LEFT, y: 18, style: 'font-weight:600' }, 'old text');
    g.add('text', { x: LEFT, y: NY - 22, style: 'font-weight:600' }, 'new text');
    if (n) { band(OY, ring, ring + n, 'a area bold'); band(NY, at, at + n, 'a area dashed'); }
    let from = 0;
    for (const d of done) { band(NY, from, from + size(d), `${d.text ? 'd' : 'a'} area bold`); from += size(d); }
    [...OLD].forEach((c, i) => g.add('text', { x: X(i), y: Y(OY, i) + 5.5, class: 'middle', style: letter }, c === ' ' ? '·' : c));
    [...text()].forEach((c, i) => g.add('text', { x: X(i), y: Y(NY, i) + 5.5, class: 'middle', style: `${letter};fill-opacity:${i < at || i < at + n ? 1 : 0.6}` }, c === ' ' ? '·' : c));
    g.add('rect', { x: X(ring) - 11.5, y: Y(OY, ring) - 14, width: 23, height: 28, rx: 9, class: 'e heavy' });
    done.slice(-5).forEach((d, k) => {
      const y = LY + k * 19, cut = done.length > 5 && k === 0;
      g.add('text', { x: LEFT, y, class: cut ? '' : d.text ? 'd' : 'a', style: cut ? null : 'font-weight:600' }, cut ? `${done.length - 4} before` : d.text ? `add "${d.text.length > 12 ? `${d.text.slice(0, 11)}…` : d.text}"` : `copy ${d.size} from place ${d.from}`);
      if (!cut) g.add('text', { x: W - LEFT, y, class: 'end' }, `${bytes(d).length} bytes`);
    });
    if (!done.length) g.add('text', { x: LEFT, y: LY }, 'no instruction yet');
  });
  const move = (v) => { ring = limit(Math.round(v), 0, OLD.length - 1); };
  stage.handle({
    at: () => [X(ring), Y(OY, ring)], to: (x, y) => move(limit(Math.round((x - LEFT) / CELL - 0.5), 0, PER - 1) + PER * limit(Math.round((y - OY) / ROW), 0, 1)),
    axes: [{ label: 'The place in the old text', min: 0, max: OLD.length - 1, step: 1, get: () => ring, set: move, say: (v) => `${v}, ${finished() ? 0 : fits(v, built())} letters fit` }],
  });
  stage.numbers(() => `${finished() ? 'finished' : `[a:fits: ${fits(ring, built())}]`} | instructions: **${total()} bytes** | the text: ${text().length} bytes`);
  const copy = () => { const n = finished() ? 0 : fits(ring, built()); if (n) done = [...done, { from: ring, size: n }]; };
  const type = () => { if (finished()) return; const c = text()[built()], last = done.at(-1); done = last?.text ? [...done.slice(0, -1), { text: last.text + c }] : [...done, { text: c }]; };
  const back = () => { const last = done.at(-1); if (last) done = last.text?.length > 1 ? [...done.slice(0, -1), { text: last.text.slice(0, -1) }] : done.slice(0, -1); };
  stage.buttons([['Copy', copy], ['Add 1 letter', type], ['Back', back]]);
  stage.choice({ label: 'The new text', options: ['Swapped', 'Repeated'], get: () => which, set: (v) => { if (v !== which) { which = v; done = []; } } });
  const set = (w, list, r) => () => { [which, done, ring] = [w, list, r]; stage.update(); };
  const SWAP = [{ from: 15, size: 14 }, { from: 0, size: 15 }, { text: 'run' }], AGAIN = [{ from: 15, size: 14 }, { from: 15, size: 14 }, { from: 15, size: 4 }];
  const pull = (film, to) => film.move([X(ring), Y(OY, ring)], [X(to), Y(OY, to)], 1);
  return {
    checks: { piece: () => which === 0 && !!done[0] && done[0].size === 14, whole: () => which === 0 && finished() && total() <= 11, again: () => which === 1 && finished() && total() <= 11 },
    solve: { piece: set(0, SWAP.slice(0, 1), 15), whole: set(0, SWAP, 0), again: set(1, AGAIN, 15) },
    film: {
      piece: async (film) => { await pull(film, 15); await film.press('Copy', 0.5); },
      whole: async (film) => { await pull(film, 0); await film.press('Copy', 0.5); for (let k = 0; k < 3; k++) await film.press('Add 1 letter', 0.15); await film.wait(0.5); },
      again: async (film) => { await film.press('Repeated', 0.4); await pull(film, 15); for (let k = 0; k < 3; k++) await film.press('Copy', 0.4); await film.wait(0.5); },
    },
  };
});
