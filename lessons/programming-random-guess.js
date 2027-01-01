// Good enough for a key? Above, the day on which a key was made: a finger pulls how late it may have been. Below, a ruler from 1 to 2^128 possible keys, with marks for how long
// it takes to try them all. A key from the clock has as many as there are milliseconds in that time. For one from the system, a finger pulls the number of its bits.
visual('programming-random-guess', (stage) => {
  const W = 360, H = 250, LEFT = 24, RIGHT = 336, DAY = 1440, AFTER = 480, EY = 74, RY = 184, MOST = 128, LEAST = 8, PER = 1e9; // EY, RY: the lines of the day and of the ruler. PER: keys tried in a second, a chosen number
  const YEAR = 365.25 * 86400;
  let before = 720, source = 0, bits = 24; // before: a minute of the day. source: 0 the clock, 1 the system
  const X = (m) => LEFT + m / DAY * (RIGHT - LEFT), B = (b) => LEFT + b / MOST * (RIGHT - LEFT);
  const keys = () => (source ? 2 ** bits : (before - AFTER) * 60000), known = () => Math.log2(keys()), seconds = () => keys() / PER;
  const time = (m) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
  /** A length of time in words, rounded to two digits. */
  function words(s) {
    const two = (v) => say(Number(v.toPrecision(2)), 6).replace(/^(\d{2,3})(\d{3})$/, '$1\u00a0$2'), unit = (v, name) => `${two(v)} ${name}${two(v) === '1' ? '' : 's'}`;
    if (s < 0.001) return 'less than 0.001 seconds';
    if (s < 60) return unit(s, 'second');
    for (const [name, one, next] of [['minute', 60, 3600], ['hour', 3600, 86400], ['day', 86400, YEAR], ['year', YEAR, YEAR * 1e6]]) if (s < next) return unit(s / one, name);
    return `$10^{${Math.round(Math.log10(s / YEAR))}}$ years`;
  }
  const svg = stage.svg(W, H, 'The day on which a key was made, and a ruler for the number of possible keys'), g = svg.group();
  const spot = () => (source ? [B(bits), RY] : [X(before), EY - 12]);
  stage.drawn(() => {
    g.clear();
    const clock = !source, ink = 'fill:var(--text)';
    const day = g.group({ style: clock ? null : 'opacity:.45' });
    day.add('text', { x: LEFT, y: 20, class: 'strong', style: ink }, 'The key was made between');
    for (let h = 0; h <= 24; h++) day.add('line', { x1: X(h * 60), x2: X(h * 60), y1: EY, y2: EY + (h % 6 ? 5 : 9), class: 'f' });
    day.add('rect', { x: X(AFTER), y: EY - 24, width: X(before) - X(AFTER), height: 24, class: 'b area bold' });
    day.add('line', { x1: LEFT, x2: RIGHT, y1: EY, y2: EY, class: 'axis' });
    for (const h of [0, 6, 12, 18, 24]) day.add('text', { x: X(h * 60), y: EY + 24, class: 'middle' }, `${h}:00`);
    g.add('text', { x: LEFT, y: RY - 36, class: 'strong', style: ink }, 'Possible keys');
    g.add('rect', { x: LEFT, y: RY - 12, width: RIGHT - LEFT, height: 24, rx: 7, class: 'f area plain' });
    g.add('rect', { x: LEFT, y: RY - 12, width: B(known()) - LEFT, height: 24, rx: 7, class: `${clock ? 'b' : 'd'} solid`, style: 'stroke:none' });
    for (const [b, s] of [[Math.log2(PER), 'a second'], [Math.log2(1000 * YEAR * PER), '1000 years']]) {
      g.add('line', { x1: B(b), x2: B(b), y1: RY - 18, y2: RY + 20, class: 'c bold' });
      g.add('text', { x: B(b), y: RY + 36, class: 'c middle' }, s);
    }
    g.add('text', { x: RIGHT + 8, y: RY + 36, class: 'end' }, '128 bits');
    g.add('text', { x: 180, y: RY + 58, class: 'middle' }, 'the red lines: trying all of them takes this long');
    const [x, y] = spot();
    g.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
    g.add('circle', { cx: x, cy: y, r: 9, class: 'e grip' });
  });
  const late = (m) => { before = limit(snap(m, 10), AFTER + 10, DAY); }, draw = (b) => { bits = limit(Math.round(b), LEAST, MOST); };
  const day = stage.handle({ at: () => [X(before), EY - 12], way: 'sideways', to: (x) => late((x - LEFT) / (RIGHT - LEFT) * DAY), axes: [{ label: 'The key was made before', min: AFTER + 10, max: DAY, step: 10, get: () => before, set: late, say: time }] });
  const ruler = stage.handle({ at: () => [B(bits), RY], way: 'sideways', to: (x) => draw((x - LEFT) / (RIGHT - LEFT) * MOST), axes: [{ label: 'Bits from the system', min: LEAST, max: MOST, step: 1, get: () => bits, set: draw }] });
  const show = () => { day.show(!source); ruler.show(!!source); };
  stage.again.push(show);
  show();
  stage.numbers(() => `${source ? `**${bits} random bits**` : `8:00 to **${time(before)}**`} | keys: ${keys() < 1e9 ? String(keys()).replace(/\B(?=(\d{3})+$)/g, '\u00a0') : `$2^{${bits}}$`} | all tried in ${words(seconds())}`);
  stage.choice({ label: 'Where the key comes from', options: ['From the clock', 'From the system'], get: () => source, set: (v) => { source = v; } });
  const set = (s, v) => () => { source = s; if (s) bits = v; else before = v; stage.update(); };
  return {
    checks: { day: () => !stage.held && !source && before === DAY, years: () => !stage.held && !!source && seconds() > 1000 * YEAR, all: () => !stage.held && !!source && bits === MOST },
    solve: { day: set(0, DAY), years: set(1, 68), all: set(1, MOST) },
  };
});
