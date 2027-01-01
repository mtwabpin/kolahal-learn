# How to write a lesson

A lesson takes three to five minutes and teaches one idea. It is two things:

- **Words**, in `courses/<subject>/<chapter>.json`: the tasks, the explanation, the questions.
- **One drawing**, in `lessons/<subject>-<lesson>.js`: something a finger moves, that shows the idea.

The same files make the plugin for Kolahal and the website. `lessons/kit.js` draws the steps, the questions, the
formulas, sliders and axes, so a lesson has none of that. `courses/chemistry/atoms.json` and
`lessons/chemistry-build-an-atom.js` are the example to copy. Lessons for grades 1 and 2 have another form: see "For small children".

## The steps

A lesson teaches first and asks last. Nobody has to answer anything to get through it.

1. **Try it.** The drawing, one sentence that says what to do, and 1 to 4 tasks, each a little further than the last. A task is
   something to reach ("make the area as large as you can"), not something to read. What `done` says is what the person
   should notice in what they made.
2. **What it is.** The words and the formula for what was seen, in the same colors as in the drawing. Nothing comes
   up here that the drawing didn't show.
3. **Remember.** One sentence that is worth knowing in ten years, and the sources. Here the lesson is done.

After that it offers **Check yourself**: the question in `guess`, then those in `questions`.

- `guess` is about something everyone has seen. The options are what people really think, so the most common mistake is one of them, and `then`
  says why the right one is right. It is asked after the lesson, so `then` doesn't promise that something will be shown later.
- `questions`, 3 to 5, ask for the idea in a new case, not for a sentence from the step before. At least one is
  worked out as a number where the subject has numbers. A wrong answer gets the reason it is wrong.

A person can turn all questions off. Then a lesson is one page on the website: the drawing, what it is, Remember, the terms, the small print and the
sources. So no text of the lesson says "as you answered" or counts on a question, and the words in `name` make sense right below the drawing.
In Kolahal it keeps its three steps, since a card there has a greatest height.

## Words

- Write for the grade the chapter is for, and for someone who learns alone. Short sentences. A technical word is explained where it first comes up, and then used.
- What is true, no more. If a drawing leaves something out or isn't to scale, say so in `more`.
- No "simply", "just", "obviously" or "easy", no exclamation marks, no praise, no jokes that need explaining, no emoji.
- No long dashes. A minus sign is `−` in words and `-` in a formula. A space between number and unit: 5 m, 20 °C, but 20%.
- SI units. Everyday things that are known everywhere.
- `sources`: where the facts can be looked up, a book or a standard with its section. Name only what you are sure exists. Never copy its text: write your own.

In any text, `**strong**`, `$formula$`, `[a:colored]` and code in backticks work. A question, `guess` and `name` can have `code`, a list of the lines of a program,
which is shown under the words in the mono font (at most about 36 characters a line). The colors a to f have a meaning inside one lesson: the
force is [a:blue] in the drawing, in the text and in the formula. a is blue, b yellow, c red, d green, e the theme's accent, f gray.
Color is never the only sign: the thing has a name or a letter too.

A text that explains can link to another lesson: `[[lesson-id]]` shows its title, and `[[lesson-id|words]]` the words. Links work in `name` (its texts, `more` and the meaning of
a term), `done`, `why`, `then` and `keep`, and in the `more` of a lesson for small children; nowhere else. In a video, for the voice and where a link isn't possible only the words are left, so the
sentence makes sense without it, and a title stands in quotes: `as in \"[[power-and-kilowatt-hours]]\"`. Name another lesson in this way only, never as plain text: `check.mjs` then says when it is gone.

