// From 1 to 64 in equal steps of multiplying. Each line of the scale is × 2, so equal factors are steps of equal height. The first step is pulled, the others follow.
visual('math-powers-equal-steps', (stage) => {
  const BASE = 212, LINE = 26, HIGH = 6, MOST = 7.4, LEFT = 46, END = 350, STEPS = [2, 3, 6], MARK = BASE + 46; // heights are in doublings: 64 is 6 of them
  let steps = 2, rise = 2.5, mark = 0;
  const Y = (h) => BASE - h * LINE, fits = () => Math.abs(steps * rise - HIGH) < 1e-9, wide = () => (END - LEFT) / (steps + 1), X = (k) => LEFT + (k + 0.5) * wide();
  const part = (k) => { const g = (a, b) => (b ? g(b, a % b) : a), d = g(k, steps); return [k / d, steps / d]; };
  const words = (k) => { const [a, b] = part(k); return b === 1 ? String(a) : `${a}/${b}`; };
  const approx = (v) => `${exact(v) ? '' : '≈ '}${say(v)}`;

  const svg = stage.svg(360, 282, 'A scale from 1 to 64 on which each line is twice the one below, and a stair of equal steps');
  for (let h = 0; h <= 7; h++) {
    svg.add('line', { x1: LEFT - 6, x2: END, y1: Y(h), y2: Y(h), class: h === HIGH ? 'd dashed bold' : h ? 'grid' : 'axis' });
    svg.add('text', { x: LEFT - 12, y: Y(h) + 5, class: h === HIGH ? 'd strong end' : 'end' }, 2 ** h);
  }
  const bars = svg.group(), grips = ['a', 'b'].map((c) => { const g = svg.group(); g.add('circle', { r: 14, class: `${c} halo` }); g.add('circle', { r: 8, class: `${c} grip` }); return g; });
  svg.add('text', { x: 0, y: BASE + 21 }, 'exponent');
  stage.drawn(() => {
    bars.clear();
    const w = Math.min(wide() - 10, 46);
    for (let k = 0; k <= steps; k++) {
      const h = Math.min(k * rise, MOST), x = X(k), cut = k * rise > MOST, here = k === mark;
      const c = k === steps && fits() ? 'd' : here ? 'b' : 'a';
      if (h) bars.add('rect', { x: x - w / 2, y: Y(h), width: w, height: h * LINE, rx: 2, class: `${c} area bold`, style: cut ? 'stroke-dasharray:3 5' : null });
      else bars.add('line', { x1: x - w / 2, x2: x + w / 2, y1: BASE, y2: BASE, class: 'a heavy' });
      if (k) {
        // The step from the bar before.
        const from = Math.min((k - 1) * rise, MOST);
        if (h > from) bars.add('path', { d: `M${x - w / 2} ${Y(from)}H${x - wide() + w / 2}`, class: 'a dashed' });
      }
      bars.add('text', { x, y: BASE + 21, class: `${here ? 'b' : ''} strong middle` }, words(k));
      // Its number, at the foot of the bar. The handle needs the room on a low first one.
      if (!cut && h * LINE > (k === 1 ? 34 : 18)) bars.add('text', { x, y: BASE - 7, class: 'middle', style: 'fill:var(--text)' }, say(2 ** h, 2 ** h < 10 ? 2 : 1));
    }
    svg.set(grips[0].root, { transform: `translate(${X(1)} ${Y(rise)})` });
    svg.set(grips[1].root, { transform: `translate(${X(mark)} ${MARK})` });
  });
  stage.numbers(() => {
    const x = 2 ** rise, all = 2 ** (rise * steps), [a, b] = part(mark);
    return `1${` · [a:${say(x)}]`.repeat(steps)} ${exact(x) && exact(all) ? '=' : '≈'} ${fits() ? '[d:64]' : say(all, all > 100 ? 0 : 1)} | ${fits() ? `$\\b{64^{${b === 1 ? a : `\\frac{${a}}{${b}}`}}}$ = **[b:${say(2 ** (rise * mark))}]**` : `[b:after ${mark} ${mark === 1 ? 'step' : 'steps'}: ${approx(2 ** (rise * mark))}]`}`;
  });
  const top = () => Math.floor(MOST / steps * 4) / 4, setRise = (v) => { rise = limit(snap(v, 0.25), 0.5, top()); }, setMark = (k) => { mark = limit(Math.round(k), 0, steps); };
  stage.handle({ at: () => [X(1), Y(rise)], to: (x, y) => setRise((BASE - y) / LINE), way: 'upright', axes: [{ label: 'Height of the first step, in doublings', min: 0.5, max: 3.5, step: 0.25, get: () => rise, set: setRise, say: () => `times ${say(2 ** rise)}` }] });
  stage.handle({ at: () => [X(mark), MARK], to: (x) => setMark((x - LEFT) / wide() - 0.5), way: 'sideways', axes: [{ label: 'The marker', min: 0, max: 6, step: 1, get: () => mark, set: setMark, say: () => `exponent ${words(mark)}` }] });
  stage.choice({ label: 'How many steps', options: STEPS.map((s) => `${s} steps`), get: () => STEPS.indexOf(steps), set: (v) => { steps = STEPS[v]; setRise(rise); setMark(mark); } });
  const go = (s, k) => () => { steps = s; rise = HIGH / s; if (k !== undefined) mark = k; else setMark(mark); stage.update(); }, at = (s) => !stage.held && steps === s && fits();
  return {
    checks: { half: () => at(2), third: () => at(3), two: () => at(3) && mark === 2 },
    solve: { half: go(2), third: go(3), two: go(3, 2) },
  };
});
