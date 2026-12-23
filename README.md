# Someone Left a Light On

A short animated game about a whole life. You're born on the night somebody lights the old lighthouse.
About ten minutes later you're eighty-four. What happens in between is up to you.

Once GitHub Pages is on, it's at https://free-scrum-help.github.io/Sidehussle/

## What's in it

- 44 scenes, 123 choices and 15 endings. A life is about 17 choices long.
- Twelve things to play, ten to twenty seconds each: race up the stairs, steer a tea tray, catch lobsters, bumper cars,
  row through a storm, chase a thief, run for a train, take a ship through a gale, and bring the boats in with the beam.
  How you do changes what happens next. Any of them can be skipped.
- Some choices are against the clock. Reading never is, and the clock can be switched off for good.
- Three childhoods. Your first three lives each get their own, and after that they're mixed.
- A fast lane: anything you've read in an earlier life is cut short, and choices you've made before are marked.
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
| `assets/play.js` | The bits you play |
| `assets/sound.js` | The sea, the wind, the tune and the thumps, made in the browser |
| `assets/game.js` | Choices, saving, the book, sharing |
| `assets/site.js` | Your tip link and visitor counter. Both optional. |

## Tips

To add a tip link, put your Ko-fi, Buy Me a Coffee or GitHub Sponsors address in `assets/site.js`. It shows on
the last page of a life, and nowhere else.

## Privacy

Lives, names and lines are kept in the player's own browser. A shared light travels in the part of the link
after `#`, which browsers don't send to any server. If a counter is set, it only counts lives and endings.

## Checking it

```
node tools/check-story.mjs            # lives 60,000 lives and looks for dead ends and broken text
python3 tools/test-game.py            # plays it in a real browser (needs Playwright)
python3 tools/test-play.py            # plays each game hundreds of times, with good players and bad ones
node tools/build-single.mjs out.html  # the whole game in one file
```

## Working on it

Changes go on `dev` and are merged to `main` when they're ready.

When anything in `assets/` changes, put the `?v=` number up by one on every line in `index.html` that has it.
Without that, a returning player can get a mix of old and new files for a few minutes.

The typeface is Literata, under the SIL Open Font Licence (`assets/fonts/LICENCE-Literata.txt`).
