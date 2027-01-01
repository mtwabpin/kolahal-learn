// What comes in on a connection, one box for each byte: an answer and then the next one. A finger pulls where the first answer ends, and below is what the browser makes of it.
visual('computers-http-length', (stage) => {
  // ↵ stands for the two bytes that end a line (CR and LF), é takes two bytes as well. Each is one sign in a box of two.
  const BODY = 'Café is open', NEXT = ['HTTP/1.1 200 OK↵', 'Content-Length: 12↵', '↵', 'Tea is ready'], ACROSS = 24, C = 14;
  const bytes = (t) => [...t].flatMap((ch) => ('é↵'.includes(ch) ? [{ ch, half: 0 }, { ch, half: 1 }] : [{ ch }]));
  let length = 12, two = true;
  const stream = () => [...bytes(BODY), ...(two ? bytes(NEXT.join('')) : [])], whole = bytes(BODY).length;
  /** The letters that a row of bytes makes. Half of an é is no letter. */
  function read(list) {
    let t = '';
    list.forEach((b, i) => { if (b.half === undefined) t += b.ch; else if (b.half === 0) t += list[i + 1]?.half === 1 ? b.ch : '�'; else if (list[i - 1]?.half !== 0) t += '�'; });
    return t;
  }
  const waits = () => length > stream().length, first = () => read(stream().slice(0, length)), rest = () => read(stream().slice(length)), nextGood = () => rest().startsWith('HTTP/1.1 ');

  const W = 360, H = 326, L = 12, X = (i) => L + i * C, HEAD = ['HTTP/1.1 200 OK↵', `Content-Length: `, '↵'], ROW = 20, TOP = 46, BODYY = TOP + 3 * ROW + 31;
  const svg = stage.svg(W, H, 'The bytes of two answers in a row, a cut that ends the first one, and two windows with what the browser shows');
  svg.add('text', { x: L, y: 15, class: 'a strong' }, 'asked:');
  svg.add('text', { x: L + 52, y: 15, style: 'font-family:var(--mono);fill:var(--text)' }, 'GET /today   Host: example.org');
  svg.add('text', { x: L, y: 38, class: 'b strong' }, 'what comes in, byte by byte:');
  const shapes = svg.group(), pages = svg.group();
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' }), cut = svg.add('path', { class: 'e heavy' });
  svg.root.append(grip);
  const letter = (x, y, t, c = '') => shapes.add('text', { x, y: y + 14, class: 'middle', style: `font-family:var(--mono);stroke:none;fill:${c || 'var(--text)'}` }, t);
  function draw() {
    shapes.clear(); pages.clear();
    const line = (t, y, x = 0) => [...t].forEach((ch, i) => { shapes.add('rect', { x: X(x + i) + 0.5, y, width: C - 1, height: ROW - 2, rx: 2, class: 'b area plain' }); letter(X(x + i + 0.5), y, ch); });
    line(HEAD[0], TOP); line(`${HEAD[1]}${length}↵`, TOP + ROW); line(HEAD[2], TOP + 2 * ROW);
    shapes.add('rect', { x: X(16), y: TOP + ROW - 1, width: String(length).length * C, height: ROW, rx: 3, class: 'e bold' });
    shapes.add('text', { x: X(1) + 8, y: TOP + 2 * ROW + 14 }, 'an empty line: here the head ends');
    const all = stream(), inside = (i) => i < length;
    all.forEach((b, i) => {
      const x = X(i % ACROSS), y = BODYY + Math.floor(i / ACROSS) * ROW, c = inside(i) ? 'd' : 'f';
      // The two bytes of é or ↵ are one box with the sign in its middle.
      shapes.add('rect', { x: x + (b.half === 1 ? -0.5 : 0.5), y, width: C - (b.half === undefined ? 1 : 0.5), height: ROW - 2, rx: b.half === undefined ? 2 : 0, class: `${c} area plain`, style: inside(i) ? 'fill-opacity:.4' : '' });
      if (b.half === 0) shapes.add('path', { d: `M${x + C} ${y + ROW - 4}v2`, class: 'f' });
      if (b.half !== 1) letter(x + (b.half === 0 ? C : C / 2), y, b.ch);
    });
    // Bytes that were announced and haven't come.
    for (let i = all.length; i < length; i++) shapes.add('rect', { x: X(i) + 1.5, y: BODYY + 1, width: C - 3, height: ROW - 4, rx: 2, class: 'c dashed', style: 'stroke-dasharray:2 3' });
    svg.set(cut, { d: `M${X(length)} ${BODYY - 5}V${BODYY + ROW + 2}` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(length), cy: BODYY - 12 });
    const box = (x, c, name, rows) => {
      pages.add('rect', { x, y: 232, width: 164, height: 86, rx: 10, class: `${c} bold`, style: 'fill:var(--card)' });
      pages.add('path', { d: `M${x} 256h164`, class: c });
      pages.add('text', { x: x + 10, y: 249, class: c === 'f' ? '' : c }, name);
      rows.forEach((t, k) => pages.add('text', { x: x + 82, y: (rows.length > 1 ? 280 : 292) + k * 22, class: k || rows.length === 1 && c !== 'c' ? 'middle strong' : 'middle', style: k || c === 'd' ? '' : 'fill:var(--text)' }, t));
    };
    const clean = (t) => (t.length > 15 ? `${t.slice(0, 14)}…` : t).replace(/↵/g, ' ');
    if (waits()) box(10, 'c', 'first answer', [`waits for ${length - all.length} more`, clean(first())]);
    else if (length === whole) box(10, 'd', 'first answer', [clean(first())]);
    else box(10, 'c', 'first answer', [length < whole ? 'cut short' : 'too much in it', length ? clean(first()) : 'empty']);
    if (!rest()) box(186, 'f', 'next answer', ['nothing sent yet']);
    else if (nextGood()) box(186, 'd', 'next answer', ['Tea is ready']);
    else box(186, 'c', 'next answer', ['it begins with', clean(rest()).slice(0, 12)]);
  }
  stage.drawn(draw);
  const set = (v) => { length = limit(Math.round(v), 0, ACROSS); };
  stage.handle({ at: () => [X(length), BODYY - 12], way: 'sideways', to: (x) => set((x - L) / C), axes: [{ label: 'Content-Length', min: 0, max: ACROSS, step: 1, get: () => length, set, say: () => `${length} bytes: ${first()}` }] });
  stage.numbers(() => `Content-Length: [e:${length}] | really sent: ${whole} bytes, ${[...BODY].length} characters`);
  stage.choice({ label: 'What is on the line', options: ['Two answers', 'One answer'], get: () => Number(!two), set: (i) => { two = i === 0; } });
  const put = (n, t) => () => { length = n; two = t; stage.update(); };
  return {
    checks: { whole: () => !stage.held && two && length === whole, long: () => !stage.held && two && length >= whole + 3, wait: () => !stage.held && !two && length > whole },
    solve: { whole: put(13, true), long: put(18, true), wait: put(18, false) },
  };
});
