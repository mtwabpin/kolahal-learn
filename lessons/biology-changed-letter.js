// Mutations: a short copy of a gene, a pointer that picks a letter, and what becomes of the protein when that letter is
// changed, deleted or one is put in before it.
visual('biology-changed-letter', (stage) => {
  const START = 'AUGUUUGAAGGUUCAUAA', LETTERS = 'UCAG', COLOR = { A: 'c', U: 'a', G: 'd', C: 'b' };
  // The genetic code, by the first, second and third letter in the order U, C, A, G.
  const CODE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  const SHORT = { F: 'Phe', L: 'Leu', S: 'Ser', Y: 'Tyr', C: 'Cys', W: 'Trp', P: 'Pro', H: 'His', Q: 'Gln', R: 'Arg', I: 'Ile', M: 'Met', T: 'Thr', N: 'Asn', K: 'Lys', V: 'Val', A: 'Ala', D: 'Asp', E: 'Glu', G: 'Gly', '*': 'Stop' };
  let text = START, at = 7;

  /** The amino acids of a copy, up to and with its stop. */
  function protein(rna) {
    const out = [];
    for (let i = 0; i + 3 <= rna.length; i += 3) {
      const [a, b, c] = [0, 1, 2].map((k) => LETTERS.indexOf(rna[i + k]));
      out.push(SHORT[CODE[a * 16 + b * 4 + c]]);
      if (out.at(-1) === 'Stop') break;
    }
    return out;
  }
  const BEFORE = protein(START);
  const now = () => protein(text), changed = () => now().filter((a, i) => a !== BEFORE[i]).length, sameLength = () => text.length === START.length;
  function kind() {
    const list = now();
    if (text === START) return 'as';
    if (!sameLength()) return text.length % 3 ? 'shift' : 'whole';
    if (list.length < BEFORE.length) return 'early';
    if (list.at(-1) !== 'Stop') return 'late';
    return ['silent', 'one'][changed()] ?? 'more';
  }
  const WORDS = {
    as: 'Nothing is changed yet', silent: '**The same protein**', one: '**One amino acid** is another one', more: '**More than one** amino acid is another one',
    early: '**The protein ends too early**', late: 'The stop is gone', shift: '**Read in other threes** from there on', whole: 'The threes are in step again at the end',
  };

  const W = 16.6, X = (i) => 16.5 + W * i + 5 * Math.floor(i / 3);
  const svg = stage.svg(360, 208, 'The letters of a gene, in threes, and the amino acid that each three stand for');
  const all = svg.group();
  function pill(i, y, name, style) {
    const mid = X(3 * i + 1);
    if (name === 'Stop') { all.add('text', { x: mid, y: y + 5, class: 'middle strong' }, name); return; }
    all.add('rect', { x: mid - 23, y: y - 15, width: 46, height: 30, rx: 15, class: style });
    all.add('text', { x: mid, y: y + 5, class: `middle ${style.includes('solid') ? 'on' : ''}`, style: `font-size:14px${style.includes('solid') ? '' : ';fill:var(--text)'}` }, name);
  }
  function draw() {
    all.clear();
    const list = now(), read = list.at(-1) === 'Stop' ? list.length * 3 : text.length;
    list.forEach((name, i) => {
      if (i && name !== 'Stop') all.add('path', { d: `M${X(3 * i - 2) + 23} 124H${X(3 * i + 1) - 23}`, class: 'f heavy' });
      all.add('path', { d: `M${X(3 * i) - 7} 80v5H${X(3 * i + 2) + 7}v-5M${X(3 * i + 1)} 85V107`, class: 'f' });
      pill(i, 124, name, name === BEFORE[i] ? 'f area' : 'c solid');
    });
    for (let i = 0; i < text.length; i++) {
      const dim = i >= read, mark = i === at;
      all.add('rect', { x: X(i) - 7.8, y: 50, width: 15.6, height: 25, rx: 4, class: `${COLOR[text[i]]} solid`, style: `stroke:none;${dim ? 'fill-opacity:.35' : ''}` });
      all.add('text', { x: X(i), y: 67.5, class: 'middle on', style: `font-size:14px;${dim ? 'fill:var(--text)' : ''}` }, text[i]);
      if (mark) all.add('rect', { x: X(i) - 9.3, y: 48.5, width: 18.6, height: 28, rx: 5.5, style: 'stroke:var(--text);stroke-width:2.5' });
    }
    all.add('path', { d: `M${X(at)} 26V47`, style: 'stroke:var(--text);stroke-width:2.5' });
    all.add('circle', { cx: X(at), cy: 20, r: 14, class: 'halo' });
    all.add('circle', { cx: X(at), cy: 20, r: 8, class: 'grip' });
    all.add('text', { x: X(0) - 7, y: 164 }, 'As it was');
    BEFORE.forEach((name, i) => {
      if (i && name !== 'Stop') all.add('path', { d: `M${X(3 * i - 2) + 23} 188H${X(3 * i + 1) - 23}`, class: 'f' });
      pill(i, 188, name, 'f');
    });
  }
  // The first three are where reading starts, and stay as they are.
  const point = (i) => { at = limit(Math.round(i), 3, text.length - 1); };
  stage.drawn(draw);
  stage.numbers(() => WORDS[kind()]);
  stage.handle({
    at: () => [X(at), 20], way: 'sideways',
    to: (x) => { let best = 3; for (let i = 3; i < text.length; i++) if (Math.abs(X(i) - x) < Math.abs(X(best) - x)) best = i; at = best; },
    axes: [{ label: 'Which letter', min: 4, max: 19, step: 1, get: () => at + 1, set: (v) => point(v - 1), say: (v) => `letter ${v}, ${text[at]}` }],
  });
  const splice = (i, away, put) => { text = text.slice(0, i) + put + text.slice(i + away); point(at); };
  stage.choice({ label: 'The letter at the pointer', options: [...'ACGU'], get: () => 'ACGU'.indexOf(text[at]), set: (i) => splice(at, 1, 'ACGU'[i]) });
  stage.buttons([
    ['Delete', () => { if (text.length > 15) splice(at, 1, ''); }],
    ['Insert', () => { if (text.length < 19) splice(at, 0, 'A'); }],
    ['Reset', () => { text = START; point(at); }],
  ]);
  const make = (place, away, put) => () => { text = START; at = place; splice(place, away, put); stage.update(); };
  return {
    checks: { silent: () => kind() === 'silent', one: () => kind() === 'one', early: () => kind() === 'early', shift: () => kind() === 'shift' && text.length === START.length - 1 && changed() > 2 },
    solve: { silent: make(5, 1, 'C'), one: make(7, 1, 'U'), early: make(6, 1, 'U'), shift: make(4, 1, '') },
    film: { early: async (film) => { await film.press('Reset'); await film.set(0, 7); await film.press('U'); } },
  };
});
