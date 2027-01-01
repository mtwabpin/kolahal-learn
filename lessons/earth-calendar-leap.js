// A year isn't a whole number of days: year after year the finger chooses 365 or 366 days, and sees on which day of the calendar spring begins.
visual('earth-calendar-leap', (stage) => {
  const W = 360, H = 308, BOX = 57, LEFT = 9, FIRST = 17, ROW = 17.5, TOP = 84, MOST = 12;
  const YEAR = 365.2424, START = 3 + 3 / 24; // spring begins on 20 March at 3:00 in the year before the first
  let years = []; // true for one with 366 days
  /** The moments of spring, in days after 17 March 0:00. A year of 365 days ends too early by 0.2424 days, so spring comes that much later. */
  const springs = (list = years) => list.reduce((s, leap) => [...s, s.at(-1) + YEAR - (leap ? 366 : 365)], [START]);
  const last = () => springs().at(-1), day = (t) => FIRST + Math.floor(t + 1e-9);
  const clock = (t) => { const m = Math.round((t - Math.floor(t)) * 1440); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  function add(leap) {
    const next = last() + YEAR - (leap ? 366 : 365);
    if (years.length < MOST && next >= 0 && next < 6) years.push(leap);
  }

  const svg = stage.svg(W, H, 'The days from 17 to 22 March, and a sun for the moment at which spring begins in each year');
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const x = LEFT + i * BOX, hot = FIRST + i === 20;
    svg.add('rect', { x: x + 1.5, y: 6, width: BOX - 3, height: H - 12, rx: 10, class: hot ? 'd area' : 'f area plain', style: hot ? 'fill-opacity:.2' : 'fill-opacity:.1' });
    svg.add('text', { x: x + BOX / 2, y: 32, class: `${hot ? 'd ' : ''}middle strong`, style: 'font-size:20px' }, FIRST + i);
    svg.add('text', { x: x + BOX / 2, y: 50, class: `${hot ? 'd ' : ''}middle` }, 'March');
  });
  const way = svg.add('path', { class: 'f dashed' });
  const suns = Array.from({ length: MOST + 1 }, () => svg.add('circle', { class: 'b solid' })), names = suns.map(() => svg.add('text', { class: 'c', style: 'font-weight:600' }, '366'));
  const rays = svg.group();
  for (let i = 0; i < 12; i++) rays.add('path', { d: 'M0 -11V-15', class: 'b bold', transform: `rotate(${i * 30})` });

  function draw() {
    const all = springs(), at = (t, k) => [LEFT + t * BOX, TOP + k * ROW];
    svg.set(way, { d: all.map((t, k) => `${k ? 'L' : 'M'}${at(t, k).map((v) => round(v, 1)).join(' ')}`).join('') });
    suns.forEach((s, k) => {
      const on = k < all.length, now = k === all.length - 1;
      svg.show(s, on);
      svg.show(names[k], on && k > 0 && years[k - 1]);
      if (!on) return;
      const [x, y] = at(all[k], k);
      svg.set(s, { cx: x, cy: y, r: now ? 8 : 5 });
      svg.set(names[k], { x: x + (now ? 20 : 11), y: y + 5 });
      if (now) svg.set(rays.root, { transform: `translate(${round(x)} ${round(y)})` });
    });
  }
  stage.drawn(draw);
  stage.numbers(() => `${years.length ? `After ${years.length} ${years.length === 1 ? 'year' : 'years'}` : 'Start'} | [b:Spring begins] on ${day(last())} March, ${clock(last())}`);
  stage.buttons([['365 days', () => add(false)], ['366 days', () => add(true)]]);
  stage.buttons([['Back', () => { years.pop(); }], ['Start again', () => { years = []; }]]);
  const go = (list) => () => { years = list.map(Boolean); stage.update(); };
  return {
    checks: {
      four: () => years.length === 4 && !years.some(Boolean),
      back: () => years.length > 1 && years.at(-1) && day(last()) === 20,
      twelve: () => years.length === MOST && springs().every((t) => day(t) === 20),
    },
    solve: { four: go([0, 0, 0, 0]), back: go([0, 0, 0, 0, 1]), twelve: go([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]) },
    film: {
      four: async (film) => { for (let i = 0; i < 4; i++) await film.press('365 days'); },
      back: async (film) => { await film.press('366 days'); },
      twelve: async (film) => { await film.press('Start again'); for (let i = 0; i < 3; i++) await film.press('365 days'); await film.press('366 days'); },
    },
  };
});
