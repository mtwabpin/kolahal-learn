// Many share one broken roof: a village of 100 houses, where a storm breaks each roof with a chance of 1 in 10 a year. A fence is pulled around those who pay together.
// Below, what each of them pays in 20 years: alone two tall spikes, together a low and steady row. With a fixed payment, a pot takes what is over and gives what is short: a line shows what is in it after each year.
visual('economy-shares-roofs', (stage) => {
  const HOUSES = 100, ROWS = 5, YEARS = 20, CHANCE = 0.1, ROOF = 100, SEED = 170387; // the seed was picked, which the lesson says
  const random = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const next = random(SEED), broken = Array.from({ length: YEARS }, () => Array.from({ length: HOUSES }, () => next() < CHANCE));
  let columns = 0, premium = 0, year = 4; // columns of 5 houses inside the fence. 0: one house alone
  const joined = (c = columns) => c * ROWS || 1;
  const bills = (n = joined()) => broken.map((y) => y.slice(0, n).filter(Boolean).length * ROOF / n);
  /** The pot, for each house: the first year in which it is short, or 0. */
  const pot = (pay = premium, list = bills()) => { let sum = 0, dry = 0; list.forEach((b, i) => { sum += pay - b; if (sum < -1e-9 && !dry) dry = i + 1; }); return dry; };
  const least = (c) => { let p = 0; while (pot(p, bills(joined(c)))) p++; return p; };
  /** What is in the pot for each house, after 0, 1, 2 … years, up to the year in which it is short. */
  const filled = (list = bills()) => { const all = [0]; for (const b of list) { all.push(all.at(-1) + premium - b); if (all.at(-1) < -1e-9) break; } return all; };
  const LOWEST = { all: least(20), ten: least(2) };

  const LEFT = 22, W = 16, TOP = 8, H = 17, POST = 112, [PL, PR, PT, PB] = [34, 344, 142, 272];
  const svg = stage.svg(360, 318, 'A village of 100 houses with a fence around those who pay together, and bars for what each of them pays in twenty years');
  const houses = Array.from({ length: HOUSES }, (_, i) => {
    const x = LEFT + Math.floor(i / ROWS) * W, y = TOP + (i % ROWS) * H;
    return { walls: svg.add('rect', { x: x + 3.5, y: y + 8, width: 9, height: 6.5 }), roof: svg.add('path', { d: `M${x + 1.5} ${y + 8}l6.500 -5.500 6.500 5.500Z` }) };
  });
  const fence = svg.add('path', { class: 'e bold' }), post = svg.add('line', { class: 'e bold' }), who = svg.add('text', { y: POST + 5, class: 'e' });
  const X = (t) => PL + (t - 0.5) / YEARS * (PR - PL), Y = (v) => PB - v / ROOF * (PB - PT);
  for (const v of [0, 50, 100]) { svg.add('line', { x1: PL, x2: PR, y1: Y(v), y2: Y(v), class: v ? 'grid' : 'axis' }); svg.add('text', { x: PL - 5, y: Y(v) + 4, class: 'end' }, v); }
  const bars = Array.from({ length: YEARS }, (_, i) => ['d area plain', 'a area plain', 'c area plain'].map((c, k) => svg.add('rect', { x: X(i + 1) - 5.5, width: 11, class: c, style: `fill-opacity:${k ? 0.75 : 0.3}` })));
  const line = svg.add('line', { x1: PL, x2: PR, class: 'd bold' });
  const level = svg.add('path', { class: 'b bold' }), short = svg.add('path', { class: 'c bold' }), pots = svg.add('text', { class: 'b strong' });
  const stem = svg.add('line', { y1: PB, y2: 296, class: 'b bold' }), when = svg.add('text', { y: 301 });
  const grips = ['e', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const at = [() => [LEFT + Math.max(1, columns) * W, POST], () => [X(year), 296]];

  stage.drawn(() => {
    const n = joined(), list = bills(), right = at[0]()[0], foot = TOP + (columns ? ROWS : 1) * H;
    houses.forEach(({ walls, roof }, i) => {
      const hit = broken[year - 1][i], dim = i < n ? '' : 'opacity:.35';
      svg.set(walls, { class: i < n ? 'a area' : 'f', style: `${dim};stroke-width:1` });
      svg.set(roof, { class: hit ? 'c' : i < n ? 'a solid' : 'f solid', style: `${dim};stroke-width:1` });
    });
    svg.set(fence, { d: `M${LEFT - 2} ${TOP - 2}H${right}V${foot}H${LEFT - 2}Z` });
    svg.set(post, { x1: right, x2: right, y1: foot, y2: POST });
    const before = right > 200;
    svg.set(who, { x: right + (before ? -20 : 20), class: `e ${before ? 'end' : ''}` }, n === 1 ? 'one house alone' : `${n} houses pay together`);
    bars.forEach(([gap, part, more], i) => {
      const b = list[i], low = Math.min(b, premium || b);
      svg.set(part, { y: Y(low), height: PB - Y(low) });
      svg.set(more, { y: Y(b), height: Math.max(0, Y(low) - Y(b)) });
      svg.set(gap, { y: Y(premium), height: Math.max(0, Y(b) - Y(premium)) });
    });
    svg.set(line, { y1: Y(premium), y2: Y(premium) });
    svg.show(line, premium > 0);
    // The pot, on the same scale: it leaves the picture at 100, and ends with a cross where it is short.
    const all = filled(list), T = (t) => PL + t / YEARS * (PR - PL), over = all.findIndex((v) => v > ROOF), dry = pot();
    const line2 = (over < 0 ? all : all.slice(0, over)).map((v, t) => [T(t), Y(Math.max(0, v))]);
    if (over > 0) line2.push([T(over - 1 + (ROOF - all[over - 1]) / (all[over] - all[over - 1])), PT]);
    const [ex, ey] = line2.at(-1);
    for (const s of [level, pots]) svg.show(s, premium > 0);
    svg.show(short, premium > 0 && dry > 0 && over < 0);
    svg.set(level, { d: `M${line2.map((p) => p.map((v) => round(v, 1)).join(' ')).join('L')}` });
    svg.set(short, { d: `M${ex - 5} ${ey - 5}l10 10m0 -10l-10 10` });
    // Its name stands over the bars near its end, or beside the line where that leaves the picture.
    const near = list.filter((_, i) => Math.abs(X(i + 1) - ex) < 46), high = Math.min(ey, Y(Math.max(premium, ...near))) - 8;
    if (over > 0) svg.set(pots, { x: ex > 240 ? ex - 14 : ex + 8, y: PT + 14, class: `b strong ${ex > 240 ? 'end' : ''}` }, 'pot over 100');
    else svg.set(pots, { x: dry ? Math.max(ex, PL + 34) : ex, y: high, class: `strong ${dry ? 'c middle' : 'b end'}` }, dry ? 'pot short' : 'pot');
    const side = year > 10;
    svg.set(stem, { x1: X(year), x2: X(year) });
    svg.set(when, { x: X(year) + (side ? -20 : 20), class: side ? 'b end' : 'b' }, `year ${year}: ${premium ? 'damage' : 'each pays'} ${say(list[year - 1], 1)}${premium ? ' a house' : ''}`);
    grips.forEach((g, i) => { const [x, y] = at[i](); g.forEach((c) => svg.set(c, { cx: x, cy: y })); });
  });
  stage.numbers(() => {
    const list = bills(), dry = pot();
    if (!premium) return `each pays from ${say(Math.min(...list), 1)} to ${say(Math.max(...list), 1)} a year`;
    const then = filled(list)[year];
    return `${dry ? `[c:pot short in year ${dry}]` : '[d:pot never short]'}${then === undefined || then < -1e-9 ? '' : ` | [b:in it after year ${year}: ${say(then, 1)}]`}`;
  });
  const setColumns = (v) => { columns = limit(Math.round(v), 0, HOUSES / ROWS); }, setYear = (v) => { year = limit(Math.round(v), 1, YEARS); };
  // One house and five houses both end at the first column, so the first step is taken with the finger left of it.
  stage.handle({ at: at[0], way: 'sideways', to: (x) => setColumns((x - LEFT) / W < 0.75 ? 0 : (x - LEFT) / W), axes: [{ label: 'Houses that pay together', min: 0, max: HOUSES / ROWS, step: 1, get: () => columns, set: setColumns, say: (v) => say(joined(v)) }] });
  stage.handle({ at: at[1], way: 'sideways', to: (x) => setYear((x - PL) / (PR - PL) * YEARS + 0.5), axes: [{ label: 'Year shown in the village', min: 1, max: YEARS, step: 1, get: () => year, set: setYear }] });
  stage.slider({ label: 'Same payment each year', color: 'd', min: 0, max: 40, get: () => premium, set: (v) => { premium = v; }, say: (v) => (v ? `${v} coins` : 'none') });
  // A task counts when the finger lets go of the slider, not while it passes the value.
  let sliding = false;
  stage.controls.addEventListener('pointerdown', () => { sliding = true; });
  for (const end of ['pointerup', 'pointercancel']) stage.controls.addEventListener(end, () => { sliding = false; stage.update(); });
  const put = (c, p) => () => { [columns, premium] = [c, p]; stage.update(); };
  return {
    checks: { all: () => !stage.held && columns === 20, least: () => !sliding && !stage.held && columns === 20 && premium === LOWEST.all, few: () => !sliding && !stage.held && columns === 2 && premium === LOWEST.ten },
    solve: { all: put(20, 0), least: put(20, LOWEST.all), few: put(2, LOWEST.ten) },
  };
});
