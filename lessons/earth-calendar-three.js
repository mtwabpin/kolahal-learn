// New year in three calendars: one that follows the Moon, one that follows the Sun, one that follows both. The year is a ring. A finger pulls the Moon's new year, and the years go by.
visual('earth-calendar-three', (stage) => {
  const W = 360, H = 330, CX = 180, CY = 165, FIRST = 2026, RING = [112, 82, 52], MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // Month and day of each new year from 2026 to 2059. Islamic calendar: the Umm al-Qura calendar, the first new year in each of these years. Chinese calendar: the second new Moon after the
  // winter solstice (the third after a leap month), by Beijing time. Persian calendar: the day of the March equinox by the time of Iran, or the next one if the equinox is after noon.
  const DATES = [
    '616 606 525 514 504 423 411 401 322 311 229 217 206 126 115 104 1214 1203 1121 1111 1031 1021 1009 929 918 907 826 815 805 726 714 703 622 611',
    '217 206 126 213 203 123 211 131 219 208 128 215 204 124 212 201 122 210 130 217 206 126 214 202 123 211 201 219 208 128 215 204 124 212',
    '321 321 320 320 321 321 320 320 321 321 320 320 321 321 320 320 321 321 320 320 321 321 320 320 321 321 320 320 321 321 320 320 321 321',
  ].map((s) => s.split(' ').map(Number));
  const LAST = FIRST + DATES[0].length - 1;
  let year = FIRST;
  const day = (md) => MONTHS.slice(0, Math.floor(md / 100) - 1).reduce((a, b) => a + b, 0) + md % 100 - 0.5;
  const turn = (d) => d / 365 * TAU, at = (r, d) => [CX + r * Math.sin(turn(d)), CY - r * Math.cos(turn(d))];
  const date = (md) => `${md % 100} ${NAMES[Math.floor(md / 100) - 1]}`, COLORS = ['e', 'a', 'b'];

  const svg = stage.svg(W, H, 'The year as a ring with its months. Three dots show the new year of the Islamic, the Chinese and the Persian calendar');
  svg.add('circle', { cx: CX, cy: CY, r: 133, class: 'f', style: 'stroke-width:14;stroke-opacity:.16' });
  let from = 0;
  MONTHS.forEach((m, i) => {
    const [x1, y1] = at(126, from), [x2, y2] = at(140, from), [x, y] = at(133, from + m / 2);
    svg.add('path', { d: `M${round(x1, 1)} ${round(y1, 1)}L${round(x2, 1)} ${round(y2, 1)}`, class: 'f' });
    const g = svg.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    g.add('text', { y: 4.5, class: 'middle', style: 'fill:var(--text)' }, NAMES[i].slice(0, 3));
    from += m;
  });
  RING.forEach((r, i) => svg.add('circle', { cx: CX, cy: CY, r, class: COLORS[i], style: 'stroke-width:1.5;stroke-opacity:.45' }));
  [['Moon', 'Islamic', 8, 20, ''], ['Moon and Sun', 'Chinese', 8, 306, ''], ['Sun', 'Persian', 352, 20, ' end']].forEach(([a, b, x, y, c], i) => {
    svg.add('text', { x, y, class: `${COLORS[i]} strong${c}` }, a);
    svg.add('text', { x, y: y + 16, class: c.trim() }, b);
  });
  svg.add('text', { x: 8, y: 52 }, 'calculated');
  const trails = COLORS.map((c) => svg.add('path', { class: `${c} solid plain`, style: 'fill-opacity:.55' }));
  const centre = svg.add('text', { x: CX, y: CY + 7, class: 'strong middle', style: 'font-size:20px' });
  const spokes = COLORS.map((c) => svg.add('path', { class: `${c} bold` })), dots = COLORS.map((c, i) => svg.add('circle', { r: i ? 7 : 10, class: `${c} grip` }));
  const halo = svg.add('circle', { r: 16, class: 'e halo' });

  function draw() {
    const n = year - FIRST;
    DATES.forEach((list, i) => {
      // In 2041 the year of the Moon begins twice: on 4 January and on 25 December.
      const shown = [...list.slice(0, n), ...(i === 0 && year > 2041 ? [1225] : [])];
      svg.set(trails[i], { d: shown.map((md) => { const [x, y] = at(RING[i], day(md)); return `M${round(x - 3, 1)} ${round(y, 1)}a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z`; }).join('') });
      const [x, y] = at(RING[i], day(list[n])), [x2, y2] = at(124, day(list[n]));
      svg.set(dots[i], { cx: x, cy: y });
      svg.set(spokes[i], { d: `M${round(x, 1)} ${round(y, 1)}L${round(x2, 1)} ${round(y2, 1)}` });
      if (!i) svg.set(halo, { cx: x, cy: y });
    });
    svg.set(centre, {}, year);
  }
  stage.drawn(draw);
  stage.numbers(() => DATES.map((list, i) => `[${COLORS[i]}:${['Islamic', 'Chinese', 'Persian'][i]}] ${date(list[year - FIRST])}`).join(' | '));
  stage.handle({
    at: () => at(RING[0], day(DATES[0][year - FIRST])),
    // The year nearby whose new year is nearest to the finger. Earlier in the ring is later in time.
    to: (x, y) => {
      const a = Math.atan2(x - CX, CY - y);
      let best = year, least = 9;
      for (let k = Math.max(FIRST, year - 8); k <= Math.min(LAST, year + 8); k++) { const d = turn(day(DATES[0][k - FIRST])) - a, away = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (away < least - 1e-9) [best, least] = [k, away]; }
      year = best;
    },
    axes: [{ label: 'The year', min: FIRST, max: LAST, step: 1, get: () => year, set: (v) => { year = Math.round(v); }, say: (v) => `${v}: ${date(DATES[0][v - FIRST])}` }],
  });
  const go = (y) => () => { year = y; stage.update(); };
  return { checks: { three: () => year === 2029, winter: () => year >= 2039 && year <= 2041, round: () => year >= 2058 }, solve: { three: go(2029), winter: go(2040), round: go(2059) } };
});
