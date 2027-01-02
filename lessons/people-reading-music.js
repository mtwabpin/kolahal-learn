// Reading music: five drawings on a staff. options.show says which one it is. All signs are paths of their own, as the fonts of many phones lack them.
visual('people-reading-music', (stage, options) => {
  const INK = 'stroke:var(--text)', FILL = 'fill:var(--text);stroke:none', LETTERS = 'CDEFGAB';
  /** The letter of white key [n], counted from a C. */
  const letter = (n) => LETTERS[((n % 7) + 7) % 7];
  /** A sign drawn in units of the space between two lines: a group at [x], [y] where 1 is [s]. */
  const sign = (g, x, y, s, color) => {
    const own = g.group({ transform: `translate(${round(x, 2)} ${round(y, 2)}) scale(${s})`, class: color ?? null }), ink = color ? 'var(--c)' : 'var(--text)';
    return {
      line: (d, w) => own.add('path', { d, style: `stroke:${ink};stroke-width:${w}` }),
      flat: (d) => own.add('path', { d, style: `stroke:none;fill:${ink}` }),
      dot: (cx, cy, r) => own.add('path', { d: `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`, style: `stroke:none;fill:${ink}` }),
    };
  };
  /** The clefs, each with its own line at 0: the curl of G, the dots of F, the middle of C. */
  const CLEFS = {
    G: (p) => {
      p.line('M.42 .5C-.3 .42 -.38 -.78 .42 -.78C1.45 -.78 1.42 1 .38 1C-1.05 1 -1.5 -.5 -.62 -1.65C.05 -2.5 1 -3.1 .98 -4.15C.95 -5.15 .28 -5 .12 -3.95L.78 1.9C.9 2.9 -.2 2.95 -.38 2.35', 0.2);
      p.flat('M-.62 -1.65C-1.6 -.5 -1.05 1 .38 1C-.75 .75 -1.05 -.4 -.4 -1.4ZM.98 -4.15C1 -3.1 .05 -2.5 -.62 -1.65L-.45 -1.45C.25 -2.3 1.2 -2.9 .98 -4.15Z');
      p.dot(-0.2, 2.2, 0.28);
    },
    F: (p) => {
      p.line('M-1 -.1C-1.05 -1.25 .95 -1.35 .95 .1C.95 1.4 .1 2.1 -1.15 2.7', 0.2);
      p.flat('M-.1 -.95C1 -.95 1.15 .2 .8 1C.65 1.35 .5 1.6 .2 1.9C.6 1.1 .75 -.6 -.1 -.95Z');
      p.dot(-0.72, 0, 0.34);
      p.dot(1.5, -0.5, 0.2);
      p.dot(1.5, 0.5, 0.2);
    },
    C: (p) => {
      p.flat('M-1.2 -2H-.72V2H-1.2Z');
      p.line('M-.38 -2V2', 0.12);
      for (const k of [1, -1]) {
        p.line(`M-.35 0L.02 ${-0.5 * k}C.15 ${-0.1 * k} 1.15 0 1.15 ${-1.02 * k}C1.15 ${-2.1 * k} .25 ${-2.05 * k} .12 ${-1.6 * k}`, 0.2);
        p.dot(0.2, -1.5 * k, 0.22);
      }
    },
  };
  const SHARP = (p) => { p.line('M-.22 -1.3V1.42M.22 -1.42V1.3', 0.12); p.line('M-.5 -.35L.5 -.62M-.5 .62L.5 .35', 0.3); };
  const FLAT = (p) => { p.line('M-.35 -1.75V.55', 0.13); p.line('M-.33 -.15C.1 -.6 .6 -.35 .42 .02C.3 .28 0 .42 -.33 .6', 0.2); };
  /** Five lines from [x1] to [x2], the lowest at [low]. Y(p) is the height of place p: 0 is the lowest line, 1 the space above it. */
  function staff(g, x1, x2, low, s) {
    for (let i = 0; i < 5; i++) g.add('path', { d: `M${x1} ${low - i * s}H${x2}`, class: 'f', style: 'stroke-width:1.2' });
    return (p) => low - p * s / 2;
  }
  /** The short lines that a note at place [p] above or under the staff needs. */
  function ledgers(g, x, p, Y, s) {
    for (let q = -2; q >= p; q -= 2) g.add('path', { d: `M${x - s} ${Y(q)}H${x + s}`, style: INK });
    for (let q = 10; q <= p; q += 2) g.add('path', { d: `M${x - s} ${Y(q)}H${x + s}`, style: INK });
  }
  /** A note of [beats] beats at place [p]. A dot makes it half as long again. */
  function note(g, x, p, Y, s, beats = 1, color) {
    ledgers(g, x, p, Y, s);
    const dotted = beats === 1.5 || beats === 3, base = dotted ? beats / 1.5 : beats, k = sign(g, x, Y(p), s, color);
    if (base >= 2) k.line(base === 4 ? 'M-.68 0A.68 .4 0 1 0 .68 0A.68 .4 0 1 0 -.68 0Z' : 'M-.52 .22A.58 .36 -25 1 0 .52 -.22A.58 .36 -25 1 0 -.52 .22Z', 0.2);
    else k.flat('M-.58 .25A.66 .44 -25 1 0 .58 -.25A.66 .44 -25 1 0 -.58 .25Z');
    const up = p < 4;
    if (base < 4) k.line(up ? 'M.56 -.2V-3.3' : 'M-.56 .2V3.3', 0.14);
    if (base === 0.5) k.line(up ? 'M.56 -3.25C.65 -2.4 1.6 -2.2 1.15 -1' : 'M-.56 3.25C-.45 2.4 .5 2.2 .05 1', 0.22);
    if (dotted) k.dot(1.15, p % 2 ? 0 : -0.5, 0.18);
  }
  /** A rest of [beats] beats on the staff. */
  function rest(g, x, Y, s, beats, color) {
    const k = sign(g, x, Y(4), s, color);
    if (beats === 4) k.flat('M-.6 -1H.6V-.5H-.6Z');
    if (beats === 2) k.flat('M-.6 -.5H.6V0H-.6Z');
    if (beats === 1) { k.line('M-.28 -1.4L.3 -.65C-.25 -.2 -.15 .1 .38 .6C-.35 .35 -.5 .85 .05 1.3', 0.22); k.line('M-.05 -1L.15 -.55', 0.3); }
    if (beats === 0.5) { k.dot(-0.3, -0.5, 0.24); k.line('M-.3 -.35C.05 -.2 .35 -.45 .45 -.7L0 1', 0.14); }
  }
  /** White keys from C, [count] of them, each [w] wide, in a group. Gives the two kinds as lists by half steps from the first C. */
  const WHITE = [0, 2, 4, 5, 7, 9, 11], semitone = (n) => 12 * Math.floor(n / 7) + WHITE[((n % 7) + 7) % 7];
  function keyboard(g, x, y, w, high, count) {
    const keys = [], blacks = [];
    for (let n = 0; n < count; n++) {
      keys[semitone(n)] = { at: x + (n + 0.5) * w, white: n, e: g.add('rect', { x: x + n * w + 0.75, y, width: w - 1.5, height: high, rx: 3 }) };
      if (![2, 6].includes(n % 7) && n < count - 1) blacks.push(n);
    }
    for (const n of blacks) keys[semitone(n) + 1] = { at: x + (n + 1) * w, e: g.add('rect', { x: x + (n + 1) * w - w * 0.3, y, width: w * 0.6, height: high * 0.6, rx: 3 }) };
    return keys;
  }
  /** Colors the keys: the pressed one in the accent, the others as on a piano, light and dark in both themes. */
  const LIGHT = 'fill:#f6f2ea;stroke:#8a8594;stroke-width:1', DARK = 'fill:#3a3644;stroke:#8a8594;stroke-width:1', press = (keys, down) => keys.forEach((k, i) => { k.e.setAttribute('style', i === down ? 'fill:var(--accent);stroke:var(--text);stroke-width:2' : k.white === undefined ? DARK : LIGHT); });
  const grip = (g, x, y, color = 'e') => { g.add('circle', { cx: x, cy: y, r: 14, class: `${color} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${color} grip` }); };

  /** A note that a finger pulls up and down the staff, and the key that plays it. */
  function higher() {
    const S = 16, LOW = 128, X = 214, W = 24, LEFT = 12, MIN = 0, MAX = 12;
    let n = 4; // white keys above middle C: 4 is the G on the second line
    const svg = stage.svg(360, 274, 'A note on a staff of five lines, and below it a piano keyboard with the key of this note in color');
    const Y = staff(svg, 14, 346, LOW, S), place = () => n - 2;
    CLEFS.G(sign(svg, 46, Y(2), S));
    const keys = keyboard(svg, LEFT, 186, W, 64, 14), live = svg.group();
    for (const c of [0, 7]) svg.add('text', { x: LEFT + (c + 0.5) * W, y: 268, class: 'middle strong' }, 'C');
    stage.drawn(() => {
      live.clear();
      const y = Y(place());
      live.add('circle', { cx: X, cy: y, r: 20, class: 'e halo' });
      note(live, X, place(), Y, S, 1, 'e');
      live.add('text', { x: X + 46, y: y + 7, class: 'e', style: 'font-size:22px;font-weight:700' }, letter(n));
      press(keys, semitone(n));
    });
    stage.numbers(() => `[e:${letter(n)}] ${place() === -2 ? 'on a short line of its own' : place() === -1 ? 'under the lowest line' : place() === 9 ? 'above the top line' : place() === 10 ? 'on a short line above' : place() % 2 ? `in space ${(place() + 1) / 2} from below` : `on line ${place() / 2 + 1} from below`}`);
    const set = (v) => { n = limit(Math.round(v), MIN, MAX); };
    stage.handle({ at: () => [X, Y(place())], way: 'upright', to: (_x, y) => set((LOW - y) / (S / 2) + 2), axes: [{ label: 'The note', min: MIN, max: MAX, step: 1, get: () => n, set, say: (v) => letter(v) }] });
    const at = (v) => () => !stage.held && n === v, go = (v) => () => { n = v; stage.update(); };
    return { checks: { step: at(5), middle: at(0), octave: at(7) }, solve: { step: go(5), middle: go(0), octave: go(7) } };
  }

  /** A clef that a finger pulls from line to line: the names of all lines and spaces go with it. */
  function clef() {
    const S = 17, LOW = 176, X = 24, KINDS = [['G', 4], ['F', -4], ['C', 0]], on = [3, 1, 0]; // how far each clef's note is from middle C, and its line from 0
    let which = 0;
    const svg = stage.svg(360, 246, 'A clef on a staff, the letters of all lines and spaces, and the place of middle C');
    const Y = staff(svg, 46, 290, LOW, S), live = svg.group(), name = () => KINDS[which][0];
    stage.drawn(() => {
      live.clear();
      const own = on[which] * 2, c = own - KINDS[which][1];
      live.add('path', { d: `M46 ${Y(own)}H290`, class: 'e heavy' });
      CLEFS[name()](sign(live, 82, Y(own), S));
      note(live, 210, c, Y, S, 4, 'd');
      live.add('text', { x: 210, y: 42, class: 'd strong middle' }, 'middle C');
      live.add('path', { d: `M210 50V${Y(c) - 11}`, class: 'd dashed' });
      for (let p = 0; p < 9; p++) live.add('text', { x: p % 2 ? 336 : 308, y: Y(p) + 5, class: `middle ${p === own ? 'e strong' : p === c ? 'd strong' : ''}`, style: 'font-size:15px' }, letter(p - c));
      grip(live, X, Y(own));
    });
    stage.numbers(() => `The [e:${name()} clef]: line ${on[which] + 1} from below is [e:${name()}]`);
    stage.choice({ label: 'The clef', options: KINDS.map(([k]) => `${k} clef`), get: () => which, set: (v) => { which = v; } });
    const set = (v) => { on[which] = limit(Math.round(v), 0, 4); };
    stage.handle({ at: () => [X, Y(on[which] * 2)], way: 'upright', to: (_x, y) => set((LOW - y) / S), axes: [{ label: 'The line of the clef', min: 0, max: 4, step: 1, get: () => on[which], set, say: (v) => `line ${v + 1} from below` }] });
    const is = (k, l) => () => !stage.held && which === k && on[k] === l, go = (k, l) => () => { which = k; on[k] = l; stage.update(); };
    return { checks: { treble: is(0, 1), bass: is(1, 3), alto: is(2, 2) }, solve: { treble: go(0, 1), bass: go(1, 3), alto: go(2, 2) } };
  }

  /** A note that is pulled longer and shorter, and rests that fill the bar. */
  function long() {
    const S = 12, LOW = 96, LEFT = 34, BEAT = 76, X = (b) => LEFT + b * BEAT, VALUES = [0.5, 1, 1.5, 2, 3, 4], REST = { 0.5: [[0.5, 0.5], [1, 1], [2, 2]], 1: [[1, 1], [2, 2]], 1.5: [[1.5, 0.5], [2, 2]], 2: [[2, 2]], 3: [[3, 1]], 4: [] };
    const NAMES = { 0.5: 'eighth note', 1: 'quarter note', 1.5: 'quarter note with a dot', 2: 'half note', 3: 'half note with a dot', 4: 'whole note' };
    let v = 1, now = null;
    const svg = stage.svg(360, 282, 'One bar of four beats: a note, a band as long as the note lasts, and rests for what is left. Below the four shapes of notes');
    const Y = staff(svg, 10, 350, LOW, S);
    svg.add('path', { d: `M10 ${LOW}V${LOW - 4 * S}M350 ${LOW}V${LOW - 4 * S}`, style: INK });
    for (let b = 0; b <= 4; b++) svg.add('path', { d: `M${X(b)} 122V172`, class: 'grid' });
    const live = svg.group(), line = svg.add('path', { class: 'c bold' });
    stage.drawn(() => {
      live.clear();
      note(live, X(0) + 10, 3, Y, S, v, 'e');
      for (const [at, beats] of REST[v]) {
        rest(live, X(at) + 10, Y, S, beats);
        live.add('rect', { x: X(at) + 2, y: 128, width: beats * BEAT - 4, height: 24, rx: 6, class: 'f dashed' });
      }
      live.add('rect', { x: X(0) + 2, y: 128, width: v * BEAT - 4, height: 24, rx: 6, class: 'e area bold' });
      grip(live, X(v), 140);
      for (let b = 0; b < 4; b++) live.add('text', { x: X(b + 0.5), y: 174, class: `middle strong ${now !== null && Math.floor(now) === b ? 'c' : ''}` }, b + 1);
      [4, 2, 1, 0.5].forEach((n, i) => {
        const x = 48 + i * 88, hot = n === v || n * 1.5 === v;
        live.add('rect', { x: x - 40, y: 188, width: 80, height: 88, rx: 10, class: hot ? 'e area' : 'f area plain', style: hot ? null : 'fill-opacity:.1' });
        note(live, x - 2, 0, () => 242, 11, n, hot ? 'e' : undefined);
        live.add('text', { x, y: 268, class: `middle ${hot ? 'e' : ''}` }, ['whole', 'half', 'quarter', 'eighth'][i]);
      });
      svg.show(line, now !== null);
      svg.set(line, { d: `M${X(now ?? 0)} 120V156` });
    });
    const run = stage.motion((t) => { now += t * 1.25; if (now >= 4) { now = null; run.rest(); } stage.update(); }, { go: false });
    stage.numbers(() => `[e:${NAMES[v][0].toUpperCase()}${NAMES[v].slice(1)}]: ${v === 0.5 ? 'half a beat' : v === 1 ? '1 beat' : `${say(v)} beats`}`);
    stage.buttons([[() => (now === null ? 'Count the bar' : 'Stop'), () => { if (now === null) { now = 0; run.go(); } else { now = null; run.rest(); } }]]);
    const set = (x) => { v = VALUES.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); };
    stage.handle({ at: () => [X(v), 140], way: 'sideways', to: (x) => set((x - LEFT) / BEAT), axes: [{ label: 'How long the note lasts', min: 0, max: 5, step: 1, get: () => VALUES.indexOf(v), set: (i) => { v = VALUES[i]; }, say: (i) => NAMES[VALUES[i]] }] });
    const at = (x) => () => !stage.held && v === x, go = (x) => () => { v = x; stage.update(); };
    return { checks: { half: at(2), whole: at(4), dot: at(3), eighth: at(0.5) }, solve: { half: go(2), whole: go(4), dot: go(3), eighth: go(0.5) } };
  }

  /** A finger on thirteen keys, and how the note of each is written: black ones in two ways. */
  function black() {
    const S = 14, LOW = 100, W = 42, LEFT = 12, TOP = 152;
    let k = 0;
    const svg = stage.svg(360, 290, 'A staff with the note of the pressed key, and the piano keys from one C to the next');
    const Y = staff(svg, 14, 346, LOW, S);
    CLEFS.G(sign(svg, 42, Y(2), S));
    const keys = keyboard(svg, LEFT, TOP, W, 130, 8), live = svg.group(), is = (i) => keys[i].white !== undefined, AT = (i) => [keys[i].at, TOP + (is(i) ? 104 : 46)];
    const named = (x, n, mark) => {
      if (mark) mark(sign(live, x - 24, Y(n - 2), S, 'e'));
      note(live, x, n - 2, Y, S, 1, 'e');
      const wide = mark ? 7 : 0;
      live.add('text', { x: x - wide, y: 140, class: 'e middle', style: 'font-size:20px;font-weight:700' }, letter(n));
      if (mark) mark(sign(live, x + 8, 133, 7.5, 'e'));
    };
    stage.drawn(() => {
      live.clear();
      press(keys, k);
      if (is(k)) named(206, keys[k].white);
      else {
        named(150, keys[k - 1].white, SHARP);
        named(270, keys[k + 1].white, FLAT);
        live.add('text', { x: 210, y: 139, class: 'middle' }, 'or');
      }
      keys.forEach((key) => { if (key.white !== undefined && key !== keys[k]) live.add('text', { x: key.at, y: TOP + 120, class: 'middle', style: 'fill:#4a4654;stroke:none;font-size:15px' }, letter(key.white)); });
      grip(live, ...AT(k));
    });
    const words = (i) => (is(i) ? letter(keys[i].white) : `${letter(keys[i - 1].white)} sharp or ${letter(keys[i + 1].white)} flat`);
    stage.numbers(() => `[e:${words(k)}] | ${k} half step${k === 1 ? '' : 's'} above C`);
    const set = (x) => { k = keys.reduce((a, key, i) => (Math.abs(key.at - x) < Math.abs(keys[a].at - x) ? i : a), 0); };
    stage.tap((x, y) => {
      if (y < TOP || y > TOP + 130) return;
      if (y < TOP + 78) { const b = keys.findIndex((key) => key.white === undefined && Math.abs(key.at - x) < W * 0.3); if (b >= 0) { k = b; stage.update(); return; } }
      k = semitone(limit(Math.floor((x - LEFT) / W), 0, 7));
      stage.update();
    });
    stage.handle({ at: () => AT(k), way: 'sideways', to: set, axes: [{ label: 'The key', min: 0, max: 12, step: 1, get: () => k, set: (v) => { k = v; }, say: words }] });
    const at = (...list) => () => !stage.held && list.includes(k), go = (v) => () => { k = v; stage.update(); };
    return { checks: { sharp: at(6), flat: at(10), none: at(4, 5, 11, 12) }, solve: { sharp: go(6), flat: go(10), none: go(4) } };
  }

  /** The start of a line: sharps that hold for all notes of their letter, and a first bar line that the others follow. */
  function start() {
    const S = 11, LOW = 134, TUNE = [1, 3, 4, 5, 6, 7, 8, 10, 9, 7, 5, 1], FIRST = 120, STEP = 19.6, X = (i) => FIRST + i * STEP, SIZES = [2, 3, 4, 6]; // white keys above middle C
    const SIGNS = [[3, 8], [0, 5], [4, 9]]; // the letter of each sharp, and its place on the staff
    let sharps = 0, size = 4;
    const svg = stage.svg(360, 232, 'A line of twelve notes with a clef, sharps and two numbers at its start, and bar lines');
    const Y = staff(svg, 6, 352, LOW, S), bar = (i) => X(i) - STEP / 2 - 0.5, sharp = (n) => SIGNS.slice(0, sharps).some(([l]) => l === n % 7);
    CLEFS.G(sign(svg, 26, Y(2), S));
    svg.add('path', { d: `M348 ${LOW}V${Y(8)}`, style: `${INK};stroke-width:4;stroke-linecap:butt` });
    const live = svg.group(), BIG = `${FILL};font-size:21px;font-weight:800;stroke:none`;
    stage.drawn(() => {
      live.clear();
      for (let i = 0; i < sharps; i++) SHARP(sign(live, 52 + i * 11, Y(SIGNS[i][1]), S, 'c'));
      for (const [words, y] of [[size, Y(4) - 3], [4, Y(0) - 3]]) live.add('text', { x: 94, y, class: 'middle', style: words === size && y < Y(3) ? `${BIG};fill:var(--accent)` : BIG }, words);
      TUNE.forEach((n, i) => {
        const on = sharp(n);
        note(live, X(i), n - 2, Y, S, 1, on ? 'c' : undefined);
        live.add('text', { x: X(i) - (on ? 4 : 0), y: 198, class: `middle ${on ? 'c' : ''}`, style: 'font-size:14px;font-weight:600' }, letter(n));
        if (on) SHARP(sign(live, X(i) + 5, 192, 5, 'c'));
        live.add('text', { x: X(i), y: 222, class: `middle ${i % size ? '' : 'e strong'}` }, i % size + 1);
      });
      for (let i = size; i < 12; i += size) live.add('path', { d: `M${bar(i)} ${LOW}V${i === size ? 58 : Y(8)}`, class: i === size ? 'e bold' : null, style: i === size ? null : `${INK};stroke-width:2.8` });
      grip(live, bar(size), 44);
    });
    stage.numbers(() => `[c:${['No sharps', 'F sharp', 'F sharp, C sharp', 'F sharp, C sharp, G sharp'][sharps]}] | [e:${size} beats] in a bar`);
    stage.stepper({ label: 'Sharps', color: 'c', min: 0, max: 3, get: () => sharps, set: (v) => { sharps = v; } });
    const set = (b) => { size = SIZES.reduce((a, c) => (Math.abs(c - b) < Math.abs(a - b) ? c : a)); };
    stage.handle({ at: () => [bar(size), 44], way: 'sideways', to: (x) => set((x - bar(0)) / STEP), axes: [{ label: 'The first bar line', min: 0, max: 3, step: 1, get: () => SIZES.indexOf(size), set: (i) => { size = SIZES[i]; }, say: (i) => `after ${SIZES[i]} beats` }] });
    return {
      checks: { one: () => sharps === 1, two: () => sharps === 2, three: () => !stage.held && size === 3 },
      solve: { one: () => { sharps = 1; stage.update(); }, two: () => { sharps = 2; stage.update(); }, three: () => { size = 3; stage.update(); } },
    };
  }
  return { higher, clef, long, black, start }[options.show]();
});
