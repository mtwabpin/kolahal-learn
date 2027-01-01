// The rule of 100 and 400: where spring falls in the calendar over four hundred years. A finger pulls the leap days of the full centuries out of the calendar, or puts them back.
visual('earth-calendar-centuries', (stage) => {
  const W = 360, H = 318, YEAR = 365.2424, LEFT = 66, RIGHT = 350, TOP = 12, FOOT = 196, IN = 244, OUT = 292, FROM = 1600, TO = 2030;
  const CENTURIES = [1700, 1800, 1900, 2000], BASE = 20.364; // 20 March 1600, 8:44
  const out = [false, false, false, false];
  const X = (y) => LEFT + (y - FROM) / (TO - FROM) * (RIGHT - LEFT), Y = (d) => TOP + (d - 16.8) / 5.8 * (FOOT - TOP);
  /** The day of March on which spring begins in a year: each year adds 0.2424 days, each leap day since 1600 takes one away. */
  const spring = (y) => BASE + (y - FROM) * (YEAR - 365) - Math.floor((y - FROM) / 4) + CENTURIES.filter((c, i) => out[i] && c <= y).length;
  const count = () => out.filter(Boolean).length, late = () => spring(2000) - BASE;

  const svg = stage.svg(W, H, 'The day on which spring begins, from the year 1600 to 2030, and below it the leap days of the years 1700, 1800, 1900 and 2000');
  [17, 18, 19, 20, 21, 22].forEach((d) => {
    svg.add('path', { d: `M${LEFT} ${Y(d)}H${RIGHT}`, class: 'grid' });
    svg.add('text', { x: LEFT - 7, y: Y(d) + 14, class: 'end' }, `${d} March`);
  });
  svg.add('rect', { x: LEFT, y: Y(BASE), width: RIGHT - LEFT, height: Y(BASE + 0.73) - Y(BASE), class: 'd area plain', style: 'fill-opacity:.28' });
  const band = svg.add('path', { class: 'b solid', style: 'fill-opacity:.75;stroke-width:1' });
  svg.add('text', { x: LEFT + 4, y: Y(BASE + 0.73) + 15, class: 'd' }, 'as in 1600');
  svg.add('path', { d: `M${LEFT} ${IN}H${RIGHT}`, style: 'stroke:var(--text);stroke-width:2' });
  svg.add('text', { x: 6, y: IN - 1 }, 'in the'); svg.add('text', { x: 6, y: IN + 14 }, 'calendar');
  svg.add('text', { x: 6, y: OUT + 5 }, 'left out');
  const cards = CENTURIES.map((c) => {
    svg.add('path', { d: `M${X(c)} ${TOP}V${IN}`, class: 'f dashed' });
    svg.add('text', { x: X(c), y: 219, class: 'middle' }, c);
    const g = svg.group();
    const box = g.add('rect', { x: -25, y: -15, width: 50, height: 30, rx: 9 }), word = g.add('text', { y: 5, class: 'middle', style: 'stroke:none;font-weight:600' }, '29 Feb');
    return { ...g, box, word };
  });

  function draw() {
    // Within four years spring moves to and fro by 0.73 days: the band is as high as that. It goes on without a break through a century whose leap day is left out.
    const up = [], down = [];
    [FROM, ...CENTURIES, TO + 2].forEach((from, i, all) => {
      if (i === all.length - 1) return;
      const end = all[i + 1], a = spring(from), b = spring(end - 4);
      up.push(`${round(X(from), 1)} ${round(Y(a), 1)}`, `${round(X(Math.min(end, TO)), 1)} ${round(Y(b), 1)}`);
      down.push(`${round(X(from), 1)} ${round(Y(a + 0.727), 1)}`, `${round(X(Math.min(end, TO)), 1)} ${round(Y(b + 0.727), 1)}`);
    });
    svg.set(band, { d: `M${up.join('L')}L${down.reverse().join('L')}Z` });
    cards.forEach((g, i) => {
      svg.set(g.root, { transform: `translate(${round(X(CENTURIES[i]))} ${out[i] ? OUT : IN})` });
      svg.set(g.box, { class: out[i] ? 'f dashed' : 'e solid', style: out[i] ? 'fill:var(--card)' : 'stroke:var(--card);stroke-width:3' });
      svg.set(g.word, { style: `stroke:none;font-weight:600;fill:var(--${out[i] ? 'muted' : 'on-accent'})` });
    });
  }
  stage.drawn(draw);
  const words = () => { const l = late(), h = Math.round(Math.abs(l) * 24); return Math.abs(l) < 0.2 ? '[d:on the same day as in 1600]' : `${h >= 36 ? `${say(Math.abs(l), 0)} days` : `${h} hours`} ${l < 0 ? 'earlier' : 'later'} than in 1600`; };
  stage.numbers(() => `${100 - count()} leap days in 400 years | [b:Spring in 2000] ${words()}`);
  CENTURIES.forEach((c, i) => stage.handle({
    at: () => [X(c), out[i] ? OUT : IN], to: (x, y) => { out[i] = y > (IN + OUT) / 2; }, way: 'upright',
    axes: [{ label: `The leap day of ${c}`, min: 0, max: 1, step: 1, get: () => (out[i] ? 1 : 0), set: (v) => { out[i] = v >= 0.5; }, say: (v) => (v ? 'left out' : 'in the calendar') }],
  }));
  const go = (...list) => () => { list.forEach((v, i) => { out[i] = !!v; }); stage.update(); };
  return {
    checks: { one: () => count() === 1, all: () => count() === 4, rule: () => count() === 3 && !out[3] },
    solve: { one: go(1, 0, 0, 0), all: go(1, 1, 1, 1), rule: go(1, 1, 1, 0) },
  };
});
