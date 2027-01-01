// How writing came about: five drawings. options.show says which one it is. Signs of old scripts are drawn as paths: not every phone has a font for them.
visual('people-writing', (stage, options) => {
  const WORD = 'stroke:none;fill:var(--text);font-size:17px;font-weight:600', PLAIN = 'stroke:none', CARD = 'fill:var(--card);stroke:none', INK = 'stroke:var(--text);stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round';
  /** A handle as large as the thing that it moves: size() gives its width and height in units of the drawing. */
  function grab(given, size) {
    const { width, height } = stage.view, handle = stage.handle(given), { box } = stage.parts.at(-1);
    const again = () => { const [w, h] = size(); Object.assign(box.style, { margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px', width: `${w / width * 100}%`, height: `${h / height * 100}%` }); };
    stage.again.push(again);
    again();
    return handle;
  }
  const line = (list) => `M${list.map(([x, y]) => `${round(x, 1)} ${round(y, 1)}`).join('L')}`;

  // ---- A rebus: pictures are read for their sound ----
  if (options.show === 'rebus') {
    const SOUNDS = { bee: 'be', leaf: 'leaf', eye: 'I', can: 'can', sea: 'see', knot: 'not' }, NAMES = Object.keys(SOUNDS);
    const PICTURES = {
      bee: (g) => { g.add('ellipse', { cx: -5, cy: -12, rx: 7, ry: 11, class: 'a area', transform: 'rotate(-20 -5 -12)' }); g.add('ellipse', { cx: 6, cy: -12, rx: 7, ry: 11, class: 'a area', transform: 'rotate(20 6 -12)' }); g.add('ellipse', { cx: 0, cy: 4, rx: 18, ry: 11, style: 'fill:var(--warn);stroke:var(--text);stroke-width:1.5' }); g.add('path', { d: 'M-7 -6V14M1 -7V15M9 -5V13M18 4h6M-15 -3l-6 -8', style: INK }); },
      leaf: (g) => { g.add('path', { d: 'M-22 14C-20 -14 4 -20 22 -16C22 6 6 20 -14 9Z', class: 'd area bold' }); g.add('path', { d: 'M-26 19C-12 6 0 -2 14 -10M-6 3l0 -11M-6 3l11 3M4 -4l0 -8', class: 'd bold' }); },
      eye: (g) => { g.add('path', { d: 'M-25 0Q0 -24 25 0Q0 22 -25 0Z', style: `${INK};fill:var(--card)` }); g.add('circle', { r: 9, class: 'a solid' }); g.add('circle', { r: 4, style: 'fill:var(--text);stroke:none' }); },
      can: (g) => { g.add('path', { d: 'M-15 -14V14A15 5 0 0 0 15 14V-14', class: 'f area bold' }); g.add('ellipse', { cx: 0, cy: -14, rx: 15, ry: 5, class: 'f bold', style: 'fill:var(--card)' }); g.add('path', { d: 'M-15 -5A15 5 0 0 0 15 -5V7A15 5 0 0 1 -15 7Z', class: 'c area bold' }); },
      sea: (g) => { for (const y of [-10, 2, 14]) g.add('path', { d: `M-26 ${y}q6.5 -9 13 0t13 0t13 0t13 0`, class: 'a heavy' }); },
      knot: (g) => { const d = 'M-27 10C-8 12 16 10 14 -4C12 -18 -10 -16 -10 -3C-10 10 8 12 27 8'; g.add('path', { d, style: 'stroke:var(--text);stroke-width:8;stroke-linecap:round' }); g.add('path', { d, style: 'stroke:var(--warn);stroke-width:5;stroke-linecap:round' }); g.add('path', { d: 'M-16 10.8L-4 10.8', style: 'stroke:var(--warn);stroke-width:5' }); },
    };
    const TRAY = NAMES.map((_, i) => [62 + (i % 3) * 118, 192 + Math.floor(i / 3) * 74]), W = 108, H = 66, SLOT = [48, 136, 224, 312], LINE = 46, row = [];
    let drag = null;
    const svg = stage.svg(360, 304, 'A row with four places for pictures, what the row says when it is read aloud, and six pictures'), base = svg.group(), over = svg.group();
    for (const x of SLOT) base.add('rect', { x: x - 41, y: LINE - 36, width: 82, height: 72, rx: 14, class: 'f dashed' });
    const tile = (g, n, x, y, w, h, held) => { g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 14, style: CARD }); g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 14, class: `e area ${held ? 'heavy' : ''}` }); PICTURES[n](g.group({ transform: `translate(${x} ${y})` })); };
    /** What is heard: pictures that make a longer word are joined. */
    const heard = () => row.map((n) => SOUNDS[n]).join(' ').replace('be leaf', 'belief').replace('can not', 'cannot');
    stage.drawn(() => {
      if (!stage.held && drag) { if (drag.y < 128 && row.length < 4) row.splice(Math.min(row.length, SLOT.filter((x) => x + 44 < drag.x).length), 0, drag.n); drag = null; }
      over.clear();
      row.forEach((n, i) => tile(over, n, SLOT[i], LINE, 82, 72));
      NAMES.forEach((n, i) => tile(over, n, ...TRAY[i], W, H));
      over.add('text', { x: 180, y: 110, class: 'middle', style: PLAIN }, row.length ? 'read aloud' : 'pull a picture up here');
      over.add('text', { x: 180, y: 140, class: 'middle', style: `${WORD};font-size:26px;fill:var(--accent)` }, row.length ? heard() : '');
      if (drag) tile(over, drag.n, drag.x, drag.y, 82, 66, true);
    });
    NAMES.forEach((n, i) => grab({
      at: () => (drag?.n === n ? [drag.x, drag.y] : TRAY[i]),
      to: (x, y) => { if (drag && drag.n !== n) return; drag = { n, x: limit(x, 42, 318), y: limit(y, 36, 268) }; },
      axes: [{ label: `Put the picture of a ${n} into the row`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v && row.length < 4) row.push(n); }, say: () => `${row.length} in the row` }],
    }, () => [W, H]));
    stage.buttons([['Take the last one away', () => { row.pop(); }], ['Clear', () => { row.length = 0; }]]);
    const GOALS = { see: ['eye', 'can', 'sea'], belief: ['bee', 'leaf'], not: ['eye', 'can', 'knot', 'sea'] }, checks = {}, solve = {}, film = {};
    for (const [k, list] of Object.entries(GOALS)) {
      checks[k] = () => !stage.held && !drag && row.join() === list.join();
      solve[k] = () => { row.splice(0, 9, ...list); stage.update(); };
      film[k] = async (f) => { if (row.length) await f.press('Clear'); for (const [i, n] of list.entries()) await f.move(TRAY[NAMES.indexOf(n)], [SLOT[i], LINE], 1); await f.wait(0.6); };
    }
    return { checks, solve, film };
  }

  // ---- How many signs: the same tale cut into words, syllables and letters, and the signs counted ----
  if (options.show === 'count') {
    const TEXTS = [
      { name: 'English', text: 'long long a·go there lived an old man and an old wom·an. one day the old man went to the moun·tain to cut wood. the old wom·an went to the riv·er to wash clothes. while she was wash·ing a gi·ant peach came float·ing down the riv·er. she took the peach home. when they cut the peach o·pen a strong lit·tle boy came out of it. the two were ver·y hap·py. the child came out of a peach so they gave him the name peach boy. he ate much rice and grew tall. ev·ery day he played on the moun·tain. one morn·ing he said that he want·ed to go to an is·land far a·way.' },
      { name: 'Japanese', text: 'mukashi mukashi aru tokoro ni ojiisan to obaasan ga imashita. aru hi ojiisan wa yama e ki o kiri ni ikimashita. obaasan wa kawa e sentaku ni ikimashita. obaasan ga kawa de sentaku o shite iru to ookina momo ga nagarete kimashita. obaasan wa momo o ie e hakobimashita. ojiisan to obaasan ga momo o kiru to naka kara genki na otokonoko ga demashita. futari wa waraimashita. kodomo wa momo kara umareta node momotarou to iu namae ni narimashita. momotarou wa gohan o takusan tabete ookiku narimashita. soshite mainichi yama de asobimashita. aru asa momotarou wa tooi shima e iku to iimashita.' },
    ];
    const KINDS = [['word', 'words', 'b'], ['syllable', 'syllables', 'a'], ['letter', 'letters', 'd']];
    const DATA = TEXTS.map((t) => {
      const seen = [new Set(), new Set(), new Set()];
      return t.text.replaceAll('.', '').split(' ').map((w) => {
        const word = w.replaceAll('·', ''), parts = [[word], t.name === 'English' ? w.split('·') : word.match(/(?:sh|ch|ts|[kgsztdnhfbpmyrwj])?[aiueo]|n/g), [...word]];
        const fresh = parts.map((list, k) => list.map((p) => { const isNew = !seen[k].has(p); seen[k].add(p); return isNew; }));
        return { word, parts, fresh, count: seen.map((s) => s.size) };
      });
    });
    const LAST = 113, MOST = 82, at = [1, 1];
    let which = 0;
    const svg = stage.svg(360, 326, 'A word cut into syllables and letters, and below it three curves: how many different signs were needed so far'), all = svg.group(), X = (n) => 34 + n / LAST * 288, Y = (v) => 286 - v / MOST * 148;
    const ruler = svg.add('text', { style: `${WORD};font-size:16px;visibility:hidden` }), wide = (t) => { ruler.textContent = t; return ruler.getComputedTextLength(); };
    const last = () => DATA[which].length;
    stage.drawn(() => {
      const list = DATA[which], n = at[which], now = list[n - 1];
      all.clear();
      KINDS.forEach(([, name, c], k) => {
        const y = 18 + k * 34;
        all.add('text', { x: 4, y: y + 5, class: c }, name);
        let x = 76;
        now.parts[k].forEach((p, i) => {
          const w = k === 2 ? Math.max(18, wide(p) + 5) : Math.max(22, wide(p) + 10), fresh = now.fresh[k][i];
          all.add('rect', { x, y: y - 14, width: w, height: 28, rx: 8, class: fresh ? `${c} area bold` : 'f' });
          all.add('text', { x: x + w / 2, y: y + 5, class: 'middle', style: `${WORD};font-size:16px;font-weight:${fresh ? 700 : 400}` }, p);
          x += w + (k === 2 ? 2 : 3);
        });
      });
      for (const v of [0, 40, 80]) { all.add('path', { d: `M34 ${Y(v)}H322`, class: v ? 'grid' : 'axis' }); all.add('text', { x: 27, y: Y(v) + 5, class: 'end', style: PLAIN }, v); }
      all.add('text', { x: 4, y: 128, style: PLAIN }, 'different signs so far');
      const ends = KINDS.map(([, , c], k) => {
        all.add('path', { d: line([[X(0), Y(0)], ...list.slice(0, n).map((w, i) => [X(i + 1), Y(w.count[k])])]), class: `${c} heavy`, style: 'stroke-linejoin:round' });
        all.add('circle', { cx: X(n), cy: Y(now.count[k]), r: 4, class: `${c} solid` });
        return { c, v: now.count[k], y: Y(now.count[k]) };
      }).sort((a, b) => a.y - b.y);
      // The numbers at the ends of the curves keep 15 units between them.
      for (let i = 1; i < 3; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 15);
      const over = Math.max(0, ends[2].y - 275);
      for (let i = 2; i >= 0; i--) { ends[i].y = i === 2 ? ends[2].y - over : Math.min(ends[i].y, ends[i + 1].y - 15); all.add('text', { x: X(n) + 9, y: ends[i].y + 5, class: `${ends[i].c} strong` }, ends[i].v); }
      all.add('path', { d: `M${X(n)} 138V300`, class: 'e dashed' });
      all.add('circle', { cx: X(n), cy: 306, r: 14, class: 'e halo' });
      all.add('circle', { cx: X(n), cy: 306, r: 9, class: 'e grip' });
    });
    stage.handle({
      at: () => [X(at[which]), 306], way: 'sideways', to: (x) => { at[which] = limit(Math.round((x - 34) / 288 * LAST), 1, last()); },
      axes: [{ label: 'Words read', min: 1, max: LAST, step: 1, get: () => at[which], set: (v) => { at[which] = Math.min(v, last()); }, say: (v) => `${v} words, the last one is ${DATA[which][Math.min(v, last()) - 1].word}` }],
    });
    stage.choice({ label: 'The language', options: TEXTS.map((t) => t.name), get: () => which, set: (v) => { which = v; } });
    const is = (w, n) => () => !stage.held && which === w && at[w] >= (n ?? DATA[w].length), go = (w, n) => () => { which = w; at[w] = n ?? DATA[w].length; stage.update(); };
    const show = (w, n) => async (f) => { if (which !== w) await f.press(TEXTS[w].name); await f.move([X(at[w]), 306], [X(n ?? DATA[w].length), 306], 2.6); await f.wait(0.6); };
    return { checks: { ten: is(0, 20), english: is(0), japanese: is(1) }, solve: { ten: go(0, 20), english: go(0), japanese: go(1) }, film: { ten: show(0, 20), english: show(0), japanese: show(1) } };
  }

  // ---- From an ox's head to A: a letter through about 1900 years ----
  if (options.show === 'letter') {
    // The same strokes at each time, in a square from -50 to 50, and how far the whole has turned. Between two times they are mixed.
    const TIMES = [-1800, -1000, -700, -400, 1], SCRIPTS = ['early Semitic letters', 'Phoenician', 'early Greek', 'Greek', 'Latin'];
    const LETTERS = [
      { name: 'A', was: 'ox', turn: [0, 90, 90, 180, 180], strokes: [
        [[[-46, -40], [-30, -18], [-20, -14], [0, 46]], [[-36, -34], [-24, -12], [-12, 14], [0, 42]], [[-32, -36], [-22, -12], [-11, 14], [0, 42]], [[-32, -42], [-22, -16], [-11, 12], [0, 42]], [[-32, -42], [-22, -16], [-11, 12], [0, 42]]],
        [[[46, -40], [30, -18], [20, -14], [0, 46]], [[36, -34], [24, -12], [12, 14], [0, 42]], [[32, -36], [22, -12], [11, 14], [0, 42]], [[32, -42], [22, -16], [11, 12], [0, 42]], [[32, -42], [22, -16], [11, 12], [0, 42]]],
        [[[-20, -14], [0, -18], [20, -14]], [[-42, -4], [0, -4], [42, -4]], [[-24, -8], [0, -8], [24, -8]], [[-20, -12], [0, -12], [20, -12]], [[-20, -12], [0, -12], [20, -12]]],
      ], eyes: true },
      { name: 'M', was: 'water', turn: [0, 0, 0, 0, 0], strokes: [
        [[[-48, 6], [-32, -10], [-16, 6], [0, -10], [16, 6], [32, -10], [48, 6]], [[-44, -28], [-30, -2], [-18, -32], [-6, -2], [12, -30], [22, 6], [12, 46]], [[-36, 46], [-34, 4], [-32, -32], [-10, 2], [12, -30], [25, 4], [26, 10]], [[-38, 38], [-34, 0], [-30, -38], [0, 14], [30, -38], [34, 0], [38, 38]], [[-38, 38], [-34, 0], [-30, -38], [0, 30], [30, -38], [34, 0], [38, 38]]],
      ] },
      { name: 'O', was: 'eye', turn: [0, 0, 0, 0, 0], round: [[46, 22, 1], [26, 26, 0], [26, 26, 0], [34, 36, 0], [34, 38, 0]] },
    ];
    const AT = [40, 168, 216, 264, 328], X0 = 40, X1 = 328, TL = 232, CX = 180, CY = 104, S = 1.5; // the places of the five times on the line: to scale
    for (let i = 0; i < 5; i++) AT[i] = X0 + (TIMES[i] + 1800) / 1801 * (X1 - X0);
    let which = 0, year = -1800;
    /** Mixes a list for each time at the year: f takes two and a part. */
    const mixed = (list, f) => { let i = 0; while (i < 3 && year > TIMES[i + 1]) i++; return f(list[i], list[i + 1], limit((year - TIMES[i]) / (TIMES[i + 1] - TIMES[i]), 0, 1)); };
    const mix = (a, b, p) => a + (b - a) * p, soft = (a, b, p) => mix(a, b, p * p * (3 - 2 * p));
    function glyph(g, l, at) {
      const a = at === undefined ? mixed(l.turn, soft) : l.turn[at], t = g.group({ transform: `rotate(${round(a, 1)})` }), style = `stroke:var(--accent);stroke-width:${at === undefined ? 7 : 9};stroke-linecap:round;stroke-linejoin:round`;
      if (l.round) {
        const [rx, ry, pupil] = at === undefined ? [0, 1, 2].map((k) => mixed(l.round, (p, q, s) => mix(p[k], q[k], s))) : l.round[at], c = mix(0.5523, 0.22, pupil), d = mix(0.5523, 0.5, pupil);
        t.add('path', { d: `M${-rx} 0C${-rx} ${-ry * c} ${-rx * d} ${-ry} 0 ${-ry}S${rx} ${-ry * c} ${rx} 0S${rx * d} ${ry} 0 ${ry}S${-rx} ${ry * c} ${-rx} 0Z`, style });
        if (pupil > 0.02) t.add('circle', { r: 9 * pupil, style: 'fill:var(--accent);stroke:none' });
        return;
      }
      for (const s of l.strokes) t.add('path', { d: line(at === undefined ? mixed(s, (p, q, k) => p.map((v, i) => [mix(v[0], q[i][0], k), mix(v[1], q[i][1], k)])) : s[at]), style });
      const see = at === undefined ? limit(1 - (year + 1800) / 400, 0, 1) : at === 0 ? 1 : 0;
      if (l.eyes && see > 0.02) for (const x of [-9, 9]) t.add('circle', { cx: x, cy: 0, r: 3.5 * see, style: 'fill:var(--accent);stroke:none' });
    }
    const words = () => (year < 0 ? `about ${Math.round(-year / 50) * 50 || 50} BCE` : 'about the year 1');
    const near = () => TIMES.findIndex((t) => Math.abs(t - year) <= 60);
    const svg = stage.svg(360, 318, 'A letter that changes its shape, and a line of time below it'), all = svg.group();
    stage.drawn(() => {
      const l = LETTERS[which], n = near(), x = X0 + (year + 1800) / 1801 * (X1 - X0);
      all.clear();
      all.add('rect', { x: 92, y: 16, width: 176, height: 172, rx: 24, class: 'e area plain', style: 'fill-opacity:.1' });
      glyph(all.group({ transform: `translate(${CX} ${CY}) scale(${S})` }), l);
      all.add('text', { x: 46, y: 60, class: 'middle', style: PLAIN }, 'began as');
      all.add('text', { x: 46, y: 80, class: 'middle', style: WORD }, l.was);
      all.add('text', { x: 314, y: 60, class: 'middle', style: PLAIN }, 'became');
      all.add('text', { x: 314, y: 80, class: 'middle', style: WORD }, l.name);
      all.add('path', { d: `M${X0} ${TL}H${X1}`, class: 'f heavy' });
      TIMES.forEach((_, i) => { all.add('circle', { cx: AT[i], cy: TL, r: 5, class: `${i === n ? 'e' : 'f'} solid` }); glyph(all.group({ transform: `translate(${AT[i]} ${TL + 38}) scale(.32)` }), l, i); });
      all.add('circle', { cx: x, cy: TL, r: 15, class: 'e halo' });
      all.add('circle', { cx: x, cy: TL, r: 10, class: 'e grip' });
      all.add('text', { x: 180, y: 311, class: 'middle', style: WORD }, `${words()}${n < 0 ? '' : `: ${SCRIPTS[n]}`}`);
    });
    const settle = (v) => { const n = TIMES.find((t) => Math.abs(t - v) < 45); return n ?? v; };
    stage.handle({
      at: () => [X0 + (year + 1800) / 1801 * (X1 - X0), TL], way: 'sideways', to: (x) => { year = settle(limit(-1800 + (x - X0) / (X1 - X0) * 1801, -1800, 1)); },
      axes: [{ label: 'The year', min: -1800, max: 1, step: 25, get: () => year, set: (v) => { year = settle(v); }, say: words }],
    });
    stage.choice({ label: 'The letter', options: LETTERS.map((l) => l.name), get: () => which, set: (v) => { if (which !== v) { which = v; year = -1800; } } });
    const is = (w, t) => () => !stage.held && which === w && Math.abs(year - t) <= 60, go = (w, t) => () => { which = w; year = t; stage.update(); };
    const show = (w, t) => async (f) => { if (which !== w) await f.press(LETTERS[w].name); const p = (v) => [X0 + (v + 1800) / 1801 * (X1 - X0), TL]; await f.move(p(year), p(t), 3); await f.wait(0.6); };
    return { checks: { side: is(0, -1000), head: is(0, 1), water: is(1, 1), eye: is(2, 1) }, solve: { side: go(0, -1000), head: go(0, 1), water: go(1, 1), eye: go(2, 1) }, film: { side: show(0, -1000), head: show(0, 1), water: show(1, 1), eye: show(2, 1) } };
  }

  // ---- Hangul: a head cut open, and the letter that has the shape of the tongue or the mouth ----
  if (options.show === 'mouth') {
    const REST = [108, 140], BACK = [136, 110], TIP = [72, 116], OPEN = 164, SHUT = 132;
    let hand = [...REST], lip = OPEN, more = 0;
    const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), shut = () => lip < SHUT + 7;
    const weight = (goal) => limit(1 - far(hand, goal) / far(REST, goal), 0, 1);
    /** What is said now: k, n, m or nothing. */
    const sound = () => (shut() ? 'm' : weight(BACK) > 0.8 ? 'k' : weight(TIP) > 0.8 ? 'n' : null);
    const POSES = {
      rest: [[92, 190], [76, 168], [64, 152], [84, 142], [108, 136], [134, 142], [150, 166], [153, 214]],
      k: [[92, 190], [80, 172], [74, 160], [92, 152], [114, 130], [138, 105], [156, 136], [155, 214]],
      n: [[92, 190], [76, 160], [63, 118], [77, 126], [96, 146], [126, 154], [148, 174], [153, 214]],
    };
    // Letters in a square of 0 to 100, with more strokes each time, and how they sound.
    const SIGNS = {
      k: [['M14 18H84V90', 'g'], ['M14 18H84V90M14 52H84', 'k']],
      n: [['M18 12V84H90', 'n'], ['M88 16H18V84H90', 'd'], ['M88 14H18V84H90M18 49H84', 't']],
      m: [['M18 18H82V82H18Z', 'm'], ['M20 12V86H80V12M20 46H80', 'b'], ['M12 16H88M12 84H88M34 16V84M66 16V84', 'p']],
    };
    const SAYS = { k: 'Back of the tongue up', n: 'Tip of the tongue up', m: 'Lips closed' };
    const svg = stage.svg(360, 286, 'A head cut open, seen from the side, with tongue and lips, and beside it a letter of the Korean alphabet'), all = svg.group();
    const curve = (p) => { let d = `M${p[0].map((v) => round(v, 1)).join(' ')}`; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] ?? p[i], b = p[i], c = p[i + 1], e = p[i + 2] ?? c; d += `C${round(b[0] + (c[0] - a[0]) / 6, 1)} ${round(b[1] + (c[1] - a[1]) / 6, 1)} ${round(c[0] - (e[0] - b[0]) / 6, 1)} ${round(c[1] - (e[1] - b[1]) / 6, 1)} ${round(c[0], 1)} ${round(c[1], 1)}`; } return d; };
    stage.drawn(() => {
      if (!stage.held) { if (weight(BACK) > 0.7) hand = [...BACK]; else if (weight(TIP) > 0.7) hand = [...TIP]; if (lip < SHUT + 9) lip = SHUT; }
      const s = sound(), wk = weight(BACK), wn = weight(TIP), jaw = (lip - OPEN) * 0.6, nose = s === 'm' || s === 'n';
      all.clear();
      // The head, with the lower jaw that follows the lip.
const draw = { class: 'f', style: 'stroke-width:3;stroke-linejoin:round;stroke-linecap:round;fill:none' };
      all.add('path', { d: `M206 262V60C206 20 170 8 128 8C84 8 62 28 60 54C58 66 38 84 34 94C32 102 44 104 46 110C40 114 34 118 36 126C38 130 46 130 54 128L58 122C74 102 104 94 132 98L${nose ? '148 108L154 126' : '152 96L171 102'}`, ...draw });
      all.add('path', { d: 'M172 78V262', ...draw });
      all.add('path', { d: `M116 262C118 ${240 + jaw} 90 ${226 + jaw} 62 ${218 + jaw}C42 ${212 + jaw} 42 ${194 + jaw} 46 ${182 + jaw}C34 ${lip + 14} 32 ${lip + 2} 40 ${lip - 2}C48 ${lip - 4} 54 ${lip} 58 ${lip + 6}L72 ${182 + jaw * 0.5}C90 206 128 204 152 226V262`, ...draw });
      all.add('path', { d: `M52 129l4 13l5 -17Z`, class: 'f solid' });
      all.add('path', { d: `M54 ${lip + 1}l5 -12l5 16Z`, class: 'f solid' });
      const tongue = POSES.rest.map((p, i) => [0, 1].map((k) => p[k] + (POSES.k[i][k] - p[k]) * wk + (POSES.n[i][k] - p[k]) * wn));
      all.add('path', { d: `${curve(tongue)}C130 210 104 206 92 190Z`, class: 'c area bold' });
      // The shape of the letter, laid over the mouth.
      const over = { k: 'M82 112H148V188', n: 'M64 112V166H142', m: 'M26 112H70V156H26Z' }[s];
      if (over) all.add('path', { d: over, style: 'stroke:var(--accent);stroke-width:8;stroke-linejoin:round;stroke-opacity:.85' });
      for (const [x, y, c] of [[...hand, 'b'], [38, lip + 8, 'a']]) { all.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` }); all.add('circle', { cx: x, cy: y, r: 9, class: `${c} grip` }); }
      // The letter.
      all.add('rect', { x: 226, y: 40, width: 128, height: 128, rx: 22, class: 'e area plain', style: 'fill-opacity:.1' });
      if (s) {
        const [d, name] = SIGNS[s][Math.min(more, SIGNS[s].length - 1)];
        all.add('path', { d, transform: 'translate(245 59) scale(.9)', style: 'stroke:var(--accent);stroke-width:10;stroke-linejoin:round;stroke-linecap:round' });
        all.add('text', { x: 290, y: 206, class: 'middle', style: `${WORD};font-size:32px` }, name);
        all.add('text', { x: 290, y: 236, class: 'middle', style: PLAIN }, SAYS[s]);
      } else all.add('text', { x: 290, y: 108, class: 'middle', style: PLAIN }, 'no letter here');
    });
    stage.handle({
      at: () => hand, to: (x, y) => { hand = [limit(x, 68, 138), limit(y, 108, 146)]; },
      axes: [{ label: 'Tongue, from tip to back', min: 68, max: 138, step: 2, get: () => hand[0], set: (v) => { hand = v < 84 ? [v, TIP[1]] : v > 126 ? [v, BACK[1]] : [v, REST[1]]; }, say: () => ({ k: 'back up', n: 'tip up' })[sound()] ?? 'at rest' }],
    });
    stage.handle({
      at: () => [38, lip + 8], way: 'upright', to: (_, y) => { lip = limit(y - 8, SHUT, OPEN); },
      axes: [{ label: 'Lower lip', min: -OPEN, max: -SHUT, step: 4, get: () => -lip, set: (v) => { lip = -v; }, say: () => (shut() ? 'closed' : 'open') }],
    });
    stage.choice({ label: 'Strokes', options: ['Basic', 'One more', 'Two more'], get: () => more, set: (v) => { more = v; } });
    const is = (s, m = null) => () => !stage.held && sound() === s && (m === null || more === m), LABEL = ['Basic', 'One more', 'Two more'];
    const go = (h, l, m) => () => { hand = [...h]; lip = l; more = m ?? more; stage.update(); };
    const show = (h, l, m) => async (f) => { if (lip !== l) await f.move([38, lip + 8], [38, l + 8], 1); if (far(hand, h) > 2) await f.move([...hand], h, 1.3); if (m !== undefined && more !== m) { if (m === 2) await f.press(LABEL[1], 0.8); await f.press(LABEL[m]); } await f.wait(0.6); };
    return { checks: { k: is('k'), n: is('n'), m: is('m'), p: is('m', 2) }, solve: { k: go(BACK, OPEN), n: go(TIP, OPEN), m: go(REST, SHUT), p: go(REST, SHUT, 2) }, film: { k: show(BACK, OPEN), n: show(TIP, OPEN), m: show(REST, SHUT), p: show(REST, SHUT, 2) } };
  }

  // ---- Two names in ovals: a sign that is known from one is looked for in the other ----
  if (options.show === 'ovals') {
    const SIGNS = {
      P: (g) => g.add('rect', { x: -11, y: -11, width: 22, height: 22, style: INK }),
      T: (g) => g.add('path', { d: 'M-13 7A13 13 0 0 1 13 7Z', style: INK }),
      O: (g) => g.add('path', { d: 'M-9 17C-5 6 9 4 9 -7C9 -19 -9 -19 -9 -7C-9 4 5 6 10 17', style: INK }),
      L: (g) => { g.add('path', { d: 'M-17 12H14C16 6 14 -1 8 -3C5 -4 2 -4 -1 -4M-17 12C-18 9 -15 8 -10 8M-10 8C-10 5 -11 3 -12 1L-15 0C-17 -1 -16 -4 -14 -5C-14 -10 -10 -13 -6 -12L-4 -14L-2 -10C2 -6 1 2 -4 5M5 12C3 7 6 3 10 4M14 10C19 8 18 2 15 -1', style: INK }); g.add('circle', { cx: -10, cy: -6, r: 0.8, style: INK }); },
      M: (g) => g.add('path', { d: 'M-15 4H15V-3H-9Z', style: INK }),
      EE: (g) => { for (const x of [-7, 7]) g.add('path', { d: `M${x - 3} 17V-4C${x - 3} -12 ${x} -16 ${x + 4} -17C${x + 5} -10 ${x + 4} -3 ${x - 3} 1`, style: INK }); },
      S: (g) => g.add('path', { d: 'M-5 17V-10C-5 -19 7 -19 7 -10V-2', style: INK }),
      K: (g) => g.add('path', { d: 'M-13 9H13V-9C6 -8 -8 -2 -13 9Z', style: INK }),
      E: (g) => g.add('path', { d: 'M-4 17V-4C-4 -12 0 -16 5 -17C6 -10 5 -3 -4 1', style: INK }),
      A: (g) => { g.add('path', { d: 'M-11 -13C-10 -18 -3 -18 -3 -13C-3 -7 3 -5 8 2L15 13L6 9C1 11 -5 9 -6 3C-7 -2 -8 -5 -7 -9L-13 -8ZM-1 10V17H-5M4 10V17H0', style: INK }); g.add('circle', { cx: -7, cy: -13, r: 0.8, style: INK }); },
      D: (g) => g.add('path', { d: 'M-16 -3H-2L5 -9L8 -6L4 -2H16M16 -2V2H4M15 2V6H2C-3 6 -5 4 -16 4', style: INK }),
      R: (g) => g.add('path', { d: 'M-15 0Q0 -12 15 0Q0 12 -15 0Z', style: INK }),
    };
    const FIRST = [['P', 'P'], ['T', 'T'], ['O', 'O'], ['L', 'L'], ['M', 'M'], ['EE', 'E'], ['S', 'S']], SECOND = ['K', 'L', 'E', 'O', 'P', 'A', 'D', 'R', 'A'];
    const CARDS = ['P', 'T', 'L', 'O'], ANSWER = ['K', 'L', 'E', 'O', 'P', 'A', 'T', 'R', 'A'], NAMES = ['BERENIKE', 'KLEOPATRA', 'ARSINOE'];
    const X1 = (i) => 60 + i * 40, X2 = (i) => 30 + i * 37.5, Y1 = 32, Y2 = 142, START = [70, 260], BIN = [286, 260];
    const known = Array(9).fill(null);
    let card = 0, drag = null, name = null, said = '';
    const oval = (g, x1, x2, y) => { g.add('rect', { x: x1, y: y - 27, width: x2 - x1, height: 54, rx: 26, class: 'b area bold', style: 'fill-opacity:.12' }); g.add('path', { d: `M${x2 + 3} ${y - 22}V${y + 22}`, class: 'b bold' }); };
    const svg = stage.svg(360, 306, 'Two ovals with Egyptian signs. The sounds of the first are known. Below, a card with a sign from the first'), all = svg.group();
    /** What a card on a place does: a sign on the same sign stays. */
    function place() {
      const c = CARDS[card], { x, y } = drag, i = limit(Math.round((x - 30) / 37.5), 0, 8);
      drag = null;
      if (y > 212) { if (x < 200) return; if (c === 'T') { said = 'Right: this sign isn\'t in the lower oval.'; card++; } else said = 'Look again: it is there.'; return; }
      if (SECOND[i] === c) { known[i] = c; said = `${c} is found.`; card++; } else said = 'Another sign. Look again.';
    }
    stage.drawn(() => {
      if (!stage.held && drag) place();
      all.clear();
      oval(all, 34, 326, Y1);
      FIRST.forEach(([s, t], i) => { SIGNS[s](all.group({ transform: `translate(${X1(i)} ${Y1})` })); all.add('text', { x: X1(i), y: Y1 + 47, class: `middle strong ${CARDS[card] === s ? 'e' : ''}` }, t); });
      oval(all, 4, 352, Y2);
      const row = name === null ? known : [...NAMES[name]];
      SECOND.forEach((s, i) => {
        SIGNS[s](all.group({ transform: `translate(${X2(i)} ${Y2}) scale(.94)` }));
        const t = row[i], sure = known[i];
        if (t) all.add('text', { x: X2(i), y: Y2 + 48, class: `middle ${name === null || t === sure ? 'd' : sure ? 'c' : ''}`, style: 'stroke:none;font-size:18px;font-weight:700' }, t); else all.add('path', { d: `M${X2(i) - 7} ${Y2 + 48}h14`, class: 'f' });
      });
      const clash = name !== null && known.some((k, i) => k && NAMES[name][i] !== k);
      all.add('text', { x: 180, y: 214, class: 'middle', style: PLAIN }, name === null ? said : clash ? 'Red: these don\'t fit what you found.' : NAMES[name].length === 9 && card >= 4 ? 'All that you found fits.' : 'Find the other signs first.');
      if (card < 4) {
        all.add('rect', { x: BIN[0] - 62, y: BIN[1] - 30, width: 124, height: 60, rx: 16, class: 'f dashed' });
        all.add('text', { x: BIN[0], y: BIN[1] + 5, class: 'middle', style: PLAIN }, 'not in there');
        const [x, y] = drag ? [drag.x, drag.y] : START;
        if (!drag) all.add('text', { x: 116, y: 265, style: PLAIN }, `sounds ${CARDS[card]}`);
        all.add('rect', { x: x - 24, y: y - 28, width: 48, height: 56, rx: 12, style: `${CARD};fill-opacity:${drag ? 0.75 : 1}` });
        all.add('rect', { x: x - 24, y: y - 28, width: 48, height: 56, rx: 12, class: 'e area bold', style: 'fill-opacity:.2' });
        SIGNS[CARDS[card]](all.group({ transform: `translate(${x} ${y})` }));
      } else all.add('text', { x: 180, y: 264, class: 'middle', style: WORD }, name === 1 ? 'K, E, A, T and R are new.' : 'Which name has L, O and P there?');
    });
    const handle = grab({
      at: () => (drag ? [drag.x, drag.y] : START), to: (x, y) => { if (card < 4) { name = null; drag = { x: limit(x, 24, 336), y: limit(y, 30, 274) }; } },
      axes: [{ label: 'Put the card on sign number', min: 0, max: 10, step: 1, get: () => 0, set: (v) => { if (card < 4 && v) { drag = v > 9 ? { x: BIN[0], y: BIN[1] } : { x: X2(v - 1), y: Y2 }; place(); } }, say: () => (card < 4 ? `Card ${CARDS[card]}. ${said}` : 'All cards are placed') }],
    }, () => [64, 68]);
    stage.again.push(() => handle.show(card < 4));
    stage.choice({ label: 'The name', options: ['Berenike', 'Kleopatra', 'Arsinoe'], get: () => name, set: (v) => { name = v; } });
    const spot = () => (CARDS[card] === 'T' ? BIN : [X2(SECOND.indexOf(CARDS[card])), Y2]);
    const put = (n) => { while (card < n) { const [x, y] = spot(); drag = { x, y }; place(); } };
    const pull = async (f, n) => { while (card < n) await f.move(START, spot(), 1.2); await f.wait(0.4); };
    return {
      checks: { one: () => !stage.held && card > 0, all: () => !stage.held && card > 3, name: () => !stage.held && card > 3 && name === 1 },
      solve: { one: () => { put(1); stage.update(); }, all: () => { put(4); stage.update(); }, name: () => { put(4); name = 1; stage.update(); } },
      film: { one: (f) => pull(f, 1), all: (f) => pull(f, 4), name: async (f) => { await pull(f, 4); await f.press('Berenike'); await f.wait(1); await f.press('Kleopatra'); await f.wait(0.8); } },
    };
  }
  return {};
});
