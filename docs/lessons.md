# How to write a lesson

A lesson takes three to five minutes and teaches one idea. It is two things:

- **Words**, in `courses/<subject>/<chapter>.json`: the question at the start, the tasks, the explanation, the questions.
- **One drawing**, in `lessons/<subject>-<lesson>.js`: something a finger moves, that shows the idea.

The same files make the plugin for Kolahal and the website. `lessons/kit.js` draws the steps, the questions, the
formulas, sliders and axes, so a lesson has none of that. `courses/chemistry/atoms.json` and
`lessons/chemistry-build-an-atom.js` are the example to copy.

## The five steps

1. **Guess.** A question about something the person has seen, before anything is explained. A wrong guess is fine: it
   makes the answer worth finding. The options are what people really think, so the most common mistake is one of them.
2. **Try it.** The drawing, one sentence that says what to do, and 1 to 4 tasks, each a little further than the last. A task is
   something to reach ("make the area as large as you can"), not something to read. What `done` says is what the person
   should notice in what they made.
3. **What it is called.** The words and the formula for what was seen, in the same colors as in the drawing. Nothing comes
   up here that the drawing didn't show.
4. **Questions.** 3 to 5. They ask for the idea in a new case, not for a sentence from the step before. At least one is
   worked out as a number where the subject has numbers. A wrong answer gets the reason it is wrong.
5. **Remember.** One sentence that is worth knowing in ten years.

## Words

- Write for the grade the chapter is for, and for someone who learns alone. Short sentences. A technical word is explained where it first comes up, and then used.
- What is true, no more. If a drawing leaves something out or isn't to scale, say so in step 3 (`more`).
- No "simply", "just", "obviously" or "easy", no exclamation marks, no praise, no jokes that need explaining, no emoji.
- No long dashes. A minus sign is `−` in words and `-` in a formula. A space between number and unit: 5 m, 20 °C, but 20%.
- SI units. Everyday things that are known everywhere.
- `sources`: where the facts can be looked up, a book or a standard with its section. Name only what you are sure exists. Never copy its text: write your own.

In any text, `**strong**`, `$formula$`, `[a:colored]` and code in backticks work. A question, `guess` and `name` can have `code`, a list of the lines of a program,
which is shown under the words in the mono font (at most about 36 characters a line). The colors a to f have a meaning inside one lesson: the
force is [a:blue] in the drawing, in the text and in the formula. a is blue, b yellow, c red, d green, e the theme's accent, f gray.
Color is never the only sign: the thing has a name or a letter too.

