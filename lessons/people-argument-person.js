// Somebody says that a brake doesn't grip. A finger gives the sentence to another speaker, pulls the brake lever, and tightens the cable: only the last one changes whether the sentence is true.
visual('people-argument-person', (stage) => {
  // A model: open, each pad is 5 mm from the rim. The lever brings it 3 mm nearer, and the cable as many as it is tightened.
  const OPEN = 5, TRAVEL = 3, MM = 7, WHEEL = 258, WHO = ['repairs bikes', 'can\'t ride yet', 'was late today'], X = [62, 180, 298], TIP = [34, 92];
  let who = 0, drag = null, pull = 0, tight = 0;
  const gap = (p) => Math.max(0, OPEN - tight - TRAVEL * p), full = () => pull > 0.97;
  const svg = stage.svg(360, 326, 'A brake lever, two brake pads at a wheel, and three people of whom one is speaking');
  const top = svg.group(), low = svg.group();
  stage.drawn(() => {
    if (!stage.held) drag = null;
    top.clear();
    low.clear();
    // The lever and its cable
    const tip = TIP[0] + pull * (TIP[1] - TIP[0]);
    top.add('path', { d: 'M132 74C176 18 200 8 258 10', class: 'f bold' });
    top.add('path', { d: 'M14 124H134', class: 'f', style: 'stroke-width:13' });
    top.add('path', { d: `M128 82L96 ${74 + pull * 20}L40 ${tip}`, class: 'e', style: 'stroke-width:8' });
    top.add('path', { d: 'M128 82V122', class: 'f', style: 'stroke-width:9' });
    top.add('circle', { cx: 40, cy: tip, r: 14, class: 'e halo' });
    top.add('circle', { cx: 40, cy: tip, r: 8, class: 'e grip' });
    top.add('text', { x: 100, y: 20, class: 'strong middle' }, 'brake lever');
    // The wheel from the front, and the two pads
    const g = gap(pull) * MM;
    top.add('rect', { x: WHEEL - 14, y: 26, width: 28, height: 122, rx: 13, class: 'f area bold' });
    top.add('rect', { x: WHEEL - 9, y: 44, width: 18, height: 86, rx: 4, class: 'f solid plain' });
    for (const s of [-1, 1]) {
      const x = WHEEL + s * (14 + g);
      top.add('path', { d: `M${WHEEL} 10H${x + s * 22}V82`, class: 'a', style: 'stroke-width:5' });
      top.add('rect', { x: s < 0 ? x - 17 : x, y: 66, width: 17, height: 34, rx: 4, class: 'a solid', style: 'stroke:var(--card)' });
    }
    top.add('text', { x: WHEEL + 72, y: 128, class: `${g ? 'c' : 'd'} strong middle` }, g ? `${round(gap(pull), 1)} mm` : 'grips');
    top.add('text', { x: WHEEL + 72, y: 145, class: 'middle' }, g ? 'apart' : 'the wheel');
    // What is said, and by whom
    const at = drag ?? X[who], said = full() ? (g ? ['tested: true', 'c'] : ['tested: false', 'd']) : ['not tested', 'f'];
    low.add('path', { d: `M26 158H334Q346 158 346 170V204Q346 216 334 216H${Math.min(at + 14, 334)}L${at} 234L${Math.max(at - 14, 26)} 216H26Q14 216 14 204V170Q14 158 26 158Z`, class: 'e area bold' });
    low.add('text', { x: 28, y: 178, class: 'strong' }, '"This brake doesn\'t grip,');
    low.add('text', { x: 28, y: 198, class: 'strong' }, 'even with the lever fully pulled."');
    low.add('text', { x: 334, y: 178, class: `${said[1]} end`, style: 'font-weight:600' }, said[0]);
    low.add('circle', { cx: at, cy: 217, r: 14, class: 'e halo' });
    low.add('circle', { cx: at, cy: 217, r: 8, class: 'e grip' });
    X.forEach((x, i) => {
      const on = i === who, c = on ? 'e' : 'f';
      low.add('path', { d: `M${x - 20} 304Q${x - 20} 278 ${x} 278Q${x + 20} 278 ${x + 20} 304Z`, class: `${c} ${on ? 'solid' : 'area'}` });
      low.add('circle', { cx: x, cy: 260, r: 14, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
      low.add('path', { d: [`M${x - 14} 255Q${x} 236 ${x + 14} 255Z`, `M${x - 15} 268Q${x - 20} 240 ${x} 245Q${x + 20} 240 ${x + 15} 268L${x + 11} 254H${x - 11}Z`, `M${x - 13} 254L${x - 12} 242L${x - 4} 246L${x} 239L${x + 5} 246L${x + 13} 243L${x + 13} 254Z`][i], style: 'fill:var(--text);stroke:none' });
      low.add('path', { d: on ? `M${x - 4} 266a4 3 0 1 0 8 0a4 3 0 1 0 -8 0` : `M${x - 4} 267H${x + 4}`, style: 'stroke:var(--text)' });
      low.add('text', { x, y: 321, class: on ? 'e strong middle' : 'middle' }, WHO[i]);
    });
  });
  stage.handle({
    at: () => [drag ?? X[who], 250], way: 'sideways', to: (x) => { drag = limit(x, 30, 330); who = X.reduce((best, v, i) => (Math.abs(v - drag) < Math.abs(X[best] - drag) ? i : best), 0); },
    axes: [{ label: 'Who says it', min: 0, max: 2, step: 1, get: () => who, set: (v) => { who = v; }, say: (v) => `The one who ${WHO[v]}` }],
  });
  Object.assign(stage.parts.at(-1).box.style, { width: '28%', height: '30%', margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '16px' });
  stage.tap((x, y) => { if (y > 232) { who = limit(Math.floor(x / 120), 0, 2); stage.update(); } });
  stage.handle({ at: () => [40, TIP[0] + pull * (TIP[1] - TIP[0])], way: 'upright', to: (_, y) => { pull = limit((y - TIP[0]) / (TIP[1] - TIP[0]), 0, 1); if (pull > 0.94) pull = 1; }, axes: [{ label: 'Brake lever', min: 0, max: 1, step: 0.1, get: () => pull, set: (v) => { pull = v; }, say: (v) => `${Math.round(v * 100)}% pulled` }] });
  stage.slider({ label: 'Cable tightened by', color: 'a', min: 0, max: 4, step: 0.5, get: () => tight, set: (v) => { tight = v; }, say: (v) => `${say(v)} mm` });
  return {
    checks: { other: () => !stage.held && who === 1, pull: () => !stage.held && full() && gap(1) > 0, mend: () => !stage.held && full() && gap(1) === 0 },
    solve: { other: () => { who = 1; stage.update(); }, pull: () => { pull = 1; if (!gap(1)) tight = 0; stage.update(); }, mend: () => { pull = 1; tight = 2.5; stage.update(); } },
  };
});
