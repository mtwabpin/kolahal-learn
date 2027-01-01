// How languages are related: five drawings. options.show says which one it is.
visual('people-languages', (stage, options) => {
  const WORD = 'stroke:none;fill:var(--text);font-size:17px;font-weight:600', PLAIN = 'stroke:none', CARD = 'fill:var(--card);stroke:none';
  /** A handle as large as the thing that it moves: size() gives its width and height in units of the drawing. */
  function grab(given, size) {
    const { width, height } = stage.view, handle = stage.handle(given), { box } = stage.parts.at(-1);
    const again = () => { const [w, h] = size(); Object.assign(box.style, { margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px', width: `${w / width * 100}%`, height: `${h / height * 100}%` }); };
    stage.again.push(again);
    again();
    return handle;
  }

  // ---- Nine languages in three columns: the words that look alike belong together ----
  if (options.show === 'nine') {
    const WORDS = ['water', 'hand', 'night', 'three'];
    // Language, family, and its words in the order of WORDS.
    const ALL = [
      ['English', 0, 'water', 'hand', 'night', 'three'], ['Spanish', 1, 'agua', 'mano', 'noche', 'tres'], ['Turkish', 2, 'su', 'el', 'gece', 'üç'],
      ['Italian', 1, 'acqua', 'mano', 'notte', 'tre'], ['Turkmen', 2, 'suw', 'el', 'gije', 'üç'], ['German', 0, 'Wasser', 'Hand', 'Nacht', 'drei'],
      ['Azerbaijani', 2, 'su', 'əl', 'gecə', 'üç'], ['Swedish', 0, 'vatten', 'hand', 'natt', 'tre'], ['Portuguese', 1, 'água', 'mão', 'noite', 'três'],
    ];
    const X = [61, 180, 299], Y = [44, 106, 168], W = 108, H = 54, cell = ALL.map((_, i) => i), seen = new Set(); // cell[i]: the place of language i
    let word = 0, drag = null;
    const spot = (c) => [X[c % 3], Y[Math.floor(c / 3)]], column = (k) => ALL.filter((_, i) => cell[i] % 3 === k), same = (k) => column(k).every((l) => l[1] === column(k)[0][1]);
    const sorted = () => [0, 1, 2].every(same), swap = (i, c) => { const j = cell.indexOf(c); cell[j] = cell[i]; cell[i] = c; };
    const near = (x, y) => { const a = limit(Math.round((x - X[0]) / 119), 0, 2), b = limit(Math.round((y - Y[0]) / 62), 0, 2); return 3 * b + a; };
    const svg = stage.svg(360, 228, 'Nine tiles in three columns, each with a word and the language it is from'), back = svg.group(), tiles = svg.group();
    stage.drawn(() => {
      if (!stage.held && drag) { swap(drag.i, near(drag.x, drag.y)); drag = null; }
      if (sorted() && !drag) seen.add(word);
      back.clear();
      tiles.clear();
      for (const k of [0, 1, 2]) {
        const on = !drag && same(k);
        back.add('rect', { x: X[k] - 58, y: 10, width: 116, height: 192, rx: 18, class: on ? 'd area bold' : 'f area plain', style: on ? 'fill-opacity:.2' : 'fill-opacity:.1' });
        if (on) back.add('text', { x: X[k], y: 221, class: 'd strong middle' }, 'alike');
      }
      const order = ALL.map((_, i) => i).sort((a, b) => (drag?.i === a) - (drag?.i === b));
      for (const i of order) {
        const held = drag?.i === i, [x, y] = held ? [drag.x, drag.y] : spot(cell[i]);
        tiles.add('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 12, style: CARD });
        tiles.add('rect', { x: x - W / 2, y: y - H / 2, width: W, height: H, rx: 12, class: `e area ${held ? 'heavy' : ''}` });
        tiles.add('text', { x, y: y + 1, class: 'middle', style: `${WORD};font-size:19px` }, ALL[i][2 + word]);
        tiles.add('text', { x, y: y + 20, class: 'middle', style: PLAIN }, ALL[i][0]);
      }
    });
    ALL.forEach((l, i) => grab({
      at: () => (drag?.i === i ? [drag.x, drag.y] : spot(cell[i])),
      to: (x, y) => { if (drag && drag.i !== i) return; drag = { i, x: limit(x, 56, 304), y: limit(y, 30, 190) }; },
      axes: [
        { label: `${l[0]}, column`, min: 0, max: 2, step: 1, get: () => cell[i] % 3, set: (v) => swap(i, Math.floor(cell[i] / 3) * 3 + v), say: (v) => `column ${v + 1}` },
        { label: `${l[0]}, row`, min: 0, max: 2, step: 1, get: () => Math.floor(cell[i] / 3), set: (v) => swap(i, v * 3 + cell[i] % 3), say: (v) => `row ${v + 1}` },
      ],
    }, () => [W, H]));
    stage.choice({ label: 'The word', options: WORDS, get: () => word, set: (v) => { word = v; } });
    /** The swaps that are still missing: [language, place]. */
    function missing() {
      const at = [...cell], out = [], kind = (c) => ALL[at.indexOf(c)][1];
      for (let k = 0; k < 2; k++) {
        const list = [k, k + 3, k + 6], count = [0, 1, 2].map((f) => list.filter((c) => kind(c) === f).length), free = [0, 1, 2].filter((f) => ![...Array(k).keys()].some((q) => kind(q) === f));
        const goal = free.sort((a, b) => count[b] - count[a])[0];
        for (const c of list) {
          if (kind(c) === goal) continue;
          const i = ALL.findIndex((l, n) => l[1] === goal && at[n] % 3 > k), j = at.indexOf(c);
          out.push([i, at[i], c]);
          [at[i], at[j]] = [c, at[i]];
        }
      }
      return out;
    }
    const sort = () => { for (const [i, , c] of missing()) swap(i, c); };
    const look = (list) => async (film) => { for (const [, a, b] of missing()) await film.move(spot(a), spot(b), 0.9); for (const v of list) { await film.press(WORDS[v]); await film.wait(0.8); } };
    return {
      checks: { sort: () => !stage.held && !drag && sorted(), others: () => !stage.held && sorted() && seen.has(1) && seen.has(2), three: () => !stage.held && sorted() && word === 3 },
      solve: { sort: () => { sort(); stage.update(); }, others: () => { sort(); word = 1; stage.update(); word = 2; stage.update(); }, three: () => { sort(); word = 3; stage.update(); } },
      film: { sort: look([]), others: look([1, 2]), three: look([3]) },
    };
  }

  // ---- Three drums: a sound of Latin is turned, and all words that begin with it change together ----
  if (options.show === 'sounds') {
    // The sounds on a drum, the one that English has, and Latin words with an old English word and one that came later.
    const DRUMS = [
      { list: ['p', 'b', 'v', 'f'], words: [['pater', 'father', 'paternal'], ['pedem', 'foot', 'pedal'], ['plēnus', 'full', 'plenty']] },
      { list: ['t', 'd', 's', 'th'], words: [['trēs', 'three', 'triple'], ['tenuis', 'thin', 'tenuous'], ['tumēre', 'thumb', 'tumor']] },
      { list: ['c', 'g', 'sh', 'h'], words: [['canis', 'hound', 'canine'], ['cornū', 'horn', 'cornet'], ['cordis', 'heart', 'cordial']] },
    ];
    const at = [0, 0, 0], from = [null, null, null], TOP = 24, STEP = 96, GAP = 28, mid = (i) => TOP + i * STEP + 44;
    let later = 0;
    const svg = stage.svg(360, 312, 'Three drums with sounds, and beside each three Latin words, the same words with the new sound, and English words'), all = svg.group();
    const split = (words, n) => [words.slice(0, n), words.slice(n)];
    stage.drawn(() => {
      if (!stage.held) from.fill(null);
      all.clear();
      [[142, 'Latin'], [222, 'changed'], [310, 'English']].forEach(([x, t], i) => all.add('text', { x, y: 14, class: `middle ${i === 1 ? 'e' : ''}` }, t));
      DRUMS.forEach((d, i) => {
        const y = mid(i), now = d.list[at[i]];
        all.add('rect', { x: 4, y: y - 44, width: 88, height: 88, rx: 16, class: 'e area', style: 'fill-opacity:.1' });
        all.add('rect', { x: 8, y: y - 17, width: 80, height: 34, rx: 11, class: 'e area bold' });
        for (const k of [-1, 0, 1]) if (d.list[at[i] + k]) all.add('text', { x: 48, y: y + k * GAP + (k ? 5 : 7), class: 'middle', style: k ? 'stroke:none;font-size:14px' : `${WORD};font-size:21px` }, d.list[at[i] + k]);
        d.words.forEach((w, k) => {
          const row = y + (k - 1) * 29, english = w[1 + later], start = i === 1 && !later ? 2 : 1, hit = english.slice(0, start) === now;
          all.add('text', { x: 142, y: row + 5, class: 'middle', style: 'stroke:none;font-size:15px' }, w[0]);
          const line = all.add('text', { x: 222, y: row + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:15px' });
          for (const [t, c] of [[now, 'accent'], [w[0].slice(1), null]]) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); p.textContent = t; if (c) p.setAttribute('style', `fill:var(--${c});font-weight:700`); line.append(p); }
          if (hit) all.add('rect', { x: 270, y: row - 13, width: 80, height: 26, rx: 9, class: 'd area bold' });
          const e = all.add('text', { x: 310, y: row + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-size:15px' });
          split(english, start).forEach((t, n) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); p.textContent = t; if (!n) p.setAttribute('style', `font-weight:700;fill:var(--${hit ? 'good' : 'text'})`); e.append(p); });
        });
      });
    });
    DRUMS.forEach((d, i) => grab({
      at: () => [48, mid(i)], way: 'upright',
      to: (_, y) => { from[i] ??= at[i]; at[i] = limit(from[i] - Math.round((y - mid(i)) / GAP), 0, 3); },
      axes: [{ label: `The sound in place of ${d.list[0]}`, min: 0, max: 3, step: 1, get: () => at[i], set: (v) => { at[i] = v; }, say: (v) => d.list[v] }],
    }, () => [88, 88]));
    stage.choice({ label: 'English words', options: ['Old words', 'Came later'], get: () => later, set: (v) => { later = v; } });
    const goal = { f: [0, [3, null, null]], all: [0, [3, 3, 3]], later: [1, [0, 0, 0]] };
    const checks = {}, solve = {}, film = {};
    for (const [name, [l, list]] of Object.entries(goal)) {
      checks[name] = () => !stage.held && later === l && list.every((v, i) => v === null || at[i] === v);
      solve[name] = () => { later = l; list.forEach((v, i) => { if (v !== null) at[i] = v; }); stage.update(); };
      film[name] = async (f) => {
        if (later !== l) { await f.press(['Old words', 'Came later'][l]); await f.wait(0.8); }
        for (let i = 0; i < 3; i++) if (list[i] !== null && at[i] !== list[i]) await f.move([48, mid(i)], [48, mid(i) - (list[i] - at[i]) * GAP], 1.2);
        await f.wait(0.4);
      };
    }
    return { checks, solve, film };
  }

  // ---- A tree of languages, and two pins: where do their branches meet? ----
  if (options.show === 'tree') {
    const WORDS = ['name', 'two', 'new'];
    const LEAVES = [
      ['Portuguese', 'latin', 'nome', 'dois', 'novo'], ['Spanish', 'latin', 'nombre', 'dos', 'nuevo'], ['French', 'latin', 'nom', 'deux', 'neuf'],
      ['Swedish', 'germanic', 'namn', 'två', 'ny'], ['German', 'west', 'Name', 'zwei', 'neu'], ['English', 'west', 'name', 'two', 'new'],
      ['Persian', 'iranian', 'nām', 'do', 'now'], ['Hindi', 'iranian', 'nām', 'do', 'nayā'], ['Turkish', null, 'ad', 'iki', 'yeni'],
    ];
    // Each fork: how far to the right, its height in rows, the fork before it, and its name.
    const FORKS = {
      root: [18, 3.9, null, 'Proto-Indo-European', 'No text in it is known.'], latin: [84, 1, 'root', 'Latin', 'Known from very many texts.'],
      germanic: [70, 3.9, 'root', 'Proto-Germanic', 'Hardly anything in it was written down.'], west: [122, 4.5, 'germanic', 'West Germanic', 'It branched off from the rest of Germanic.'], iranian: [84, 6.5, 'root', 'Proto-Indo-Iranian', 'No text in it is known.'],
    };
    const ROW = 31, y = (r) => 20 + r * ROW, END = 162, A = 181, B = 341, pins = [0, 8];
    let word = 0;
    const up = (i) => { const out = []; for (let f = LEAVES[i][1]; f; f = FORKS[f][2]) out.push(f); return out; };
    const meet = () => up(pins[0]).find((f) => up(pins[1]).includes(f)) ?? null;
    const bend = (x1, y1, x2, y2) => `M${x1} ${y1}C${x1 + 24} ${y1} ${x1 + 10} ${y2} ${Math.min(x2, x1 + 44)} ${y2}H${x2}`;
    const svg = stage.svg(360, 334, 'A tree that grows to the right, with nine languages at its ends, and two pins'), tree = svg.group(), over = svg.group();
    stage.drawn(() => {
      tree.clear();
      over.clear();
      for (const f of Object.values(FORKS)) if (f[2]) { const p = FORKS[f[2]]; tree.add('path', { d: bend(p[0], y(p[1]), f[0], y(f[1])), class: 'f bold' }); }
      LEAVES.forEach((l, i) => { const f = FORKS[l[1]]; tree.add('path', { d: f ? bend(f[0], y(f[1]), END, y(i)) : `M${END - 48} ${y(i)}H${END}`, class: 'f bold' }); });
      const m = meet();
      pins.forEach((i, k) => {
        if (pins[0] === pins[1]) return;
        let x = END, r = i;
        for (const f of up(i)) { const q = FORKS[f]; tree.add('path', { d: bend(q[0], y(q[1]), x, y(r)), class: `${'ab'[k]} heavy` }); [x, r] = q; if (f === m) break; }
      });
      for (const f of Object.values(FORKS)) tree.add('circle', { cx: f[0], cy: y(f[1]), r: 4, class: 'f solid' });
      LEAVES.forEach((l, i) => {
        const c = pins[0] === i ? 'a' : pins[1] === i ? 'b' : '';
        if (c) tree.add('rect', { x: A + 14, y: y(i) - 14, width: B - A - 28, height: 28, rx: 9, class: `${c} area` });
        tree.add('text', { x: A + 20, y: y(i) + 5, style: c ? 'stroke:none;fill:var(--text)' : PLAIN }, l[0]);
        tree.add('text', { x: B - 20, y: y(i) + 5, class: 'end', style: 'stroke:none;fill:var(--text);font-size:15px;font-weight:600' }, l[2 + word]);
      });
      if (m && pins[0] !== pins[1]) { const f = FORKS[m]; over.add('circle', { cx: f[0], cy: y(f[1]), r: 13, class: 'd halo' }); over.add('circle', { cx: f[0], cy: y(f[1]), r: 7, class: 'd solid' }); }
      pins.forEach((i, k) => { const x = k ? B : A, c = 'ab'[k]; over.add('circle', { cx: x, cy: y(i), r: 14, class: `${c} halo` }); over.add('circle', { cx: x, cy: y(i), r: 9, class: `${c} grip` }); });
      const same = pins[0] === pins[1];
      over.add('text', { x: 180, y: 306, class: 'middle', style: `${WORD}` }, same ? 'Both pins are on one language' : m ? `They meet at ${FORKS[m][3]}` : 'No fork joins these two');
      over.add('text', { x: 180, y: 326, class: 'middle', style: PLAIN }, same ? 'Pull one of them on.' : m ? FORKS[m][4] : 'Turkish is on another tree: Turkic.');
    });
    [A, B].forEach((x, k) => stage.handle({
      at: () => [x, y(pins[k])], way: 'upright', to: (_, v) => { pins[k] = limit(Math.round((v - 20) / ROW), 0, 8); },
      axes: [{ label: ['Left pin', 'Right pin'][k], min: 0, max: 8, step: 1, get: () => pins[k], set: (v) => { pins[k] = v; }, say: (v) => LEAVES[v][0] }],
    }));
    stage.choice({ label: 'The word', options: WORDS, get: () => word, set: (v) => { word = v; } });
    const on = (i) => pins.includes(i), put = (a, b) => () => { pins[0] = a; pins[1] = b; stage.update(); };
    const show = (a, b) => async (film) => { if (pins[0] !== a) await film.set(0, a); if (pins[1] !== b) await film.set(1, b); await film.wait(0.6); };
    const free = () => !stage.held && pins[0] !== pins[1];
    return {
      checks: { latin: () => free() && meet() === 'latin', near: () => free() && on(5) && meet() === 'west', far: () => free() && on(5) && on(7), none: () => free() && on(8) && word > 0 },
      solve: { latin: put(1, 2), near: put(5, 4), far: put(5, 7), none: () => { word = 1; put(5, 8)(); } },
      film: { latin: show(1, 2), near: show(5, 4), far: show(5, 7), none: async (film) => { await show(5, 8)(film); if (!word) await film.press('two'); await film.wait(0.6); } },
    };
  }

  // ---- A sieve is pulled over a text: words that came from other languages fall through ----
  if (options.show === 'sieve') {
    const TEXTS = [
      { name: 'A story', text: 'At night my mother sat by the fire and told us a story. Then we ate warm bread and drank milk.', from: { story: 'French' } },
      { name: 'A report', text: 'The temperature of the liquid increases during the reaction. This process requires a constant pressure.', from: { temperature: 'Latin', liquid: 'French', increases: 'French', during: 'French', reaction: 'French', process: 'French', requires: 'French', constant: 'French', pressure: 'Latin' } },
      { name: 'A kitchen', text: 'We drink coffee with sugar, and eat a banana with yogurt and chocolate.', from: { coffee: 'Arabic', sugar: 'Sanskrit', banana: 'West Africa', yogurt: 'Turkish', chocolate: 'Nahuatl, Mexico' } },
    ];
    const LINE = 31, TOP = 42, FONT = 'stroke:none;fill:var(--text);font-size:17px', START = 6, END = TOP + 4 * LINE - 10, at = [START, START, START];
    let which = 0;
    const svg = stage.svg(360, 324, 'A text in lines, a bar that is pulled down over it, and below it the words that fell out'), ruler = svg.add('text', { style: `${FONT};visibility:hidden` }), all = svg.group();
    const wide = (t) => { ruler.textContent = t; return ruler.getComputedTextLength(); };
    /** The words of a text, each with its place. */
    const lay = TEXTS.map((t) => {
      let x = 12, line = 0;
      const gap = wide('a a') - 2 * wide('a');
      return t.text.split(' ').map((w) => { const word = w.replace(/[.,]/g, ''), all = wide(w), width = wide(word); if (x + all > 346) { x = 12; line++; } const out = { w, word, x, line, width, from: t.from[word] }; x += all + gap; return out; });
    });
    const passed = (w) => at[which] >= TOP + w.line * LINE + 4, fell = () => lay[which].filter((w) => w.from && passed(w)), full = () => at[which] >= END - 4;
    stage.drawn(() => {
      all.clear();
      for (const w of lay[which]) {
        const y = TOP + w.line * LINE, out = w.from && passed(w);
        if (out) { all.add('rect', { x: w.x - 1, y: y - 15, width: w.width + 2, height: 21, rx: 6, class: 'b dashed' }); if (w.w !== w.word) all.add('text', { x: w.x + w.width + 1, y, style: FONT }, w.w.slice(w.word.length)); } else all.add('text', { x: w.x, y, style: `${FONT}${passed(w) ? ';fill:var(--info);font-weight:600' : ''}`, textLength: passed(w) ? round(wide(w.w), 1) : null }, w.w);
      }
      fell().forEach((w, i) => {
        const x = 4 + (i % 3) * 119, y = 182 + Math.floor(i / 3) * 47;
        all.add('rect', { x, y, width: 114, height: 42, rx: 11, class: 'b area' });
        all.add('text', { x: x + 57, y: y + 18, class: 'middle', style: `${FONT};font-size:15px;font-weight:600` }, w.word);
        all.add('text', { x: x + 57, y: y + 35, class: 'middle', style: PLAIN }, w.from);
      });
      const y = at[which];
      all.add('path', { d: `M6 ${y}H354`, class: 'e heavy' });
      all.add('circle', { cx: 180, cy: y, r: 14, class: 'e halo' });
      all.add('circle', { cx: 180, cy: y, r: 9, class: 'e grip' });
    });
    grab({
      at: () => [180, at[which]], way: 'upright', to: (_, y) => { at[which] = limit(y, START, END); },
      axes: [{ label: 'The sieve', min: START, max: END, step: 2, get: () => at[which], set: (v) => { at[which] = v; }, say: () => `${fell().length} words fell out` }],
    }, () => [356, 54]);
    stage.numbers(() => { const n = lay[which].filter(passed).length; return `Read: ${n} ${n === 1 ? 'word' : 'words'} | [a:Stayed: ${n - fell().length}] | [b:Fell out: ${fell().length}]`; });
    stage.choice({ label: 'The text', options: TEXTS.map((t) => t.name), get: () => which, set: (v) => { which = v; } });
    const checks = {}, solve = {}, film = {};
    ['story', 'report', 'kitchen'].forEach((n, i) => {
      checks[n] = () => !stage.held && which === i && full();
      solve[n] = () => { which = i; at[i] = END; stage.update(); };
      film[n] = async (f) => { if (which !== i) await f.press(TEXTS[i].name); await f.move([180, at[i]], [180, END], 2.4); await f.wait(0.8); };
    });
    return { checks, solve, film };
  }

  // ---- Up the Rhine: at each line one more word changes ----
  if (options.show === 'river') {
    // Towns from north to south with latitude and longitude, and the words of the old dialects: the line south of a town changes one.
    const TOWNS = [['Wesel', 51.66, 6.61], ['Düsseldorf', 51.23, 6.77], ['Cologne', 50.94, 6.96], ['Koblenz', 50.36, 7.6], ['Mainz', 50, 8.27], ['Karlsruhe', 49.02, 8.3]];
    const RIVER = [[51.84, 6.1], [51.66, 6.6], [51.45, 6.72], [51.23, 6.77], [50.94, 6.97], [50.74, 7.11], [50.57, 7.28], [50.36, 7.6], [50.15, 7.71], [49.97, 7.9], [50, 8.27], [49.63, 8.38], [49.32, 8.44], [49.02, 8.3], [48.8, 8.1]];
    const LINES = [[51.35, 6.7, 'ik', 'ich', 'I'], [51.17, 6.87, 'maken', 'machen', 'make'], [50.63, 7.22, 'Dorp', 'Dorf', 'village'], [50.15, 7.71, 'dat', 'das', 'that'], [49.32, 8.44, 'Appel', 'Apfel', 'apple']];
    const K = 98, X = (lon) => 26 + (lon - 6.1) * K * 0.64, Y = (lat) => 12 + (51.84 - lat) * K, GAP = [0, 1, 2, 3, 4, 5];
    // Along the way towns are equally far apart for the finger: place 0 to 5.
    const dot = (t) => [X(t[2]), Y(t[1])], ys = TOWNS.map((t) => Y(t[1]));
    let place = 0, drag = null;
    const town = () => (drag === null ? place : GAP.reduce((a, b) => (Math.abs(ys[b] - drag) < Math.abs(ys[a] - drag) ? b : a)));
    const svg = stage.svg(360, 312, 'The Rhine with six towns, and five words as they are said there'), map = svg.group(), over = svg.group();
    const way = RIVER.map(([a, b]) => [X(b), Y(a)]), path = way.slice(1, -1).map((p, i) => { const n = way[i + 2]; return `Q${round(p[0], 1)} ${round(p[1], 1)} ${round((p[0] + n[0]) / 2, 1)} ${round((p[1] + n[1]) / 2, 1)}`; });
    map.add('path', { d: `M${round(way[0][0], 1)} ${round(way[0][1], 1)}${path.join('')}L${round(way.at(-1)[0], 1)} ${round(way.at(-1)[1], 1)}`, class: 'a', style: 'stroke-width:9;stroke-opacity:.45' });
    stage.drawn(() => {
      if (!stage.held && drag !== null) { place = town(); drag = null; }
      const now = town();
      over.clear();
      LINES.forEach((l, i) => { const [x, y] = [X(l[1]), Y(l[0])]; over.add('path', { d: `M${x - 15} ${y + 3}L${x + 15} ${y - 3}`, class: `${i < now ? 'b heavy' : 'f bold dashed'}` }); });
      TOWNS.forEach((t, i) => {
        const [x, y] = dot(t), left = i === 3 || i === 5;
        over.add('circle', { cx: x, cy: y, r: 5, class: `${i <= now ? 'e' : 'f'} solid`, style: 'stroke:var(--card)' });
        over.add('text', { x: left ? x - 24 : x + (i === 1 ? 31 : 24), y: y + 5, class: left ? 'end' : '', style: i === now ? 'stroke:none;fill:var(--text);font-weight:700' : PLAIN }, t[0]);
      });
      const [x, y] = drag === null ? dot(TOWNS[now]) : [xAt(drag), drag];
      over.add('circle', { cx: x, cy: y, r: 15, class: 'e halo' });
      over.add('path', { d: `M${x - 12} ${y - 2}H${x + 12}L${x + 7} ${y + 8}H${x - 7}ZM${x} ${y - 2}V${y - 15}L${x + 9} ${y - 5}H${x}`, class: 'e solid', style: 'stroke:var(--card);stroke-width:1' });
      LINES.forEach((l, i) => {
        const on = i < now, top = 12 + i * 53;
        over.add('rect', { x: 232, y: top, width: 122, height: 47, rx: 12, class: `${on ? 'b area bold' : 'a area'}` });
        over.add('text', { x: 293, y: top + 23, class: 'middle', style: `${WORD};font-size:19px` }, l[on ? 3 : 2]);
        over.add('text', { x: 293, y: top + 40, class: 'middle', style: PLAIN }, l[4]);
      });
      over.add('text', { x: 293, y: 298, class: `middle strong ${now ? 'b' : 'a'}` }, now ? `${now} of 5 changed` : 'as in the north');
    });
    function xAt(y) { for (let i = 0; i < way.length - 1; i++) { const [a, b] = [way[i], way[i + 1]]; if (y >= Math.min(a[1], b[1]) && y <= Math.max(a[1], b[1])) return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1] || 1); } return way.at(-1)[0]; }
    stage.handle({
      at: () => (drag === null ? dot(TOWNS[place]) : [xAt(drag), drag]), way: 'upright', to: (_, y) => { drag = limit(y, ys[0], ys[5]); },
      axes: [{ label: 'The boat', min: 0, max: 5, step: 1, get: () => town(), set: (v) => { place = v; drag = null; }, say: (v) => TOWNS[v][0] }],
    });
    const is = (v) => () => !stage.held && drag === null && place === v, go = (v) => () => { place = v; drag = null; stage.update(); };
    const show = (v) => async (film) => { await film.move(dot(TOWNS[place]), dot(TOWNS[v]), 2); await film.wait(0.6); };
    return { checks: { cologne: is(2), half: is(3), end: is(5) }, solve: { cologne: go(2), half: go(3), end: go(5) }, film: { cologne: show(2), half: show(3), end: show(5) } };
  }
  return {};
});
