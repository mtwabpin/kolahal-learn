// Text is numbers too: a sign is pulled open, first to its numbers in Unicode, then to the bytes of UTF-8. One of the signs turns out to be three.
visual('programming-number-signs', (stage) => {
  const W = 360, H = 306, CX = 180, STOPS = [102, 186, 290], INK = 'stroke:none;fill:var(--text)', MONO = `font-family:var(--mono);font-variant-ligatures:none;white-space:pre;${INK}`;
  const WOMAN = '\u{1F469}', JOINER = '\u200D', LAPTOP = '\u{1F4BB}', SIGNS = ['A', 'é', '€', WOMAN + JOINER + LAPTOP];
  const HUES = ['a', 'f', 'b'];
  let which = 0, open = 0, joined = true, shown = 0; // open: 0 the sign, 1 its numbers, 2 their bytes too. shown goes after it
  const text = () => (which === 3 && !joined ? WOMAN + LAPTOP : SIGNS[which]), points = (s = text()) => [...s];
  const bytes = (s) => [...new TextEncoder().encode(s)], hex = (v, n = 2) => v.toString(16).toUpperCase().padStart(n, '0');
  /** How many signs are meant: the browser knows the rules for what belongs together. A font without a picture for them shows more. */
  const seen = (s) => (Intl.Segmenter ? [...new Intl.Segmenter('en').segment(s)].length : which === 3 && !joined ? 2 : 1);
  /** How many of the first bits of a byte only say what kind of byte it is. */
  const mark = (b) => (b < 0x80 ? 1 : b < 0xc0 ? 2 : b < 0xe0 ? 3 : b < 0xf0 ? 4 : 5);
  const svg = stage.svg(W, H, 'A sign on a screen. Under it, when it is pulled open, its numbers and its bytes');
  const g = svg.group(), write = (x, y, s, c = '', style = null, to = g) => to.add('text', { x, y, class: c, style }, s);
  let motion = null;
  function draw() {
    if (stage.calm) shown = open; else if (Math.abs(shown - open) > 0.001) motion?.go();
    g.clear();
    const list = points(), all = bytes(text()), few = all.length < 4;
    write(6, 16, 'On the screen');
    write(CX, 74, text(), 'middle', `${INK};font-size:56px`);
    const y = STOPS[0] + (shown < 1 ? shown * (STOPS[1] - STOPS[0]) : (STOPS[1] - STOPS[0]) + (shown - 1) * (STOPS[2] - STOPS[1]));
    const layer = (k) => g.group({ style: `opacity:${round(limit((shown - k) * 3 - 1.6, 0, 1), 2)}` });
    const wide = list.length > 1 ? 112 : 128, left = CX - wide * list.length / 2;
    if (shown > 0.5) {
      const a = layer(0);
      write(6, 106, 'Its number in Unicode'.replace('number', list.length > 1 ? 'numbers' : 'number'), '', null, a);
      list.forEach((p, i) => {
        const x = left + i * wide;
        a.add('rect', { x: x + 3, y: 114, width: wide - 6, height: 52, rx: 9, class: `${list.length === 2 ? HUES[i * 2] : HUES[i]} ${p === JOINER ? 'dashed bold' : 'area bold'}` });
        write(x + wide / 2, 136, p === JOINER ? 'joiner' : p, 'middle', `${INK};font-size:${p === JOINER ? 15 : 20}px`, a);
        write(x + wide / 2, 158, `U+${hex(p.codePointAt(0), 4)}`, 'middle', `${MONO};font-size:15px`, a);
      });
    }
    if (shown > 1.5) {
      const b = layer(1), w = few ? 104 : Math.min(32, 348 / all.length), first = CX - w * all.length / 2;
      write(6, 202, all.length > 1 ? 'Its bytes in UTF-8' : 'Its byte in UTF-8', '', null, b);
      let k = 0;
      list.forEach((p, i) => {
        const own = bytes(p), hue = list.length === 2 ? HUES[i * 2] : HUES[i];
        own.forEach((v) => {
          const x = first + k++ * w, mid = x + w / 2;
          b.add('rect', { x: x + 1.5, y: 212, width: w - 3, height: few ? 56 : 36, rx: 7, class: `${hue} area ${p === JOINER ? 'dashed' : 'bold'}` });
          write(mid, few ? 234 : 235, hex(v), 'middle', `${MONO};font-size:${few ? 19 : 15}px;font-weight:600`, b);
          if (!few) return;
          const bits = v.toString(2).padStart(8, '0'), t = write(mid, 257, '', 'middle', `${MONO};font-size:15px`, b);
          // What is a mark of UTF-8 is in another color than what belongs to the number.
          for (const [s, color] of [[bits.slice(0, mark(v)), '--bad'], [bits.slice(mark(v)), '--text']]) {
            const part = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
            part.style.fill = `var(${color})`;
            part.textContent = s;
            t.append(part);
          }
        });
      });
    }
    g.add('path', { d: `M${CX - 60} ${y}H${CX + 60}`, class: 'e bold' });
    g.add('circle', { cx: CX, cy: y, r: 14, class: 'e halo' });
    g.add('circle', { cx: CX, cy: y, r: 8, class: 'e grip' });
    if (shown < 0.3) write(CX + 74, y + 5, 'pull it down');
  }
  motion = stage.motion((s) => {
    shown += (open - shown) * (1 - Math.exp(-s * 9));
    if (Math.abs(shown - open) < 0.004) { shown = open; motion.rest(); }
    draw();
  }, { go: false, held: false });
  stage.drawn(draw);
  const set = (v) => { open = limit(Math.round(v), 0, 2); };
  stage.handle({
    at: () => [CX, STOPS[open]], way: 'upright', to: (x, y) => { open = y < (STOPS[0] + STOPS[1]) / 2 ? 0 : y < (STOPS[1] + STOPS[2]) / 2 ? 1 : 2; },
    axes: [{ label: 'How far it is open', min: 0, max: 2, step: 1, get: () => open, set, say: (v) => ['the sign', 'its numbers', 'its bytes'][v] }],
  });
  stage.numbers(() => `signs: **${seen(text())}** | numbers: **${open ? points().length : '?'}** | bytes: **${open > 1 ? bytes(text()).length : '?'}**`);
  stage.choice({ label: 'Sign', options: SIGNS, get: () => which, set: (i) => { if (i !== which) open = 0; which = i; joined = true; } });
  stage.parts.at(-1).all[3].setAttribute('aria-label', 'A woman with a laptop');
  const take = stage.buttons([[() => (joined ? 'Take the joiner out' : 'Put the joiner back'), () => { joined = !joined; }]]);
  const show = () => take.show(which === 3 && open > 0);
  stage.again.push(show);
  show();
  const go = (w, o, j = true) => () => { [which, open, joined] = [w, o, j]; stage.update(); };
  return {
    checks: { two: () => which === 1 && open === 2, several: () => which === 3 && joined && open === 2, apart: () => which === 3 && !joined },
    solve: { two: go(1, 2), several: go(3, 2), apart: go(3, 2, false) },
    film: {
      several: async (film) => { await film.press('A woman with a laptop', 0.6); await film.set(0, 1); await film.wait(0.4); await film.set(0, 2); },
      apart: async (film) => { await film.press('Take the joiner out', 1.2); },
    },
  };
});
