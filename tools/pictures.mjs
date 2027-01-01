#!/usr/bin/env node
// Makes the small pictures of the chapters, site/pictures/<lesson>.svg, from the drawings of the lessons: the drawing after its last
// task, without its words, cut to what is in it. The classes stay, so a picture has the colors of the theme it is shown in.
//
//   node tools/pictures.mjs                    one for each chapter that has none
//   node tools/pictures.mjs --all              all again
//   node tools/pictures.mjs --sheet <file>     and a page of all of them, light and dark, to look at (PNG)
//
// WANTED names the lesson of a chapter whose drawing says the most. Without it, the first lesson that draws with shapes: a canvas and 3D can't.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { css } from '../site/colors.mjs';
import { browser, sleep } from './chrome.mjs';
import { ROOT, courses, solid } from './data.mjs';

const WANTED = {
  'first/clock': 'clock-two-rounds',
  'earth/time-zones': 'time-date-line', 'earth/calendars': 'calendar-three-kinds', 'first/count': 'count-basket', 'first/plus-minus': 'how-many-more', 'first/tens': 'tens-build', 'first/shapes': 'shapes-build', 'first/measure': 'measure-heavy', 'first/year': 'year-tree', 'first/growing': 'growing-butterfly', 'first/body': 'body-five-senses', 'first/try-it': 'try-it-shadow', 'first/robot': 'robot-again', 'primary/times-tables': 'times-cut-in-two', 'primary/times-on-paper': 'multiply-four-parts',
  'primary/around-inside': 'inside-fill-a-box', 'primary/turning': 'turning-lay-protractor', 'primary/measuring': 'measuring-balloon-units', 'primary/time-sums': 'time-past-noon', 'primary/charts': 'charts-level', 'primary/grid': 'grid-mirror',
  'primary/places': 'places-ten-times', 'primary/sums-on-paper': 'sums-across-zero', 'primary/dividing': 'dividing-hundreds-first', 'primary/fractions-start': 'fractions-many-names', 'primary/fractions-calc': 'fraction-sum-different', 'primary/decimals': 'decimal-zoom', 'primary/word-problems': 'bars-missing-part', 'primary/patterns': 'patterns-secret-machine', 'primary/bones-teeth': 'bones-hold-up', 'primary/soil-stones': 'footprint-stone', 'primary/separating': 'separating-heap', 'primary/plant-work': 'plant-color-climb', 'primary/light-shadow': 'shadow-near-the-lamp', 'primary/sound-feel': 'sound-things-tremble', 'primary/first-circuits': 'lamp-ring', 'primary/pushes': 'rub-board', 'primary/fair-test': 'fair-picture-plants', 'primary/water-round': 'water-in-ground',
  'earth/night-sky': 'night-stars-turn', 'earth/flat-maps': 'flat-peel', 'earth/where-am-i': 'where-longitude-clock', 'earth/reading-maps': 'reading-equal-heights', 'earth/rivers': 'river-winds', 'earth/volcanoes': 'volcano-hot-spot', 'earth/sky-light': 'sky-light-aurora', 'earth/solar-system': 'solar-system-craters', 'earth/coasts': 'coast-waves-turn', 'earth/ice': 'ice-valley-u', 'earth/climates': 'climate-rain-belt', 'earth/forecast': 'forecast-pressure-lines', 'earth/going-to-space': 'space-swing-by',
  'economy/market': 'market-two-sides', 'economy/choosing': 'choosing-edge', 'economy/failures': 'failures-lake', 'economy/players': 'players-beach', 'economy/stall': 'stall-break-even', 'economy/what-money-is': 'money-swaps', 'economy/shares': 'shares-one-roof', 'economy/whole-country': 'country-many-expenses', 'economy/inequality': 'inequality-curve',
  'statistics/regression': 'regression-one-point', 'statistics/causes': 'cause-third-thing', 'statistics/averages': 'averages-shape', 'statistics/p-value': 'p-value-cups', 'statistics/distributions': 'distribution-from-even', 'statistics/evidence': 'evidence-slit',
  'things/locks': 'locks-pins-line', 'things/engine': 'engine-four-strokes', 'things/clocks': 'clock-one-tooth', 'things/elevators': 'escalator-loop', 'things/standing': 'standing-dome', 'things/airplane': 'airplane-wing', 'things/phone-screen': 'phone-black-pixel', 'things/phone-calls': 'calls-honeycomb', 'things/braking': 'braking-two-wheels', 'things/traffic': 'traffic-jam-wave', 'things/printing': 'print-four-inks', 'things/boats': 'boats-upwind', 'things/water-house': 'water-toilet-flush', 'things/bicycle': 'bike-wheel-spokes', 'things/power-country': 'power-same-second', 'things/small-machines': 'machine-sewing', 'things/warm-cold': 'warm-heat-pump',
  'math/algebra': 'equation-as-balance', 'math/trigonometry': 'trig-sine-wave', 'math/derivatives': 'growing-square', 'math/integrals': 'area-between',
  'physics/forces': 'friction-crate', 'biology/cells': 'cell-parts', 'programming/basics': 'loop-turtle', 'programming/copy-on-write': 'cow-tree',
  'engineering-physics/damping': 'damping-two-pendulums', 'engineering-physics/interference': 'interference-newtons-rings',
  'biology/food': 'food-threads', 'biology/control': 'control-ferry', 'chemistry/gases': 'gas-yield', 'chemistry/shapes': 'shape-pulls',
  'engineering/statics': 'statics-truss', 'engineering/strength': 'strength-bent-plank', 'engineering/moving-machines': 'moving-planets',
  'engineering/machines-electric': 'motor-turning-field', 'engineering/logic-design': 'logic-state-machine', 'engineering/signals': 'signals-aliasing',
  'physics/eye': 'eye-glasses', 'physics/house': 'house-fuse-ground', 'engineering-math/eigen': 'eigen-principal-axes', 'engineering-math/many-variables': 'many-tangent-plane',
  'engineering-math/fourier': 'fourier-to-spectrum', 'engineering-math/laplace': 'laplace-push-answer', 'engineering/circuits': 'circuits-node-heights', 'engineering/alternating': 'alternating-to-and-fro',
  'math/circles': 'circle-two-tangents', 'math/growth': 'growth-where-e', 'programming/compilers': 'compiler-tree', 'programming/number-formats': 'number-wheel', 'programming/containers': 'container-fence', 'programming/inside-databases': 'inside-btree',
  'programming/raid': 'raid-parity', 'programming/backups': 'pool-layout', 'programming/processes': 'process-slices', 'programming/memory': 'memory-pages', 'programming/git': 'git-commit', 'programming/git-branches': 'git-merge',
  'programming/nix-language': 'nix-lazy', 'programming/nix-store': 'store-ripple', 'programming/nix-building': 'build-sandbox', 'programming/nix-system': 'system-generations',
  'engineering-physics/quantum-waves': 'schrodinger-bending', 'engineering-physics/electrons': 'electrons-hall',
  'statistics/which-test': 'test-counts', 'statistics/chance-chains': 'chain-snakes', 'computers/sending': 'sending-window', 'computers/addresses': 'addresses-longest-match',
  'computers/same-wire': 'wire-circle', 'computers/dns': 'dns-change', 'computers/encrypted': 'encrypted-chain', 'computers/firewalls': 'firewall-order',
  'computers/queues': 'queue-limit', 'computers/caches': 'cache-old', 'computers/many-servers': 'servers-ring', 'computers/failing': 'failing-retries',
  'computers/memory-order': 'memory-two-cores', 'computers/hard-disks': 'disk-turn', 'computers/agreeing': 'agree-split', 'computers/syncing': 'sync-text',
  'computers/passwords': 'password-one-leak', 'computers/hiding': 'hiding-three-relays', 'learning-machines/language-model': 'lm-attention', 'learning-machines/training': 'train-blame',
  'learning-machines/seeing': 'seeing-parts', 'learning-machines/from-noise': 'noise-back', 'learning-machines/trees-forests': 'tree-votes', 'learning-machines/good-model': 'model-threshold',
  'physics/measuring-sure': 'sure-vernier', 'physics/moving-places': 'moving-turntable', 'physics/pv-engines': 'pv-round-trip', 'physics/flux-charge': 'flux-metal-shell',
  'math/below-zero': 'below-zero-corner', 'math/proportion': 'proportion-shadow', 'math/percent-change': 'percent-same-up-down', 'math/powers-roots': 'powers-add-levels',
  'math/loci': 'loci-corner-nails', 'math/chaos': 'chaos-pond', 'math/rearranging': 'rearrange-undo-layers', 'math/real-graphs': 'graph-around-tree',
  'math/networks': 'networks-every-bridge', 'math/picture-proofs': 'picture-ring-disc', 'computers/wifi': 'wifi-walls',
  'computers/http': 'http-streams', 'biology/microscope': 'microscope-focus-depth', 'biology/inheritance': 'inherit-cat-patches',
  'computers/booting': 'boot-chain', 'computers/fast-cpu': 'fast-branch', 'learning-machines/rewards': 'reward-worth',
  'learning-machines/clusters': 'cluster-shadow', 'physics/collisions': 'collisions-cue', 'physics/sport': 'sport-bar',
  'chemistry/arrows': 'arrows-from-behind', 'chemistry/spectra': 'spectra-puzzle',
  'engineering/flow': 'flow-sticking-layer', 'engineering/pipes': 'pipes-cavitation', 'engineering/walls-heat': 'walls-exchanger', 'engineering/bending-lines': 'bending-third', 'engineering/mohr': 'mohr-chalk', 'engineering/cracks': 'crack-long-hole', 'engineering/phase-diagram': 'phase-iron-carbon',
  'engineering/convolution': 'convolution-slide', 'engineering/feedback': 'feedback-late', 'engineering/stability': 'stability-rails', 'engineering-math/spaces': 'spaces-flattened', 'engineering-math/least-squares': 'least-right-angle', 'engineering-math/sums-end': 'sums-reach',
  'engineering-math/singular': 'singular-picture', 'engineering-math/numeric': 'numeric-steps-explode', 'engineering-math/phase-plane': 'phase-ring-opens', 'engineering-math/heat-waves': 'plate-settled', 'math/puzzles': 'puzzle-small-tower', 'physics/particles': 'particles-gold-foil',
  'chemistry/titration': 'titration-indicator', 'chemistry/in-solution': 'solution-osmotic-pressure', 'chemistry/colored-metals': 'metal-swap-partner', 'chemistry/in-space': 'space-chair-flip', 'biology/animal-senses': 'senses-bee-flower', 'biology/animal-size': 'size-ant-carries', 'biology/behavior': 'behavior-swarm-rules', 'biology/sleep': 'sleep-teenagers-late',
  'programming/linked-lists': 'chain-or-row', 'math/who-wins': 'wins-stolen-move', 'pictures/drawing-space': 'draw-one-point', 'pictures/color': 'color-film-over-film',
  'biology/ecosystem': 'ecosystem-web', 'computers/own-devices': 'own-lost', 'physics/twelve-notes': 'twelve-fifths', 'statistics/many-studies': 'studies-forest',
  'pictures/camera': 'camera-dots', 'things/steam-power': 'steam-condenser', 'math/similar': 'similar-tree-mirror', 'primary/chance': 'chance-snail-race',
  'primary/coding': 'coding-repeat-frame', 'math/voting': 'voting-map-lines', 'physics/looking-inside': 'inside-tops', 'engineering/field-transistor': 'fet-channel',
  'engineering/concrete': 'concrete-prestress', 'biology/hearing-balance': 'balance-seasick', 'biology/birds-bees': 'bees-six-sides', 'computers/browser': 'browser-jump',
  'computers/signing-in': 'signin-list', 'programming/table-design': 'design-many', 'programming/changing-data': 'changing-skew', 'programming/objects': 'object-parts',
  'programming/testing': 'test-random', 'people/how-long-ago': 'ago-could-meet', 'people/how-we-know': 'know-two-reports', 'physics/standing-waves': 'stand-sand-plate',
  'physics/measuring-circuits': 'measure-where-meter', 'chemistry/molecular-orbitals': 'mo-ring-of-six', 'chemistry/finding-mechanism': 'mech-one-between',
  'engineering/spectrum': 'spectrum-wind', 'engineering/radio': 'radio-eye', 'people/eye-fooled': 'fooled-rings', 'people/misjudge': 'misjudge-only-yes',
  'people/sentence': 'sentence-two-hooks', 'people/word-parts': 'word-parts-travel', 'math/connection': 'connection-third', 'math/bell-at-work': 'bell-seeds',
  'people/way-at-sea': 'sea-star-board', 'people/old-numbers': 'old-abacus-beads', 'engineering-math/other-coordinates': 'coord-ball-cylinder',
  'engineering-math/flux-around': 'flux-bulge-surface', 'first/halves-doubles': 'doubles-mirror', 'first/where-is-it': 'where-behind',
  'engineering/steam-fridges': 'steam-under-dome', 'engineering/moist-air': 'moist-wall', 'engineering/soil': 'soil-wet-slope', 'engineering/shaking': 'shaking-three-ways',
  'programming/differences': 'diff-wave', 'programming/random': 'random-ring', 'programming/motion': 'motion-legs', 'pictures/moving-pictures': 'moving-windup',
  'earth/star-life': 'star-made-of-it', 'earth/other-worlds': 'worlds-dip',
  'programming/small-video': 'video-goes-blocky', 'programming/digital-sound': 'sound-how-often', 'programming/triangles': 'tri-depth', 'programming/curves-letters': 'curve-four', 'programming/graph-walks': 'graph-narrow-cut', 'programming/remembering': 'remember-way-back', 'programming/clean-memory': 'clean-marking',
  'programming/repair-codes': 'repair-line', 'programming/balanced': 'balanced-turn', 'programming/hash-inside': 'hash-too-full', 'programming/pattern-machines': 'pattern-takes-forever', 'programming/query-run': 'query-two-columns', 'programming/no-machine': 'limits-same', 'programming/maybe-sets': 'maybe-bits',
  'programming/near-things': 'near-quadtree',
  'math/nearest': 'nearest-cells',
  'computers/small-computer': 'small-bus',
  'computers/memory-cells': 'cells-blocks',
  'engineering/open-channels': 'channel-jump',
  'engineering/lift-drag': 'lift-loop',
  'people/attention': 'attention-not-seen',
  'people/how-to-learn': 'learn-spread-out',
  'biology/counting-nature': 'counting-tape',
  'biology/gene-pools': 'pool-riders',
};
/** A shader's picture can't be taken as shapes: these are drawn by hand, and stay. */
const HAND = ['shader-pixel', 'shape-distance', 'space-march'];
const DIR = join(ROOT, 'site/pictures'), args = process.argv.slice(2), sheet = args.includes('--sheet') && resolve(args[args.indexOf('--sheet') + 1]);
const source = (l) => { try { return readFileSync(join(ROOT, 'lessons', `${l.move.visual}.js`), 'utf8'); } catch { return ''; } };
const draws = (l) => /\.svg\(/.test(source(l)) && !solid(l) && !/\.(canvas|shader)\(/.test(source(l));

/** In the page: the drawing as the text of a picture. */
const TAKE = `(() => {
  const from = document.querySelector('.stage svg'), out = from.cloneNode(true), a = [from, ...from.querySelectorAll('*')], b = [out, ...out.querySelectorAll('*')];
  const gone = (e) => { const c = getComputedStyle(e); return e.localName === 'text' || e.localName === 'title' || c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0; };
  let box = null;
  const wide = from.viewBox.baseVal;
  a.forEach((e, i) => {
    if (i && gone(e)) { b[i].remove(); return; }
    if (i && !e.closest('clipPath, defs') && e.getBBox && !e.children.length) {
      let hidden = false;
      for (let p = e; p !== from; p = p.parentElement) if (gone(p)) hidden = true;
      if (hidden) return;
      const m = from.getScreenCTM().inverse().multiply(e.getScreenCTM()), r = e.getBBox(), at = [[r.x, r.y], [r.x + r.width, r.y], [r.x, r.y + r.height], [r.x + r.width, r.y + r.height]].map(([x, y]) => new DOMPoint(x, y).matrixTransform(m));
      if (!r.width && !r.height) { b[i].remove(); return; }
      for (const p of at) { const x = Math.min(wide.width, Math.max(0, p.x)), y = Math.min(wide.height, Math.max(0, p.y)); box = box ? [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)] : [x, y, x, y]; }
    }
  });
  for (const g of [...out.querySelectorAll('g')].reverse()) if (!g.children.length) g.remove();
  for (const n of out.getAttributeNames()) out.removeAttribute(n);
  for (const e of out.querySelectorAll('*')) {
    for (const n of e.getAttributeNames()) {
      if (/^(on|aria-|data-|tabindex|role)/.test(n)) e.removeAttribute(n);
      else if (n !== 'class' && n !== 'id') e.setAttribute(n, e.getAttribute(n).replace(/-?\\d+\\.\\d+/g, (x) => String(+Number(x).toFixed(1))));
    }
  }
  const pad = 6;
  out.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  out.setAttribute('viewBox', [box[0] - pad, box[1] - pad, box[2] - box[0] + 2 * pad, box[3] - box[1] + 2 * pad].map((v) => +v.toFixed(1)).join(' '));
  return new XMLSerializer().serializeToString(out).replace(/ xmlns="[^"]*"(?=[^>]*>)/g, (x, i) => (i < 10 ? x : ''));
})()`;

mkdirSync(DIR, { recursive: true });
const has = () => readdirSync(DIR).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4));
const wanted = [];
for (const course of courses()) for (const chapter of course.chapters) {
  if (chapter.lessons.some((l) => HAND.includes(l.id))) continue;
  const one = chapter.lessons.find((l) => l.id === WANTED[`${course.id}/${chapter.id}`] && draws(l)) ?? chapter.lessons.find(draws);
  if (one) wanted.push(one); else console.log(`${course.id}/${chapter.id}: no lesson that draws with shapes yet`);
}
for (const id of has()) if (!HAND.includes(id) && !wanted.some((l) => l.id === id)) rmSync(join(DIR, `${id}.svg`));
const list = wanted.filter((l) => args.includes('--all') || !has().includes(l.id)), b = await browser(), file = join(process.env.TMPDIR ?? '/tmp', `learn-picture-${process.pid}.html`);
let bad = 0;
try {
  for (const l of list) {
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><base href="${pathToFileURL(join(ROOT, 'lessons'))}/"><style>${css()}</style><link rel="stylesheet" href="kit.css"><div id="lesson"></div>
<script src="kit.js"></script>${l.young ? '<script src="young.js"></script>' : ''}<script src="${l.move.visual}.js"></script><script>lesson(${JSON.stringify(l).replace(/</g, '\\u003c')})</script>`);
    try {
      b.errors.length = 0;
      await b.size(400, 800, 1);
      await b.open(pathToFileURL(file).href);
      await sleep(100);
      if (l.young) await b.js(`learn.drawn.begin?.(${JSON.stringify(l.move.tasks.at(-1).check)})`);
      await b.js(`void learn.drawn.solve[${JSON.stringify(l.move.tasks.at(-1).check)}]()`);
      await sleep(150);
      const text = (await b.js(TAKE)).replace(/\bid="([^"]+)"/g, `id="p-${l.id}-$1"`).replace(/url\((?:&quot;|["'])?#([^)"'&]+)(?:&quot;|["'])?\)/g, `url(#p-${l.id}-$1)`).replace(/\b(xlink:href|href)="#/g, `$1="#p-${l.id}-`);
      if (/<script|<foreignObject|https?:\/\/(?!www\.w3\.org)/i.test(text)) throw new Error('has more than shapes in it');
      writeFileSync(join(DIR, `${l.id}.svg`), `${text}\n`);
      console.log(`${l.id}: ${(text.length / 1000).toFixed(1)} kB`);
    } catch (e) { bad++; console.log(`${l.id}: ${e.message.split('\n')[0]}`); }
  }
  if (sheet) {
    const all = wanted.filter((l) => has().includes(l.id)).map((l) => [l.id, readFileSync(join(DIR, `${l.id}.svg`), 'utf8')]);
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css()}${readFileSync(join(ROOT, 'lessons/kit.css'), 'utf8')}${readFileSync(join(ROOT, 'site/site.css'), 'utf8')}body{padding:0!important}.all{display:grid;grid-template-columns:repeat(8,1fr);gap:8px;padding:8px;background:var(--page);color:var(--text)}.all .picture{height:92px}small{font-size:11px}</style>
${['light', 'dark'].map((t) => `<div class="all" style="${css().match(new RegExp(`color-scheme:${t};([^}]*)`))[1]}">${all.map(([id, s]) => `<div><div class="picture stage">${s}</div><small>${id}</small></div>`).join('')}</div>`).join('')}`);
    await b.size(1200, 800, 1);
    await b.open(pathToFileURL(file).href);
    writeFileSync(sheet, await b.picture({ x: 0, y: 0, width: 1200, height: Math.ceil(await b.js('document.body.scrollHeight')) }));
  }
} finally { await b.close(); rmSync(file, { force: true }); }
process.exit(bad ? 1 : 0);
