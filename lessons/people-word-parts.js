// How words are made: five drawings with pieces of words. options.show says which one it is.
visual('people-word-parts', (stage, options) => {
  const WORD = 'stroke:none;fill:var(--text);font-size:17px;font-weight:600', capital = (t) => t[0].toUpperCase() + t.slice(1);
  /** A handle as large as the thing that it moves: size() gives its width and height in units of the drawing. */
  function grab(given, size) {
    const { width, height } = stage.view, handle = stage.handle(given), { box } = stage.parts.at(-1);
    const again = () => { const [w, h] = size(); Object.assign(box.style, { margin: '0', transform: 'translate(-50%, -50%)', borderRadius: '12px', width: `${w / width * 100}%`, height: `${h / height * 100}%` }); };
    stage.again.push(again);
    again();
    return handle;
  }

  // ---- Three drums: a front, a root and an end make a word, and its parts make its meaning ----
  if (options.show === 'drums') {
    const LISTS = [['', 're', 'un', 'mis'], ['read', 'use', 'fold', 'lock'], ['', 'able', 'er']], COLORS = 'aed', X = [66, 180, 294], W = 104, MID = 74, ROW = 46;
    const DONE = { read: 'read', use: 'used', fold: 'folded', lock: 'locked' }, DOES = { read: 'reads', use: 'uses', fold: 'folds', lock: 'locks' };
    // Words that are in common use. For the others the drawing says only what they would mean.
    const COMMON = new Set('read reader readable reread misread unread unreadable use user usable reuse reusable unusable misuse fold folder foldable unfold refold lock locker lockable unlock unlockable relock rereadable relockable unlocker misfold'.split(' '));
    const ALSO = { locker: 'Often: a small cupboard that locks.', folder: 'Often: a cover that holds papers.', unlockable: 'Or: that can\'t be locked.', unfoldable: 'Or: that can\'t be folded.' };
    const at = [0, 0, 0], from = [null, null, null];
    const word = () => { const [f, r, e] = at.map((v, i) => LISTS[i][v]); return f + (e && r.endsWith('e') ? r.slice(0, -1) : r) + e; };
    /** What the parts say together. */
    function means() {
      const [f, r, e] = at.map((v, i) => LISTS[i][v]), un = { fold: 'open what is folded', lock: 'open what is locked' }[r], opens = { fold: 'unfolded', lock: 'unlocked' }[r];
      if (f === 'un' && r === 'read' && !e) return 'not read yet';
      if (!e) return { '': `to ${r}`, re: `to ${r} again`, un: `to ${un ?? `undo the ${r === 'use' ? 'use' : 'reading'}`}`, mis: `to ${r} in a wrong way` }[f];
      if (e === 'able') return { '': `that can be ${DONE[r]}`, re: `that can be ${DONE[r]} again`, un: opens ? `that can be ${opens}` : `that can't be ${DONE[r]}`, mis: `that can be ${DONE[r]} in a wrong way` }[f];
      return { '': `who or what ${DOES[r]}`, re: `who or what ${DOES[r]} again`, un: opens ? `who or what ${{ fold: 'unfolds', lock: 'unlocks' }[r]}` : `who or what undoes the ${r === 'use' ? 'use' : 'reading'}`, mis: `who or what ${DOES[r]} in a wrong way` }[f];
    }
    const svg = stage.svg(360, 292, 'Three drums with the front, the root and the end of a word, and below them the word and its meaning'), drums = svg.group(), below = svg.group();
    ['front', 'root', 'end'].forEach((n, i) => svg.add('text', { x: X[i], y: 12, class: `${COLORS[i]} middle` }, n));
    stage.drawn(() => {
      if (!stage.held) from.fill(null);
      drums.clear();
      below.clear();
      LISTS.forEach((list, i) => {
        const c = COLORS[i], x = X[i];
        drums.add('rect', { x: x - W / 2, y: 20, width: W, height: 108, rx: 16, class: `${c} area`, style: 'fill-opacity:.1' });
        drums.add('rect', { x: x - W / 2 + 4, y: MID - 21, width: W - 8, height: 42, rx: 12, class: `${c} area bold` });
        for (const d of [-1, 0, 1]) {
          const v = list[at[i] + d];
          if (v === undefined) continue;
          const words = v === '' ? 'none' : i === 0 ? `${v}-` : i === 2 ? `-${v}` : v;
          drums.add('text', { x, y: MID + d * (ROW - 8) + 6, class: 'middle', style: d || v === '' ? 'stroke:none;font-size:14px' : WORD }, words);
        }
        drums.add('path', { d: `M${x + 38} ${MID - 5}l5 -5l5 5M${x + 38} ${MID + 5}l5 5l5 -5`, class: c, style: `stroke-opacity:${at[i] === 0 || at[i] === list.length - 1 ? 0.6 : 0.9}` });
      });
      const [f, r, e] = at.map((v, i) => LISTS[i][v]), line = below.add('text', { x: 180, y: 178, class: 'middle', style: `${WORD};font-size:32px` }), root = e && r.endsWith('e') ? r.slice(0, -1) : r;
      for (const [t, c] of [[f, 'info'], [root, 'accent'], [e, 'good']]) if (t) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'); p.textContent = t; p.setAttribute('style', `fill:var(--${c})`); line.append(p); }
      below.add('text', { x: 180, y: 212, class: 'middle', style: `${WORD};font-size:16px` }, means());
      below.add('text', { x: 180, y: 236, class: 'middle' }, ALSO[word()] ?? (e && r.endsWith('e') ? 'The e of "use" is dropped before the end.' : ''));
      const common = COMMON.has(word());
      below.add('text', { x: 180, y: 276, class: `strong middle ${common ? 'd' : 'b'}` }, common ? 'People use this word.' : 'Less common or made up. You can read it.');
    });
    LISTS.forEach((list, i) => grab({
      at: () => [X[i], MID], way: 'upright',
      to: (_, y) => { from[i] ??= at[i]; at[i] = limit(from[i] - Math.round((y - MID) / (ROW - 8)), 0, list.length - 1); },
      axes: [{ label: ['Front', 'Root', 'End'][i], min: 0, max: list.length - 1, step: 1, get: () => at[i], set: (v) => { at[i] = v; }, say: (v) => list[v] || 'none' }],
    }, () => [W, 108]));
    const is = (...words) => () => !stage.held && words.includes(word()), set = (...v) => () => { v.forEach((n, i) => { at[i] = n; }); stage.update(); };
    const turn = (...goal) => async (film) => { for (let i = 0; i < 3; i++) if (goal[i] !== at[i]) await film.move([X[i], MID], [X[i], MID - (goal[i] - at[i]) * (ROW - 8)], 0.9); await film.wait(0.4); };
    return {
      checks: { again: is('reread'), not: is('unusable'), own: () => !stage.held && at[0] > 0 && at[2] > 0 && !COMMON.has(word()) },
      solve: { again: set(1, 0, 0), not: set(2, 1, 1), own: set(3, 2, 2) },
      film: { again: turn(1, 0, 0), not: turn(2, 1, 1), own: turn(3, 2, 2) },
    };
  }

  // ---- One root, a family: where a thing is carried or thrown gives the front of the word ----
  if (options.show === 'carry') {
    const ROOTS = [
      { root: 'port', said: 'carry', forms: { in: ['im', 'import', 'to bring goods into a country'], ex: ['ex', 'export', 'to send goods out of a country'], trans: ['trans', 'transport', 'to take from one place to another'], re: ['re', 'report', 'to bring back news: to tell'] } },
      { root: 'ject', said: 'throw', forms: { in: ['in', 'inject', 'to press a liquid in'], ex: ['e', 'eject', 'to push something out'], re: ['re', 'reject', 'to say no to something'] } },
    ];
    const LATIN = { in: 'in', ex: 'out', trans: 'across', re: 'back' }, X = [60, 180, 300], GROUND = 122;
    let which = 0, place = 0, before = 0, last = null, drag = null;
    /** Which front the way from one place to another has: home is where it came from. */
    const front = (a, b) => (a === b ? null : b === 0 ? 're' : b === 1 ? 'in' : a === 1 ? 'ex' : 'trans');
    const near = (x) => limit(Math.round((x - X[0]) / 120), 0, 2), now = () => (drag ? front(drag.from, near(drag.x)) ?? null : last), x = () => (drag ? drag.x : X[place]);
    const svg = stage.svg(360, 290, 'A thing at home, a room in the middle and a place on the far side, and below them a word that is made from the way it takes');
    svg.add('path', { d: `M8 ${GROUND}H352`, class: 'f heavy' });
    svg.add('rect', { x: 122, y: 26, width: 116, height: GROUND - 26, class: 'a area plain', style: 'fill-opacity:.14' });
    svg.add('path', { d: `M122 54V26H238V54M122 ${GROUND}v-6M238 ${GROUND}v-6`, class: 'a', style: 'stroke-width:6' });
    svg.add('path', { d: 'M36 56L60 36L84 56', class: 'f bold' });
    ['home', 'inside', 'far side'].forEach((t, i) => svg.add('text', { x: X[i], y: 142, class: 'middle' }, t));
    const thing = svg.group(), below = svg.group();
    stage.drawn(() => {
      if (!stage.held && drag) { const to = near(drag.x); if (to !== drag.from) [before, last] = [drag.from, front(drag.from, to)]; place = to; drag = null; }
      const { root, said, forms } = ROOTS[which], f = now(), a = drag ? drag.from : before, at = x(), y = GROUND - 20;
      thing.clear();
      below.clear();
      if (f) { const way = Math.sign(at - X[a]), end = at - way * 24; if (Math.abs(end - X[a]) > 14) thing.arrow('e heavy').to(X[a], 72, end, 72, 14); }
      if (!which) {
        thing.add('rect', { x: at - 20, y: y - 18, width: 40, height: 36, rx: 3, style: 'fill:var(--card)' });
        thing.add('rect', { x: at - 20, y: y - 18, width: 40, height: 36, rx: 3, class: `b area ${drag ? 'heavy' : 'bold'}` });
        thing.add('path', { d: `M${at - 20} ${y - 6}h40M${at - 20} ${y + 6}h40M${at - 11} ${y - 18}v36M${at + 11} ${y - 18}v36`, class: 'b' });
      } else { thing.add('circle', { cx: at, cy: y, r: 18, style: 'fill:var(--card)' }); thing.add('circle', { cx: at, cy: y, r: 18, class: `b area ${drag ? 'heavy' : 'bold'}` }); thing.add('path', { d: `M${at - 18} ${y}Q${at} ${y + 12} ${at + 18} ${y}M${at} ${y - 18}Q${at - 12} ${y} ${at} ${y + 18}`, class: 'b' }); }
      const form = f && forms[f], tile = (left, w, words, c, small) => {
        below.add('rect', { x: left, y: 160, width: w, height: 52, rx: 12, class: `${c} area bold` });
        below.add('text', { x: left + w / 2, y: 183, class: 'middle', style: `${WORD};font-size:21px` }, words);
        below.add('text', { x: left + w / 2, y: 203, class: 'middle', style: 'stroke:none' }, small);
      };
      tile(184, 104, root, 'b', said);
      if (form) tile(72, 104, form[0], 'e', LATIN[f]); else { below.add('rect', { x: 72, y: 160, width: 104, height: 52, rx: 12, class: 'f dashed' }); below.add('text', { x: 124, y: 191, class: 'middle' }, f ? LATIN[f] : 'which way?'); }
      below.add('text', { x: 180, y: 246, class: 'middle', style: `${WORD};font-size:20px` }, form ? form[1] : f ? 'No common word' : `-${root}`);
      below.add('text', { x: 180, y: 272, class: 'middle', style: 'stroke:none;font-size:15px' }, form ? form[2] : f ? 'But "trajectory" comes from it: the path of a ball.' : `An old root: "${said}"`);
    });
    const step = (to) => { if (to !== place) { [before, last] = [place, front(place, to)]; place = to; } };
    grab({
      at: () => [x(), GROUND - 20], way: 'sideways',
      to: (v) => { drag = { from: drag ? drag.from : place, x: limit(v, 30, 330) }; },
      axes: [{ label: 'Where it is', min: 0, max: 2, step: 1, get: () => place, set: step, say: (v) => ['at home', 'inside', 'on the far side'][v] }],
    }, () => [72, 64]);
    const choose = (v) => { if (v !== which) { which = v; place = before = 0; last = null; } };
    stage.choice({ label: 'The root', options: ROOTS.map((r) => `${r.root}: ${r.said}`), get: () => which, set: choose });
    const is = (w, f) => () => !stage.held && which === w && !drag && last === f, go = (w, list) => () => { choose(w); for (const p of list) step(p); stage.update(); };
    const show = (w, list) => async (film) => { if (which !== w) await film.press(`${ROOTS[w].root}: ${ROOTS[w].said}`); for (const p of list) if (p !== place) await film.move([X[place], GROUND - 20], [X[p], GROUND - 20], 1); await film.wait(0.5); };
    return {
      checks: { in: is(0, 'in'), back: is(0, 're'), across: is(0, 'trans'), out: is(1, 'ex') },
      solve: { in: go(0, [1]), back: go(0, [1, 0]), across: go(0, [0, 2]), out: go(1, [1, 2]) },
      film: { in: show(0, [1]), back: show(0, [1, 0]), across: show(0, [0, 2]), out: show(1, [1, 2]) },
    };
  }

  // ---- Two words become one: the last one says what it is ----
  if (options.show === 'joined') {
    const ALL = [
      { words: ['house', 'boat'], name: ['houseboat', 'boathouse'], says: ['a boat that people live in', 'a house where boats are kept'], kind: ['a boat', 'a house'] },
      { words: ['milk', 'chocolate'], name: ['milk chocolate', 'chocolate milk'], says: ['chocolate that is made with milk', 'milk with chocolate in it'], kind: ['chocolate', 'milk'] },
      { words: ['garden', 'flower'], name: ['garden flower', 'flower garden'], says: ['a flower that grows in gardens', 'a garden with many flowers'], kind: ['a flower', 'a garden'] },
    ];
    const Y = 192, W = 142, X = [104, 256], state = [0, 0, 0]; // 1: the words have changed places
    let which = 0, drag = null;
    const svg = stage.svg(360, 312, 'A picture, and below it two words that are joined'), scene = svg.group(), row = svg.group();
    const side = (i) => (state[which] ? 1 - i : i);
    const water = (g, y, to = 340) => g.add('path', { d: `M20 ${y}${'q10 -7 20 0t20 0'.repeat(Math.floor((to - 20) / 40))}`, class: 'a heavy' });
    const bloom = (g, x, y, c, s = 1) => { const f = g.group({ transform: `translate(${x} ${y}) scale(${s})` }); f.add('path', { d: 'M0 0V40M0 30Q14 28 16 16Q2 16 0 30', class: 'd bold' }); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 - TAU / 4; f.add('circle', { cx: 9 * Math.cos(a), cy: 9 * Math.sin(a), r: 7, class: `${c} solid`, style: 'stroke:var(--card);stroke-width:1' }); } f.add('circle', { r: 5, class: 'b solid', style: 'stroke:var(--card)' }); };
    const house = (g, x, y, w, h) => { g.add('path', { d: `M${x - w / 2} ${y}V${y - h}L${x} ${y - h - w * 0.32}L${x + w / 2} ${y - h}V${y}Z`, class: 'b area bold', style: 'fill-opacity:.35' }); };
    const hull = (g, x, y, w) => g.add('path', { d: `M${x - w / 2} ${y}H${x + w / 2}L${x + w * 0.36} ${y + 24}H${x - w * 0.36}Z`, class: 'e solid', style: 'stroke:var(--card)' });
    const PICTURES = [
      [(g) => { hull(g, 180, 92, 190); house(g, 176, 91, 92, 34); g.add('path', { d: 'M166 91V68H186V91M142 66h12v10h-12zM198 66h12v10h-12z', class: 'b bold' }); water(g, 118); },
        (g) => { house(g, 180, 118, 170, 62); g.add('path', { d: 'M124 118V72H236V118', class: 'b bold', style: 'fill:var(--card)' }); hull(g, 180, 92, 88); g.add('path', { d: 'M150 92V84H206V92', class: 'e bold' }); water(g, 118); }],
      [(g) => { g.add('path', { d: 'M104 40H256V112H104Z', class: 'solid', style: 'fill:var(--warn);fill-opacity:.55;stroke:var(--warn);stroke-width:2.5' }); g.add('path', { d: 'M142 40V112M180 40V112M218 40V112M104 76H256', class: 'b bold' }); },
        (g) => { g.add('path', { d: 'M146 34H214L204 120H156Z', style: 'stroke:var(--muted);stroke-width:3' }); g.add('path', { d: 'M149 52H211L203 118H157Z', class: 'plain', style: 'fill:var(--warn);fill-opacity:.45' }); g.add('path', { d: 'M192 52L206 12', class: 'e', style: 'stroke-width:5' }); }],
      [(g) => { g.add('path', { d: 'M110 124H250', class: 'd heavy' }); bloom(g, 180, 46, 'e', 1.9); },
        (g) => { g.add('path', { d: 'M24 124H336', class: 'd heavy' }); for (let k = 0; k < 7; k++) bloom(g, 48 + k * 44, k % 2 ? 84 : 72, 'eac'[k % 3], k % 2 ? 1 : 1.3); for (let k = 0; k < 12; k++) g.add('path', { d: `M${30 + k * 27} 124V104`, class: 'f bold' }); g.add('path', { d: 'M24 112H336', class: 'f bold' }); }],
    ];
    stage.drawn(() => {
      if (!stage.held) drag = null;
      const s = ALL[which], turned = state[which];
      scene.clear();
      row.clear();
      PICTURES[which][turned](scene);
      row.add('path', { d: `M${X[0] + 50} ${Y}H${X[1] - 50}`, class: 'f', style: 'stroke-width:8' });
      for (const i of [0, 1].sort((a, b) => (drag?.i === a) - (drag?.i === b))) {
        const x = drag?.i === i ? drag.x : X[side(i)], last = side(i) === 1;
        row.add('rect', { x: x - W / 2, y: Y - 28, width: W, height: 56, rx: 14, style: 'fill:var(--card);stroke:none' });
        row.add('rect', { x: x - W / 2, y: Y - 28, width: W, height: 56, rx: 14, class: `${last ? 'e' : 'f'} area ${drag?.i === i ? 'heavy' : 'bold'}` });
        row.add('text', { x, y: Y + 7, class: 'middle', style: `${WORD};font-size:20px` }, s.words[i]);
      }
      row.add('text', { x: X[1], y: Y + 46, class: 'e middle' }, 'what it is');
      row.add('text', { x: X[0], y: Y + 46, class: 'middle' }, 'which kind');
      row.add('text', { x: 180, y: 272, class: 'middle', style: `${WORD};font-size:20px` }, s.name[turned]);
      row.add('text', { x: 180, y: 298, class: 'middle', style: 'stroke:none;font-size:15px' }, s.says[turned]);
    });
    const put = (i, place) => { state[which] = i === place ? 0 : 1; };
    for (const i of [0, 1]) grab({
      at: () => [drag?.i === i ? drag.x : X[side(i)], Y], way: 'sideways',
      to: (x) => { if (drag && drag.i !== i) return; drag = { i, x: limit(x, W / 2 + 2, 358 - W / 2) }; put(i, drag.x < 180 ? 0 : 1); },
      axes: [{ label: ['First word', 'Second word'][i], min: 0, max: 1, step: 1, get: () => side(i), set: (v) => put(i, v), say: (v) => `${ALL[which].words[i]}, ${v ? 'behind' : 'in front'}` }],
    }, () => [W, 60]);
    stage.choice({ label: 'The two words', options: ['Boat', 'Milk', 'Garden'], get: () => which, set: (v) => { which = v; } });
    const is = (w) => () => !stage.held && which === w && state[w] === 1, set = (w) => () => { which = w; state[w] = 1; stage.update(); };
    const show = (w) => async (film) => { if (which !== w) await film.press(['Boat', 'Milk', 'Garden'][w], 0.6); await film.move([X[side(0)], Y], [X[1], Y], 1.2); await film.wait(0.6); };
    return { checks: { house: is(0), drink: is(1), garden: is(2) }, solve: { house: set(0), drink: set(1), garden: set(2) }, film: { house: show(0), drink: show(1), garden: show(2) } };
  }

  // ---- Words that traveled: a word is pulled along its way from one language to the next ----
  if (options.show === 'travel') {
    // Coarse outlines of a few points each, longitude and latitude in degrees, as in earth-flat-maps.js.
    const COASTS = [
      [-6, 35.8, 3, 37, 10, 37.3, 11, 34, 15, 32.4, 20, 31, 25, 31.8, 32, 31.3, 33, 28, 37, 22, 39, 16, 43, 12, 44, 11, 51, 12, 50, 8, 46, 3, 41, -2, 39, -6, 40, -11, 40, -16, 35, -20, 35.5, -24, 33, -26, 32, -29, 28, -33, 24, -34, 20, -35, 18, -33, 15, -27, 12, -18, 13.5, -12, 12, -6, 9, -1, 9.5, 4, 6, 4.4, 2, 6.3, -4, 5.2, -8, 4.5, -13, 9, -17, 14.5, -16, 20, -15, 24.5, -10, 30, -9.5, 32],
      [-5.6, 36, -9, 37, -9.3, 39, -9, 43, -2, 43.5, -1.2, 46, -4.5, 48.3, -1.5, 49.5, 2, 51, 5, 53.2, 8.5, 54, 8.2, 57, 10.5, 57.6, 10, 55, 11, 54, 14, 54, 19, 54.5, 21, 57, 24, 59, 30, 60, 25, 60.2, 21.5, 61, 22, 63.5, 25, 65.5, 22, 65.7, 17.5, 62, 18.5, 60, 16.5, 57, 14, 55.4, 11.5, 58.5, 8, 58, 5.3, 59.5, 5, 62, 11, 65, 15, 69, 30, 75, 145, 75, 145, 59.3, 143, 59.3, 135.5, 54.7, 141, 53, 140, 48.5, 135, 43.5, 130.5, 42.5, 127.5, 39.5, 129.3, 36, 126.5, 34.5, 126.5, 37.5, 125, 39.7, 121.5, 39, 122, 40.7, 118, 39, 119, 37.3, 122.4, 37, 119.3, 35, 122, 31, 121, 28, 117, 23.7, 110.5, 21.2, 108, 21.6, 105.7, 19, 109, 13, 107, 10.4, 105, 8.7, 102.5, 12, 100.7, 13.4, 99.3, 10, 103.4, 4, 104, 1.4, 101.3, 2.8, 100.3, 6, 98.4, 9, 97.6, 16.5, 94.3, 16, 92, 21.5, 89, 21.8, 86.8, 20.5, 80.2, 15.5, 80.2, 13, 79.8, 10.3, 77.5, 8.1, 74, 15, 72.8, 19.5, 72.6, 21.2, 69, 22.3, 67, 24.8, 61.6, 25.2, 57, 26.8, 51.5, 27.9, 49.5, 30.2, 48, 29.8, 50.2, 26.5, 51.5, 24.5, 54, 24.2, 56.3, 26, 59.8, 22.5, 57.7, 19, 55, 17, 52, 15.6, 45, 12.8, 43.3, 12.8, 42.7, 16.5, 39, 21.5, 35, 28, 32.5, 30, 32.3, 31.2, 34.3, 31.3, 36, 36, 30.5, 36.5, 27.3, 37, 26.3, 39.5, 29, 41.1, 35, 42, 41.5, 41.5, 37.5, 44.8, 39, 47.2, 35, 46.3, 33.5, 44.5, 30.7, 46.4, 28, 43.5, 28.8, 41.3, 26, 40.8, 23, 40.2, 24, 38, 22.6, 36.5, 21.3, 38, 19.4, 41.3, 13.6, 45.4, 12.4, 44.3, 14, 42.5, 18.4, 40.2, 16.5, 39.5, 15.8, 38, 13, 41, 10.3, 43.5, 8.5, 44.3, 4, 43.4, 3, 42, 0, 39.5, -0.5, 38, -2, 36.8],
      [-5, 50, 1.4, 51.2, 0.5, 53, -2, 56, -3, 58.6, -5.5, 58, -5, 55, -3, 54, -4.5, 52], [-10, 52, -6.3, 52.3, -6, 54.5, -8, 55.2, -9.8, 54], [49.3, -12.2, 50.3, -16, 47, -25, 44, -25, 44.3, -17],
      [95.5, 5.5, 104, -2, 105.7, -5.8, 100, -1], [105.3, -6.5, 114.4, -7.8, 114, -8.6, 106.5, -7.4], [109, 1.5, 116.8, 7, 119, 5, 117.5, 0.5, 116, -4, 110.3, -2.8], [79.8, 8.5, 80.3, 9.7, 81.8, 7.3, 80.4, 6], [12.5, 38, 15.5, 38.2, 15, 36.8],
    ];
    // Each stop: place, the word there, its language. Points without a word only bend the way.
    const WAYS = [
      { name: 'orange', stops: [[79, 25, 'nāraṅga', 'Sanskrit'], [54, 32, 'nārang', 'Persian'], [41, 33, 'nāranj', 'Arabic'], [13, 42, 'arancio', 'Old Italian'], [3, 47, 'pume orenge', 'Old French'], [-2, 53, 'orange', 'English']] },
      { name: 'tea', stops: [[118, 24.5, 'te', 'Chinese, in Amoy (Xiamen)'], [104, 1.5, 'teh', 'Malay'], [104, -7], [70, -24], [20, -37], [-4, -12], [-20, 12], [-14, 42], [4.5, 52.3, 'thee', 'Dutch'], [-2, 53, 'tea', 'English']] },
      { name: 'chai', stops: [[109, 34, 'chá', 'Chinese, in most places'], [54, 32, 'chāy', 'Persian'], [79, 25, 'chāy', 'Hindi'], [-2, 53, 'chai', 'English']] },
    ];
    const TOP = 74, K = 2.38, X = (lon) => 58 + lon * K, Y = (lat) => TOP + (64 - lat) * K * 0.92, at = [0, 0, 0];
    let which = 0;
    const svg = stage.svg(360, 314, 'A map from Europe to China with the way of a word from language to language');
    const clip = svg.add('clipPath', { id: 'word-map' });
    clip.append(svg.add('rect', { x: 2, y: TOP, width: 356, height: 238, rx: 14 }));
    svg.add('rect', { x: 2, y: TOP, width: 356, height: 238, rx: 14, class: 'a area plain', style: 'fill-opacity:.12' });
    const map = svg.group({ 'clip-path': 'url(#word-map)' });
    for (const list of COASTS) map.add('path', { d: `M${Array.from({ length: list.length / 2 }, (_, i) => `${round(X(list[2 * i]), 1)} ${round(Y(list[2 * i + 1]), 1)}`).join('L')}Z`, style: 'fill:var(--muted);fill-opacity:.38;stroke:none' });
    const way = svg.group(), head = svg.group();
    /** The places with a word, each with its index among all points of the way. */
    const words = (w = which) => WAYS[w].stops.map((s, i) => ({ x: X(s[0]), y: Y(s[1]), word: s[2], from: s[3], i })).filter((s) => s.word), here = () => words()[at[which]];
    const path = (list) => `M${list.map(([a, b]) => `${round(X(a), 1)} ${round(Y(b), 1)}`).join('L')}`;
    stage.drawn(() => {
      const s = here(), all = WAYS[which].stops;
      way.clear();
      head.clear();
      way.add('path', { d: path(all), class: 'f dashed', style: 'stroke:var(--text)' });
      if (s.i) way.add('path', { d: path(all.slice(0, s.i + 1)), class: 'e heavy' });
      words().forEach((p, k) => way.add('circle', { cx: p.x, cy: p.y, r: 5, class: k <= at[which] ? 'e solid' : 'f solid', style: 'stroke:var(--card)' }));
      way.add('circle', { cx: s.x, cy: s.y, r: 15, class: 'e halo' });
      way.add('circle', { cx: s.x, cy: s.y, r: 9, class: 'e grip' });
      const line = head.add('text', { x: 180, y: 34, class: 'middle', style: `${WORD};font-size:30px` }), first = document.createElementNS('http://www.w3.org/2000/svg', 'tspan'), rest = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
      const cut = s.word.startsWith('pume ') ? 5 : 0;
      if (cut) line.append('pume ');
      first.textContent = s.word.slice(cut, cut + (/^(ch|th)/.test(s.word) ? 2 : 1));
      first.setAttribute('style', 'fill:var(--accent)');
      rest.textContent = s.word.slice(cut + first.textContent.length);
      line.append(first, rest);
      head.add('text', { x: 180, y: 60, class: 'middle', style: 'stroke:none;font-size:15px' }, s.from);
    });
    stage.handle({
      at: () => [here().x, here().y],
      to: (x, y) => { let best = 0, near = Infinity; words().forEach((p, k) => { const d = Math.hypot(p.x - x, p.y - y) + (k === at[which] ? 0 : 2); if (d < near) { near = d; best = k; } }); at[which] = best; },
      axes: [{ label: 'The language', min: 0, max: 5, step: 1, get: () => at[which], set: (v) => { at[which] = Math.min(v, words().length - 1); }, say: () => `${here().from}: ${here().word}` }],
    });
    stage.choice({ label: 'The word', options: WAYS.map((w) => w.name), get: () => which, set: (v) => { which = v; } });
    stage.buttons([['Back', () => { at[which] = Math.max(0, at[which] - 1); }], ['Next language', () => { at[which] = Math.min(words().length - 1, at[which] + 1); }]]);
    const is = (w, v) => () => !stage.held && which === w && at[w] === v, set = (w, v) => () => { which = w; at[w] = v; stage.update(); };
    const show = (w, v) => async (film) => { if (which !== w) await film.press(WAYS[w].name); while (at[w] !== v) { const a = here(), b = words()[at[w] + Math.sign(v - at[w])]; await film.move([a.x, a.y], [b.x, b.y], 0.7); } await film.wait(0.4); };
    return {
      checks: { orange: is(0, 5), n: is(0, 2), tea: is(1, 3), chai: is(2, 3) },
      solve: { orange: set(0, 5), n: set(0, 2), tea: set(1, 3), chai: set(2, 3) },
      film: { orange: show(0, 5), n: show(0, 2), tea: show(1, 3), chai: show(2, 3) },
    };
  }

  // ---- How a meaning shifts: a ring around what a word means, from the year 1000 to 2000 ----
  const ALL = [
    { name: 'deer', names: ['deer', 'fox', 'fish', 'ant'], left: [[1000, 0]], right: [[1000, 4], [1350, 4], [1500, 1]], says: (y) => (y < 1400 ? 'any animal' : y < 1500 ? 'less and less: any animal' : 'the animal we call deer today') },
    { name: 'bird', names: ['chick', 'hen', 'sparrow', 'owl'], left: [[1000, 0]], right: [[1000, 1], [1200, 1], [1400, 4]], says: (y) => (y < 1250 ? 'a young bird' : y < 1400 ? 'more and more: any bird' : 'any bird') },
    { name: 'nice', names: ['foolish', 'fussy', 'exact', 'pleasant'], start: 1300, left: [[1300, 0], [1600, 0], [1700, 1], [1850, 1], [1950, 2]], right: [[1300, 1], [1350, 1], [1400, 2], [1500, 2], [1580, 3], [1700, 3], [1780, 4]], says: (y) => (y < 1300 ? 'not in English yet' : y < 1400 ? 'foolish' : y < 1550 ? 'foolish, or fussy' : y < 1650 ? 'foolish, fussy, or exact' : y < 1750 ? 'fussy, or exact' : y < 1900 ? 'fussy, exact, or pleasant' : 'mostly: pleasant') },
  ];
  const LEFT = 26, RIGHT = 334, LINE = 262, STEP = 86, years = [1000, 2000, 2000], start = [...years];
  let which = 0;
  const S = () => ALL[which], X = (y) => LEFT + (y - 1000) / 1000 * (RIGHT - LEFT);
  /** The value in [year] of a list of years and values, straight between two of them. */
  const value = (list, year) => { const i = list.findIndex(([y]) => y > year); if (i < 0) return list.at(-1)[1]; if (!i) return list[0][1]; const [[a, u], [b, v]] = [list[i - 1], list[i]]; return u + (v - u) * (year - a) / (b - a); };
  const svg = stage.svg(360, 312, 'Four pictures in a row, a ring around those that a word means, and a line of years below'), ring = svg.group(), cards = svg.group(), low = svg.group();
  const beast = (g, kind) => {
    const skin = 'stroke:none;fill:var(--text);fill-opacity:.75', line = 'stroke:var(--text);stroke-opacity:.75;stroke-width:3', p = (d, style = line) => g.add('path', { d, style });
    if (kind === 'deer') { p('M-16 8V26M-10 8V26M8 8V26M14 8V26'); g.add('ellipse', { cx: -1, cy: 4, rx: 20, ry: 8, style: skin }); p('M10 2L18 -14L30 -12L29 -7L21 -5L18 6Z', skin); p('M19 -14Q12 -22 15 -32M14 -22L7 -27M22 -14Q28 -22 25 -32M26 -22L32 -27'); }
    else if (kind === 'fox') { p('M-10 12V26M12 12V26'); g.add('ellipse', { cx: 2, cy: 7, rx: 17, ry: 8, style: skin }); p('M-12 4Q-32 2 -30 20Q-18 20 -11 11Z', skin); p('M10 4L12 -14L18 -8L26 -12L26 -2L33 5L20 9Z', skin); }
    else if (kind === 'fish') { p('M-26 0Q0 -20 22 0Q0 20 -26 0Z', skin); p('M-20 0L-32 -11V11Z', skin); g.add('circle', { cx: 11, cy: -2, r: 2.5, style: 'stroke:none;fill:var(--card)' }); }
    else if (kind === 'ant') { for (const [x, r] of [[-17, 9], [0, 6], [13, 7]]) g.add('circle', { cx: x, cy: 4, r, style: skin }); p('M-4 8L-12 22M0 9V23M4 8L12 22M17 -2L24 -12M13 -3L16 -14'); }
    else if (kind === 'chick') { p('M-4 18V26M4 18V26'); g.add('circle', { cy: 8, r: 13, style: skin }); g.add('circle', { cx: 4, cy: -9, r: 9, style: skin }); p('M12 -11L19 -8L12 -5Z', skin); g.add('circle', { cx: 6, cy: -11, r: 1.8, style: 'stroke:none;fill:var(--card)' }); }
    else if (kind === 'hen') { p('M-4 16V26M6 16V26'); p('M-26 -14Q-20 6 -2 4Q8 2 8 -14Q12 -24 20 -18L26 -13L19 -10Q22 18 0 18Q-26 18 -26 -14Z', skin); p('M10 -20L11 -28L15 -23L19 -28L20 -19Z', skin); g.add('circle', { cx: 16, cy: -15, r: 1.8, style: 'stroke:none;fill:var(--card)' }); }
    else if (kind === 'sparrow') { p('M-2 14L-4 24M6 14L6 24'); p('M-32 10L-10 -2Q0 -14 12 -14Q22 -14 23 -5L30 -3L22 1Q18 16 0 15Q-12 14 -32 10Z', skin); g.add('circle', { cx: 16, cy: -7, r: 1.8, style: 'stroke:none;fill:var(--card)' }); }
    else if (kind === 'owl') { p('M-15 -26L-7 -21H7L15 -26Q20 24 0 24Q-20 24 -15 -26Z', skin); for (const s of [-1, 1]) { g.add('circle', { cx: s * 7, cy: -8, r: 5.5, style: 'stroke:none;fill:var(--card)' }); g.add('circle', { cx: s * 7, cy: -8, r: 2.2, style: 'stroke:none;fill:var(--text)' }); } p('M-3 -2H3L0 5Z', 'stroke:none;fill:var(--card)'); }
    else if (kind === 'exact') { p('M-28 -6H28V14H-28Z'); p(Array.from({ length: 7 }, (_, i) => `M${-21 + i * 7} 14V${i % 2 ? 2 : 6}`).join('')); p('M-10 -24V-10M-14 -14L-10 -9L-6 -14'); }
    else {
      g.add('circle', { r: 23, style: 'fill:var(--card);stroke:var(--text);stroke-opacity:.75;stroke-width:3' });
      const dot = (x, y) => g.add('circle', { cx: x, cy: y, r: 2.6, style: 'stroke:none;fill:var(--text)' });
      if (kind === 'foolish') { dot(-10, -8); dot(6, -2); p('M-9 9Q0 16 9 9M2 13q1 9 6 8q4 -2 1 -10'); }
      else if (kind === 'fussy') { p('M-13 -10L-4 -6M13 -10L4 -6M-8 12Q0 6 8 12'); dot(-8, -3); dot(8, -3); }
      else { dot(-8, -5); dot(8, -5); p('M-11 5Q0 17 11 5'); }
    }
  };
  stage.drawn(() => {
    const s = S(), year = years[which], known = year >= (s.start ?? 0), l = value(s.left, year), r = value(s.right, year);
    ring.clear();
    cards.clear();
    low.clear();
    ring.add('text', { x: 180, y: 30, class: 'middle', style: `${WORD};font-size:26px` }, s.name);
    ring.add('text', { x: 180, y: 56, class: 'e strong middle' }, s.says(year));
    if (known) ring.add('rect', { x: 8 + l * STEP + 2, y: 72, width: (r - l) * STEP - 4, height: 112, rx: 26, class: 'e area heavy', style: 'fill-opacity:.2' });
    s.names.forEach((n, i) => {
      const inside = known && i + 0.5 > l && i + 0.5 < r, g = cards.group({ transform: `translate(${8 + (i + 0.5) * STEP} 118)`, style: inside ? '' : 'opacity:.4' });
      beast(g, n);
      cards.add('text', { x: 8 + (i + 0.5) * STEP, y: 170, class: inside ? 'strong middle' : 'middle' }, n);
    });
    low.add('path', { d: `M${LEFT} ${LINE}H${RIGHT}`, class: 'f heavy' });
    for (let y = 1000; y <= 2000; y += 100) low.add('path', { d: `M${X(y)} ${LINE + 10}v${y % 500 ? 5 : 9}`, class: 'f' });
    for (const y of [1000, 1500, 2000]) low.add('text', { x: limit(X(y), 24, 336), y: LINE + 36, class: 'middle' }, y);
    low.add('text', { x: limit(X(year), 60, 300), y: LINE - 26, class: 'strong middle' }, `around ${year}`);
    low.add('circle', { cx: X(year), cy: LINE, r: 15, class: 'e halo' });
    low.add('circle', { cx: X(year), cy: LINE, r: 9, class: 'e grip' });
  });
  const set = (v) => { years[which] = limit(snap(v, 50), 1000, 2000); };
  stage.handle({ at: () => [X(years[which]), LINE], way: 'sideways', to: (x) => set(1000 + (x - LEFT) / (RIGHT - LEFT) * 1000), axes: [{ label: 'The year', min: 1000, max: 2000, step: 50, get: () => years[which], set, say: (v) => `around ${v}: ${S().says(v)}` }] });
  stage.choice({ label: 'The word', options: ALL.map((w) => w.name), get: () => which, set: (v) => { which = v; } });
  const is = (w, a, b) => () => !stage.held && which === w && years[w] >= a && years[w] <= b && years[w] !== start[w], go = (w, v) => () => { which = w; years[w] = v; stage.update(); };
  const show = (w, v) => async (film) => { if (which !== w) await film.press(ALL[w].name, 0.5); await film.move([X(years[w]), LINE], [X(v), LINE], 2); await film.wait(0.6); };
  return {
    checks: { narrow: is(0, 1500, 2000), young: is(1, 1000, 1200), foolish: is(2, 1300, 1350) },
    solve: { narrow: go(0, 1500), young: go(1, 1100), foolish: go(2, 1300) },
    film: { narrow: show(0, 1500), young: show(1, 1100), foolish: show(2, 1300) },
  };
});
