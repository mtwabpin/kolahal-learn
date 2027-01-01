// A plant that writes itself. At the left one line with two branches: the rule. At the right the plant, in which every line has been replaced by that picture, again and again.
visual('programming-world-plant', (stage) => {
  const W = 360, H = 306, PIECE = 62, BX = 70, BY = 262, LEFT = 146, MOST = 5, FAR = 80;
  let turn = [24, -24], rounds = 1; // degrees to the left
  /** The word after n rounds: every F is replaced at the same time. */
  const word = (n) => { let w = 'F'; for (let i = 0; i < n; i++) w = w.replaceAll('F', 'F[+F]F[−F][F]'); return w; };
  const WORDS = Array.from({ length: MOST + 1 }, (_, n) => word(n));
  /** Goes along the word with a pen, as a turtle: F draws, + and − turn, [ remembers the place and ] goes back to it. Gives a path for each depth of brackets, and the corners. */
  function grow(n, [plus, minus] = turn) {
    const paths = [], box = [0, 0, 0, 0], stack = [], rad = Math.PI / 180;
    let x = 0, y = 0, a = 0, depth = 0, last = null;
    for (const c of WORDS[n]) {
      if (c === 'F') {
        if (last !== depth) { paths[depth] = `${paths[depth] ?? ''}M${round(x, 2)} ${round(y, 2)}`; last = depth; }
        x -= Math.sin(a); y -= Math.cos(a);
        paths[depth] += `L${round(x, 2)} ${round(y, 2)}`;
        box[0] = Math.min(box[0], x); box[1] = Math.min(box[1], y); box[2] = Math.max(box[2], x); box[3] = Math.max(box[3], y);
      } else if (c === '+') a += plus * rad;
      else if (c === '−') a += minus * rad;
      else if (c === '[') { stack.push([x, y, a]); depth++; last = null; } else { [x, y, a] = stack.pop(); depth--; last = null; }
    }
    return { paths, box };
  }
  const svg = stage.svg(W, H, 'At the left a line with two branches, at the right the plant that grows from it, and below the word that draws it');
  svg.add('path', { d: `M${LEFT} ${BY}H${W - 6}`, class: 'axis' });
  const plant = svg.group(), lines = Array.from({ length: MOST + 1 }, () => plant.add('path', { style: 'fill:none' }));
  svg.add('text', { x: 2, y: 16, class: 'strong' }, 'The rule');
  svg.add('path', { d: `M${BX} ${BY}V${BY - 3 * PIECE}`, class: 'b heavy' });
  for (const k of [0, 1, 2, 3]) svg.add('circle', { cx: BX, cy: BY - k * PIECE, r: 3.5, class: 'b solid plain' });
  const twigs = [0, 1].map((i) => ({ line: svg.add('path', { class: `${i ? 'a' : 'd'} heavy` }), halo: svg.add('circle', { r: 14, class: `${i ? 'a' : 'd'} halo`, style: 'fill:none' }), grip: svg.add('circle', { r: 9, class: `${i ? 'a' : 'd'} grip` }), name: svg.add('text', { class: `${i ? 'a' : 'd'} strong middle`, style: 'font-size:20px' }, i ? '−' : '+') }));
  const text = svg.add('text', { x: W / 2, y: 291, class: 'middle', style: 'font-family:var(--mono);font-size:13px;fill:var(--text)' });
  const tip = (i) => { const a = turn[i] * Math.PI / 180; return [BX - PIECE * Math.sin(a), BY - (i + 1) * PIECE - PIECE * Math.cos(a)]; };
  function draw() {
    const { paths, box } = grow(rounds), wide = box[2] - box[0], k = Math.min(196 / Math.max(wide, 1), 242 / (box[3] - box[1])), mid = LEFT + (W - 6 - LEFT) / 2;
    plant.root.setAttribute('transform', `translate(${round(mid - k * (box[0] + box[2]) / 2, 2)} ${BY - k * box[3]}) scale(${k})`);
    lines.forEach((p, i) => svg.set(p, { d: paths[i] ?? 'M0 0', class: i < Math.max(1, rounds - 2) ? 'b' : 'd', style: `fill:none;stroke-width:${round([3.6, 2.6, 2, 1.5, 1.2, 1][i] * (rounds > 3 ? 0.8 : 1) / k, 4)}` }));
    twigs.forEach((t, i) => {
      const [x, y] = tip(i);
      svg.set(t.line, { d: `M${BX} ${BY - (i + 1) * PIECE}L${x} ${y}` });
      svg.set(t.halo, { cx: x, cy: y }); svg.set(t.grip, { cx: x, cy: y });
      svg.set(t.name, { x, y: y - 18 });
    });
    svg.set(text, {}, `F → ${WORDS[rounds].slice(0, 32)}${WORDS[rounds].length > 32 ? '…' : ''}`);
  }
  stage.drawn(draw);
  const set = (i, v) => { turn[i] = limit(snap(v, 2), -FAR, FAR); };
  for (const i of [0, 1]) stage.handle({
    at: () => tip(i), to: (x, y) => set(i, Math.atan2(BX - x, Math.max(1, BY - (i + 1) * PIECE - y)) * 180 / Math.PI),
    axes: [{ label: i ? 'Upper branch, angle to the left' : 'Lower branch, angle to the left', min: -FAR, max: FAR, step: 2, get: () => turn[i], set: (v) => set(i, v), say: (v) => `${say(v)}°` }],
  });
  stage.numbers(() => `round ${rounds} | ${say(5 ** rounds)} lines | ${WORDS[rounds].length} signs`);
  stage.stepper({ label: 'Rounds of writing', color: 'd', min: 1, max: MOST, get: () => rounds, set: (v) => { rounds = v; } });
  const go = (n, a, b) => () => { rounds = n; turn = [a, b]; stage.update(); };
  return {
    checks: {
      grow: () => rounds >= 4,
      slim: () => !stage.held && rounds >= 4 && turn[0] >= 4 && turn[0] <= 16 && turn[1] <= -4 && turn[1] >= -16,
      wind: () => !stage.held && rounds >= 4 && turn.every((v) => v <= -10),
    },
    solve: { grow: go(4, 24, -24), slim: go(4, 12, -12), wind: go(4, -20, -34) },
    test: { WORDS, grow },
  };
});