Formulas are a small part of TeX: `x^2`, `x_1`, `\frac{a}{b}`, `\sqrt{x}`, `\sqrt[3]{x}`, `\sum_{i=1}^{n}`, `\int_0^1`,
`\lim_{x \to 0}`, `\vec{v}`, `\bar{x}`, `\hat{n}`, `\binom{n}{k}`, `\text{words}`, `\left( … \right)`,
`\matrix{a & b \\ c & d}` (square brackets), `\grid{a & b \\ c & d}` (a determinant's bars), `\cases{x & \text{if } x > 0 \\ -x & \text{if } x < 0}`,
Greek letters, `\cdot \times \pm \le \ge \ne \approx \to \Rightarrow \infty \degree \in \cup \cap` and the like, and `\a{…}` to `\f{…}` for the colors.
In JSON each `\` is written `\\`. Chemical formulas: `$\text{H}_2\text{O}$`.

## The JSON

```json
{
  "id": "atoms", "title": "From atoms to molecules", "about": "…", "level": "Grades 7 to 10",
  "lessons": [{
    "id": "build-an-atom", "title": "…", "about": "…", "minutes": 4,
    "guess": { "ask": "…", "options": ["…", "…", "…"], "right": 1, "then": "…" },
    "move": {
      "visual": "chemistry-build-an-atom", "say": "…", "options": {},
      "tasks": [{ "check": "helium", "ask": "…", "done": "…" }]
    },
    "name": { "text": ["…"], "formula": "A = Z + N", "terms": [["Word", "what it means"]], "more": ["…"] },
    "questions": [
      { "ask": "…", "options": ["…", "…"], "right": 0, "why": ["for each option", "why it is right or wrong"] },
      { "ask": "…", "options": ["…", "…"], "right": 0, "why": "one text for the right one", "hint": "after a wrong one", "fixed": true },
      { "ask": "…", "number": 17, "within": 0.5, "unit": "m", "before": "$x =$", "hint": "after the first wrong try", "why": "how it is worked out" }
    ],
    "practice": [],
    "keep": "…",
    "sources": ["…"]
  }]
}
```

- `id`s are unique in all courses, short, and never change once published: a person's progress is kept by them.
- `right` is a place in `options`, from 0. The options are mixed each time; `"fixed": true` keeps their order (for "less, the same, more").
  Don't write "both of the above".
- `number` is typed on a keypad with 0 to 9, the point and ±. `within` is how far off an answer may be (0 without it). Give it when the
  result is rounded, and say in `ask` how to round.
- `practice`: 2 to 6 more questions of the same kinds, for the review on later days. They stand alone: no "in the drawing".
- `formula` can be a list of formulas.

## The drawing

```js
visual('physics-lever', (stage, options) => {
  const svg = stage.svg(360, 240, 'A lever with a weight on each side');
  // … shapes, controls, stage.drawn(draw)
  return { checks: { even: () => … }, solve: { even: () => { …; stage.update(); } } };
});
```

- `checks` says for each task whether it is reached; it is asked after every change. Leave some room (a finger isn't exact).
  A task must not be reached at the start, nor by the first small move. `solve` reaches it, for the tests.
- Change your own variables, then call `stage.update()`. The controls call it by themselves. Everything is drawn from the variables in one function, given to `stage.drawn(draw)`.
- Keep the numbers (the physics, the counting) in functions of their own, apart from the drawing.
- A step is at most 1190 px tall on a phone 328 px wide, drawing and texts together: `look.mjs` says when it is more. That is about three short
  paragraphs and two or three formulas in step 3.
- The drawing is about 360 units wide and at most 330 tall. It is shown 300 to 450 px wide, so texts (13 units, `strong` 15) stay
  readable, and so few are needed: a letter or a value by the thing it belongs to. Texts never lie on each other or go outside.
- It looks complete before it is touched, and also when nothing moves (`stage.calm`: the phone's animations are off).
- Colors only by class or `var(--…)`, or `stage.color('a')` for a canvas, so that it is right in every theme, light and dark.

What a stage has:

| Call | What it does |
|---|---|
| `stage.svg(w, h, label)` | shapes: `add(tag, attributes, text)`, `set(shape, attributes, text)`, `group()`, `show(shape, on)`, `clear()`, and `arrow('c bold')`, which gives an arrow with `to(x1, y1, x2, y2)`. Prefer this |
| `stage.canvas(w, h, label)` | a 2D context, for hundreds of moving things. `g.clear()` before each picture |
| `stage.shader({ x, y, width, height, code, values })` | a rectangle behind the shapes of `stage.svg()` that a small shader paints, pixel by pixel: `set({ r: 40 })` changes its values, `code(text)` the shader. See its comment in `kit.js`. Only for lessons about shaders, or where every pixel has a value of its own (a field, a pattern of waves) |
| `stage.code(svg)` | lines of a program in the drawing, with numbers that a finger pulls: `number(…)` makes one, `write(top, rows)` draws the lines, `glsl(rows)` gives them to `stage.shader()`. See its comment in `kit.js` |
| `stage.solid({ height, label })` | balls and bars in 3D that a finger turns: `load({ balls, bars, around })`, `label(p, text)`. See the top of `solid.js`. Only where three dimensions are the point |
| `stage.plot({ svg, x: [0, 10], y: [0, 5], xName, yName })` | axes: `X(v)`, `Y(v)`, `xAt(px)`, `yAt(py)`, `curve(f, class)`, `points(list, class)`, `area(f, from, to, class)`, each with `redo(…)`, `inside` for shapes cut off at its edges |
| `stage.handle({ at, to, way, axes })` | a point to drag. `at()` gives its place, `to(x, y)` takes the finger's. Draw it yourself: a circle `r: 8` with class `a grip` and one `r: 14` with class `a halo` |
| `stage.slider({ label, letter, color, min, max, step, get, set, say })` | a slider |
| `stage.stepper({ label, color, min, max, get, set })` | a number with − and + |
| `stage.choice({ options, get, set })` | one of a few |
| `stage.buttons([[label, act], …])` | buttons in a row |
| `stage.numbers(() => '…')` | a line of values under the drawing; ` \| ` puts space between |
| `stage.motion(step, { go })` | calls `step(seconds)` for each frame: `go()`, `rest()`, `on` |
| `stage.tap((x, y) => …)` | a tap on the drawing |
| `stage.calm`, `stage.held` | whether animations are off; whether a finger holds a point |

Classes for shapes: a to f for the color, with `area` (filled, light), `solid` (filled), `plain` (no outline), `bold`, `heavy`, `dashed`,
`grid`, `axis`, `dot`, `grip`, `halo`; for texts `strong`, `middle`, `end`, and `on` (on a filled shape).
From `kit.js` also: `round`, `say` (a number in words, with a real minus), `is` (`= 0.5` or `≈ 0.33`), `limit`, `snap`, `TAU`, `tex`, `rich`.

A drag must do something else than a slider would: pull the thing itself. Two or three controls are enough. Everything a finger does,
a keyboard can do too: `handle` with `axes`, or a slider for the same value.
A drawing with a drag of its own (painting, a robot) puts an HTML pad over the drawing with `touch-action: none`, as in `programming-run-counter.js`: on a shape
inside an SVG that style has no effect, and the page scrolls away under the finger.

The film (a lesson as a short upright video) uses the same: it moves the controls and handles from where they are to where `solve` puts them,
with a finger to be seen. So `solve` sets the same variables as the controls do, and a drawing that is only tapped or dragged by its own code
can give `film: { even: async (film) => … }` beside `checks` and `solve`: see site/film.
There `await film.set(1, x, y)` moves the second control or handle to its values, one after another (a slider has one), `await film.wait(0.5)` holds
still for that many seconds, and site/film/frame.js says what else there is.

## Looking at it

```sh
tools/run.sh look.mjs physics/forces --out /tmp/pics        # a chapter, or physics/forces/lever for one lesson
```

It goes through each lesson as a person would, in light and dark, at two widths. It says what is wrong (texts on each other, buttons too small,
tasks that aren't reached, answers that aren't taken) and makes one picture with all steps of each lesson. **Look at every
picture.** It needs Chrome or Chromium, and Node.
