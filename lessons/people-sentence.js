// How a sentence is built: five drawings with words as blocks. options.show says which one it is.
visual('people-sentence', (stage, options) => {
  const WORD = 'stroke:none;fill:var(--text);font-size:17px;font-weight:600', capital = (t) => t[0].toUpperCase() + t.slice(1), wide = (t) => t.length * 9.2 + 24;
  /** A block with words: its middle at [x], [y]. */
  function tile(g, x, y, w, h, words, color, held) {
    g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 12, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, rx: 12, class: `${color} area ${held ? 'heavy' : 'bold'}` });
    g.add('text', { x, y: y + 6, class: 'middle', style: WORD }, words);
  }
  /** A handle as large as the block that it moves: size() gives its width and height in units of the drawing. */
  function grab(given, size) {
    const { width, height } = stage.view, handle = stage.handle(given), { box } = stage.parts.at(-1);
    const again = () => { const [w, h] = size(); Object.assign(box.style, { margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px', width: `${w / width * 100}%`, height: `${h / height * 100}%` }); };
    stage.again.push(again);
    again();
    return handle;
  }
  /** A dog or a cat, its feet at [x], [y]. way: 1 looks to the right, -1 to the left. Gives the places of its head and its chest. */
  function animal(g, kind, x, y, way, size = 1, run = false) {
    const c = kind === 'dog' ? 'b' : 'a', a = g.group({ transform: `translate(${x} ${y}) scale(${way * size} ${size})` }), skin = `${c} solid`, edge = 'stroke:var(--card);stroke-width:1.5';
    for (const [u, v] of run ? [[-20, -34], [-14, -26], [14, 28], [20, 36]] : [[-20, -20], [-12, -12], [12, 12], [20, 20]]) a.add('path', { d: `M${u} -20L${v} -2`, class: c, style: 'stroke-width:6' });
    a.add('path', { d: kind === 'dog' ? 'M-26 -32Q-38 -38 -38 -50' : 'M-26 -28Q-46 -30 -40 -54Q-38 -62 -32 -58', class: c, style: 'stroke-width:6' });
    a.add('ellipse', { cx: 0, cy: -27, rx: 29, ry: 13, class: skin, style: edge });
    if (kind === 'dog') {
      a.add('path', { d: 'M20 -48Q34 -60 44 -50L56 -44Q58 -36 46 -35L34 -33Q22 -34 20 -48Z', class: skin, style: edge });
      a.add('path', { d: 'M26 -53Q17 -50 20 -34Q28 -34 31 -48Z', class: skin, style: edge });
      a.add('circle', { cx: 55, cy: -43, r: 3, class: 'plain', style: 'fill:var(--card)' });
    } else {
      a.add('path', { d: 'M24 -52L22 -66L33 -59H39L50 -66L48 -50Q50 -34 36 -33Q24 -34 24 -52Z', class: skin, style: edge });
      a.add('path', { d: 'M46 -41L60 -44M46 -38L60 -37', class: c, style: 'stroke-width:1.5' });
    }
    a.add('circle', { cx: kind === 'dog' ? 40 : 40, cy: -48, r: 2.5, class: 'plain', style: 'fill:var(--card)' });
    const at = (u, v) => [x + way * size * u, y + size * v];
    return { head: at(36, kind === 'dog' ? -55 : -60), chest: at(14, -24) };
  }
  /** A person from the waist up or whole: the head's middle at [x], [y]. */
  function person(g, x, y, color, { hair = false, look = 1, arm = null, tall = 92 } = {}) {
    g.add('path', { d: `M${x - 6} ${y + 52}L${x - 9} ${y + tall}M${x + 6} ${y + 52}L${x + 9} ${y + tall}`, class: color, style: 'stroke-width:7' });
    g.add('path', { d: `M${x - 11} ${y + 20}H${x + 11}L${x + 15} ${y + 58}H${x - 15}Z`, class: `${color} solid`, style: 'stroke:var(--card)' });
    if (hair) g.add('path', { d: `M${x - look * 3} ${y - 17}Q${x - look * 24} ${y - 14} ${x - look * 18} ${y + 20}L${x - look * 4} ${y + 12}Z`, class: `${color} solid`, style: 'stroke:none' });
    g.add('circle', { cx: x, cy: y, r: 15, style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
    g.add('circle', { cx: x + look * 7, cy: y - 2, r: 2, style: 'fill:var(--text);stroke:none' });
    g.add('path', { d: `M${x + look * 4} ${y + 7}q${look * 4} 1 ${look * 7} -2`, style: 'stroke:var(--text)' });
    if (arm) g.add('path', { d: `M${x + look * 6} ${y + 26}L${arm[0]} ${arm[1]}`, class: color, style: 'stroke-width:6' });
  }

  // ---- Who does what? Three blocks in a row, and who runs after whom ----
  if (options.show === 'who') {
    const WORDS = { d: 'the dog', c: 'the cat' }, VERB = ['chases', 'is chased by'], Y = 222, HIGH = 60;
    let order = [...'dvc'], passive = 0, drag = null;
    const words = (k) => (k === 'v' ? VERB[passive] : WORDS[k]), width = (k) => (k === 'v' && passive ? 120 : 98), middle = () => order[1] === 'v';
    /** Who runs after whom, or nothing when the order says nothing. */
    const chaser = () => (middle() ? order[passive ? 2 : 0] : null);
    const places = () => { const gap = 8, all = order.reduce((s, k) => s + width(k) + gap, -gap); let x = 180 - all / 2; return Object.fromEntries(order.map((k) => { const at = x + width(k) / 2; x += width(k) + gap; return [k, at]; })); };
    const svg = stage.svg(360, 292, 'A dog and a cat that run, and below them a sentence of three blocks');
    svg.add('path', { d: 'M8 136H352', class: 'f heavy' });
    const scene = svg.group(), row = svg.group();
    stage.drawn(() => {
      if (!stage.held) drag = null;
      const first = chaser();
      scene.clear();
      row.clear();
      if (first) {
        const second = first === 'd' ? 'c' : 'd';
        animal(scene, first === 'd' ? 'dog' : 'cat', 84, 134, 1, 1.15, true);
        animal(scene, second === 'd' ? 'dog' : 'cat', 262, 134, 1, 1.15, true);
        for (const k of [0, 9, 18]) scene.add('path', { d: `M${18 - k / 3} ${88 + k}h16`, class: 'f' });
        scene.add('text', { x: 84, y: 38, class: 'e strong middle' }, 'chases');
        scene.add('text', { x: 262, y: 38, class: 'strong middle' }, 'is chased');
        scene.arrow('e bold').to(150, 34, 218, 34);
      } else {
        animal(scene, 'dog', 100, 134, 1, 1.15);
        animal(scene, 'cat', 260, 134, -1, 1.15);
        scene.add('text', { x: 180, y: 38, class: 'c strong middle' }, 'Who chases whom? It doesn\'t say.');
      }
      const at = places();
      row.add('path', { d: `M14 ${Y + 46}H346`, class: 'grid' });
      for (const k of [...order].sort((a, b) => (drag?.k === a) - (drag?.k === b))) {
        const x = drag?.k === k ? drag.x : at[k];
        tile(row, x, drag?.k === k ? Y - 5 : Y, width(k), HIGH, order[0] === k ? capital(words(k)) : words(k), k === 'v' ? 'e' : k === 'd' ? 'b' : 'a', drag?.k === k);
      }
    });
    const put = (k, i) => { const rest = order.filter((o) => o !== k); rest.splice(i, 0, k); order = rest; };
    for (const k of 'dvc') grab({
      at: () => [drag?.k === k ? drag.x : places()[k], Y], way: 'sideways',
      to: (x) => {
        if (drag && drag.k !== k) return;
        drag = { k, x: limit(x, width(k) / 2, 360 - width(k) / 2) };
        const at = places();
        put(k, order.filter((o) => o !== k && at[o] < drag.x).length);
      },
      axes: [{ label: `Place of "${WORDS[k] ?? 'the doing word'}"`, min: 1, max: 3, step: 1, get: () => order.indexOf(k) + 1, set: (v) => put(k, v - 1) }],
    }, () => [width(k), HIGH]);
    stage.choice({ label: 'The block in the middle', options: VERB, get: () => passive, set: (v) => { passive = v; } });
    const is = (text, p) => () => !stage.held && order.join('') === text && passive === p, set = (text, p) => () => { order = [...text]; passive = p; stage.update(); };
    return {
      checks: { cat: is('cvd', 0), front: () => !stage.held && !passive && !middle(), turned: is('dvc', 1) },
      solve: { cat: set('cvd', 0), front: set('vcd', 0), turned: set('dvc', 1) },
      film: {
        cat: async (film) => { await film.move([places().c, Y], [56, Y], 1); await film.move([places().d, Y], [310, Y], 1); },
        front: async (film) => { const at = places(); await film.move([at.v, Y], [50, Y], 1); },
        turned: async (film) => { await film.press(VERB[1], 0.6); const a = places(); await film.move([a.d, Y], [50, Y], 1); const b = places(); await film.move([b.c, Y], [310, Y], 1); },
      },
    };
  }

  // ---- One word for a group: a finger marks words, and a small word takes their place ----
  if (options.show === 'group') {
    const ROWS = [['The', 'girl', 'with', 'the'], ['red', 'hat', 'ran', 'to'], ['the', 'old', 'bridge']], SMALL = ['She', 'it', 'there'], HIGH = 59;
    const WORDS = ROWS.flat(), spots = [];
    ROWS.forEach((list, r) => { const ws = list.map((w) => Math.max(62, wide(w))), all = ws.reduce((a, b) => a + b + 6, -6); let x = 180 - all / 2; list.forEach((w, i) => { spots.push({ x: x + ws[i] / 2, y: 32 + r * HIGH, w: ws[i], r }); x += ws[i] + 6; }); });
    // Where the small word can stand: from which word to which.
    const FITS = { She: ['0-5'], it: ['3-5', '8-10'], there: ['2-5', '7-10'] };
    // Good sentences too, but not with the meaning of the whole one.
    const OTHER = { 'it 0-5': 'But people don\'t say "it" for a girl.', 'it 7-10': 'This says something else now.', 'there 8-10': 'Some say this. "To" can go too.' };
    let from = 4, to = 5, word = 0, finger = null;
    const range = () => [Math.min(from, to), Math.max(from, to)], key = () => range().join('-'), fits = () => FITS[SMALL[word]].includes(key());
    const svg = stage.svg(360, 290, 'A sentence of eleven words, some of them marked, and below it the same sentence with one small word in their place');
    const all = svg.group(), below = svg.group();
    stage.drawn(() => {
      const [a, b] = range();
      all.clear();
      below.clear();
      spots.forEach((s, i) => {
        const on = i >= a && i <= b;
        if (on && i < b && spots[i + 1].r === s.r) all.add('rect', { x: s.x, y: s.y - 25, width: spots[i + 1].x - s.x, height: 50, class: 'e area plain' });
        tile(all, s.x, s.y, s.w, 50, WORDS[i], on ? 'e' : 'f');
      });
      const before = WORDS.slice(0, a), after = WORDS.slice(b + 1), small = a ? SMALL[word].toLowerCase() : capital(SMALL[word]);
      const parts = [...before.map((w) => [w]), [small, true], ...after.map((w) => [w])], line = below.add('text', { x: 180, y: 222, class: 'middle', style: `${WORD};font-weight:400;font-size:16px` });
      // Two lines when it is long: a long rest goes below.
      let chars = 0, second = null;
      const long = parts.map(([w]) => w).join(' ').length > 38;
      parts.forEach(([w, mark], i) => {
        if (long && !second && chars + w.length > 30) { second = below.add('text', { x: 180, y: 244, class: 'middle', style: `${WORD};font-weight:400;font-size:16px` }); chars = 0; }
        const t = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
        t.textContent = `${chars ? ' ' : ''}${w}${i === parts.length - 1 ? '.' : ''}`;
        if (mark) t.setAttribute('style', `font-weight:700;fill:var(--accent)`);
        (second ?? line).append(t);
        chars += w.length + 1;
      });
      below.add('text', { x: 180, y: 278, class: `strong middle ${fits() ? 'd' : 'c'}` }, fits() ? 'This is a good sentence.' : OTHER[`${SMALL[word]} ${key()}`] ?? 'This isn\'t a good sentence.');
    });
    // The words take the finger: this lies over them, so that the page doesn't scroll away under a drag.
    const pad = make('div'), near = (x, y) => { const r = limit(Math.floor((y - 32) / HIGH + 0.5), 0, 2); let best = 0, d = Infinity; spots.forEach((s, i) => { const e = Math.max(0, Math.abs(s.x - x) - s.w / 2); if (s.r === r && e < d) { d = e; best = i; } }); return best; };
    pad.tabIndex = 0;
    pad.setAttribute('role', 'group');
    pad.style.cssText = `position:absolute;touch-action:none;border-radius:12px;left:0;top:0;width:100%;height:${(HIGH * 3 + 5) / 290 * 100}%`;
    pad.addEventListener('pointerdown', (e) => {
      if (finger !== null) return;
      try { pad.setPointerCapture(e.pointerId); } catch { /* a finger that is gone already */ }
      finger = e.pointerId;
      stage.held = true;
      from = to = near(...stage.place(e));
      stage.update();
    });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId === finger) { to = near(...stage.place(e)); stage.update(); } });
    for (const end of ['pointerup', 'pointercancel']) pad.addEventListener(end, (e) => { if (e.pointerId === finger) { finger = null; stage.held = false; stage.update(); } });
    pad.addEventListener('keydown', (e) => {
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[e.key];
      if (!by) return;
      e.preventDefault();
      to = limit(to + by, 0, 10);
      if (!e.shiftKey) from = to;
      stage.update();
    });
    stage.box.append(pad);
    stage.again.push(() => { const [a, b] = range(); pad.setAttribute('aria-label', `Marked: ${WORDS.slice(a, b + 1).join(' ')}. Arrow keys choose a word, Shift and an arrow key mark more.`); });
    stage.choice({ label: 'The small word', options: SMALL.map((w) => w), get: () => word, set: (v) => { word = v; } });
    const is = (w, ...keys) => () => !stage.held && word === w && keys.includes(key()), set = (w, a, b) => () => { [word, from, to] = [w, a, b]; stage.update(); };
    const show = (w, a, b) => async (film) => { if (word !== w) await film.press(SMALL[w]); await film.move([spots[a].x, spots[a].y], [spots[b].x, spots[b].y], 1.3); await film.wait(0.5); };
    return {
      checks: { part: is(0, '0-1'), whole: is(0, '0-5'), it: is(1, ...FITS.it), there: is(2, '7-10') },
      solve: { part: set(0, 0, 1), whole: set(0, 0, 5), it: set(1, 8, 10), there: set(2, 7, 10) },
      film: { part: show(0, 0, 1), whole: show(0, 0, 5), it: show(1, 8, 10), there: show(2, 7, 10) },
    };
  }

  // ---- A sentence inside a sentence: a block goes behind the word that it describes ----
  if (options.show === 'inside') {
    const TOP = 116, LINE = 31, HIGH = 59, GAP = 5, IN = 22, WIDES = { h: 196, s: 164 }, NAMES = { h: 'that wore a hat', s: 'that had a star' }, COLORS = { h: 'e', s: 'd' };
    let on = { h: '', s: '' }, drag = null; // on: '' beside the sentence, or 'dog', 'cat', and for the star also 'hat'
    const at = (noun) => ['h', 's'].find((k) => on[k] === noun);
    /** Puts a block behind a noun. One noun has room for one: the star then goes to the hat. */
    function put(k, noun) {
      if (k === 's') on.s = noun && on.h === noun ? 'hat' : noun;
      else { if (noun && on.s === noun) on.s = 'hat'; on.h = noun; }
      if (on.s === 'hat' && !on.h) { if (k === 's') on.s = ''; }
    }
    /** All lines from the top: words, or a block with its place and height. */
    function lines() {
      const out = [];
      let y = TOP;
      const text = (words) => { out.push({ words, y: y + LINE / 2, x: 14 }); y += LINE; };
      const block = (k, x) => { const b = { k, x, top: y }; out.push(b); y += HIGH; if (k === 'h' && on.s === 'hat') { block('s', x + IN); y += 3; } b.high = y - b.top; y += GAP; };
      for (const noun of ['dog', 'cat']) { text(noun === 'dog' ? 'The dog' : 'watched the cat'); if (at(noun)) block(at(noun), 14 + IN); }
      const end = y;
      y += 8;
      for (const k of 'hs') if (!on[k]) block(k, 14 + IN + 90);
      return { out, end, low: y };
    }
    const svg = stage.svg(360, 320, 'A dog and a cat, and below them a sentence in lines, with two blocks that can go into it');
    svg.add('path', { d: 'M20 104H340', class: 'f heavy' });
    const scene = svg.group(), text = svg.group();
    const hat = (g, x, y) => { g.add('path', { d: `M${x - 20} ${y}H${x + 20}M${x - 12} ${y}L${x - 10} ${y - 19}H${x + 10}L${x + 12} ${y}Z`, class: 'e solid', style: 'stroke-width:4' }); return [x, y - 9]; };
    const star = (g, x, y) => g.add('path', { d: `M${Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 5 : 11, a = -TAU / 4 + i * TAU / 10; return `${round(x + r * Math.cos(a), 1)} ${round(y + r * Math.sin(a), 1)}`; }).join('L')}Z`, class: 'd solid', style: 'stroke:var(--card);stroke-width:1.5' });
    const where = (k) => lines().out.find((l) => l.k === k), mid = (b) => [b.x + WIDES[b.k] / 2, b.top + HIGH / 2];
    stage.drawn(() => {
      if (!stage.held) drag = null;
      scene.clear();
      text.clear();
      const spots = { dog: animal(scene, 'dog', 98, 102, 1, 1.05), cat: animal(scene, 'cat', 262, 102, -1, 1.05) };
      const top = on.h ? hat(scene, ...spots[on.h].head) : null;
      if (on.s) star(scene, ...(on.s === 'hat' ? top ?? [0, 0] : spots[on.s].chest));
      const { out, end } = lines(), last = [...out].filter((l) => (l.k ? on[l.k] : true)).at(-1);
      if (!on.h || !on.s) text.add('path', { d: `M14 ${end + 3}H346`, class: 'grid' });
      const dot = (l) => (l === last ? '.' : '');
      const draw = (l) => {
        if (l.words) { text.add('text', { x: l.x, y: l.y + 6, style: WORD }, l.words + dot(l)); return; }
        const moved = drag && (drag.k === l.k || (drag.k === 'h' && on.s === 'hat')), b = where(drag?.k ?? l.k), [dx, dy] = moved ? [drag.x - mid(b)[0], drag.y - mid(b)[1]] : [0, 0];
        if (moved) text.add('rect', { x: l.x, y: l.top, width: WIDES[l.k], height: l.high, rx: 12, class: 'f dashed' });
        text.add('rect', { x: l.x + dx, y: l.top + dy, width: WIDES[l.k], height: l.high, rx: 12, style: 'fill:var(--card);stroke:none' });
        text.add('rect', { x: l.x + dx, y: l.top + dy, width: WIDES[l.k], height: l.high, rx: 12, class: `${COLORS[l.k]} area ${moved ? 'heavy' : 'bold'}` });
        text.add('text', { x: l.x + dx + 16, y: l.top + dy + HIGH / 2 + 6, style: WORD }, NAMES[l.k] + dot(l));
      };
      // What is held lies on top.
      const held = (l) => (drag && l.k && (l.k === drag.k || (drag.k === 'h' && l.k === 's' && on.s === 'hat')) ? 1 : 0);
      [...out].sort((a, b) => held(a) - held(b)).forEach(draw);
    });
    const ALL = { h: ['', 'dog', 'cat'], s: ['', 'dog', 'cat', 'hat'] };
    for (const k of 'hs') grab({
      at: () => { const b = where(k); if (!drag) return mid(b); if (drag.k === k) return [drag.x, drag.y]; const held = where(drag.k), m = mid(b); return drag.k === 'h' && on.s === 'hat' ? [m[0] + drag.x - mid(held)[0], m[1] + drag.y - mid(held)[1]] : m; },
      to: (x, y) => {
        if (drag && drag.k !== k) return;
        const [u, v] = drag ? [Infinity, 0] : mid(where(k));
        drag = { k, x: limit(x, WIDES[k] / 2 + 4, 356 - WIDES[k] / 2), y: limit(y, TOP + 10, k === 'h' && on.s === 'hat' ? 218 : 286), from: drag?.from ?? [u, v] };
        // A block that isn't in the sentence yet goes in when it was really moved.
        if (!on[k] && Math.hypot(drag.x - drag.from[0], drag.y - drag.from[1]) < 12) return;
        // The nearest place, each one where the block would then lie.
        const before = { ...on };
        let best = null, near = Infinity;
        for (const noun of ALL[k].slice(1)) {
          on = { ...before };
          if (noun === 'hat' && !on.h) continue;
          put(k, noun);
          const d = Math.abs(mid(where(k))[1] - drag.y) + (noun === before[k] ? 0 : 6);
          if (d < near) { near = d; best = { ...on }; }
        }
        on = best;
      },
      axes: [{ label: NAMES[k], min: 0, max: ALL[k].length - 1, step: 1, get: () => ALL[k].indexOf(on[k]), set: (v) => put(k, ALL[k][v]), say: (v) => (v ? `behind "the ${ALL[k][v]}"` : 'not in the sentence') }],
    }, () => [WIDES[k], HIGH]);
    const go = (k, noun) => async (film) => {
      const from = mid(where(k)), before = { ...on };
      put(k, noun);
      const to = mid(where(k));
      on = before;
      await film.move(from, to, 1.3);
    };
    return {
      checks: { dog: () => !stage.held && on.h === 'dog', cat: () => !stage.held && on.h === 'cat', star: () => !stage.held && on.s === 'hat' && !!on.h },
      solve: { dog: () => { put('h', 'dog'); stage.update(); }, cat: () => { put('h', 'cat'); stage.update(); }, star: () => { if (!on.h) put('h', 'cat'); put('s', 'hat'); stage.update(); } },
      film: { dog: go('h', 'dog'), cat: go('h', 'cat'), star: async (film) => go('s', 'hat')(film) },
    };
  }

  // ---- Two meanings: the same words hang on one word or on another ----
  if (options.show === 'hang') {
    const ALL = [
      { who: 'Lena', verb: 'saw', what: 'the boy', with: 'with the telescope', clear: ['With the telescope, Lena saw the boy.', 'Lena saw the boy who had the telescope.'] },
      { who: 'Ana', verb: 'drew', what: 'the bird', with: 'with the long feather', clear: ['With the long feather, Ana drew the bird.', 'Ana drew the bird that had the long feather.'] },
    ];
    const Y = 176, LOW = 264, HIGH = 54, HOOKS = [140, 262], FREE = 201;
    let which = 0, drag = null;
    const hung = [-1, -1], S = () => ALL[which], width = () => wide(S().with) - 4, rest = () => (hung[which] < 0 ? FREE : [width() / 2 + 20, 346 - width() / 2][hung[which]]);
    const svg = stage.svg(360, 300, 'A picture, and below it a sentence in blocks, of which the last one hangs on a string');
    const scene = svg.group(), text = svg.group();
    const scope = (g, x, y, way) => { g.add('path', { d: `M${x} ${y - 5}L${x + way * 24} ${y - 8}V${y + 8}L${x} ${y + 5}Z`, class: 'e solid', style: 'stroke:var(--card)' }); g.add('path', { d: `M${x + way * 26} ${y - 11}V${y + 11}`, class: 'e', style: 'stroke-width:5' }); };
    const feather = (g, x, y, turn, long = 58) => { const f = g.group({ transform: `translate(${x} ${y}) rotate(${turn})` }); f.add('path', { d: `M0 0Q-13 ${-long * 0.5} 0 ${-long}Q13 ${-long * 0.5} 0 0Z`, class: 'e solid', style: 'stroke:var(--card)' }); f.add('path', { d: `M0 9V${-long + 8}`, style: 'stroke:var(--card);stroke-width:1.5' }); f.add('path', { d: 'M0 9V0', class: 'e bold' }); };
    stage.drawn(() => {
      if (!stage.held) drag = null;
      const on = hung[which];
      scene.clear();
      text.clear();
      scene.add('path', { d: 'M8 128H352', class: 'f heavy' });
      if (!which) {
        person(scene, 70, 36, 'a', { hair: true, arm: on === 0 ? [92, 42] : [96, 72] });
        person(scene, 288, 36, 'b', { look: -1, arm: on === 1 ? [264, 42] : [266, 74] });
        if (on === 0) scope(scene, 87, 33, 1); else if (on === 1) scope(scene, 271, 33, -1);
        if (on === 0) scene.add('path', { d: 'M122 34H256', class: 'e dashed' });
        else scene.add('path', { d: 'M92 34H246', class: 'f dashed' });
        if (on < 0) { scope(scene, 166, 100, 1); scene.add('text', { x: 179, y: 82, class: 'strong middle' }, 'Whose is it?'); }
      } else {
        person(scene, 62, 36, 'a', { hair: true, arm: [104, 78] });
        scene.add('path', { d: 'M96 74L140 64L150 106L106 116Z', style: 'fill:var(--card);stroke:var(--text);stroke-width:2' });
        scene.add('path', { d: 'M114 98Q120 84 132 88Q138 90 136 96Q128 104 114 98Z', class: 'f bold' });
        if (on === 0) feather(scene, 110, 88, 18); else scene.add('path', { d: 'M110 90L120 58', class: 'f', style: 'stroke-width:5' });
        const b = scene.group({ transform: 'translate(280 84)' });
        b.add('path', { d: 'M-6 20V43M6 20V43', class: 'b bold' });
        if (on === 1) feather(b, 22, 4, 62, 48); else b.add('path', { d: 'M16 0L38 -4L34 8Z', class: 'b solid', style: 'stroke:var(--card)' });
        b.add('ellipse', { rx: 26, ry: 19, cy: 4, class: 'b solid', style: 'stroke:var(--card)' });
        b.add('circle', { cx: -22, cy: -16, r: 12, class: 'b solid', style: 'stroke:var(--card)' });
        b.add('path', { d: 'M-33 -19L-44 -14L-33 -11Z', class: 'e solid', style: 'stroke:none' });
        b.add('circle', { cx: -25, cy: -18, r: 2, class: 'plain', style: 'fill:var(--card)' });
        if (on < 0) { feather(scene, 190, 118, 90, 46); scene.add('text', { x: 208, y: 92, class: 'strong middle' }, 'Whose is it?'); }
      }
      const x = drag ? drag.x : rest(), y = drag ? drag.y : LOW, far = on < 0 ? null : HOOKS[on];
      if (far) { const from = limit(far, x - width() / 2 + 20, x + width() / 2 - 20); text.add('path', { d: `M${far} ${Y + 20}C${far} ${Y + 46} ${from} ${y - 52} ${from} ${y - HIGH / 2}`, class: 'e heavy' }); }
      tile(text, 60, Y, 74, 42, S().who, 'a');
      tile(text, HOOKS[0], Y, 70, 42, S().verb, on === 0 ? 'e' : 'f');
      tile(text, HOOKS[1], Y, 102, 42, S().what, on === 1 ? 'e' : 'b');
      for (const [i, h] of HOOKS.entries()) text.add('circle', { cx: h, cy: Y + 21, r: 5, class: on === i ? 'e solid' : 'f solid', style: 'stroke:var(--card)' });
      tile(text, x, y, width(), HIGH, S().with, 'e', !!drag);
    });
    const hang = (i) => { hung[which] = i; };
    grab({
      at: () => (drag ? [drag.x, drag.y] : [rest(), LOW]),
      to: (x, y) => { drag = { x: limit(x, width() / 2 + 2, 358 - width() / 2), y: limit(y, 232, 272) }; if (Math.abs(x - FREE) > 12 || hung[which] >= 0) hang(x < FREE ? 0 : 1); },
      axes: [{ label: 'Hangs on', min: 0, max: 1, step: 1, get: () => Math.max(0, hung[which]), set: hang, say: (v) => (hung[which] < 0 ? 'nothing yet' : [S().verb, S().what][v]) }],
    }, () => [width(), HIGH + 8]);
    stage.numbers(() => (hung[which] < 0 ? 'Pull the last block to the left or to the right.' : `Clear: **${S().clear[hung[which]]}**`));
    stage.choice({ label: 'The sentence', options: ['Lena saw', 'Ana drew'], get: () => which, set: (v) => { which = v; } });
    const is = (s, h) => () => !stage.held && which === s && hung[s] === h, set = (s, h) => () => { which = s; hung[s] = h; stage.update(); };
    const show = (s, h) => async (film) => { if (which !== s) await film.press(['Lena saw', 'Ana drew'][s], 0.6); await film.move([rest(), LOW], [h ? 300 : 90, LOW], 1); await film.wait(0.6); };
    return {
      checks: { boy: is(0, 1), saw: is(0, 0), feather: is(1, 0) },
      solve: { boy: set(0, 1), saw: set(0, 0), feather: set(1, 0) },
      film: { boy: show(0, 1), saw: show(0, 0), feather: show(1, 0) },
    };
  }

  // ---- Where the comma stands: one comma is pulled along a sentence ----
  const ALL = [
    { name: 'Kim', rows: [['Call', 'me', 'Kim']], good: [2], none: true },
    { name: 'cake', rows: [['We', 'have', 'lemon', 'cake', 'and', 'juice']], good: [3], none: true },
    { name: 'music', rows: [['When', 'the', 'music', 'stops'], ['suddenly', 'everyone', 'laughs']], good: [4, 5], none: false },
  ];
  let which = 0, drag = null;
  const put = [0, 0, 0], S = () => ALL[which], svg = stage.svg(360, 330, 'A picture, and below it a sentence with a comma that can be moved'), PARK = [336, 311];
  const scene = svg.group(), text = svg.group(), ruler = svg.add('text', { style: `${WORD};font-size:19px;visibility:hidden` });
  const size = (t) => { svg.set(ruler, {}, t); return ruler.getComputedTextLength() || t.length * 10; };
  /** The places of the words, and of the gaps behind them. */
  function places() {
    const words = [], gaps = [PARK], rows = S().rows, space = rows[0].length === 3 ? 26 : 11;
    rows.forEach((list, r) => {
      const ws = list.map(size), y = rows.length > 1 ? 194 + r * 64 : 210;
      let x = 180 - (ws.reduce((a, b) => a + b, 0) + space * (list.length - 1)) / 2;
      list.forEach((w, i) => { words.push({ w, x, y }); x += ws[i]; if (r < rows.length - 1 || i < list.length - 1) gaps.push([x + 3, y]); x += space; });
    });
    return { words, gaps };
  }
  const grip = () => (drag ? [drag.x, drag.y] : put[which] ? [places().gaps[put[which]][0], places().gaps[put[which]][1] + 27] : PARK);
  const cup = (g, x, y) => { g.add('path', { d: `M${x - 15} ${y - 44}H${x + 15}L${x + 11} ${y}H${x - 11}Z`, class: 'c bold' }); g.add('path', { d: `M${x - 14} ${y - 32}H${x + 14}L${x + 11} ${y}H${x - 11}Z`, class: 'c area plain', style: 'fill-opacity:.6' }); };
  const lemon = (g, x, y) => g.add('path', { d: `M${x - 25} ${y}Q${x - 19} ${y - 4} ${x - 16} ${y - 9}Q${x} ${y - 23} ${x + 16} ${y - 9}Q${x + 19} ${y - 4} ${x + 25} ${y}Q${x + 19} ${y + 4} ${x + 16} ${y + 9}Q${x} ${y + 23} ${x - 16} ${y + 9}Q${x - 19} ${y + 4} ${x - 25} ${y}Z`, class: 'b solid', style: 'stroke:var(--card)' });
  const cake = (g, x, y, yellow) => { g.add('path', { d: `M${x - 30} ${y}V${y - 26}L${x + 28} ${y - 34}V${y}Z`, class: `${yellow ? 'b' : 'f'} area bold` }); g.add('path', { d: `M${x - 30} ${y - 13}L${x + 28} ${y - 17}`, class: `${yellow ? 'b' : 'f'} bold` }); };
  const face = (g, x, y, r, laughs) => { g.add('circle', { cx: x, cy: y, r, class: 'b area bold' }); for (const s of [-1, 1]) g.add('path', { d: laughs ? `M${x + s * r * 0.4 - 4} ${y - r * 0.15}l4 -4l4 4` : `M${x + s * r * 0.4} ${y - r * 0.2}v1`, class: 'b bold' }); g.add('path', { d: `M${x - r * 0.5} ${y + r * 0.2}Q${x} ${y + r * 1.1} ${x + r * 0.5} ${y + r * 0.2}Z`, class: 'b solid' }); };
  const burst = (g, x, y, w, h) => g.add('path', { d: `M${Array.from({ length: 28 }, (_, i) => { const k = i % 2 ? 0.86 : 1, a = i * TAU / 28; return `${round(x + w * k * Math.cos(a), 1)} ${round(y + h * k * Math.sin(a), 1)}`; }).join('L')}Z`, class: 'e area bold', style: 'fill-opacity:.12' });
  const tag = (g, x, y, words, on) => { g.add('rect', { x: x - 24, y: y - 13, width: 48, height: 26, rx: 8, class: on ? 'e solid' : 'f dashed', style: 'stroke:var(--card)' }); g.add('text', { x, y: y + 5, class: 'on middle', style: 'font-size:15px' }, words); };
  stage.drawn(() => {
    if (!stage.held) drag = null;
    const at = put[which], good = at ? S().good.includes(at) : S().none, { words, gaps } = places();
    scene.clear();
    text.clear();
    let says = at ? which === 1 && at === 4 ? 'Still two things. No comma is needed.' : 'No comma belongs here.' : '';
    if (!which) {
      scene.add('path', { d: 'M20 128H340', class: 'f heavy' });
      person(scene, 92, 34, 'a', { hair: true, arm: [118, 74] });
      person(scene, 268, 34, 'd', { look: -1, arm: at === 2 ? [250, 46] : [244, 74] });
      if (at === 2) scene.add('rect', { x: 243, y: 26, width: 9, height: 22, rx: 3, class: 'e solid', style: 'stroke:var(--card)' });
      if (good) { tag(scene, at ? 268 : 92, 76, 'Kim', true); says = at ? 'She asks Kim for a call.' : 'She wants to be called Kim.'; }
    } else if (which === 1) {
      scene.add('path', { d: 'M40 112H320', class: 'f heavy' });
      const list = at === 3 ? ['lemon', 'cake', 'juice'] : ['lemon cake', 'juice'], step = at === 3 ? 92 : 130;
      list.forEach((w, i) => { const x = 180 + (i - (list.length - 1) / 2) * step; if (w === 'lemon') lemon(scene, x, 92); else if (w === 'juice') cup(scene, x, 109); else cake(scene, x, 109, w !== 'cake'); scene.add('text', { x, y: 132, class: 'middle' }, w); scene.add('text', { x, y: 52, class: 'strong middle' }, i + 1); });
      if (good) says = at ? 'Three things.' : 'Two things: a cake with lemon, and juice.';
    } else {
      if (at === 5) burst(scene, 88, 72, 84, 66); else if (at === 4) burst(scene, 272, 72, 84, 66);
      for (const [x, y] of [[52, 88], [84, 82]]) scene.add('ellipse', { cx: x, cy: y, rx: 9, ry: 7, class: 'a solid', style: 'stroke:none' });
      scene.add('path', { d: 'M60 88V50L92 44V82', class: 'a heavy' });
      scene.add('path', { d: 'M108 52L132 92M132 52L108 92', class: 'c heavy' });
      face(scene, 248, 78, 19, true); face(scene, 296, 78, 19, true); face(scene, 272, 48, 17, true);
      scene.arrow('f bold').to(170, 72, 192, 72);
      says = good ? (at === 4 ? 'The laughing is sudden.' : 'The stop is sudden.') : at ? says : 'What is sudden? A comma can tell.';
    }
    scene.add('text', { x: 180, y: 158, class: `strong middle ${good ? 'd' : at || which === 2 ? 'c' : 'd'}` }, says);
    for (const { w, x, y } of words) text.add('text', { x, y, style: `${WORD};font-size:19px` }, w);
    const end = words.at(-1);
    text.add('text', { x: end.x + size(end.w), y: end.y, style: `${WORD};font-size:19px` }, '.');
    gaps.slice(1).forEach(([x, y], i) => { if (i + 1 !== at) text.add('path', { d: `M${x + 1} ${y + 9}v5`, class: 'f' }); });
    if (at) text.add('path', { d: `M${gaps[at][0] - 2} ${gaps[at][1] - 3}a3.5 3.5 0 1 1 5 3q0 6 -6 9q2 -4 1 -9Z`, class: 'e solid plain' });
    text.add('circle', { cx: PARK[0], cy: PARK[1], r: 15, class: 'f dashed' });
    text.add('text', { x: PARK[0] - 24, y: PARK[1] + 5, class: 'end' }, 'no comma');
    const [gx, gy] = grip();
    text.add('circle', { cx: gx, cy: gy, r: 14, class: 'e halo', style: 'fill:var(--card)' });
    // In the corner the comma itself can be seen, and in the sentence it stands above the point that holds it.
    if (at) text.add('circle', { cx: gx, cy: gy, r: 9, class: 'e grip' });
    else text.add('path', { d: `M${gx - 2} ${gy - 1}a5 5 0 1 1 7 4q0 7 -8 10q3 -4 1 -10Z`, class: 'e solid plain' });
  });
  stage.handle({
    at: grip,
    to: (x, y) => {
      drag = { x: limit(x, 10, 350), y: limit(y, 190, 314) };
      let best = 0, near = Infinity;
      places().gaps.forEach(([a, b], i) => { const d = Math.hypot(a - x, (b + (i ? 27 : 0) - y) * 1.6); if (d < near) { near = d; best = i; } });
      put[which] = best;
    },
    axes: [{ label: 'The comma', min: 0, max: 6, step: 1, get: () => put[which], set: (v) => { put[which] = Math.min(v, places().gaps.length - 1); }, say: (v) => (v ? `behind "${S().rows.flat()[v - 1]}"` : 'no comma') }],
  });
  stage.choice({ label: 'The sentence', options: ALL.map((s) => capital(s.name)), get: () => which, set: (v) => { which = v; } });
  const is = (s, g) => () => !stage.held && which === s && put[s] === g, set = (s, g) => () => { which = s; put[s] = g; stage.update(); };
  const show = (s, g) => async (film) => { if (which !== s) await film.press(capital(ALL[s].name), 0.6); const [x, y] = places().gaps[g]; await film.move(grip(), [x, y + 27], 1.3); await film.wait(0.6); };
  return {
    checks: { kim: is(0, 2), cake: is(1, 3), laugh: is(2, 4), stop: is(2, 5) },
    solve: { kim: set(0, 2), cake: set(1, 3), laugh: set(2, 4), stop: set(2, 5) },
    film: { kim: show(0, 2), cake: show(1, 3), laugh: show(2, 4), stop: show(2, 5) },
  };
});
