# kolahal-learn

Lessons in math, physics, chemistry, biology and programming for grades 6 to 12, in engineering for the first year of a degree, and for children in grades 1 to 5. Others are for everyone: on time, the earth and the sky. A lesson takes some minutes: a drawing you move
with a finger, what it is, and one sentence to remember. Questions are an offer after that, and come back days later until you know them.
One switch turns them all off: then the lessons are pages to look things up in, and nothing asks you anything.

For grades 1 and 2 there are first steps: shorter lessons with pictures and one sentence at a time, which a voice on the device can read aloud.

**Open the lessons: https://mtwabpin.github.io/kolahal-learn/**

The same lessons make three things:

- **[A website](https://mtwabpin.github.io/kolahal-learn/)** that works on a phone, a tablet and a computer, and without a network once a chapter was saved.
- **A plugin for [Kolahal](https://github.com/mtwabpin/kolahal)**, `learn`, with pages for the subjects and a widget. It needs Kolahal 1.28.0 and
  Android 11. In Kolahal: `plugin get learn`, then `gui learn`.
- **Upright films** for short videos: each lesson has a [film mode](https://mtwabpin.github.io/kolahal-learn/film/), and a tool that makes a video file of it.

No accounts, no ads and nothing sent anywhere: what someone has learned stays on their device.

## What is where

| | |
|---|---|
| `courses/<subject>/<chapter>.json` | the words of the lessons: tasks, explanations, questions |
| `paths/<id>.json` | ways through lessons of different chapters, in order |
| `lessons/<name>.js` | the drawings, one for each lesson, `kit.js`, which draws everything else of a lesson, and `young.js`, which the drawings for small children share |
| `shared/progress.js` | when a question comes back, for the website and the plugin |
| `site/` | the website's pages, and `site/film/` the film mode |
| `plugin/` | the plugin's code |
| `tools/` | what makes and checks all of it, see `tools/README.md` |
| `docs/lessons.md` | how to write a lesson |

`courses/` and `lessons/` are the only place where a lesson is written. The website, the plugin and the films are made from them and aren't
kept here.

## Try it

Node 22 or later, nothing to install:

```
node tools/site.mjs       # makes the website in out/
node tools/serve.mjs      # shows it at http://localhost:8080/learn/
node tools/plugin.mjs     # makes the plugin in out-plugin/
node tools/check.mjs      # what is wrong with the lessons' data
```

## A mistake, or a lesson to add

A wrong fact, a wrong answer or a sentence that is hard to follow: open an issue with the lesson's address. For a lesson of your own, read
`docs/lessons.md`, copy `courses/chemistry/atoms.json` and its drawing, and look at it with `tools/run.sh look.mjs <subject>/<chapter>`.

The code and the lessons are under the MIT license.
