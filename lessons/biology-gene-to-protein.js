// From gene to protein: one finger takes an enzyme along the DNA, and a copy comes out. Another takes the ribosome along the
// copy, and each three letters add one amino acid.
visual('biology-gene-to-protein', (stage) => {
  const GENE = 'ATGGCTAAATGCTAA', N = GENE.length, STEP = 22, COPY = GENE.replaceAll('T', 'U');
  const MATE = { A: 'T', T: 'A', G: 'C', C: 'G', U: 'A' }, COLOR = { A: 'c', T: 'a', U: 'a', G: 'd', C: 'b' };
  const AMINO = [['Met', 'methionine'], ['Ala', 'alanine'], ['Lys', 'lysine'], ['Cys', 'cysteine'], null];
  let read = 4, at = 0; // letters copied, and the three letters the ribosome is on: 0 to 4
  const X = (i) => 26 + STEP * i, codon = () => Math.round(at), copied = () => Math.floor(read + 0.3);
  const setRead = (v) => { read = limit(v, 3, N); at = Math.min(at, Math.floor(copied() / 3) - 1); };
  const setAt = (v) => { at = limit(v, 0, Math.floor(copied() / 3) - 1); };

  const svg = stage.svg(360, 296, 'DNA above, its copy below it, and a ribosome that reads the copy');
  svg.add('text', { x: 16, y: 11 }, 'DNA');
  const enzyme = svg.add('rect', { width: 96, height: 72, rx: 34, y: 14, class: 'f', style: 'fill:color-mix(in srgb, var(--c) 28%, var(--card));stroke:none' });
  const small = svg.add('ellipse', { cy: 117, rx: 42, ry: 22, class: 'e', style: 'fill:color-mix(in srgb, var(--c) 40%, var(--card));stroke:none' });
  const large = svg.add('path', { class: 'e', style: 'fill:color-mix(in srgb, var(--c) 26%, var(--card));stroke:none' });
  const all = svg.group(), over = svg.group();
  function letter(g, x, y, c, dim) {
    g.add('rect', { x: x - 10, y: y - 11, width: 20, height: 22, rx: 5, class: `${COLOR[c]} solid`, style: `stroke:var(--card);stroke-width:1.5;${dim ? 'fill-opacity:.4' : ''}` });
    g.add('text', { x, y: y + 5, class: 'middle on', style: `font-size:14px;${dim ? 'fill:var(--text)' : ''}` }, c);
  }
  const grip = (x, y) => { over.add('circle', { cx: x, cy: y, r: 14, class: 'halo' }); over.add('circle', { cx: x, cy: y, r: 8, class: 'grip' }); };
  function draw() {
    if (!stage.held) { at = Math.round(at); read = Math.round(read); }
    const n = copied(), k = codon(), px = X(read - 2), rx = X(1) + 3 * STEP * at;
    all.clear();
    over.clear();
    svg.set(enzyme, { x: px - 48 });
    for (let i = 0; i < N; i++) {
      // Under the enzyme the strands are apart.
      const gap = 5 * limit(2.2 - Math.abs(i - (read - 2)), 0, 1);
      letter(all, X(i), 29 - gap, GENE[i], i >= n);
      letter(all, X(i), 52 + gap, MATE[GENE[i]], i >= n);
      if (i < n) letter(all, X(i), 132, COPY[i], false);
      if (i < n && i > read - 2.5) all.add('path', { d: `M${X(i)} 72V98`, class: 'f', style: 'stroke-width:1.2;stroke-dasharray:2 4' });
    }
    // Its name, where neither the enzyme nor the ribosome is.
    const free = [312, 180, 48].find((x) => Math.abs(x - px) > 50 && Math.abs(x - rx) > 76) ?? 312;
    all.add('text', { x: free, y: 113, class: 'middle' }, 'RNA copy');
    svg.set(small, { cx: rx });
    svg.set(large, { d: `M${rx - 45} 146Q${rx - 52} 218 ${rx} 220Q${rx + 52} 218 ${rx + 45} 146Q${rx} 138 ${rx - 45} 146Z` });
    // The chain of amino acids, each under its three letters.
    const beads = AMINO.slice(0, k + 1);
    if (Math.min(k, 3) > 0) all.add('path', { d: `M${X(1)} 262H${X(1) + 66 * Math.min(k, 3)}`, class: 'f heavy' });
    beads.forEach((a, i) => {
      const x = X(3 * i + 1);
      if (i === k && a) {
        // What brings it: three letters that fit on the copy at one end, the amino acid at the other.
        all.add('path', { d: `M${x} 168V240`, class: 'f heavy' });
        for (let j = 0; j < 3; j++) letter(all, X(3 * i + j), 157, MATE[COPY[3 * i + j]].replace('T', 'U'), false);
      }
      if (a) {
        all.add('circle', { cx: x, cy: 262, r: 21, class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
        all.add('text', { x, y: 267, class: 'middle on', style: 'font-size:14px' }, a[0]);
      } else all.add('text', { x, y: 267, class: 'strong middle' }, 'Stop');
    });
    grip(px, 90);
    grip(rx, 202);
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const k = codon(), three = COPY.slice(3 * k, 3 * k + 3);
    return `**${copied()}** letters copied | **${three}** ${AMINO[k] ? `is ${AMINO[k][1]}` : 'is stop'}`;
  });
  stage.handle({
    at: () => [X(read - 2), 90], to: (x) => setRead((x - X(0)) / STEP + 2), way: 'sideways',
    axes: [{ label: 'Letters copied', min: 3, max: N, step: 1, get: () => read, set: setRead }],
  });
  stage.handle({
    at: () => [X(1) + 3 * STEP * at, 202], to: (x) => setAt((x - X(1)) / (3 * STEP)), way: 'sideways',
    axes: [{ label: 'Which three letters the ribosome is on', min: 1, max: 5, step: 1, get: () => at + 1, set: (v) => setAt(v - 1) }],
  });
  const go = (r, k) => () => { read = r; at = k; stage.update(); };
  return {
    checks: { copied: () => copied() === N, chain: () => codon() >= 2, stop: () => codon() === 4 },
    solve: { copied: go(N, 0), chain: go(N, 2), stop: go(N, 4) },
  };
});
