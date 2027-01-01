// A survey with a wheel: each person turns it unseen, and it says whether to answer truly or what to say. A finger pulls the edge of the fields that say what. So no single answer means much, and the share of all can still be worked back.
visual('computers-hiding-wheel', (stage) => {
  let seed = 7;
  const chance = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const TRUE = 0.3, MOST = 0.8;
  /** [n] people, of whom exactly 30% have done it. Each has a turn of the wheel of its own, which stays the same while its fields are pulled. */
  function crowd(n) {
    const has = Array.from({ length: n }, (_, i) => i < n * TRUE);
    for (let i = n - 1; i > 0; i--) { const k = Math.floor(chance() * (i + 1)); [has[i], has[k]] = [has[k], has[i]]; }
    return has.map((h) => ({ has: h, turn: chance(), says: chance() < 0.5 }));
  }
  const CROWDS = [crowd(100), crowd(10000)];
  let part = 0, size = 0, known = '', now = null; // part: how much of the wheel says what to answer
  function work() {
    const key = `${part}/${size}`;
    if (key === known) return now;
    known = key;
    const all = CROWDS[size], yes = all.map((p) => (p.turn < part ? p.says : p.has)), n = yes.filter(Boolean).length, truly = all.filter((p, i) => yes[i] && p.has).length;
    now = { yes, share: n / all.length, truly: truly / n, back: limit((n / all.length - part / 2) / (1 - part), 0, 1) };
    return now;
  }
  const SIDE = 190, AT = [8, 24], CX = 288, CY = 98, R = 56, BAR = 240, FROM = 110, W = 192;
  const svg = stage.svg(360, 318, 'A square of people who said yes or no, the wheel that each of them turned, and three bars: said yes, worked back, and the truth');
  svg.add('text', { x: AT[0], y: 14 }, 'What they say: filled is yes');
  svg.add('rect', { x: AT[0], y: AT[1], width: SIDE, height: SIDE, class: 'f area plain', style: 'fill-opacity:.14' });
  const people = svg.add('path', { class: 'a solid plain' }), shapes = svg.group();
  const rim = (v, r = R) => { const a = v * TAU - TAU / 4; return [CX + r * Math.cos(a), CY + r * Math.sin(a)]; };
  const slice = (a, b, c) => { if (b - a < 0.002) return; const p = (v) => rim(v).map((x) => round(x, 2)).join(' '); shapes.add('path', { d: b - a > 0.998 ? `M${p(0)}A${R} ${R} 0 1 1 ${p(0.5)}A${R} ${R} 0 1 1 ${p(0)}Z` : `M${CX} ${CY}L${p(a)}A${R} ${R} 0 ${b - a > 0.5 ? 1 : 0} 1 ${p(b)}Z`, class: `${c} area` }); };
  stage.drawn(() => {
    const { yes, share, back } = work(), n = size ? 100 : 10, cell = SIDE / n, gap = size ? 0 : 2;
    svg.set(people, { d: yes.map((y, i) => (y ? `M${round(AT[0] + (i % n) * cell + gap / 2, 1)} ${round(AT[1] + Math.floor(i / n) * cell + gap / 2, 1)}h${cell - gap}v${cell - gap}h${gap - cell}z` : '')).join('') });
    shapes.clear();
    slice(0, part / 2, 'a');
    slice(part / 2, part, 'f');
    slice(part, 1, 'd');
    const name = (v, text, wide) => { if (wide < 0.13) return; const [x, y] = rim(v, R * 0.6); shapes.add('text', { x, y: y + 4.5, class: 'middle', style: 'fill:var(--text);stroke:none;font-weight:600' }, text); };
    name(part / 4, 'yes', part / 2);
    name(part * 0.75, 'no', part / 2);
    name((1 + part) / 2, 'truth', 1 - part);
    const [x, y] = rim(part, R + 14), [x0, y0] = rim(part);
    shapes.add('line', { x1: x0, y1: y0, x2: x, y2: y, class: 'e heavy' });
    shapes.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    shapes.add('text', { x: CX, y: 200, class: 'middle e', style: 'font-weight:600' }, `${Math.round(part * 100)}% by the wheel`);
    [['say yes', share, 'a'], ['worked back', back, 'b'], ['the truth', TRUE, 'd']].forEach(([label, v, c], i) => {
      const top = BAR + i * 26;
      shapes.add('text', { x: 8, y: top + 13, class: c, style: 'font-weight:600' }, label);
      shapes.add('rect', { x: FROM, y: top, width: W, height: 16, rx: 4, class: 'f area plain', style: 'fill-opacity:.14' });
      shapes.add('rect', { x: FROM, y: top, width: Math.max(1, v * W), height: 16, rx: 4, class: `${c} solid plain`, style: 'fill-opacity:.8' });
      shapes.add('text', { x: 352, y: top + 13, class: 'end', style: 'fill:var(--text);font-weight:600' }, `${round(v * 100, 1)}%`);
    });
    shapes.add('line', { x1: FROM + TRUE * W, x2: FROM + TRUE * W, y1: BAR - 5, y2: BAR + 73, class: 'd dashed bold' });
  });
  stage.numbers(() => `of 100 yes answers, **${Math.round(work().truly * 100)}** are true`);
  const put = (v) => { part = limit(round(v, 2), 0, MOST); };
  stage.handle({ at: () => rim(part, R + 14), to: (x, y) => { let v = (Math.atan2(y - CY, x - CX) / TAU + 1.25) % 1; if (Math.abs(v - part) > 0.5) v = part < 0.5 ? 0 : MOST; put(v); },
    axes: [{ label: 'How much of the wheel says what to answer', min: 0, max: MOST, step: 0.01, get: () => part, set: put, say: (v) => `${Math.round(v * 100)}%` }] });
  stage.choice({ label: 'How many are asked', options: ['100 people', '10 000 people'], get: () => size, set: (i) => { size = i; } });
  const free = () => !stage.held, off = () => Math.abs(work().back - TRUE), go = (p, s) => () => { part = p; size = s; stage.update(); }, half = () => part >= 0.47 && part <= 0.53;
  return {
    checks: { half: () => free() && half(), few: () => free() && size === 0 && off() > 0.1, many: () => free() && size === 1 && part >= 0.47 && off() < 0.03 },
    solve: { half: () => go(0.5, size)(), few: go(0.78, 0), many: () => go(Math.max(part, 0.5), 1)() },
  };
});