Formulas are a small part of TeX: `x^2`, `x_1`, `\frac{a}{b}`, `\sqrt{x}`, `\sqrt[3]{x}`, `\sum_{i=1}^{n}`, `\int_0^1`,
`\lim_{x \to 0}`, `\vec{v}`, `\bar{x}`, `\hat{n}`, `\binom{n}{k}`, `\text{words}`, `\left( … \right)`,
`\matrix{a & b \\ c & d}` (square brackets), `\grid{a & b \\ c & d}` (a determinant's bars), `\cases{x & \text{if } x > 0 \\ -x & \text{if } x < 0}`,
Greek letters, `\cdot \times \pm \le \ge \ne \approx \to \Rightarrow \infty \degree \in \cup \cap` and the like, and `\a{…}` to `\f{…}` for the colors.
In JSON each `\` is written `\\`. Chemical formulas: `$\text{H}_2\text{O}$`.

## Finding it

Four fields beside `title` and `about`, all optional, for lessons of both forms:

- `"plain": "Coriolis effect"`: the name that books use, 40 characters at most, when the title doesn't say it. It is shown wherever the lesson is listed, and under its heading.
- `"also": ["sink", "why do storms spin"]`: 1 to 12 words or phrases that people type when they look for this, in small letters. They are never shown. Persons, other spellings, the words
  of other countries; nothing that is in the title, and nothing so general that it fits twenty lessons.
- `"needs": ["circular-motion"]`: 0 to 3 lessons, by their ids, that one should have seen before this one, from any subject. No circle.
- `"until": "2029"`: when a fact in the lesson gets old, the year in which to look at it again. `node tools/check.mjs --due` lists the lessons whose year has come.

Below a lesson stand "Before this" (its `needs`) and "From here" (the lessons that need it, 4 at most), on the website and in the plugin.

**The search** looks for what was typed in the title, then `plain` and `also`, then the `terms`, `about` and the chapter with its subject, and when that gives little in all
texts of the lessons. The rules are in `shared/find.js`, for the website and the plugin alike. `tools/find-words.txt` has what people look for, each with the lessons that have to be
among the first five: when a lesson should be found by a word and isn't, add the word to its `also`, and a line there. Every word in `terms` is on the page `words/` too.

`node tools/fields.mjs <table>` writes the first three for many lessons at once, from a table with a line for each: `id | plain | also, separated by commas | needs, separated by spaces`.

## Chapters and groups

`courses/<subject>/course.json` names the chapters of a subject in their order. With more than about six, they stand in groups of 3 to 7 with names of 1 to 3 words:
`"chapters": [{ "group": "Numbers", "chapters": ["numbers", "remainders"] }, …]`. Then each chapter is in one. The groups are headings on the website and in the plugin; the address of a
lesson doesn't have them. A chapter that is named and has no file yet is left out.

`"for"` in the same file says whom the subject is for, and so where it stands on the first page: `children`, `school` or `university`. Without it, it is for everyone.
A plugin has 20 files of data at most, so there can be 18 subjects.

## Paths

A path leads through lessons of different chapters and subjects, in order: `paths/<id>.json`.

```json
{ "id": "will-this-beam-hold", "title": "Will this beam hold?", "about": "How to find the forces in a structure, and whether the steel can take them.",
  "for": "university", "lessons": ["adding-forces", "lever", "…"] }
```

- `id` is the name of the file. `title` has 40 characters at most, `about` is one sentence of 90 at most.
- `for` is `children`, `school`, `everyone` or `university`.
- `lessons` has 8 to 25 ids, each once, from two chapters or more. What a lesson `needs` stands before it, if it is in the path.

The website and the plugin list the paths, and search finds them by their title and sentence. A lesson opened from a path has the path's lessons beside it in place of its chapter's, and
Next goes along the path. `node tools/check.mjs` says what is wrong with one. A lesson that isn't there yet is left out of the path until it is, and a path with fewer than two lessons isn't shown.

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
  paragraphs and two or three formulas in "What it is".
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

## For small children

The subject `first` is for grades 1 and 2, for children who don't read yet or read slowly. Its lessons have `"young": true`, and a form of their own: one
short sentence at a time, which a voice can read aloud, and everything else is a picture. `courses/first/clock.json` and `lessons/first-clock.js` are
the example to copy. There is no `guess`, no formula and no practice, and nothing comes back for review. The steps:

1. **Move.** 1 to 3 tasks with the drawing. The first one shows where to pull.
2. **Name.** One sentence that says what was seen, with a drawing.
3. **Keep.** One sentence with a picture, and a few words for the grown-up. Here the lesson is done.

After that come its **questions**, for a child who wants them, unless questions are turned off. 2 or 3: the first has 2 pictures to choose from, the others 2 or 3, or something to
move. After a wrong picture the right one is shown at once.

```json
{
  "id": "clock-hours", "young": true, "title": "Full hours", "about": "The short hand shows the hour", "minutes": 3,
  "move": {
    "visual": "first-clock", "options": { "hand": "short", "goals": { "seven": { "at": 420, "from": 180, "mark": true } } },
    "tasks": [{ "check": "seven", "ask": "Pull the [e:short hand] to 7.", "done": "It is 7 o'clock." }]
  },
  "name": {
    "text": ["The [e:short hand] shows the hour."],
    "picture": { "visual": "first-clock", "options": { "hand": "short", "start": 420 }, "say": "A clock to play with" }
  },
  "questions": [
    {
      "ask": "Which clock shows 5?",
      "picture": { "visual": "first-picture", "options": { "show": "number", "number": 5 }, "say": "5" },
      "options": [
        { "visual": "first-picture", "options": { "show": "clock", "at": 660 }, "say": "11 o'clock" },
        { "visual": "first-picture", "options": { "show": "clock", "at": 300 }, "say": "5 o'clock" }
      ],
      "right": 1,
      "why": ["This is 11. Here is 5.", "It is 5 o'clock."]
    },
    {
      "ask": "Pull it to 10.",
      "pull": { "visual": "first-clock", "options": { "hand": "short", "start": 360, "goals": { "right": { "at": 600 } } }, "say": "A clock to move" },
      "hint": "10 is here. Pull it there.",
      "why": "It is 10 o'clock."
    }
  ],
  "keep": "The short hand shows the hour.",
  "end": { "visual": "first-picture", "options": { "show": "clock", "at": 480, "hot": "short" }, "say": "A clock at 8" },
  "more": "Look at a clock with hands together at breakfast. Where is the short hand?",
  "sources": ["…"]
}
```

- A **picture** is `{ visual, options, say }`: a drawing by its name, and its name in words, for screen readers and for the voice. An option's `say` has 30
  characters at most, and no two options of a question have the same.
- The options stay in the order you write. Put the right one at different places.
- `why` with options has a sentence for each, in the same order. The one of a wrong picture says what was tapped, then where the right one is: "This is 11. Here is 5."
- `picture` in a question is optional: what the question is about. `pull` is a drawing to move in place of options, `hint` what is said when it isn't right yet.
  A chapter has at least one question with `pull`.
- `more` is optional: one or two sentences for the grown-up, 200 characters at most, about something to do together away from the screen. It isn't read aloud.

**Words.** A sentence has 9 words and 60 characters at most, better 5 words. Say what to do or what is there: "Pull it to 9.", "It is 9 o'clock.", "Here is 5." Use the
words of a child of six, and the same word for the same thing in the whole chapter. Numbers are digits, a time is as one says it: "half past 7", not 7:30.
Nothing is "wrong", and nothing is praised. The voice reads what is written: `**` and `[e:…]` are left out, and ½ ¼ ¾ + − × ÷ = < > % ° become words.
Another sign can't be read, so write a word for it.

**The drawing.** A lesson loads one file, that of `move.visual`, and `lessons/young.js`. All its pictures are in these two, so a chapter has one file with a
`visual(…)` for what moves and one for its pictures. `young.js` has `first-picture` (a number, a clock, the sky at an hour, bed, breakfast, school, play), and
`art` with what drawings have in common: the colors `PAINT`, `flat` and `line` for the style of a shape, `child`, `head`, `house`, `sky`, `sun`, `moon`, `stars`,
`clock`, `number`, `piece` (of a round cake) and `bow` (an arrow along a circle). Use these, so that all chapters look like one book. Take them at the top of
the file: `const { flat, child } = art;`. What only one chapter needs stays in its file.

A drawing for small children gives, beside `checks` and `solve`:

- `begin(name)`: the task with this check begins, or `'right'` for a question with `pull`. Put the thing where it starts, and mark where it goes if the sentence
  doesn't make that clear. A task must not be reached already when it begins.
- `show()`: what was pulled isn't right yet. Put it back to its start and mark the place.
- `checks.right` and `solve.right` for a question with `pull`. While a finger holds the thing (`stage.held`) nothing is reached.

What is pulled is large (a grip of 13 units at least, with a halo of 22), and goes to the nearest place that makes sense when it is let go. A place where a tap does the same is
welcome. Everything that is tapped is 64 px large at least. A drawing has no text but numbers. A button in the drawing has a sign and a word for screen readers:
`stage.buttons([[sign(path, 'One more'), act]])`, with `path` from a 24 by 24 icon.

`look.mjs` goes through these lessons too, and taps every wrong picture first. `--say` writes what the voice reads, in order: read it aloud yourself. Look at the
pictures as a child who can't read: is it clear what to do without the sentence?

## Looking at it

```sh
tools/run.sh look.mjs physics/forces --out /tmp/pics        # a chapter, or physics/forces/lever for one lesson
```

It goes through each lesson as a person would, in light and dark, at two widths. With `--off` it does so with questions turned off. It says what is wrong (texts on each other, buttons too small,
tasks that aren't reached, answers that aren't taken) and makes one picture with all steps of each lesson. **Look at every
picture.** It needs Chrome or Chromium, and Node.
