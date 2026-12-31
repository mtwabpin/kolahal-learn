// Cookies: three sites give numbers to a browser, which brings them along at the next visit. An ad that is on all three gets its own back each time.
visual('programming-cookie-jar', (stage) => {
  const W = 360, H = 324, SITES = ['news', 'shoes', 'health'], WIDE = 112, X = (i) => 4 + i * 120, JAR = 176, CHIP = 80;
  let jar = {}, visits = {}, next = { news: 31, shoes: 52, health: 84, ads: 7 }, open = -1, block = false, log = [], loose = [];
  // jar: the number for each site. visits: how often each number of a site came. log: what the ad network has, [number, sites]. loose: visits without a number
  let gone = false; // the shoe shop's cookie was taken out
  const get = (site) => { if (jar[site] === undefined) { jar[site] = next[site]++; return true; } return false; };
  function visit(i) {
    const site = SITES[i];
    open = i;
    get(site);
    const key = `${site}${jar[site]}`;
    visits[key] = (visits[key] ?? 0) + 1;
    // The picture of the ad comes from the ad network's own server, which gets its own cookie back.
    if (block) { loose.push(site); return; }
    get('ads');
    let line = log.find(([n]) => n === jar.ads);
    if (!line) log.push(line = [jar.ads, []]);
    if (!line[1].includes(site)) line[1].push(site);
  }
  const cookies = () => ['news', 'shoes', 'health', 'ads'].filter((s) => jar[s] !== undefined);
  function eat(k) { const s = cookies()[k]; if (!s) return; if (s === 'shoes') gone = true; delete jar[s]; if (SITES[open] === s) open = -1; }
  const times = (i) => visits[`${SITES[i]}${jar[SITES[i]]}`] ?? 0;
  const svg = stage.svg(W, H, 'Three sites with an ad on each, the cookies in your browser, and the list of the ad network');
  stage.view.root.setAttribute('role', 'group'); // the sites and the cookies are buttons
  const shapes = svg.group();
  const keys = [0, 1, 2, 3, 4, 5, 6].map((k) => {
    const e = svg.add('rect', { ...(k < 3 ? { x: X(k), y: 4, width: WIDE, height: 132 } : { x: 8 + (k - 3) * 87, y: JAR - 8, width: CHIP, height: 48 }), rx: 10, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    const act = () => { if (k < 3) visit(k); else eat(k - 3); stage.update(); };
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); act(); } });
    return e;
  });
  stage.tap((x, y) => {
    if (y < 140) visit(limit(Math.floor(x / 120), 0, 2));
    else if (y > JAR - 12 && y < JAR + 44) eat(Math.floor((x - 5) / 87));
    else return;
    stage.update();
  });
  function draw() {
    shapes.clear();
    SITES.forEach((site, i) => {
      const x = X(i), now = open === i, mid = x + WIDE / 2, n = times(i);
      shapes.add('rect', { x, y: 4, width: WIDE, height: 132, rx: 10, class: now ? 'e bold' : 'f' });
      shapes.add('line', { x1: x, x2: x + WIDE, y1: 30, y2: 30, class: now ? 'e' : 'f' });
      shapes.add('text', { x: mid, y: 22, class: `middle ${now ? 'e' : ''}`, style: 'stroke:none' }, `${site}.example`);
      if (now) {
        shapes.add('text', { x: mid, y: 54, class: 'middle strong', style: 'stroke:none' }, n > 1 ? `No. ${jar[site]} again` : 'New visitor');
        shapes.add('text', { x: mid, y: 73, class: 'middle a', style: 'stroke:none' }, n > 1 ? `visit ${n}` : `now No. ${jar[site]}`);
      } else shapes.add('text', { x: mid, y: 62, class: 'middle', style: 'stroke:none' }, 'tap to open');
      shapes.add('rect', { x: x + 8, y: 88, width: WIDE - 16, height: 40, rx: 6, class: 'b area', style: now ? '' : 'fill-opacity:.1' });
      shapes.add('text', { x: mid, y: 113, class: 'middle b', style: 'stroke:none' }, 'ad');
      svg.set(keys[i], { 'aria-label': `Open ${site}.example` });
    });
    shapes.add('text', { x: 8, y: JAR - 16 }, 'Cookies in your browser');
    const list = cookies();
    list.forEach((s, k) => {
      const x = 8 + k * 87, c = s === 'ads' ? 'b' : 'a';
      shapes.add('rect', { x, y: JAR - 6, width: CHIP, height: 44, rx: 14, class: `${c} area` });
      shapes.add('text', { x: x + CHIP / 2, y: JAR + 12, class: 'middle', style: 'stroke:none;fill:var(--text)' }, s);
      shapes.add('text', { x: x + CHIP / 2, y: JAR + 30, class: `middle strong ${c}`, style: 'stroke:none' }, `No. ${jar[s]}`);
    });
    if (!list.length) shapes.add('rect', { x: 8, y: JAR - 6, width: W - 16, height: 44, rx: 14, class: 'f dashed' });
    if (!list.length) shapes.add('text', { x: W / 2, y: JAR + 21, class: 'middle' }, 'none yet');
    [0, 1, 2, 3].forEach((k) => { svg.show(keys[3 + k], k < list.length); svg.set(keys[3 + k], { 'aria-label': `Take out the cookie of ${list[k] ?? 'none'}` }); });
    // The list of the ad network: the last two numbers, and the visits without one.
    shapes.add('rect', { x: 4, y: 226, width: W - 8, height: 94, rx: 12, class: 'b', style: 'fill:none' });
    shapes.add('text', { x: 16, y: 245, class: 'b strong' }, 'What ads.example knows');
    const lines = [...log.slice(-2).map(([n, sites]) => [`No. ${n}:`, sites.join(', ')]), ...(loose.length ? [['No number:', loose.slice(-3).join(' / ')]] : [])];
    if (!lines.length) shapes.add('text', { x: 16, y: 270 }, 'nothing yet');
    lines.forEach(([n, t], k) => { shapes.add('text', { x: 16, y: 267 + k * 20 }, n); shapes.add('text', { x: 92, y: 267 + k * 20, style: 'fill:var(--text)' }, t); });
  }
  stage.drawn(draw);
  stage.choice({ label: 'Cookies of the ad', options: ['Allow the ad\'s cookie', 'Block it'], get: () => Number(block), set: (i) => { const on = i === 1; if (on !== block) { block = on; loose = []; if (on) delete jar.ads; } } });
  const clear = () => { [jar, visits, open, block, log, loose, gone] = [{}, {}, -1, false, [], [], false]; next = { news: 31, shoes: 52, health: 84, ads: 7 }; };
  stage.buttons([['Start over', clear]]);
  const run = (act) => () => { act(); stage.update(); };
  const site = (i) => [X(i) + WIDE / 2, 64], chip = (k) => [8 + k * 87 + CHIP / 2, JAR + 16];
  return {
    checks: {
      again: () => open === 1 && times(1) >= 2, forget: () => gone && open === 1 && times(1) === 1,
      track: () => !block && log.some(([, sites]) => sites.length === 3), block: () => block && new Set(loose).size === 3,
    },
    solve: {
      again: run(() => { clear(); visit(1); visit(1); }), forget: run(() => { clear(); visit(1); visit(1); eat(cookies().indexOf('shoes')); visit(1); }),
      track: run(() => { clear(); [1, 0, 2].forEach(visit); }), block: run(() => { block = true; loose = []; delete jar.ads; [0, 1, 2].forEach(visit); }),
    },
    film: {
      again: async (film) => { await film.tap(...site(1)); await film.wait(0.4); await film.tap(...site(1)); },
      forget: async (film) => { await film.tap(...chip(cookies().indexOf('shoes'))); await film.wait(0.4); await film.tap(...site(1)); },
      track: async (film) => { await film.tap(...site(0)); await film.tap(...site(1)); await film.tap(...site(2)); },
      block: async (film) => { await film.press('Block it'); for (const i of [0, 1, 2]) await film.tap(...site(i)); },
    },
  };
});
