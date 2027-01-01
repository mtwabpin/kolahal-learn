// A packet on a tunnel: a letter with a cover around it, drawn to scale from left to right, and a line that lets through 1500 bytes. A finger pulls the letter longer or shorter.
visual('computers-tunnel-letter', (stage) => {
  // What a tunnel puts around a letter, in bytes: addresses 20, port and lengths 8, its own number 16 before it, and a check of 16 behind it.
  const FRONT = 20 + 8 + 16, BACK = 16, MOST = 1500, SHORT = 1300;
  let size = 1380, tunnels = 0;
  const total = () => size + tunnels * (FRONT + BACK), fits = () => total() <= MOST, longest = () => MOST - tunnels * (FRONT + BACK);

  const W = 360, H = 226, GATE = 262, UNIT = 0.7, LEFT = 12, IN = [104, 166], CALM = 'stroke:none;fill:var(--text)';
  const TO = ['to news.example', 'to the tunnel\'s end', 'to the outer tunnel\'s end'];
  const right = () => GATE + (total() - MOST) * UNIT - tunnels * BACK * UNIT;
  const svg = stage.svg(W, H, 'A letter with covers around it, and a gate that is 1500 bytes wide');
  const g = svg.group();
  function draw() {
    g.clear();
    const ok = fits(), c = ok ? 'd' : 'c', x2 = right();
    g.add('rect', { x: GATE, y: 26, width: W - GATE, height: 178, class: 'c area plain', style: 'fill-opacity:.1' });
    for (let k = tunnels; k >= 0; k--) {
      const x = LEFT + (tunnels - k) * FRONT * UNIT, end = x2 + k * BACK * UNIT, y = IN[0] - k * 30, foot = IN[1] + k * 10, color = ['a', 'b', 'e'][k];
      g.add('rect', { x, y, width: end - x, height: foot - y, rx: 7, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x, y, width: end - x, height: foot - y, rx: 7, class: `${color} area bold`, style: 'fill-opacity:.22' });
      g.add('text', { x: x + 10, y: y + 20, style: `${CALM};font-weight:600` }, TO[k]);
    }
    // The letter's text, with a mark where a long piece of it is left out.
    const x = LEFT + tunnels * FRONT * UNIT + 10, cut = x + 24;
    for (const y of [138, 150]) g.add('line', { x1: x, x2: x2 - 26, y1: y, y2: y, class: 'a', style: 'stroke-opacity:.7' });
    g.add('path', { d: `M${cut} 160l8 -32h8l-8 32Z`, style: 'fill:var(--card);stroke:none' });
    g.add('path', { d: `M${cut} 160l8 -32M${cut + 8} 160l8 -32`, class: 'a' });
    g.add('line', { x1: GATE, x2: GATE, y1: 26, y2: 204, class: `${c} heavy` });
    g.add('text', { x: GATE, y: 17, class: `middle strong ${c}` }, `${MOST} at most`);
    g.add('text', { x: GATE - 6, y: 221, class: `end strong ${c}` }, ok ? (total() === MOST ? 'goes through, and is full' : 'goes through') : `${total() - MOST} bytes too long`);
    g.add('circle', { cx: x2, cy: 144, r: 14, class: 'e halo' });
    g.add('circle', { cx: x2, cy: 144, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  const pull = (v) => { size = limit(snap(v, 20), SHORT, MOST); };
  stage.handle({ at: () => [right(), 144], to: (x) => pull((x - GATE) / UNIT + MOST - tunnels * FRONT), way: 'sideways', axes: [{ label: 'Length of the letter', min: SHORT, max: MOST, step: 20, get: () => size, set: pull, say: (v) => `${v} bytes` }] });
  stage.choice({ label: 'Tunnels', options: ['No tunnel', 'One', 'One inside another'], get: () => tunnels, set: (i) => { tunnels = i; } });
  stage.numbers(() => `[a:letter] ${size}${tunnels ? ` + [b:cover] ${FRONT + BACK}` : ''}${tunnels > 1 ? ` + [e:cover] ${FRONT + BACK}` : ''}${tunnels ? ` = ${total()}` : ''} bytes`);
  const full = (n) => () => !stage.held && tunnels === n && size === longest(), put = (n) => () => { tunnels = n; size = longest(); stage.update(); };
  return { checks: { none: full(0), one: full(1), two: full(2) }, solve: { none: put(0), one: put(1), two: put(2) } };
});
