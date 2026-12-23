# Someone Left a Light On

A short animated game about a whole life. You're born on the night somebody lights the old lighthouse.
About ten minutes later you're eighty-four. What happens in between is up to you.

Once GitHub Pages is on, it's at https://free-scrum-help.github.io/Sidehussle/

## What's in it

- 30 scenes, 81 choices and 15 endings. A life is about 16 choices long.
- The whole life is one day: born before dawn, old after dark. The sky and the clocks on the walls keep time.
- Each life ends with a word from somebody whose life you changed.
- Light the lamp at the end and you can leave a line in the book. Your next life finds it, and so does
  anyone you send your light to.
- Works with a mouse, a finger, the keyboard or a screen reader, and sits still if the device asks for less motion.

## How it's made

No build step, no libraries, no server. Open `index.html` and it runs.

| File | What it does |
| --- | --- |
| `assets/story.js` | Every scene, choice, ending and voice. Change the words here. |
| `assets/art.js` | Draws and animates everything on one canvas |
| `assets/sound.js` | The sea, the wind and the tune, made in the browser |
| `assets/game.js` | Choices, saving, the book, sharing |
| `assets/site.js` | Your tip link and visitor counter. Both optional. |

## Privacy

Lives, names and lines are kept in the player's own browser. A shared light travels in the part of the link
after `#`, which browsers don't send to any server. If a counter is set, it only counts lives and endings.

## Checking it

```
node tools/check-story.mjs            # lives 60,000 lives and looks for dead ends and broken text
python3 tools/test-game.py            # plays it in a real browser (needs Playwright)
node tools/build-single.mjs out.html  # the whole game in one file
```

## Working on it

Changes go on `dev` and are merged to `main` when they're ready.

The typeface is Literata, under the SIL Open Font Licence (`assets/fonts/LICENCE-Literata.txt`).
