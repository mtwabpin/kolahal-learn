// Strong and weak syllables: each one is a block to raise or to lower. In a word of two it changes the meaning, in a line it makes the beat.
visual('people-poems-beat', (stage) => {
  const SETS = [
    { parts: ['pre', 'sent'], words: ['present'] }, { parts: ['re', 'cord'], words: ['record'] },
    { parts: ['Ty', 'ger', 'Ty', 'ger', 'burn', 'ing', 'bright'], words: ['Tyger', 'Tyger,', 'burning', 'bright'], strong: [1, 0, 1, 0, 1, 0, 1], of: [0, 0, 1, 1, 2, 2, 3] },
  ];
  let which = 0;
  const up = SETS.map((s) => s.parts.map(() => 0)), two = (i) => i < 2, UP = 36;
  /** Where a block rests when it is weak. */
  const place = (s, i) => (two(s) ? [[110, 258], [250, 258]][i] : i < 4 ? [46 + i * 89, 92] : [90 + (i - 4) * 89, 242]), size = (s) => (two(s) ? 126 : 84);
  const sure = (w) => SETS[2].of.every((o, i) => o !== w || up[2][i] === SETS[2].strong[i]), beat = () => [0, 1, 2, 3].every(sure);
  const svg = stage.svg(360, 312, 'Syllables as blocks, each of them high for strong or low for weak');
  const scene = svg.group(), blocks = svg.group();
  const PICTURES = [[
    [(g) => { // a present
      g.add('rect', { x: 142, y: 52, width: 76, height: 58, rx: 4, class: 'a area bold' });
      g.add('rect', { x: 136, y: 38, width: 88, height: 18, rx: 4, class: 'a solid', style: 'stroke:var(--card)' });
      g.add('path', { d: 'M180 38V110', class: 'b', style: 'stroke-width:9' });
      g.add('path', { d: 'M180 37Q150 36 152 22Q160 10 180 37Q200 10 208 22Q210 36 180 37', class: 'b heavy' });
    }, 'a PRE-sent: a gift'], [(g) => { // to present
      person(g, 120, 34);
      g.add('path', { d: 'M124 62L176 54', class: 'e', style: 'stroke-width:7' });
      g.add('rect', { x: 182, y: 12, width: 92, height: 68, rx: 5, class: 'a area bold' });
      g.add('path', { d: 'M196 66V46M216 66V30M236 66V52M256 66V22', class: 'b', style: 'stroke-width:9' });
      g.add('path', { d: 'M228 80V112M206 112L228 84L250 112', class: 'f bold' });
    }, 'to pre-SENT: to show to others'],
  ], [[(g) => { // a record
      g.add('circle', { cx: 180, cy: 60, r: 52, class: 'f solid', style: 'stroke:var(--card)' });
      for (const r of [26, 35, 44]) g.add('circle', { cx: 180, cy: 60, r, style: 'stroke:var(--card)' });
      g.add('circle', { cx: 180, cy: 60, r: 17, class: 'b solid', style: 'stroke:var(--card)' });
      g.add('circle', { cx: 180, cy: 60, r: 3, style: 'fill:var(--card);stroke:none' });
    }, 'a RE-cord: a disc with music'], [(g) => { // to record
      person(g, 118, 34);
      g.add('rect', { x: 196, y: 16, width: 30, height: 52, rx: 15, class: 'a solid', style: 'stroke:var(--card)' });
      g.add('path', { d: 'M188 48Q188 80 211 80Q234 80 234 48M211 80V108M192 108H230', class: 'a heavy' });
      g.add('path', { d: 'M146 34q7 9 0 18M158 27q12 16 0 32M170 21q17 22 0 44', class: 'e bold' });
    }, 'to re-CORD: to keep a sound'],
  ]];
  function person(g, x, y) {
    g.add('path', { d: `M${x - 22} 112Q${x - 22} ${y + 20} ${x} ${y + 20}Q${x + 22} ${y + 20} ${x + 22} 112Z`, class: 'e solid', style: 'stroke:var(--card)' });
    g.add('circle', { cx: x, cy: y, r: 15, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
    g.add('path', { d: `M${x + 7} ${y + 5}h7`, style: 'stroke:var(--text);stroke-width:2' });
    g.add('circle', { cx: x + 7, cy: y - 3, r: 2, style: 'fill:var(--text);stroke:none' });
  }
  stage.drawn(() => {
    scene.clear();
    blocks.clear();
    const s = SETS[which];
    if (two(which)) {
      const [a, b] = up[which], k = a === b ? null : a ? 0 : 1;
      if (k === null) scene.add('text', { x: 180, y: 66, class: 'f strong middle' }, a ? 'In speech, one part is stronger.' : `${s.words[0]}: which part is strong?`);
      else { PICTURES[which][k][0](scene); scene.add('text', { x: 180, y: 140, class: 'd strong middle' }, PICTURES[which][k][1]); }
    } else {
      s.words.forEach((w, i) => scene.add('text', { x: [90, 268, 134, 268][i], y: i < 2 ? 142 : 292, class: `${sure(i) ? 'd' : 'c'} strong middle` }, w));
    }
    s.parts.forEach((p, i) => {
      const [x, y] = place(which, i), on = up[which][i], w = size(which) - 8, h = on ? 50 : 34;
      blocks.add('path', { d: `M${x - w / 2} ${y + 23}h${w}`, class: 'grid' });
      blocks.add('rect', { x: x - w / 2, y: y - on * UP - h / 2, width: w, height: h, rx: 12, class: on ? 'e solid plain' : 'f area' });
      blocks.add('text', { x, y: y - on * UP + 6, class: 'middle', style: `stroke:none;font-size:${on ? 21 : 16}px;font-weight:${on ? 700 : 500};fill:var(--${on ? 'on-accent' : 'text'})` }, p);
    });
  });
  stage.choice({ label: 'What is spoken', options: ['present', 'record', 'A line'], get: () => which, set: (v) => { which = v; } });
  SETS.forEach((s, k) => s.parts.forEach((p, i) => {
    const [x, y] = place(k, i), word = SETS[k].words[(s.of ?? [0, 0])[i]].replace(',', '');
    const handle = stage.handle({ at: () => [x, y - up[k][i] * UP], way: 'upright', to: (_, v) => { up[k][i] = v < y - UP / 2 ? 1 : 0; }, axes: [{ label: `"${p}" in "${word}"`, min: 0, max: 1, step: 1, get: () => up[k][i], set: (v) => { up[k][i] = v; }, say: (v) => (v ? 'strong' : 'weak') }] });
    const { box } = stage.parts.at(-1);
    Object.assign(box.style, { width: `${size(k) / 3.6}%`, height: `${58 / 3.12}%`, margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px' });
    // A tap does the same as a pull.
    let from = null;
    box.addEventListener('pointerdown', (e) => { from = [e.clientX, e.clientY, up[k][i]]; });
    box.addEventListener('pointerup', (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 8) { up[k][i] = 1 - from[2]; stage.update(); } from = null; });
    const show = () => handle.show(which === k);
    stage.again.push(show);
    show();
  }));
  const is = (k, a, b) => () => !stage.held && which === k && up[k][0] === a && up[k][1] === b, set = (k, ...v) => () => { which = k; up[k] = v; stage.update(); };
  return {
    checks: { gift: is(0, 1, 0), record: is(1, 0, 1), line: () => !stage.held && which === 2 && beat() },
    solve: { gift: set(0, 1, 0), record: set(1, 0, 1), line: set(2, ...SETS[2].strong) },
  };
});
