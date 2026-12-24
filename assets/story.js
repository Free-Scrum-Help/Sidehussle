// The story. Every scene, choice, ending and voice is in this file, and nothing else is.
//
// A scene has an age, a place to draw, some paragraphs and some choices. The choices are made in the picture:
//   on      what you go to or touch: a person, a thing in the scene, a prop, or the 'left' or 'right' way out
//   do      the few words shown beside it
//   how     'hold', 'knock', 'take' (it comes to you), or nothing (you walk over)
// `asks` is a speech bubble, [who, what], and `props` are small things put in the scene, [what, across, down].
// Text can be a string, a list of
// paragraphs, or a function of `s`, the life so far. A choice may have:
//   say     what the button says
//   after   what happens
//   set     facts to remember, as a function that changes `s`
//   note    how the choice is told in the summary at the end
//   next    the scene that follows (a name, or a function of s)
//   if      only offered when this is true; `shut` is the faint line shown when it isn't
//   show    changes to the picture while `after` is on screen
//   whole   always told in full, even to somebody who has read it before
//
//   play    something to do before `after`: one of PLAY below. `later` is the same, but comes after it
//   stand   changes to the picture on the page that comes before it
//   done    facts that depend on how that went, as a function that changes `s`
//   lead    a few words before `later`, `found` is what is said after it, and `there` is where that happens
//
// A scene may also have:
//   prelude and play   a few words, then something to do, and only then the text and the choices
//   first   changes to the picture while that is going on
//   fuse    choices that won't wait: { ask, secs, idle, late }. `idle` is the choice made for you if you dither
//
// The whole life is one day: birth is ten past five in the morning, eighty-four is ten past nine at night.

const FIRST_LIGHT = { name: 'E. Marsh', lines: ['Power’s out and three boats still to come in. Somebody is being born down in the terrace, I can hear the shouting from here. It’s been a long day. Good morning, whoever you are.', 'Power’s out and three boats still to come in, and somebody is being born on one of them. I can hear the shouting from here. It’s been a long day. Good morning, whoever you are.', 'Power’s out and three boats still to come in. Somebody is being born in the bread van, I can hear the shouting from here. It’s been a long day. Good morning, whoever you are.'] };

// ── The bits you play ── `fate` is what happens to somebody who would rather let the story decide
const PLAY = {
  race: { key: 'race', game: 'race', title: 'Race Ines to the top', how: 'Tap left, right, left, right. On a keyboard, use the arrow keys.', fate: { won: true, score: 0 } },
  sledge: { key: 'sledge', game: 'steer', skin: 'snow', secs: 17, lives: 99, title: 'Stay on the tray', how: 'Slide your finger to steer. On a keyboard, use the arrow keys.', fate: { won: true, score: 0 } },
  lobsters: { key: 'lobsters', game: 'grab', secs: 15, title: 'Catch as many as you can', how: 'Tap a lobster to grab it. Not the one that’s waving. On a keyboard, use the arrow keys and the space bar.', fate: { won: true, score: 12 } },
  bumps: { key: 'bumps', game: 'bump', secs: 17, title: 'Get Robin', how: 'Your car goes where your finger is. On a keyboard, use the arrow keys.', fate: { won: true, score: 7 } },
  alone: { key: 'alone', game: 'steer', skin: 'storm', secs: 21, lives: 3, title: 'Get to Theo', how: 'Slide your finger to steer. On a keyboard, use the arrow keys. Three knocks and you’re in the water.', fate: { won: false, score: 3 } },
  pair: { key: 'pair', game: 'steer', skin: 'storm', crew: 'ines', secs: 19, lives: 4, title: 'Get to Theo', how: 'Slide your finger to steer. On a keyboard, use the arrow keys. Ines will do the shouting.', fate: { won: true, score: 1 } },
  theo: { key: 'theo', game: 'beam', boats: 1, title: 'Keep the light on him', how: 'Point the beam with your finger. On a keyboard, use the arrow keys. He can only steer when he can see.', fate: { won: true, score: 1 } },
  thief: { key: 'thief', game: 'steer', skin: 'street', secs: 17, lives: 3, title: 'Catch him', how: 'Slide your finger to dodge. On a keyboard, use the arrow keys.', fate: { won: true, score: 1 } },
  train: { key: 'train', game: 'steer', skin: 'platform', secs: 16, lives: 3, title: 'Catch the last train', how: 'Slide your finger to dodge. On a keyboard, use the arrow keys.', fate: { won: true, score: 1 } },
  gale: { key: 'gale', game: 'steer', skin: 'gale', secs: 20, lives: 3, title: 'Take her through', how: 'Slide your finger to turn the wheel. On a keyboard, use the arrow keys.', fate: { won: true, score: 1 } },
  lunch: { key: 'lunch', game: 'steer', skin: 'platform', carry: true, hour: 15.8, secs: 13, lives: 3, title: 'She’s left her sandwiches', how: 'They’re on the bench, and the doors are shutting. Slide your finger to dodge. On a keyboard, use the arrow keys.', fate: { won: true, score: 1 } },
  boats: { key: 'boats', game: 'beam', boats: 3, title: 'Bring them in', how: 'Point the beam with your finger. On a keyboard, use the arrow keys. A boat in the light can find its way. A boat in the dark drifts on to the rocks, so keep moving.', fate: { won: true, score: 3 } },
};
// ── The bits you solve ── they are in puzzle.js. There is no clock, and `tip` is the first hint. What you don't solve
// stays unsolved, and the story remembers that too.
const SOLVE = {
  tin: { key: 'tin', game: 'lock', clue: 'clock', near: 'lamp', title: 'Open the tin', how: 'Tap above or below a dial to turn it. The answer’s somewhere in the room.', tip: 'When did the lights go out? There’s a clock on the wall, and it stopped at the same moment.', fate: { won: false, score: 0 } },
  tinCount: { key: 'tin', game: 'lock', clue: 'count', snow: true, near: 'lamp', title: 'Open the tin', how: 'Tap above or below a dial to turn it. The answer’s outside the window.', tip: 'Count the boats, then the gulls, then the sheep.', fate: { won: false, score: 0 } },
  tinFlash: { key: 'tin', game: 'lock', clue: 'flash', near: 'lamp', title: 'Open the tin', how: 'Tap above or below a dial to turn it. The answer’s out in the bay.', tip: 'Count the flashes. There are three lots of them, and then it has a rest.', fate: { won: false, score: 0 } },
  shelf: { key: 'shelf', game: 'shelf', skin: 'shed', who: 'grandad', near: 'shed', title: 'Put the tools back', how: 'Swap them about until everything he says is true.', tip: 'Start with the one he’s sure about, and work outwards from there.', fate: { won: false, score: 0 } },
  cupboard: { key: 'cupboard', game: 'shelf', skin: 'kitchen', who: 'robin-old', near: 'room', title: 'A place for everything', how: 'Swap them about until everything on the list is true.', tip: 'Start with the line that names a place, and work outwards from there.', fate: { won: false, score: 0 } },
  wheel: { key: 'wheel', game: 'bulbs', hour: 20.75, near: 'wheel', title: 'Get all the lamps lit', how: 'Tap a lamp to throw its switch.', tip: 'It never needs the same switch twice, and the order doesn’t matter.', fate: { won: false, score: 0 } },
  organ: { key: 'organ', game: 'tune', hour: 20.6, near: 'gallopers', title: 'Remind the organ', how: 'Listen, watch the pipes, and play it back. It gets a note longer each time.', tip: 'It goes up like a staircase. Then it comes back down.', fate: { won: false, score: 0 } },
  cogs: { key: 'cogs', game: 'cogs', near: 'quay', title: 'Get it going round', how: 'Put the cogs on the pegs, so that the engine turns the merry-go-round.', tip: 'Every cog turns the opposite way to the one beside it. The short way round comes out backwards.', fate: { won: false, score: 0 } },
  tickets: { key: 'tickets', game: 'tickets', hour: 20, lift: 0.3, near: 'flat', title: 'Put it back together', how: 'Tap two tickets to swap them.', tip: 'Do the edges first. The one in the other colour goes in the middle.', fate: { won: false, score: 0 } },
  course: { key: 'course', game: 'course', near: 'port', title: 'Find the way home', how: 'Tap the way you want to go, or swipe. Each boat takes a day, and the wedding’s in five.', tip: 'Work it out backwards. Which island would stop you level with home?', fate: { won: true, score: 0 } },
  mirrors: { key: 'mirrors', game: 'mirrors', near: 'lamp', title: 'Get the light to the lamp', how: 'Tap a mirror to turn it.', tip: 'Follow the light from where it comes in, one mirror at a time. Not every mirror’s needed.', fate: { won: false, score: 0 } },
};
const EVERY = { ...PLAY, ...SOLVE };
const got = (s, key) => (s.got && s.got[key]) || { ...(Object.values(EVERY).find((p) => p.key === key) || { fate: {} }).fate, told: false };
const COUNT = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' '), inWords = (n) => COUNT[n] || (n < 30 ? 'twenty-' + COUNT[n - 20] : String(n));
const climb = (s) => { const r = got(s, 'race'); return !r.told ? 'A hundred and twelve steps. You count them so you don’t have to think.' : r.won ? 'A hundred and twelve steps, and you get there first, by about a nose. “You started early,” says Ines, when she can speak.' : 'A hundred and twelve steps, and Ines gets there first, and tells you so, four times.'; };
const boatsIn = (s) => (['', 'One boat comes in. You keep the light going round until morning, for the others.', 'Two boats come in. You look for the third one until it’s light.', 'Three boats come in.'][s.end === 'climbed' || s.end === 'window' ? got(s, 'boats').score : 3]);

// ── Small helpers for the text ──
// A childhood has six parts that can each happen three ways. A first life gets the first of each, a second life the
// second, a third the third, and after that they are mixed (see `begin` in game.js). Whatever the way, the same facts are set.
const TURNS = { birth: ['birth', 'ferry', 'breadvan'], gift: ['pockets', 'jumble', 'washed'], dare: ['dare', 'snow', 'seal'], trouble: ['window', 'adrift', 'lobsters'], lastrow: ['lastrow', 'step', 'launch'], fair: ['robin', 'wheel', 'gallopers'] };
const turnOf = (s, part) => (s.turns && s.turns[part]) || 0;
const turn = (part) => (s) => TURNS[part][turnOf(s, part)];
const byTurn = (s, part, ...three) => three[turnOf(s, part)];
const isEdda = (s) => !s.before;
const bookLine = (s) => (isEdda(s) ? `“${FIRST_LIGHT.lines[turnOf(s, 'birth')]} E. Marsh.”` : `“${s.before.line}” And a name: ${s.before.name}.`);
// What is in the book at the top of the lighthouse, the first time you see it
// The tin under the chair. If you couldn't open it at nine, you will at eighty-four.
const TIN = {
  lead: 'There’s a tin under the chair as well. It has three little dials on it, and it rattles.',
  found: (s) => (got(s, 'tin').won ? ['Inside there’s a box of matches, dry as the day they were bought, and a scrap of paper.', `“Strike away from you,” it says. ${isEdda(s) ? 'E. M.' : s.before.name + '.'}`, 'You take one each, and put the rest back for whoever’s next.'] : ['Ines has a go with the brick, but her heart isn’t in it. You put the tin back under the chair.', 'All the way home you can still hear it rattle.']),
};
const hasMatch = (s) => !!(s.got && s.got.tin && s.got.tin.won);
const oldMatch = (s) => (hasMatch(s) ? 'You’ve still got one very old match. You’ve been keeping it since you were nine, and you couldn’t have told anybody what for.' : null);
const lastPage = (s) => `Every page is the same: a date, a line, a name. The last date is the day you were born. ${bookLine(s)}${isEdda(s) ? '' : ' You don’t know anybody called that.'}`;
const byGift = (s, tune, plan, page) => ({ harmonica: tune, rule: plan, chart: page })[s.gift];
const grandadTale = (s) => (s.before && s.before.early)
  ? `“I went up there, the morning after you were born. Somebody had to. There was nobody in the chair. Only the lamp still burning, and the kettle still warm, and wet footprints all the way down the stairs. ${s.before.name}, it said in the book. Nobody round here would own to knowing the name.”`
  : isEdda(s)
  ? '“I went up there, the morning after you were born. Somebody had to. Edda Marsh was in her chair, eighty-one, with the kettle still warm. Nobody had asked her to light it. Nobody had asked her anything for years.”'
  : `“I went up there, the morning after you were born. Somebody had to. There was a person in the chair, very old, with the kettle still warm. ${s.before.name}, it said in the book. Nobody round here would own to knowing them.”`;
// If you set the mirrors yourself, the beam is wider when it matters
const steady = (s) => (got(s, 'mirrors').won ? { ...PLAY.boats, wide: 1.25, how: 'Point the beam with your finger. On a keyboard, use the arrow keys. A boat in the light can find its way. A boat in the dark drifts on to the rocks. You set these mirrors yourself, so the beam’s good and wide.' } : PLAY.boats);
const junoIsYours = (s) => s.juno === 'daughter' || s.juno === 'mine';
const junoIsClose = (s) => junoIsYours(s) || s.juno === 'latch' || s.juno === 'limes';
const junoIsLost = (s) => s.juno === 'lost' || s.juno === 'rang' || s.juno === 'upstairs';

const SCENES = {
  // ───────────────────────────── Morning ─────────────────────────────
  birth: {
    age: 0, born: true, place: 'room', weather: 'storm', cast: ['mum-bed', 'grandad', 'baby'], candle: true, beam: true, dark: true,
    text: (s) => ['The lights go out all over Merrow at ten past five in the morning. The midwife finds a candle, then loses it, then finds it again.', 'And then there’s you, furious, the colour of a boiled crab. Out on the Point, in a lighthouse that’s been shut for eleven years, a light comes on.', 'Two hands come down to you out of the dark.'],
    choices: [
      { on: 'mum', do: 'Mum’s finger', say: 'Grab the finger that smells of soap', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: 'You grip so hard that Mum laughs, which hurts, which makes her laugh more. “Well,” she says. “You’re not shy.” She’ll tell that story at every birthday until you beg her to stop, and at every birthday after that.' },
      { on: 'grandad', do: 'Grandad’s thumb', say: 'Grab the thumb that smells of tar', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'Grandad doesn’t move his hand for forty minutes. His tea goes cold beside him. “I can’t,” he tells the midwife. “I’m being held.”' },
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Ignore them both and shout', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'You shout so well that a woman three doors down comes out in her nightie to see who’s been murdered. She has a baby of her own on her hip, two months old, staring. That’s Ines. It’s the last time she’ll be quieter than you.' },
    ],
  },

  ferry: {
    age: 0, place: 'boat', weather: 'storm', cast: ['grandad', 'mum'], bundle: true, beam: true, dark: true, born: true,
    text: ['The road’s flooded, the hospital’s across the bay, and Grandad knows where there’s a boat. At ten past five in the morning, halfway over, the lights go out all over Merrow.', 'And then there’s you, furious, the colour of a boiled crab, with no way of telling which way is home.', 'Out on the Point, in a lighthouse that’s been shut for eleven years, a light comes on.'],
    choices: [
      { on: 'mum', do: 'The hand that’s shaking', say: 'Hold on to the hand that’s shaking', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: 'It stops shaking. Mum looks at it, and then at you, as if you’d done a card trick. “Well,” she says. “One of us knows what we’re doing.” She’ll say it on your first day of school, and before every exam, and once down a very bad phone line.' },
      { on: 'grandad', do: 'The hand that’s rowing', say: 'Hold on to the hand that’s rowing', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'So Grandad rows the rest of the way with one arm. They go round in a circle twice. “I’m not asking for it back,” he tells your mother. “You ask.”' },
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Let go of everybody and shout', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'They hear you on the quay before they see you. A woman comes down the steps in her nightie to find out who’s drowning. She has a baby of her own on her hip, two months old, wide awake. That’s Ines. Everybody agrees afterwards that she was laughing.' },
    ],
  },

  breadvan: {
    age: 0, place: 'quay', weather: 'storm', cast: ['grandad', 'mum'], bundle: true, bread: true, beam: true, dark: true, born: true,
    text: ['Your mother’s in the back of the bread van, between the rolls and the doughnuts. At ten past five in the morning the lights go out all over town, and so does the engine.', 'And then there’s you, furious, the colour of a boiled crab, with icing sugar in your hair.', 'Out on the Point, in a lighthouse that’s been shut for eleven years, a light comes on.'],
    choices: [
      { on: 'mum', do: 'Mum', say: 'Grab the hand you already know', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: 'You’ve been listening to this one for months, through the wall. Mum doesn’t say anything clever. She says, “Oh, it’s you,” as though she’d been expecting somebody else. She’ll say it again every time you come in through the front door, for the rest of her life.' },
      { on: 'grandad', do: 'The doughnut', say: 'Grab the one with half a doughnut in it', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'Grandad stays exactly like that until it gets light, with you on the end of his thumb. “I was going to offer,” he says. The baker sends him a bill for the doughnut. He has it framed.' },
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Ignore them both and shout', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'Candles start coming on along the terrace. A woman marches down in her nightie to complain about the noise, sees what it is, and climbs in to help. She has a baby of her own under one arm, two months old, staring. That’s Ines. She looks at you as if you’d taken her seat.' },
    ],
  },

  name: { age: 0, place: 'room', weather: 'rain', cast: ['mum-bed', 'grandad', 'baby'], candle: true, beam: true, dark: true, ask: 'name',
    text: (s) => [byTurn(s, 'birth', 'There’s a form, and the form wants a name.', 'There’s a form. Under “place of birth” Grandad has written “wet”. Now the form wants a name.', 'There’s a form. Under “place of birth” Mum has put “between the rolls and the doughnuts”, and been made to cross it out. Now the form wants a name.'), s.before ? `Mum looks at you for a long time. “Not ${s.before.name},” she says, to nobody. “I don’t know why that came into my head.”` : 'Mum looks at you for a long time, as if you might know.'],
    next: turn('gift') },

  pockets: {
    asks: ['grandad', 'One.'],
    age: 6, place: 'shed', cast: ['grandad', 'you'], bench: true,
    text: ['Grandad’s shed is the best room in the world. It has a stove, a radio that only gets one station, and a boat he’s been finishing since before Mum was born.', 'It’s your birthday. He turns out his coat pockets on the bench. “You can tell a lot about a person,” he says, “by what they leave behind.”'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Take the harmonica with the dented corner', note: 'Took the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It makes a noise like a duck being sat on. You play it all the way home, through tea, and under the covers. By Friday there’s something in it that’s nearly a tune. Through the wall Mum stops washing up to listen, then remembers herself and bangs a pan.' },
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Take the brass folding rule', note: 'Took the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'You measure the boat, the stove, the cat, and Grandad, who is five foot seven and says the rule must be wrong. You write it all down. After that you can’t walk into a room without wondering who put the door there, and whether they were pleased with it.' },
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Take the sea chart, folded small', note: 'Took the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'It opens out bigger than you are. “That’s us,” says Grandad, and puts his fingernail on a dot. You look at the dot. Then you look at all the rest of it, for so long that the stove goes out.' },
    ],
  },

  jumble: {
    asks: ['grandad', 'Just the one.'],
    age: 6, place: 'parish', weather: 'rain', cast: ['grandad', 'you'], bench: true,
    text: ['It’s raining, so the whole of Merrow is in the church hall, buying back each other’s jumpers.', 'It’s your birthday, and Grandad’s given you a pound. You’ve been round twice. On the very last table there’s a tray marked “ODDS”.'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Buy the harmonica with toothmarks in it', note: 'Bought the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It used to belong to a dog, the woman thinks. It makes a noise like a gate. You play it all the way home in the rain, and Grandad walks four steps ahead and pretends he’s on his own. By Friday he’s stopped doing that. By the Friday after, he’s asking for one he knows.' },
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Buy the brass folding rule', note: 'Bought the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'You try it out on the table, the door, the vicar and a cake. The cake is two inches short of what it says on the card, and there’s a bit of a scene. After that you can’t walk into a room without wondering who put the door there, and whether they measured it.' },
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Buy the sea chart with a tea stain on it', note: 'Bought the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'There’s a whole ocean, and then there’s the tea. “That’s not on the real one,” says Grandad. You aren’t so sure. You pin it up over your bed, and for years the best place in the world is a brown island, perfectly round, with nobody’s name on it.' },
    ],
  },

  washed: {
    asks: ['grandad', 'One. The rest goes back.'],
    age: 6, place: 'beach', cast: ['grandad', 'you'], bench: true,
    text: ['There was a storm in the night, and this morning the beach is covered in other people’s things.', 'It’s your birthday. Grandad says the sea doesn’t know what day it is. But he’s walking slowly, and letting you find everything.'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Keep the harmonica. Sand falls out of it.', note: 'Kept the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It takes a week to dry. Then it plays, but only breathing in, so that’s how you learn. Years later a proper teacher asks who on earth taught you to do it like that. “The sea,” you say, and she writes it down.' },
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Keep the brass folding rule', note: 'Kept the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'It’s gone green, and Grandad shows you how to clean it with ketchup. You measure the box, and the rocks, and how far up the tide came. Next day you go back and measure that again, and it’s moved. You’ve been checking things twice ever since.' },
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Keep the sea chart, soaking wet', note: 'Kept the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'You dry it on the stove, and the ink comes up. Somebody has drawn a line on it in pencil, out past the Point, and round, and right off the edge of the paper. “Where does it go?” you ask. “They ran out of map,” says Grandad. You think about that for about ten years.' },
    ],
  },

  dare: {
    asks: ['ines', 'Are you scared?'],
    age: 9, place: 'point', wind: true, cast: ['ines', 'you'],
    text: ['“Nobody goes up there,” says Ines, which from Ines means get your coat.', 'The lighthouse has been padlocked for twenty years. The padlock’s on the ground. So is a brick.', '“They say whoever lit it the night you were born is still up there,” she says.'],
    choices: [
      { on: 'door', do: 'Go up', say: 'Go up with her', note: 'Climbed the lighthouse', set: (s) => { s.book = true; s.ines += 2; }, play: PLAY.race, later: SOLVE.tin, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true },
        after: (s) => [`${climb(s)} There’s no ghost. There’s a chair, a kettle, a lamp as big as a wardrobe, and a book.`, lastPage(s), 'At the bottom Ines spits on her hand and holds it out, and you shake on it. You never do agree what you’ve sworn.'] },
      { on: 'ines', do: 'Let her go up. Keep watch', say: 'Stay at the bottom and keep watch', note: 'Kept watch at the bottom', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'You stand there being brave about the seagulls. She’s gone so long that you get as far as the third step. Then she comes clattering down, white as a plate. “There’s a book,” she says. “You’re in it.” She won’t tell you the rest. “Go and look yourself.” You mean to. You mean to for years.' },
      { on: 'left', do: 'Go home and tell', say: 'Say you’ll tell on her if she goes', note: 'Said you’d tell on Ines', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: '“You wouldn’t,” says Ines. You would, and she can see it. She goes up anyway. You go home and don’t tell a soul, but she doesn’t know that, and for most of a year she sits with somebody else at lunch.' },
    ],
  },

  snow: {
    asks: ['ines', 'After you.'],
    age: 9, place: 'point', snow: true, cast: ['ines', 'you'], tray: true,
    prelude: ['It never snows in Merrow. This morning it has, and Ines is on your doorstep with her mother’s best tea tray.', 'There’s only one hill. Ines sits at the back, because she says that’s where you steer from. It isn’t.'], play: PLAY.sledge,
    text: (s) => [`${!got(s, 'sledge').told ? 'You go down it eleven times. The twelfth time you don’t stop.' : got(s, 'sledge').score === 0 ? 'You don’t touch a thing, all the way down. It’s the best run anyone’s ever had, and nobody saw it. Then the hill runs out.' : got(s, 'sledge').score < 4 ? '“That was a sheep,” says Ines. “It’s fine,” you say. The sheep says nothing. Then the hill runs out.' : 'You hit nearly everything there is to hit, and Ines laughs so much that she stops making any noise. Then the hill runs out.'} You go straight into the lighthouse door, the two of you, and twenty years of rust gives up, and it opens.`, '“They say whoever lit it the night you were born is still up there,” says Ines, lying on her back.'],
    choices: [
      { on: 'door', do: 'Go up', say: 'Go up', note: 'Climbed the lighthouse in the snow', set: (s) => { s.book = true; s.ines += 2; }, later: SOLVE.tinCount, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true, snow: true, tray: false },
        after: (s) => ['There’s no ghost at the top. There’s a chair, a kettle, a lamp as big as a wardrobe, and a book. All the way round, the world’s gone white, with one long line down it where you came.', lastPage(s), 'You both write your names in the breath on the window.'] },
      { on: 'tray', do: 'Guard the tray', say: 'Somebody has to guard the tray', note: 'Guarded the tray', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'You stamp your feet and watch the smoke go up from all the chimneys. She’s gone a long time. She comes down very quiet and sits behind you on the tray. “There’s a book,” she says into your hood. “You’re in it. Go and look yourself.” You mean to. You mean to for years.' },
      { on: 'left', do: 'Go home', say: 'Say you’re cold, and you’re going home', note: 'Went home cold', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: '“You’re not cold,” says Ines. You’re not. She waits for you to say something else, and you do up a button that’s already done up. You take the tray back to her mother, which you think is kind. For most of a year she sits with somebody else at lunch.' },
    ],
  },

  seal: {
    asks: ['ines', 'It’s drying out.'],
    age: 9, place: 'beach', seal: true, cast: ['ines', 'you'],
    text: ['There’s a seal pup on the rocks under the lighthouse, and it’s looking at you and Ines as if you were late.', 'It wants water. There’s only one bucket for a mile, and you can see it through the lighthouse window, on the bottom stair.', 'The door’s been padlocked for twenty years. Ines has found a brick. “They say whoever lit it is still in there,” she says.'],
    choices: [
      { on: 'ines', do: 'Go in with her', say: 'Go in with her', note: 'Climbed the lighthouse for a bucket', set: (s) => { s.book = true; s.ines += 2; }, play: PLAY.race, later: SOLVE.tinFlash, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true },
        after: (s) => [`You get the bucket. Then you both look up the stairs. ${climb(s)} There’s no ghost. There’s a chair, a kettle, a lamp as big as a wardrobe, and a book.`, lastPage(s), 'You keep the seal wet until the tide comes in. It goes without saying thank you. “Typical,” says Ines, and wipes her nose on your sleeve.'] },
      { on: 'seal', do: 'Stay with the seal', say: 'Stay and talk to the seal', note: 'Stayed with the seal', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'You tell it about school. It’s a good listener. Ines comes back with the bucket after far too long, white as a plate. “There’s a book up there,” she says. “You’re in it.” She won’t tell you the rest. “Go and look yourself.” You mean to. You mean to for years.' },
      { on: 'left', do: 'Fetch a grown-up', say: 'Run and fetch a grown-up', note: 'Fetched a grown-up', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: 'The harbour master comes, and a man with a net, and there’s a long talk about bricks. The seal’s fine. Ines isn’t allowed out for a month. “I’d have shared the bucket,” she says, and for most of a year she sits with somebody else at lunch.' },
    ],
  },

  window: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], smashed: true, fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: ['It was a good throw, to be fair to your brother. It went over the wall, over the washing, and through the harbour master’s front window.', 'Theo is seven. He has gone the colour of milk. The harbour master comes out in his socks.'],
    choices: [
      { on: 'harbourmaster', do: 'Own up', say: '“Me,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'It costs you every Saturday until Christmas, sweeping the harbour office. Theo comes along each week, sits on an upturned bucket and tells you facts about squid. He never says thank you. He just never stops turning up.' },
      { on: 'theo', do: 'Stand by Theo', say: 'Put a hand on Theo’s back until he says it himself', note: 'Stood behind Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: 'It takes him a while. “It was me,” he says, in a voice you could post under a door. The harbour master looks at him, and at you, and goes to find a broom. “You can hold the dustpan, then,” he says. Theo holds it like a crown.' },
      { on: 'you', do: 'Say nothing', say: 'Say nothing and look at your shoes', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: 'The harbour master looks from one of you to the other. “Thought so,” he says to Theo, and Theo looks at you, just once, very quickly. He does six Saturdays. You do none. Nobody ever mentions it, which is how you know.' },
    ],
  },

  adrift: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], adrift: true, fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: ['Your brother wanted to know if a boat would come back by itself, like a cat. So he untied one.', 'It’s the harbour master’s. It’s halfway across the bay by now, with his sandwiches in it.', 'Theo is seven. He’s holding the rope behind his back. The harbour master comes down the steps in his socks.'],
    choices: [
      { on: 'harbourmaster', do: 'Own up', say: '“I did it,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'It costs you every Saturday until Christmas, scraping other people’s barnacles. Theo comes along each week with a flask, and reads to you out of a library book about squid. He has it renewed nine times. He never says thank you. He just never stops turning up.' },
      { on: 'theo', do: 'Stand by Theo', say: 'Look at Theo’s hands until he brings them out', note: 'Stood by Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: 'Out comes the rope. “It was me,” he says, in a voice you could post under a door. The harbour master looks at the rope, and the bay, and you. “You’d both better get in, then,” he says. You row out after it, all three of you, and he lets Theo steer. Nobody mentions the sandwiches, because a gull’s eating them.' },
      { on: 'you', do: 'Say nothing', say: 'Say nothing and look at the sea', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: 'The harbour master looks from one of you to the other. “Thought so,” he says to Theo, and Theo looks at you, just once, very quickly. He does six Saturdays. You do none. The boat does come back by itself, as it happens, on the Tuesday. Neither of you says so.' },
    ],
  },

  lobsters: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], lobsters: true,
    prelude: ['There are forty lobsters walking along the quay. One of them has got as far as the bank.', 'Your brother let them out, because one had waved. He’s seven, and he’s got wet sleeves and a bucket. “Quick,” he says.'], play: PLAY.lobsters,
    fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: (s) => [`${got(s, 'lobsters').told ? `You get ${inWords(got(s, 'lobsters').score)} of them into the bucket. Theo lets one out again, because it was the one that waved.` : 'You get a dozen of them into the bucket. Theo lets one out again, because it was the one that waved.'} Then a door opens.`, 'The harbour master comes out in his socks, sees the rest of them, and stays on the step.'],
    choices: [
      { on: 'harbourmaster', do: 'Own up', say: '“It was my idea,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'It costs you every Saturday until Christmas, scrubbing the tank. Theo comes along each week, sits on an upturned bucket and tells you facts about squid, because he says lobsters are a sore subject. He never says thank you. He just never stops turning up.' },
      { on: 'theo', do: 'Hold his hand', say: 'Take hold of his wet hand, and wait', note: 'Stood by Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: '“One waved,” says Theo, in a voice you could post under a door. The harbour master looks at him for a long time. Then he comes down off the step, in his socks, and starts picking up lobsters. “Not that one,” says Theo, about every single one. By teatime there are thirty-one in the tank, and nobody’s counting.' },
      { on: 'right', do: 'Step away', say: 'Step away from him, only slightly', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: 'It’s only one step. The harbour master doesn’t even see it, he’s looking at the sleeves. “Thought so,” he says to Theo, and Theo looks at the gap, and then at you, just once, very quickly. He does six Saturdays. You do none. Nobody ever mentions it, which is how you know.' },
    ],
  },

  lastrow: {
    asks: ['grandad', 'Just round the Point.'],
    age: 15, place: 'room', cast: ['grandad', 'you-bed'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad has started putting things away in odd places. His glasses were in the breadbin. Last week he called you by his brother’s name.', 'On Saturday he’s standing in the shed with all his tools on the bench, looking at the nails they hang on. “I know where they go,” he says. “I can tell you. I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'On Saturday he stood and looked at that wall for a long time, with everything on its own nail. “There,” he said. “That’s the shed.”' : 'You hung them up any old how. “That’s it,” he said, very politely. That night you heard him out there, moving them round.', 'The boat’s finished, though. Nobody has said what that means.', 'It’s barely light, and he’s standing at the end of your bed in his good jumper. “Take me out,” he says. “Don’t tell your mother.”'],
    choices: [
      { on: 'grandad', do: 'Take him', say: 'Take him', note: 'Took Grandad round the Point', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'you'] },
        after: (s) => ['The sea is flat as a plate. Off the Point he lifts the oars and looks up at the lamp.', grandadTale(s), 'He pats the side of the boat. “Went very nicely, I thought. With a job done.” He dies in November, in his sleep, with sawdust in his turn-ups. You’re the only one who isn’t surprised.'] },
      { on: 'right', do: 'Wake Mum', say: 'Wake Mum and ask her to come too', note: 'Took Grandad and Mum out in the boat', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'mum', 'you'] },
        after: (s) => ['Mum is out of bed before you’ve finished the sentence. She rows in her dressing gown with her hair standing up. Grandad sits in the front like a king and sings something rude.', `Off the Point he goes quiet. ${grandadTale(s)} Mum never knew he’d been.`, 'He dies in November. At the funeral somebody asks her for one good day. “I’ve got it ready,” she says.'] },
      { on: 'window', do: 'Say it’s too rough', say: 'Tell him it’s too rough today', note: 'Told Grandad it was too rough', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['“Is it?” he says, and looks at the window, where the sea is as flat as a plate. “So it is.” He goes back to bed in his good jumper.', 'He dies in November. The boat is still on its blocks, finished, with his pencil in it. For years you check the weather first thing in the morning, every morning, before you remember why.'] },
    ],
  },

  step: {
    asks: ['grandad', 'I’m waiting to be let in.'],
    age: 15, place: 'point', step: true, cast: ['grandad', 'you'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad has started putting things away in odd places. His glasses were in the breadbin.', 'On Saturday he’s standing in the shed with all his tools on the bench, looking at the nails they hang on. “I know where they go,” he says. “I can tell you. I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'On Saturday he stood and looked at that wall for a long time, with everything on its own nail. “There,” he said. “That’s the shed.”' : 'You hung them up any old how. “That’s it,” he said, very politely. That night you heard him out there, moving them round.', 'This morning his bed’s empty. The boat’s there in the shed, finished, with nobody in it.', 'You find him on the step of the lighthouse, in his good jumper and his slippers.'],
    choices: [
      { on: 'grandad', do: 'Sit with him', how: 'hold', say: 'Sit down and wait with him', note: 'Waited on the step with Grandad', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { step: 'all' },
        after: (s) => ['His hand’s cold, so you put it in your pocket with yours. The two of you sit there until the sun’s up.', grandadTale(s), 'After a while he gets to his feet and pats the door, the way you’d pat a horse. “No,” he says. “Nobody in.” He dies in November, in his sleep, with sawdust in his turn-ups. You’re the only one who isn’t surprised.'] },
      { on: 'town', do: 'Fetch Mum', say: 'Run home and fetch Mum', note: 'Fetched Mum to sit on the step', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { step: 'all', cast: ['grandad', 'mum', 'you'] },
        after: (s) => ['She comes up the hill in her dressing gown with a flask, a coat, and another coat. She doesn’t tell him off. The three of you sit in a row on the step and pass the lid round.', `Then he says, quite clearly, ${grandadTale(s)} Mum never knew he’d been.`, 'He dies in November. At the funeral somebody asks her for one good day. “I’ve got it ready,” she says.'] },
      { on: 'left', do: 'Take him home', say: 'Tell him it’s shut, and take him home', note: 'Told Grandad it was shut', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['“Is it?” he says, and looks up at it. “So it is. How long’s it been shut?” You tell him. He counts back on his fingers, and stops at you, and smiles, and doesn’t say why. He comes home like a lamb.', 'He dies in November. For years you walk past that step a little faster than you need to.'] },
    ],
  },

  launch: {
    asks: ['grandad', 'What’s this for?'],
    age: 15, place: 'quay', launch: true, bunting: true, cast: ['crowd', 'mum', 'grandad', 'you'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad has started putting things away in odd places. His glasses were in the breadbin. There was a chisel in the fridge.', 'On Saturday he’s standing in the shed with all his tools on the bench, looking at the nails they hang on. “I know where they go,” he says. “I can tell you. I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'On Saturday he stood and looked at that wall for a long time, with everything on its own nail. “There,” he said. “That’s the shed.”' : 'You hung them up any old how. “That’s it,” he said, very politely. That night you heard him out there, moving them round.', 'He’s finished the boat, and half of Merrow has come to see it go in the water. There’s a flag. There’s a cake.', 'He’s standing there in his good jumper with a bottle in his hand, looking at all the faces. “What’s this for?” he whispers. “Don’t tell them I asked.”'],
    choices: [
      { on: 'launch', do: 'Push off with him', say: 'Get in the boat with him and push off', note: 'Took Grandad out before the speeches', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'you'], bunting: false },
        after: (s) => ['Out past the wall it goes quiet. He takes the oars, and his hands know all about it, even if he doesn’t. Off the Point he lifts them out of the water and looks up at the lamp.', grandadTale(s), 'He never does find out what the bottle was for. He dies in November, in his sleep, with sawdust in his turn-ups. You’re the only one who isn’t surprised.'] },
      { on: 'mum', do: 'Put Mum’s hand on his', say: 'Put Mum’s hand on the bottle, over his', note: 'Launched the boat with Grandad and Mum', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { cast: ['crowd', 'grandad', 'mum', 'you'] },
        after: (s) => ['They do it together. It takes three goes, and everyone cheers as if it had taken one. Later, when they’ve all gone home with cake, the three of you sit in the boat, tied up, going nowhere.', `Then he says, quite clearly, ${grandadTale(s)} Mum never knew he’d been.`, 'He dies in November. At the funeral somebody asks her for one good day. “I’ve got it ready,” she says.'] },
      { on: 'crowd', do: 'Make the speech', say: 'Make the speech for him', note: 'Made Grandad’s speech for him', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['You’re good at it. You get two laughs and a cheer. Grandad claps along with everybody else, very politely, and asks the man next to him whose boat it is.', 'He dies in November. It was a lovely day, they all say so, and it was. But he’d had his mouth open, just before you started. For years you wonder what he’d been about to say.'] },
    ],
  },

  robin: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', -37, 90]],
    age: 18, place: 'fair', cast: ['robin', 'you'],
    prelude: ['It’s the last night of the fair. Robin, who takes the money for the bumper cars, shuts the gate, lets you on for nothing, and gets into the pink one.', '“You’ll never catch me,” says Robin. “Nobody has.”'], play: PLAY.bumps, fuse: { ask: 'Say something', secs: 9, idle: 2, late: 'Neither of you says it in time.' },
    text: (s) => [`${!got(s, 'bumps').told ? 'You do, though, about seven times.' : got(s, 'bumps').score < 3 ? 'And you don’t, or hardly. Robin’s had a lot of practice.' : `You get Robin ${inWords(got(s, 'bumps').score)} times. Robin says it was ${inWords(Math.max(1, got(s, 'bumps').score - 3))}.`} Then the music goes off, and the two of you drive round in silence with only the sparks.`, 'Robin does eleven towns a year, laughs with the whole face, and says Merrow’s the only one with a smell you could get fond of.', '“We pack up at six,” says Robin. The cars have stopped. You’re about an arm’s length apart.'],
    choices: [
      { on: 'robin', do: 'Move closer', how: 'hold', say: 'Close the arm’s length', note: 'Kissed Robin at the fair', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It’s a good one. Somewhere in the middle of it a bumper car rolls backwards and neither of you looks. At six the lorries go. There’s a square of yellow grass where the fair was, and a phone number on your arm that you copy into three different places.' },
      { on: 'envelope', do: 'Promise to write', say: '“I’ll write to you,” you say', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: 'Robin writes back. Nobody expected that, you least of all. The letters come from car parks and racecourses, and once from a field with a bull in it. They’re funny and badly spelled, and you keep them in the flour tin where Theo won’t look.' },
      { on: 'you', do: 'Offer your hand', say: 'Say goodbye, and mean it kindly', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: '“That’s decent of you,” says Robin, and shakes your hand, and holds it a second too long. In the morning there’s a square of yellow grass where the fair was. You walk round it rather than across.' },
    ],
  },

  wheel: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', 0, 50, 'bare']],
    age: 18, place: 'wheel', cast: ['robin', 'you'], fuse: { ask: 'Say something', secs: 9, idle: 2, late: 'Neither of you says it in time.' },
    first: { props: [] },
    prelude: ['It’s the last night of the fair. Robin, who works the big wheel, climbs in beside you and forgets to tell anybody. So at midnight somebody switches it off, with you at the top.', '“If the lamps were lit, they’d look up,” says Robin, and finds the switches under the seat. Every one of them does three lamps at once. “It’s always done that.”'], play: SOLVE.wheel,
    text: (s) => [got(s, 'wheel').won ? 'All seven lamps come on. Down in the field a man looks up, waves, and goes home.' : 'You get as far as five. “It’s nicer in the dark,” says Robin.', 'Robin does eleven towns a year, laughs with the whole face, and says Merrow’s the only one with a smell you could get fond of.', '“We pack up at six,” says Robin. You’re about an arm’s length apart.'],
    choices: [
      { on: 'robin', do: 'Move closer', how: 'hold', say: '“It’s cold,” you say, and move up', note: 'Kissed Robin on the big wheel', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It’s a good one. Somewhere in the middle of it the wheel starts up again, and you go round three times past a man with his hands on his hips before either of you notices. At six the lorries go. There’s a square of yellow grass where the fair was, and a phone number on your arm that you copy into three different places.' },
      { on: 'envelope', do: 'Ask for an address', say: 'Ask for an address', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: '“I haven’t got one,” says Robin. “I’ve got a list.” So you write to the list, and Robin writes back, which nobody expected, you least of all. The letters come from car parks and racecourses, and once from the top of another wheel. They’re funny and badly spelled, and you keep them in the flour tin where Theo won’t look.' },
      { on: 'you', do: 'Offer your hand', say: 'Shake hands when it gets to the bottom', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: 'It’s nearly two in the morning when they get you down. You hold out your hand. “That’s decent of you,” says Robin, and shakes it, and holds it a second too long. In the morning there’s a square of yellow grass where the fair was. You walk round it rather than across.' },
    ],
  },

  gallopers: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', 0, 33, 'bare']],
    age: 18, place: 'gallopers', weather: 'rain', cast: ['robin', 'you'], fuse: { ask: 'You’re level', secs: 9, idle: 2, late: 'And then you’re not level any more.' },
    first: { props: [] },
    prelude: ['It’s rained all week, and on the last night of the fair you’re the only customer. Robin, who minds the merry-go-round, looks at you, and at the rain, and starts it up anyway.', 'The organ’s down to its last four pipes, and it’s forgotten how the tune goes. “Go on,” says Robin. “You look like somebody with a memory.”'], play: SOLVE.organ,
    text: (s) => [got(s, 'organ').won ? 'It plays the whole thing through, twice. You’d swear you’ve known that tune all your life, and you couldn’t say where from.' : 'It gets four notes out and gives up. Robin hums the rest.', 'Robin does eleven towns a year, laughs with the whole face, and says Merrow’s the only one with a smell you could get fond of.', '“We pack up at six,” says Robin. When your horse goes up, Robin’s goes down. You’re only level for a second at a time.'],
    choices: [
      { on: 'robin', do: 'Now!', how: 'hold', say: 'Don’t waste it', note: 'Kissed Robin on the merry-go-round', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It takes a few goes to get right, because of the horses. Then it’s a good one. At six the lorries go. There’s a square of yellow grass where the fair was, and a phone number on your arm that you copy into three different places.' },
      { on: 'envelope', do: 'Promise to write', say: '“I’ll write to you,” you say, going past', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: '“You’d better,” says Robin, going down. And Robin writes back, which nobody expected, you least of all. The letters come from car parks and racecourses, and once from a ticket booth with no roof, by the look of it. They’re funny and badly spelled, and you keep them in the flour tin where Theo won’t look.' },
      { on: 'you', do: 'Wait, and shake hands', say: 'Wait until it stops, and shake hands', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: '“That’s decent of you,” says Robin, and shakes your hand, and holds it a second too long. The rain stops about an hour after the lorries go. There’s a square of yellow grass where the fair was. You walk round it rather than across.' },
    ],
  },

  // ───────────────────────────── The fork ─────────────────────────────
  letter: {
    asks: ['theo-teen', 'Should I learn to cook?'],
    props: [['sign', -35, 88]],
    age: 19, place: 'quay', cast: ['theo-teen', 'mum', 'you'], ship: true, train: true,
    text: (s) => [byGift(s, 'There’s a letter from the music college in the city.', 'There’s a letter from a firm of architects in the city.', 'There’s a letter from a newspaper in the city.') + ' It says yes. There’s a train on Thursday.', `There’s the yard. Since Grandad went it’s been you and Ines, and on Monday she painted both your names up without asking.${s.ines < 0 ? ' It’s as near as she’s ever come to saying it’s forgotten.' : ''}`, 'And there’s a ship in, the Halcyon, bound for everywhere and short of a hand.', 'Theo’s fourteen. “I don’t mind which,” he says. “I just want to know if I should learn to cook.”'],
    choices: [
      { on: 'sign', do: 'The yard', say: 'Stay. Your name is on the door.', note: 'Stayed in Merrow', set: (s) => { s.path = 'harbour'; s.ines++; s.theo++; }, next: 'yard', show: { place: 'shed', cast: ['ines-teen', 'you'], sign: true },
        after: 'You write back, and it’s a nice letter, and you post it before you can read it twice. Then you walk down to the yard. Ines doesn’t look up. “You’ve put the S on backwards,” you tell her. “I know,” she says. “I wanted to see if you’d come and fix it.”' },
      { on: 'train', do: 'The city', say: 'Take the train to the city', note: 'Took the train to the city', set: (s) => { s.path = 'city'; }, next: 'thief', show: { place: 'station', cast: ['mum', 'you'], leaving: true },
        after: 'Mum makes sandwiches for about nine people. On the platform she does up your top button, undoes it again, and gets out of the way. The train goes into the tunnel, and when it comes out the other side there’s no sea. You hadn’t known it made a noise until it stopped.' },
      { on: 'ship', do: 'The sea', say: 'Go with the tide', note: 'Went to sea', set: (s) => { s.path = 'sea'; s.brave++; }, next: 'stowaway', show: { place: 'ship', cast: ['you'], leaving: true },
        after: 'You have a bag, Grandad’s jumper, and eleven minutes. Mum runs the whole length of the quay, shouting something you can’t hear. You think it’s “stop”. It takes you a year to work out that it was “socks”.' },
    ],
  },

  // ───────────────────────────── The harbour ─────────────────────────────
  yard: {
    asks: ['ines-adult', 'Say something.'],
    props: [['paper', -34, 88]],
    age: 25, place: 'shed', cast: ['jacket', 'ines-adult', 'you'],
    text: ['Nobody wants wooden boats. People want plastic ones, and they want them by Friday. You and Ines have had soup for tea since January.', 'A man in a very clean jacket would like to put eleven flats here. It’s more money than anyone in your family has ever seen.'],
    choices: [
      { on: 'jacket', do: 'Sell it', say: 'Sell it, and split the money down the middle', note: 'Sold the yard', set: (s) => { s.yard = 'sold'; }, next: 'storm',
        after: 'Half of a lot is still a lot. Ines goes to see the world with hers and sends you a postcard from every place she hates. You buy Mum’s house for Mum. Some evenings you walk past the flats. They’ve called them The Boatyard.' },
      { on: 'boatshed', do: 'Teach people to build', say: 'Keep it, and teach people to build their own', note: 'Turned the yard into a school', set: (s) => { s.yard = 'school'; s.ines += 2; }, next: 'storm',
        after: 'The first class is a dentist, two sisters, and a boy sent by the court. By summer there’s a waiting list. The boats are terrible. They leak, and lean, and people cry when they float. Ines hangs the soup pan on the wall like a trophy.' },
      { on: 'paper', do: 'Borrow on Mum’s house', say: 'Keep it, and borrow against Mum’s house', note: 'Bet Mum’s house on the yard', set: (s) => { s.yard = 'kept'; s.brave++; s.ines++; }, next: 'storm',
        after: 'You sign the paper in the kitchen. Mum makes tea and doesn’t ask what it says. You don’t sleep for three years. Then a magazine comes, then some film people who want forty rowing boats, and one morning you tear the paper up on the same table. “Oh, good,” says Mum. “I’d wondered.” She’d read it upside down.' },
    ],
  },

  storm: {
    asks: ['ines-adult', 'He hasn’t got two hours.'],
    age: 31, place: 'quay', weather: 'storm', dark: true, cast: ['ines-adult', 'you'], fuse: { ask: 'There’s no time', secs: 9, idle: 3, late: 'You stand there a moment too long, and then it’s been decided.' },
    text: (s) => [`Theo has a boat of his own now. It’s the one Grandad finished.${s.yard === 'sold' ? ' Ines is home for a week, complaining about Portugal.' : ''}`, 'The sky goes the colour of slate, and one by one the boats come in. Every boat but his.', 'The lifeboat will be two hours. He hasn’t got two hours. Ines is holding your coat, and you can’t tell whether she’s giving it to you or keeping it.'],
    choices: [
      { on: 'boat', do: 'Go. On your own', say: 'Go out for him. Now. On your own.', note: 'Went out for Theo alone', whole: true, set: (s) => { s.theo += 3; s.brave += 2; }, play: PLAY.alone, done: (s) => { s.early = !got(s, 'alone').won; s.saved = got(s, 'alone').won; }, next: (s) => (s.early ? 'write' : 'robinback'), show: { place: 'boat', weather: 'storm', dark: true, cast: (s) => (s.early ? ['theo-adult'] : ['you', 'theo-adult']), alone: true },
        after: (s) => (s.saved ? ['You find him. He’s holding on to the upturned hull, a mile past the Point, singing to keep awake. You get him over the side and into Grandad’s old jumper.', 'The next wave isn’t a big one. It just comes from the wrong side, and for once in your life you’re looking the right way. You both lean, at the same moment, as if you’d practised it. It goes past like a bus.', 'You row in after dark. When you get to the steps you can’t let go of the oars, either of you, and Ines has to undo your fingers one at a time. “Idiots,” she says, to every finger.'] : ['You find him. People always ask that first. He’s holding on to the upturned hull, a mile past the Point, singing to keep awake. You get him over the side and into Grandad’s old jumper. You give him the oars, because he’s shivering, and rowing will warm him.', 'The wave after that isn’t a big one. It just comes from the wrong side.', 'Theo rows in after dark. He rows the whole way. He thinks you’re behind him in the stern, keeping quiet.']) },
      { on: 'ines-adult', do: 'Take Ines', say: '“Ines,” you say. “Second pair of oars.”', note: 'Went out for Theo with Ines', if: (s) => s.ines >= 1, shut: 'You’d ask Ines to row with you, if you’d been a better friend.', set: (s) => { s.theo += 3; s.ines += 2; s.oars = true; }, play: PLAY.pair, next: 'robinback', show: { place: 'boat', weather: 'storm', dark: true, cast: ['ines-adult', 'theo-adult', 'you'] },
        after: (s) => (got(s, 'pair').won ? ['“Budge up,” says Ines, who has never in her life waited to be asked twice. It takes the pair of you four hours. You find him on the upturned hull, singing to keep awake. On the way in nobody has any breath for talking, so all three of you sing it, whatever it is.', got(s, 'pair').told && got(s, 'pair').score === 0 ? 'You bring that boat home without a scratch on it. Ines loses her hat, and mentions it every year on the anniversary.' : 'Ines never gets the feeling back in two of her fingers. She says they were the two she used least.'] : ['“Budge up,” says Ines, who has never in her life waited to be asked twice. You go over twice. The second time, it’s Theo who finds you, sitting on his upturned hull, singing. “Who’s rescuing who?” he says.', 'The three of you hang on to that hull and sing until the lifeboat comes. Ines never gets the feeling back in two of her fingers. She says they were the two she used least.']) },
      { on: 'light', do: 'Light the lamp', say: 'Break the lock and light the lamp', note: 'Lit the lamp for Theo', if: (s) => s.book || s.truth, shut: 'There’s something about the lighthouse. If only you’d ever been told, or gone up to look.', set: (s) => { s.theo += 3; s.book = true; s.litOnce = true; }, play: PLAY.theo, next: 'robinback', show: { place: 'quay', weather: 'storm', dark: true, beam: true, cast: ['ines-adult', 'theo-adult', 'you'] },
        after: (s) => [`A hundred and twelve steps, in the dark. You don’t count them. The kettle’s still there. ${hasMatch(s) ? 'So are the matches. ' : ''}The lamp takes three goes and most of the skin off your knuckles, and then it catches, and the whole bay jumps out of the dark like a photograph.`, got(s, 'theo').won ? 'Theo says afterwards that he’d stopped rowing. He’d sort of put himself away. Then somebody turned the light on and showed him which way was home.' : 'You keep losing him. Every time the light comes round he’s somewhere else. The boat goes on the rocks under the Point, and Theo doesn’t. He climbs out of the sea with one boot on, and shouts up at you to point that thing somewhere else, he can’t see a thing.'] },
      { on: 'left', do: 'Wait for the lifeboat', say: 'Wait for the lifeboat', note: 'Waited for the lifeboat', set: (s) => { s.theo -= 3; }, next: 'robinback',
        after: 'They find him at midnight, alive. Everyone tells you that you did the right thing, and you did, and Theo is the first to say so. He sells the boat in the spring and moves inland, to a town with a ring road. He rings at Christmas.' },
    ],
  },

  robinback: {
    asks: ['robin-adult', 'Still got the smell.'],
    props: [['spanner', 30, 88]],
    age: 36, place: 'quay', cast: ['robin-adult', 'you'], van: true,
    prelude: ['There’s a van outside the chip shop with half a merry-go-round on it. The person underneath, swearing, has Robin’s boots.', 'A hand comes out. “Pass us that cog,” says a voice. “No. The other one.”'], play: SOLVE.cogs,
    text: (s) => [got(s, 'cogs').won ? 'It goes round. It even goes the right way round. Robin comes out from under the van, covered in oil, to see who did that.' : 'It goes round backwards, and then it doesn’t go round. Robin comes out from under the van, covered in oil, to see who’s helping.',
      s.robin === 2 ? '“You never rang,” says Robin. “I rang and rang,” you say. “It was a chip shop in Hull.” You both look at your arm, as if it might still be there. It had been a seven. You’d written a one.' : s.robin === 1 ? 'You’d know the spelling mistakes on the side of that van anywhere. “You stopped writing,” says Robin. “You stopped having an address,” you say. You both start laughing at the same time.' : '“You shook my hand,” says Robin, from under the van. “Nobody does that. I’ve thought about it for eighteen years.”',
      'The axle’s another matter. The axle needs a week.'],
    choices: [
      { on: 'robin-adult', do: 'Stay two weeks', say: '“Take two weeks,” you say', note: 'Asked Robin to stay', set: (s) => { s.partner = 'robin'; s.how = 'axle'; s.juno = 'daughter'; }, next: 'theoasks', show: { carousel: true, cast: ['robin-adult', 'you', 'juno-small'] },
        after: ['Robin takes forty-one years.', 'The merry-go-round goes up on the quay and never comes down. Children ride it free on Sundays. In the second winter there’s a girl called Juno, who arrives on a night with all the lights on, and shouts exactly as loudly as you did.'] },
      { on: 'spanner', do: 'Fix the axle', say: 'Fix the axle by Tuesday', note: 'Fixed Robin’s axle', set: (s) => { s.juno = 'latch'; }, next: 'theoasks', show: { cast: ['juno-small', 'you'], van: false },
        after: ['You do a good job of it. It’s the best axle you’ve ever done. Robin drives off on Tuesday with a hand out of the window, and the hand stays up until the bend.', 'The next spring a girl of nine climbs in through your workshop window and is found sanding something that isn’t hers. Her name is Juno. Nobody seems to be looking for her, so you show her which way the grain goes.'] },
      { on: 'van', do: 'Climb in', say: 'Ask if there’s room in the van', note: 'Left with Robin and a merry-go-round', set: (s) => { s.partner = 'robin'; s.how = 'lift'; s.van = true; s.juno = 'daughter'; s.brave++; }, next: 'theoasks', show: { place: 'field', van: true, carousel: true, cast: ['robin-adult', 'you', 'juno-small'] },
        after: ['You leave a note for Ines, a note for Theo, and a casserole. After that it’s eleven towns a year.', 'Juno is born in a lay-by in a hailstorm, and believes until she’s five that all houses move. You get postcards from Merrow. It’s always the same one, because the shop only stocks the one.'] },
    ],
  },

  // ───────────────────────────── The city ─────────────────────────────
  credit: {
    asks: ['robin-adult', 'They want a name.'],
    age: 24, place: 'flat', cast: ['robin-adult', 'you'],
    prelude: (s) => ['Robin turned up with one bag and a cough, and has been on your sofa ever since.', byGift(s, 'A song comes to you on the night bus, nearly all in one go.', 'A library comes to you on the night bus, nearly all in one go.', 'A book comes to you on the night bus, nearly all in one go, about a harbour and a light.') + ' The only paper you’ve got is nine old bus tickets, and by the time you’re home they’ve all been in the same pocket.'], play: (s) => ({ ...SOLVE.tickets, gift: s.gift }),
    text: (s) => [got(s, 'tickets').won ? 'And there it is, all of it, on the kitchen table.' : 'You give up and go to bed. In the morning they’re in order on the kitchen table. Robin’s done it, and washed up as well.',
      byGift(s, 'The one in the middle is in Robin’s writing. It’s the best bit. Robin hummed it over the washing-up last week, and wrote it down so that you’d have it. A record company wants the lot.', 'The one in the middle is in Robin’s writing. It’s a big round window, and it’s the best bit. Robin drew it over the washing-up last week, so that you’d have it. The council wants to build the lot.', 'The one in the middle is in Robin’s writing. It’s the best bit. Robin said it over the washing-up last week, and wrote it down so that you’d have it. A publisher wants the lot.'),
      'They’d like to know whose name goes on it.'],
    choices: [
      { on: 'you', do: 'Mine', say: '“Mine,” you say', note: 'Put your own name on it', set: (s) => { s.fame = 2; s.robin = -2; s.stole = true; }, next: 'curtain',
        after: (s) => `It’s a small lie, and it goes a long way. ${byGift(s, 'It’s on the radio by June.', 'It’s in the magazines by June.', 'It’s in the shop windows by June.')} Robin hears you tell a man with a microphone, “I just wrote it down, on a bus,” and starts looking for a flat. Nobody slams anything. You find the spare key on the mat.` },
      { on: 'desk', do: 'Both of us', say: '“Both of us,” you say', note: 'Shared it with Robin', set: (s) => { s.fame = 1; s.partner = 'robin'; s.how = 'sofa'; s.robin = 3; }, next: 'curtain',
        after: 'Robin reads the contract four times, then goes and stands in the yard for a bit. It does all right for you both. Nobody stops you in the street. There’s a better kettle and a second room. On Sunday mornings you work at opposite ends of the same table, and the pencil goes back and forth until neither of you could say who had it first.' },
      { on: 'robin-adult', do: 'Robin’s', say: '“Put Robin’s,” you say', note: 'Gave it all to Robin', set: (s) => { s.fame = 0; s.gave = true; s.robin = 2; }, next: 'curtain',
        after: (s) => ['Robin goes all over the world with it, and rings you from hotel bathrooms. “They keep asking how I thought of it.” “What do you tell them?” “That I had help.” Nobody ever asks who.', byGift(s, 'One evening the person in front of you in the shop is humming it, and you have to go and look at some yoghurt.', 'One evening you go and stand in it. A small boy is lying on the floor under the round window, just lying in the light. You have to go and look at the atlases.', 'One evening the person next to you on the bus is reading it, and she’s got to your line, and she stops and looks out of the window. You miss your stop.')] },
    ],
  },

  thief: {
    age: 21, place: 'street', weather: 'rain', bike: true, cast: ['you'],
    text: (s) => ['It’s Friday, it’s raining, and a boy on a bicycle has just taken your bag off your shoulder.', byGift(s, 'It’s got two years of songs in it. There isn’t another copy. It’s also got half a pie.', 'It’s got two years of drawings in it. There isn’t another copy. It’s also got half a pie.', 'It’s got two years of notebooks in it. There isn’t another copy. It’s also got half a pie.'), 'He looks back at you once. He’s not even going very fast. It’s a terrible bicycle.'],
    choices: [
      { on: 'bike', do: 'Run!', say: 'Run', note: 'Chased a thief across the city', set: (s) => { s.brave++; }, play: PLAY.thief, next: 'credit', show: { bike: false, cast: ['you', 'juno-small'] },
        after: (s) => (got(s, 'thief').won ? ['You get him by the canal, when his chain comes off. He’s about twelve. Neither of you can speak for a while, so you both just lean on the railings.', '“It’s only paper,” he says, holding out the bag. He’s eaten the pie. You find you’ve got enough for another one, and you get two.'] : ['You lose him by the canal, with a stitch, and one shoe full of puddle. You walk home the long way. You don’t sleep.', 'In the morning the bag’s on your doorstep. The pie’s gone. Everything else is there, and on the top page, in pencil, in very bad handwriting, somebody has put: “The third one is the best.”']) },
      { on: 'you', do: 'Shout', say: 'Shout something clever', note: 'Shouted at a thief', set: () => {}, next: 'credit',
        after: 'What comes out is “That’s my pie!” He stops. He actually stops. He looks in the bag, takes out the pie, thinks about it, and puts it back. Then he hangs the whole thing on somebody’s gate and rides off, shaking his head, like a man who’s been given too much change.' },
      { on: 'left', do: 'Let him go', say: 'Let him go, and start again', note: 'Started again from nothing', set: () => {}, next: 'credit',
        after: 'You go home and sit down and do it all again, from memory. Most of it won’t come. What does come turns out to be the good bits. You think about that boy quite often, and hope the rest was some use to him, if only to stand on.' },
    ],
  },

  curtain: {
    age: 30, place: 'hall', cast: ['you'], fuse: { ask: 'The curtain’s going up', secs: 9, idle: 2, late: 'You’re still holding the phone when the light hits you.' },
    text: (s) => [byGift(s, 'There are two thousand people on the other side of a curtain, and they’ve all come to hear you.', 'There are two hundred people on the other side of a curtain, a mayor among them, all come to see a building you drew from nothing.', 'There are two hundred people on the other side of a curtain, and in one of their pockets is an envelope with your name in it.'), 'The phone in the corridor is for you. “Mum’s had a fall,” says Theo. “She’s all right. But she’s asking what time your train gets in, and I said, what train?”'],
    choices: [
      { on: 'right', do: 'Run for the train', say: 'Go now. There’s a last train.', note: (s) => (got(s, 'train').won ? 'Caught the last train home to Mum' : 'Got home to Mum on a milk lorry'), set: (s) => { s.mum += 2; s.theo++; s.fame = Math.max(0, s.fame - 1); }, play: PLAY.train, stand: { place: 'station', cast: ['you'], dark: true }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { place: 'station', cast: ['you'], dark: true },
        after: (s) => (got(s, 'train').won ? 'The curtain goes up without you. Somebody else does it, and does it well. You fall in through the last door with one arm still outside. Mum is in bed with her arm in a sling, livid. “I told him not to ring.” Then she moves over to make room. You get eleven more days, and she beats you at cards on ten of them.' : ['You miss it by the length of the guard’s flag. You stand there. Then you walk out to the ring road in your good shoes and hold your thumb out until a milk lorry stops.', 'You’re home by six, smelling of yoghurt. Mum is in bed with her arm in a sling, livid. “I told him not to ring,” she says, and moves over to make room. “What’s that smell?” You get ten more days, and she beats you at cards on nine of them.']) },
      { on: 'phone', do: 'Let her listen', say: 'Ask Theo to hold the phone where she can hear', note: 'Let Mum listen down the phone', set: (s) => { s.mum += 2; s.theo++; }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { curtain: 'open' },
        after: (s) => ['Somebody finds a long enough wire. You do the whole thing for a roomful of strangers and one more. When it’s over there’s clapping, and underneath it, very small, from a long way off, somebody saying, “That’s mine, that is.”', 'You go home on Thursday. She has until the spring, and you’re there for most of it.'] },
      { on: 'curtain', do: 'Go on stage', say: 'Go on, and catch the first train in the morning', note: 'Went on stage, and caught the morning train', set: (s) => { s.fame++; s.late = true; }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { curtain: 'open' },
        after: 'You’re good. You’re the best you’ve ever been. The first train gets in just after eight, and Theo is on the platform, and you know from the way he’s standing.' },
    ],
  },

  offer: {
    asks: ['robin-adult', 'It’s up to you.'],
    props: [['suitcase', -28, 88], ['cot', 38, 89]],
    age: 37, place: 'flat', cast: ['robin-adult', 'you'],
    text: (s) => ['You and Robin have talked about a baby for so long that you’ve already named her, educated her, and fallen out with her.', `The week you find out she’s really coming, they offer you the big one. ${byGift(s, 'A whole year of concerts, in cities you’ve only seen on teapots.', 'A year on the other side of the world, putting up the biggest thing you’ve ever drawn.', 'A year of foreign trains, with a photographer, writing whatever you like.')}`, '“It’s up to you,” says Robin, in the voice that means it isn’t.'],
    choices: [
      { on: 'robin-adult', do: 'Stay', say: 'Turn it down and stay for the first year', note: 'Stayed home for Juno’s first year', set: (s) => { s.juno = 'daughter'; s.duck = true; }, next: 'theoasks', show: { cast: ['robin-adult', 'you', 'juno-small'] },
        after: 'The big one goes to somebody else, who is very good at it and has the ulcer to prove it. Juno says her first word to you at four in the morning. It’s “duck”. You’ve won prizes, and none of them was duck.' },
      { on: 'suitcase', do: 'Go, and write home', say: 'Go, and write home every day', note: 'Went away and wrote every day', set: (s) => { s.juno = 'daughter'; s.fame++; s.away = true; }, next: 'theoasks', show: { cast: ['robin-adult', 'juno-small', 'you'] },
        after: 'You do write every day. You come home with presents that are all the wrong size. A small girl comes to the door, holds it open politely, and shouts over her shoulder, “Robin, there’s someone here.”' },
      { on: 'cot', do: 'Take the baby too', say: 'Take the baby with you', note: 'Took Juno round the world', set: (s) => { s.juno = 'daughter'; s.brave++; s.duck = true; }, next: 'theoasks', show: { place: 'station', cast: ['robin-adult', 'you', 'juno-small'], leaving: true },
        after: 'It’s madness. She cuts her first tooth in an airport and takes her first steps down the aisle of a night train, with nine strangers holding out their arms. You do the job badly, and you don’t regret one minute of it. Robin has a photograph of you asleep in a lift.' },
    ],
  },

  stairs: {
    asks: ['juno-small', 'Hello.'],
    props: [['telephone', -34, 88]],
    age: 37, place: 'flat', cast: ['juno-small', 'you'], night: true,
    text: (s) => ['There’s a girl on the stairs. She’s about nine, and there’s always shouting from the flat above.', `She’s called Juno. She tells you this the way you’d show someone a ticket. ${byGift(s, 'She says she can hear you playing through the floor, and that you always go wrong at the same bit.', 'She says she’s seen your drawings in the bin, and that some of them are better than the ones you keep.', 'She says she can hear you typing through the floor, and that you should do longer ones.')}`, 'Upstairs, something breaks. Juno looks at your door, and then very hard at nothing.'],
    choices: [
      { on: 'juno-small', do: 'Leave the door open', say: 'Leave the door open', note: 'Left the door open for Juno', set: (s) => { s.juno = 'mine'; }, next: 'theoasks',
        after: 'First she stays for ten minutes. Then for tea. She never says what the shouting’s about and you never ask, you just buy more fish fingers. After a year she has a drawer. After three there’s a form, with a space for what you are to her, and she fills it in herself. She writes “mine”.' },
      { on: 'telephone', do: 'Ring somebody', say: 'Ring somebody whose job it is', note: 'Rang for help for Juno', set: (s) => { s.juno = 'rang'; }, next: 'theoasks', show: { cast: ['you'] },
        after: 'They come on a Tuesday, two kind women with lanyards. Juno looks back at your window from the car. It was the right thing to do. You look it up later, and it says so. For years you read the names at the bottom of things, in case.' },
      { on: 'desk', do: 'Get back to work', say: 'Shut the door and carry on working', note: 'Shut the door', set: (s) => { s.juno = 'upstairs'; s.fame++; }, next: 'theoasks', show: { cast: ['you'] },
        after: (s) => `It’s going rather well, what you’re working on. In the spring the flat upstairs is empty. There’s a folded paper outside your door. ${byGift(s, '“I could hear you practising,” it says. “It helped.”', '“You threw this one away,” it says, round one of your own drawings. “It helped.”', '“I could hear you typing,” it says. “It helped.”')}` },
    ],
  },

  // ───────────────────────────── The sea ─────────────────────────────
  stowaway: {
    asks: ['juno-small', 'Don’t.'],
    age: 23, place: 'ship', cast: ['juno-small', 'you'], tarp: true,
    text: ['Three days out, you move a tarpaulin and it says, “Don’t.”', '“Juno,” she says, when you ask, like a password. She’s about nine. She has eaten half a box of limes and looks as if she regrets it.', 'The captain has one rule about stowaways. They go off at the next port. The next port is not a good one.'],
    choices: [
      { on: 'tarp', do: 'Hide her', say: 'Hide her until the port after', note: 'Hid Juno on the ship', set: (s) => { s.juno = 'limes'; s.brave++; }, next: 'wedding',
        after: 'Nineteen days. She learns the whole ship by its noises. You eat half of everything. On the twentieth day, in a port with trees, she goes down the gangway holding your sleeve, and an aunt the size of a wardrobe picks her straight up off the ground. “Write to me,” Juno orders you, upside down. You do.' },
      { on: 'juno-small', do: 'Speak up for her', say: 'Take her to the captain and speak up for her', note: 'Spoke up for Juno', set: (s) => { s.juno = 'limes'; s.spoke = true; }, next: 'wedding',
        after: '“She’s got no papers,” says the captain. “Nor had I,” you say, which isn’t true. “Nor had I,” says the cook, which is. One after another the whole watch says it. The captain looks at the ceiling for a long while. “Can she peel potatoes?” he says. She can’t. She learns.' },
      { on: 'funnel', do: 'Tell the captain', say: 'Tell the captain. It’s his ship.', note: 'Gave Juno up to the captain', set: (s) => { s.juno = 'lost'; }, next: 'wedding', show: { cast: ['you'] },
        after: 'She walks down the gangway on her own. She doesn’t cry, or call you anything. She just looks at your face, carefully, the way you’d learn a map. You see her for years, in every port, at the edge of things. It’s never her.' },
    ],
  },

  wedding: {
    props: [['money', -6, 88], ['envelope', 28, 88]],
    age: 29, place: 'port', cast: ['you'],
    text: ['“Mum’s not so good,” writes Theo. “She says not to tell you. Also I’m getting married on the 14th, and I’ve got nobody to stand next to me, and I’m not asking anybody else. No pressure. That’s a lie. T.”', 'It’s the 9th. You could do it in four days, if you paid with everything you’ve got.'],
    choices: [
      { on: 'boats', do: 'Go home. Now', say: 'Pay with everything you’ve got', note: (s) => (got(s, 'course').won ? 'Got home for Theo’s wedding' : 'Got home late for Theo’s wedding'), set: (s) => { s.theo += 3; s.mum += 2; }, play: SOLVE.course, next: 'gale', show: { place: 'quay', cast: ['theo-adult', 'you', 'mum-old'], bunting: true },
        after: (s) => [got(s, 'course').won ? 'Boats, a lorry full of onions, and a bus. You walk into the church during the wrong hymn with salt on your boots. Theo turns round. He doesn’t say anything. He just points next to him, where he’s left a gap. He’d left it all along.' : 'You walk up the hill with salt on your boots, too late, past the last of the confetti. Theo’s on the step in his good suit. He’s had it on ever since. “Right,” he says, and shouts into the house, and they get married all over again, in the kitchen, with you standing next to him.', 'Afterwards Mum dances with you in the kitchen, for one song, holding on to the worktop. It’s the last time. You both know, so you both complain about the song.'] },
      { on: 'money', do: 'Send money', say: 'Send the money instead', note: 'Sent money to the wedding', set: (s) => { s.gap = true; }, next: 'gale',
        after: 'It’s a lot of money, and it does a lot of good. The doctor is the best there is, and Mum gets two more years. There’s a photograph of the wedding. Everyone’s squashed up on the left, laughing, and on the right there’s a gap about as wide as you.' },
      { on: 'envelope', do: 'Write and explain', say: 'Write back and explain', note: 'Missed the wedding', set: (s) => { s.theo -= 3; s.gap = true; s.late = true; }, next: 'gale',
        after: 'You’re good at letters by now. You explain about contracts, and tides, and how next year will be easier. It’s three pages. Theo’s answer finds you in the spring. “Fair enough,” it says. The envelope has a black edge.' },
    ],
  },

  gale: {
    props: [['wheel', 14, 88]],
    age: 33, place: 'ship', weather: 'storm', dark: true, cast: ['you'],
    text: ['The captain’s broken his arm. The mate’s being sick into a bucket, with great dignity. The Halcyon is going up waves the way you’d go up stairs, and falling off the top.', 'There’s a hole in the weather, about a mile wide, with stars in it. It’s closing.', '“Who’s steering?” somebody shouts. You look round to see. Everybody’s looking at you.'],
    fuse: { ask: '“Who’s steering?”', secs: 9, idle: 1, late: 'By the time you’ve opened your mouth, the hole’s got smaller.' },
    choices: [
      { on: 'wheel', do: 'Take the wheel', say: 'Take the wheel and go for the gap', note: (s) => (got(s, 'gale').won ? 'Steered the Halcyon through the gap' : 'Very nearly steered the Halcyon through the gap'), set: (s) => { s.brave++; }, play: PLAY.gale, next: 'halcyon', show: { weather: 'clear', dark: false, lamps: true },
        after: (s) => (got(s, 'gale').won ? ['You come out of the other side into flat calm and starlight, so suddenly that the cook falls over. Nobody cheers. They all just stand there, touching things.', 'The captain looks at the wheel, and at your hands, which won’t come off it. “Leave them there a bit,” he says. “It suits you.”'] : ['You very nearly do it. The last one comes over the front like a house. It takes the mast, the chickens, and the captain’s piano, and then, quite gently, it puts you down on the other side.', 'Everybody’s there. You count them, and then you count them again. You’ll be counting people for the rest of your life.']) },
      { on: 'left', do: 'Turn and run', say: 'Turn her round and run', note: 'Ran before the storm', set: () => {}, next: 'halcyon', show: { weather: 'rain', dark: false },
        after: 'It costs you nine days and a cargo of pianos. You put them over the side yourselves, one at a time, and every one of them plays something on the way in. The owners are furious. Everybody’s mother gets a letter saying they’re well.' },
      { on: 'funnel', do: 'Fetch the captain', say: 'Fetch the captain, broken arm and all', note: 'Steered with the captain’s good arm', set: () => {}, next: 'halcyon', show: { weather: 'clear', dark: false, lamps: true },
        after: 'He takes one side of the wheel and you take the other. He never says left or right, he just leans, and after an hour or so you find you’re leaning first. It’s morning before either of you notices that he let go some time ago, and has been drinking tea.' },
    ],
  },

  halcyon: {
    asks: ['robin-adult', 'I ran out of towns.'],
    age: 37, place: 'port', cast: ['robin-adult', 'you'], bar: true,
    text: (s) => ['They offer you the Halcyon. Captain, at thirty-seven. You love that ship the way you’d love a bad dog.', `There’s also an island, and a bar with blue shutters, and Robin runs it. Yes, that Robin. ${s.robin === 2 ? '“You never rang.” “I rang and rang,” you say. “It was a chip shop in Hull.” It had been a seven. You’d written a one.' : s.robin === 1 ? '“I’ve still got your letters. They’re holding up the fridge.”' : '“You shook my hand once. I’ve thought about it for years.”'}`, 'There’s a room over the bar with nobody in it.'],
    choices: [
      { on: 'boats', do: 'Take the ship', say: 'Take the ship', note: 'Became captain of the Halcyon', set: (s) => { s.sea = 'captain'; }, next: 'theoasks', show: { place: 'ship', cast: ['you'], bar: false, lamps: true },
        after: 'You’re good at it. You get known for it, up and down two oceans: the captain who’s never lost anyone, who lights every lamp on the ship at dusk and can’t say why. You see more sunrises than anybody you’ll ever meet. You get into the habit of saying good morning to them out loud.' },
      { on: 'bar', do: 'Take the room', say: 'Take the room', note: 'Took the room over Robin’s bar', set: (s) => { s.sea = 'island'; s.partner = 'robin'; s.how = 'room'; }, next: 'theoasks', show: { barlamp: true },
        after: 'You’re a terrible barman. People come from three islands away to watch you pour. Robin hangs a lamp outside at night for the fishing boats, and when the wind blows it out, one of you gets up. You never agree whose turn it is. Later on you’ll wonder if that wasn’t the happiest thing you ever did, getting out of that bed.' },
      { on: 'right', do: 'Go home', say: 'Take neither. Go home.', note: 'Went home to Merrow', set: (s) => { s.sea = 'home'; s.theo += 2; s.ines += 2; }, next: 'theoasks', show: { place: 'quay', cast: ['theo-adult', 'you'], bar: false },
        after: 'The bus from the station is the same bus. Theo is at the stop, holding up a cardboard sign with your name on it, as though there might be a crowd. Ines hands you a broom and shows you where the yard needs sweeping. “We’ve kept your place,” she says. “It’s a mess.”' },
    ],
  },

  // ───────────────────────────── Afternoon ─────────────────────────────
  theoasks: {
    asks: ['theo-old', 'I’ve done something stupid.'],
    props: [['umbrella', 28, 88]],
    age: 47, place: (s) => (s.van ? 'field' : s.path === 'city' ? 'flat' : s.sea === 'captain' ? 'ship' : s.sea === 'island' ? 'port' : 'quay'), weather: 'rain', cast: ['theo-old', 'you'], bar: (s) => s.sea === 'island', van: (s) => s.van,
    text: (s) => [s.theo <= -2 ? 'You haven’t seen your brother for years. So when he’s standing there in the rain, with no hat, you know.' : s.path === 'harbour' && !s.van ? 'It’s the first winter without Mum. She went in her own bed, having told everybody where everything was. Now Theo’s at the door in the rain, with no hat.' : 'Theo has come a very long way to stand in the rain in front of you, with no hat.',
      '“I’ve done something stupid,” he says. It is stupid. He borrowed from the lifeboat fund, only for a month, and now the lifeboat needs an engine.', 'He needs it by Friday. It’s roughly everything you have.'],
    choices: [
      { on: 'theo-old', do: 'Give it to him', say: 'Give it to him before he has to ask twice', note: 'Gave Theo everything you had', set: (s) => { s.theo += 3; s.debt = 'gave'; }, next: 'juno',
        after: (s) => `You write it down as a loan, so that he can look at you. He pays it back at forty pounds a month for twenty-three years, always on the first, ${s.path === 'harbour' && !s.van || s.sea === 'home' ? 'in an envelope, by hand. When it’s all paid off he keeps coming round. He says his feet are used to it.' : 'in an envelope, with a letter. When it’s all paid off the letters keep coming. He says his hand is used to it.'}` },
      { on: 'umbrella', do: 'Go with him', say: 'Go with him, and tell them the truth', note: 'Stood beside Theo in the lifeboat hall', set: (s) => { s.theo += 2; s.debt = 'stood'; }, next: 'juno', show: { place: 'quay', weather: 'clear', cast: ['theo-old', 'you', 'crowd'], bar: false, van: false },
        after: (s) => [`You stand next to him in the lifeboat hall, in front of thirty people who’ve known you both since the harbour master’s ${byTurn(s, 'trouble', 'window', 'boat', 'lobsters')}. He says it himself, in ${s.window === 'stood' ? 'that same voice, the one you could post under a door' : 'a voice you could post under a door'}.`, 'There’s a long quiet. Then somebody at the back says, “Well, he’d better learn to drive it, then.” He’s coxswain for nineteen years. He pulls forty-four people out of that water.'] },
      { on: 'you', do: 'Say no', say: 'Say no', note: 'Said no to Theo', set: (s) => { s.theo -= 4; s.debt = 'no'; }, next: 'juno',
        after: '“No, fair enough,” he says. He says it quite kindly. He does eight months. When you ring, his wife says he’s out. He’s out a lot.' },
    ],
  },

  // Juno turns up in every life. What she is to you depends on what you did.
  juno: { age: 56, route: (s) => (s.juno === 'daughter' ? 'junoGoes' : s.juno === 'mine' || s.juno === 'latch' ? 'junoKeys' : s.juno === 'limes' ? 'junoShips' : 'junoFinds') },

  junoGoes: {
    asks: ['juno-grown', 'Only if you don’t mind.'],
    props: [['envelope', -28, 88], ['suitcase', 27, 88]],
    age: 56, place: (s) => (s.path === 'city' ? 'flat' : s.van ? 'field' : 'quay'), van: (s) => s.van, carousel: (s) => s.partner && s.path === 'harbour', cast: ['juno-grown', 'you'],
    text: ['Juno has a letter. She’s had it for nine days, and she’s been leaving it in places where you’ll find it.', 'She’s eighteen. She has Robin’s laugh, and your way of standing in a doorway as though it had been built round you. The letter is from a long way off, and it says yes.', '“It’s only if you don’t mind,” she says.'],
    choices: [
      { on: 'juno-grown', do: 'Do up her button', say: 'Do up her top button, and let her go', note: 'Let Juno go', set: (s) => { s.gone = 'let'; }, play: PLAY.lunch, stand: { place: 'station', cast: ['juno-grown', 'you'], van: false, carousel: false }, next: 'sale', show: { place: 'station', cast: ['juno-grown', 'you'], leaving: true, van: false, carousel: false },
        after: (s) => (!got(s, 'lunch').told ? 'You do up her top button, undo it again, and get out of the way.' : got(s, 'lunch').won ? 'You run the whole length of the platform, at fifty-six, in the wrong shoes, and get them in through the window with about a foot to spare. She’s laughing so much that she can’t say goodbye, which is a good way to do it.' : 'You run the whole length of the platform and you don’t make it. So you sit on the bench at the end and eat them yourself. They’re very good. There were enough for nine.') + ' You get home and lay the table for three, and then you just stand there. She rings on Sunday. She rings every Sunday. She tells you things down that phone that she’d never have told you across a table.' },
      { on: 'envelope', do: 'Ask her to stay', say: 'Tell her the truth: you’d rather she stayed', note: 'Asked Juno to stay', set: (s) => { s.gone = 'stayed'; }, next: 'sale',
        after: 'She looks at you for a long time. “All right,” she says, and puts the letter in a drawer, and it’s never mentioned again. She’s cheerful. She’s kind to you. Some nights you hear her walking up and down, up and down, about the length of a railway platform.' },
      { on: 'suitcase', do: 'Go with her', say: 'Offer to go with her, just until she’s settled', note: 'Went along to settle Juno in', set: (s) => { s.gone = 'settled'; }, next: 'sale', show: { place: 'station', cast: ['juno-grown', 'you'], leaving: false, van: false, carousel: false },
        after: 'You last four days. You buy her a saucepan and a mop, and introduce yourself to all her neighbours. On the fifth morning she walks you to the station and does up your top button. “Go home,” she says. “I’ve got this.” She has, too. It’s annoying.' },
    ],
  },

  junoKeys: {
    asks: ['juno-grown', 'I want to change it.'],
    props: [['key', -30, 88]],
    age: 56, place: (s) => (s.path === 'city' ? 'flat' : 'shed'), cast: ['juno-grown', 'you'],
    text: (s) => ['“I want to change it,” says Juno. She means everything.', s.path === 'city' ? 'She’s twenty-eight, and she’s better than you, and you’re the only two people who know. She wants the room with the good light. She wants to throw out the chair. She has, God help you, a plan.' : 'She’s twenty-eight, and she’s better than you, and you’re the only two people who know. She wants a new roof, and new machines, and music on. She has, God help you, a plan.', 'You’ve been doing it your way for a very long time.'],
    choices: [
      { on: 'key', do: 'Give her the keys', say: 'Hand her the keys', note: 'Gave Juno the keys', set: (s) => { s.gone = 'let'; }, next: 'sale',
        after: 'You last about an hour before you go back to see if she needs a hand. She doesn’t. She’s moved your mug. It’s in a much better place. You stand there with the mug, thinking of all the years you walked round that table.' },
      { on: 'you', do: 'Not yet', say: '“Not while I’m still standing here”', note: 'Wouldn’t let Juno change it', set: (s) => { s.gone = 'stayed'; }, next: 'sale',
        after: 'She nods. She says it’s your place. A month later she takes a job up the coast, and does it all there: the roof, the music, everything. People drive for miles. You go once and stand across the road. You can hear it from there.' },
      { on: 'juno-grown', do: 'Do it together', say: 'Do it together and argue every day', note: 'Went halves with Juno', set: (s) => { s.gone = 'settled'; }, next: 'sale',
        after: 'You argue about the roof, the music, the chair, the colour white, and whether soup is a meal. Customers come in just to listen. In the first year you do the best work of your life, and it takes both of you a week to admit it.' },
    ],
  },

  junoShips: {
    asks: ['juno-grown', 'You’re not too old.'],
    age: 56, place: (s) => (s.sea === 'home' ? 'quay' : s.sea === 'island' ? 'port' : 'ship'), bar: (s) => s.sea === 'island', cast: ['juno-grown', 'you'],
    text: ['Juno is forty-two and has three ships of her own. She hugs you hard enough to lift you, and puts a lime in your pocket.', 'She’s bought a fourth, for children who’ve got nowhere to go. What she hasn’t got is somebody who’d know what to do if a tarpaulin spoke.', '“You’re not too old,” she says. “I checked with nobody.”'],
    choices: [
      { on: 'juno-grown', do: 'Say yes', say: 'Say yes', note: 'Sailed with Juno’s children', set: (s) => { s.gone = 'let'; s.kids = true; }, next: 'sale', show: { place: 'ship', cast: ['juno-grown', 'you', 'kids'], bar: false },
        after: 'You’re seasick for the first time in your life, from laughing. In seven years there are a hundred and sixty of them. They steal your hat in relays. You learn to move every tarpaulin slowly, and to say “morning” before you look.' },
      { on: 'you', do: 'Have a rest', say: 'Say you’ve earned a rest', note: 'Chose a quiet life', set: (s) => { s.gone = 'settled'; }, next: 'sale',
        after: '“You have,” says Juno, and she means it. She sends you a photograph every Christmas: more children, the same hammocks. They’ve named one of the lifeboats after you. It’s the smallest one, and it leaks. You’ve never been so proud of anything.' },
    ],
  },

  junoFinds: {
    asks: ['juno-grown', 'You won’t remember me.'],
    age: 56, place: (s) => (s.path === 'city' ? 'station' : 'port'), cast: ['juno-grown', 'you'],
    text: (s) => [`There’s a woman ${s.path === 'city' ? 'on the platform' : 'at the bottom of the gangway'}. ${s.path === 'city' ? 'She’s about thirty' : 'She’s about forty'}, in a good coat. She says your name.`, '“You won’t remember me,” she says, and you remember her so hard that you have to hold on to something.', s.juno === 'lost' ? 'Half a box of limes. A tarpaulin. A girl on a gangway, learning your face.' : s.juno === 'rang' ? 'A blue car. A small white face at the back window, looking up.' : 'The stairs. Something breaking overhead. Your own hand, closing the door.'],
    choices: [
      { on: 'juno-grown', do: 'Say sorry', say: '“I’m sorry,” you say, and nothing else', note: 'Said sorry to Juno', set: (s) => { s.forgiven = true; }, next: 'sale',
        after: (s) => `She nods for quite a while. “I’ve had a good life,” she says. “I came to tell you that. I thought you might be carrying it about.” You had been. You put it down, there on the ground between you, and it turns out to weigh nearly nothing. She writes now and then. She signs off “${s.juno === 'lost' ? 'the girl from the limes' : 'the girl from upstairs'}”.` },
      { on: 'you', do: 'Explain', say: 'Explain why you did it', note: 'Explained yourself to Juno', set: () => {}, next: 'sale',
        after: 'It takes some time. She listens right to the end, very politely, with her head on one side. “I know all that,” she says. “I just wanted to find out if you did.” Then she looks at her watch, and shakes your hand, and is gone before you’ve thought of the thing you should have said. It was only two words.' },
      { on: 'left', do: 'Say you don’t', say: '“Sorry, no,” you say. “I don’t.”', note: 'Pretended not to know Juno', set: (s) => { s.denied = true; }, next: 'sale',
        after: 'She looks at you the way you’d look at a house you used to live in. “My mistake,” she says. You watch her all the way to the corner. She doesn’t turn round. You’d have known that walk anywhere.' },
    ],
  },

  sale: {
    asks: ['ines-old', 'Well?'],
    age: 64, place: 'point', cast: ['jacket', 'ines-old', 'you'],
    text: (s) => [(s.path === 'harbour' && !s.van) || s.sea === 'home' ? 'There’s a notice on the lighthouse door. The council is selling it.' : 'Ines sends you a cutting from the paper. The council is selling the lighthouse. She’s written one word on it: “Well?”', 'The buyer is a man in a very clean jacket. There are going to be fourteen luxury pods, and a restaurant where the lamp is. There’s a meeting on Thursday.', s.litOnce ? 'You look at your knuckles. You’ve still got the scars.' : s.truth || s.book ? 'You think of a warm kettle, and a chair.' : 'You were born under that light. You’ve told people so all your life, and you’ve never once been up there.'],
    choices: [
      { on: 'forsale', do: 'Fight it', say: 'Stand up at the meeting', note: 'Saved the lighthouse', set: (s) => { s.lamp = 'kept'; s.ines++; }, next: 'evening', later: SOLVE.mirrors, there: { place: 'lamp', cast: ['you'] },
        lead: 'Somebody’s been up here moving furniture, and they’ve knocked all the mirrors. You’ve got a duster, and there’s about an hour of sun left.',
        found: (s) => (got(s, 'mirrors').won ? ['The last of the sun goes in at one side, comes out at the other, and lands on the terrace, right across the bay. Somebody’s cat looks up.', 'It isn’t lit. But it would be, if anybody ever needed it.'] : ['You manage to light up your own left shoe. It’ll keep. Nobody’s asked anything of it in years.', 'You put the kettle on instead. It still works. You don’t like to think about how old the water is.']),
        after: (s) => [`You’re no good at speeches. You just tell them about the night you were born: three boats, one light, and nobody who’d been asked. ${s.truth && isEdda(s) ? 'You tell them her name. ' : ''}It’s very quiet. Then Ines says, from the back, “I was there. I was two months old. It was extremely bright.”`, `You win by four votes. They give you the key, because nobody else wants it.${(s.path === 'harbour' && !s.van) || s.sea === 'home' ? '' : ' You’d only come for the day. You never quite get round to leaving.'}`, s.book ? 'You climb up that evening. The last page is still the last page.' : `You climb up that evening, for the first time in your life. A hundred and twelve steps. There’s a chair, a kettle, and a book, and the last page has your birthday on it. ${bookLine(s)}`] },
      { on: 'light', do: 'Buy the lamp', say: 'Buy the lamp, and let them have the walls', note: 'Bought the lamp', set: (s) => { s.lamp = 'home'; }, next: 'evening', later: SOLVE.mirrors,
        lead: 'It’s come with a box of mirrors and no instructions.',
        found: (s) => (got(s, 'mirrors').won ? 'The first clear night, the moon gets in at one side of it and sends little fish of light all round the walls. You sit there with your tea going cold and let them swim.' : 'You get most of them back in. On clear nights the moon finds its way in regardless, and sends a few little fish of light round the walls. One of them always ends up in the sink.'), show: { place: 'room', cast: ['you'], biglamp: true },
        after: (s) => `It takes two men and a crane, and it doesn’t fit through the door, so you take out the door. ${(s.path === 'harbour' && !s.van) || s.sea === 'home' ? '' : 'You’ve had to buy the end house in the terrace to put it in. '}People think you’ve gone soft. But there it is in the front window, as big as a wardrobe.` },
      { on: 'jacket', do: 'Let it go', say: 'Let it go. It’s only a building.', note: 'Let the lighthouse go', set: (s) => { s.lamp = 'gone'; }, next: 'evening',
        after: 'It is only a building. They make a good job of it, to be fair. The restaurant gets a star. The lamp goes in a skip. You find that out later, from Theo, who mentions it as though it were nothing, and then says, “I went and looked. I was too late. I only got the book.”' },
    ],
  },

  // ───────────────────────────── Evening ─────────────────────────────
  evening: { age: 72, route: (s) => (s.partner ? 'breadbin' : 'box') },

  breadbin: {
    asks: ['robin-old', 'Come on. We pack up at six.'],
    props: [['telephone', -30, 88]],
    age: 72, place: 'room', biglamp: (s) => s.lamp === 'home', cast: ['robin-old', 'you'],
    prelude: (s) => ['Robin has started putting things away in odd places. The glasses were in the breadbin. You laughed, and then you remembered where you’d seen that before.', got(s, 'shelf').won ? 'So you do what you did once in a shed, when you were fifteen. You take everything out, and make it a shelf that knows where it is.' : 'You never got it right for Grandad. You take everything out of the cupboards, and you try again.'], play: SOLVE.cupboard,
    text: (s) => [got(s, 'cupboard').won ? 'It takes a whole evening and a lot of little labels. For most of a year, Robin finds the teapot first time.' : 'Robin thanks you, and admires it, and puts the teapot in the bath.', 'It’s barely light, and Robin is standing at the end of the bed, fully dressed.', '“Come on,” says Robin. “We pack up at six.”'],
    choices: [
      { on: 'right', do: 'Go to the fair', say: 'Take Robin to the fair', note: 'Took Robin back to the fair', set: (s) => { s.robin += 2; }, next: 'last', show: { place: 'field', cast: ['robin-old', 'you'], car: (s) => (turnOf(s, 'fair') === 1 ? 'still' : true), biglamp: false },
        after: (s) => [`There hasn’t been a fair on that field for fifty years. ${byTurn(s, 'fair', 'You drive round and round on the wet grass with the headlights off, and you do the sparks yourself, with your mouth.', 'You drive up to the very top of it instead, where you can see the whole of Merrow, and switch everything off, and rock the car a bit with your foot.', 'You drive round and round on the wet grass, very slowly, touching the brake so that it goes up and down, and humming the tune.')}`, 'Robin laughs with the whole face. “Merrow,” says Robin. “You could get fond of that smell.” There are other mornings later on, and some are very bad. You’ve got this one ready.'] },
      { on: 'robin-old', do: '“You’re home”', say: '“It’s all right,” you say. “You’re home.”', note: 'Told Robin, every morning, “You’re home”', set: () => {}, next: 'last',
        after: '“Am I?” says Robin, and has a good look round: the curtains, the chair, you. “It’s nice. Whose is it?” “Ours,” you say. You say it every morning for five years. It never once comes out the same, and every single time, Robin is delighted.' },
      { on: 'telephone', do: 'Ring Juno', say: 'Ring Juno', note: 'Rang Juno for help', if: (s) => s.juno === 'daughter', shut: null, set: () => {}, next: 'last', show: { place: 'field', car: true, cast: ['robin-old', 'juno-old'], biglamp: false },
        after: 'She comes on the first train. She’s better at it than you are. She gets into the parked car beside Robin and says, “Where to?”, and they visit eleven towns without leaving the drive. You watch from the kitchen window, holding two cups of tea, and think: well, we made that.' },
    ],
  },

  box: {
    props: [['envelope', -28, 88], ['box', -8, 88]],
    age: 72, place: 'room', biglamp: (s) => s.lamp === 'home', cast: ['you'],
    text: (s) => ['There’s a box you’ve carried from house to house without ever opening it.', s.stole ? 'There’s a spare key at the bottom. You’ve no idea what it opens now. You know exactly what it opened then, and who left it on the mat, and what you never said.' : s.gave ? 'It’s full of hotel notepaper. Fifty years of it, from every city in the world, all in the same terrible spelling. The last one is from three weeks ago. “Come and see me,” it says. “I’ve got a cat.”' : s.robin === 2 ? 'At the bottom is a scrap of paper with a phone number on it, copied off your own arm, fifty-four years ago. You hold it up to the light. That’s not a one. That’s a seven.' : s.robin === 1 ? 'It’s Robin’s letters. They still smell of flour. The last one has a proper address on it, and it says, “I’ve stoped moving, if you ever want to call in.” You’d never got to the end of it.' : 'At the bottom is a matchbox, and in the matchbox is some very old yellow grass.', `It turns out that Robin lives two hours away${s.stole ? '. It turns out you’ve known that for years' : ''}. There’s a bus.`],
    choices: [
      { on: 'right', do: 'Get on the bus', say: 'Get on the bus', note: 'Went to find Robin', set: (s) => { s.partner = 'late'; s.robin = 3; }, next: 'last', show: { cast: ['robin-old', 'you'], chairs: true, biglamp: false },
        after: (s) => [s.stole ? 'Robin opens the door. You’re both extremely old. “I know,” says Robin, before you’ve opened your mouth. “I’ve known for forty-eight years. I just wanted to hear you do it.” You do it. It takes about four words.' : `Robin opens the door. You’re both extremely old. ${s.gave ? '“I told them I had help,” says Robin. “I know,” you say. “I heard you. I was in the shop.”' : s.robin === 2 ? '“You never rang,” says Robin. “It was a seven,” you say.' : s.robin === 1 ? '“You took your time,” says Robin. “Your spelling put me off,” you say.' : '“You shook my hand,” says Robin. “I’ve come to do it again,” you say.'}`, 'Robin moves a cat off a chair. You get twelve years. People say what a pity, all that wasted time. The two of you never say it. You’re too busy.'] },
      { on: 'envelope', do: 'Write to Robin', say: 'Write a letter, and post it', note: 'Wrote to Robin at last', set: (s) => { s.wrote = true; }, next: 'last',
        after: (s) => `It’s eleven pages. It’s the best thing you’ve ever written, and you’ve no idea how it ends, so you stop. ${s.stole ? 'What comes back is one line, on hotel notepaper. “That’s all I ever wanted,” it says. “The other thing was only a ' + byGift(s, 'song', 'window', 'sentence') + '.”' : 'What comes back is a card, from Robin’s family. It’s kind. “We found a photograph,” it says, “of a square of yellow grass. We always wondered. Thank you.”'}` },
      { on: 'box', do: 'Close the box', say: 'Put it all back in the box', note: 'Closed the box', set: () => {}, next: 'last',
        after: 'You put it back, underneath the things it was underneath. You know where it is. That’s a sort of having. You get as far as the bus stop once, in the spring, on your way to somewhere else.' },
    ],
  },

  last: {
    props: [['key', 26, 88]],
    age: 84, place: 'room', weather: 'storm', dark: true, candle: true, night: true, biglamp: (s) => s.lamp === 'home', chairs: (s) => s.partner === 'late', cast: (s) => (s.partner === 'late' ? ['robin-old', 'you'] : ['you']),
    text: (s) => [`The lights go out all over Merrow at ten past nine at night. Rain is coming in sideways. You find a candle, then lose it, then find it again.${s.partner === 'late' ? ' Robin could sleep through anything, and is.' : ''}`,
      `There are three boats still out. You counted them from the window, the way you always do${s.lamp === 'gone' ? ', and past them the Point, where there’s a restaurant, and no light at all' : ''}.`,
      'Down in the terrace somebody has started shouting, and it isn’t an argument. You’d know that sound anywhere. Somebody’s on their way.'],
    choices: [
      { on: 'window', do: 'Climb up and light it', say: 'Get your coat. It’s a hundred and twelve steps.', note: 'Climbed up and lit the lamp', if: (s) => s.lamp === 'kept', set: (s) => { s.end = 'climbed'; }, next: 'write', hold: 'lamp', later: steady, show: { place: 'lamp', cast: ['you'], candle: false, biglamp: false, props: [] },
        after: (s) => ['You don’t count them. You stop twice, and pretend to the stairs that you’re admiring the view.', `It’s all still there. The chair, the kettle, the lamp as big as a wardrobe${got(s, 'mirrors').won ? ', and every mirror just as you left it' : ''}. ${hasMatch(s) ? 'So is the tin, with the rest of the matches. You strike away from you.' : s.got?.tin ? 'So is the tin. You look at the three little dials. “Oh,” you say, out loud, to nobody, and it opens. It’s matches. It was only ever matches.' : 'Your hands know what to do.'}`] },
      { on: 'key', do: 'Give Juno the key', say: 'Give Juno the key', note: 'Sent Juno up to light the lamp', if: (s) => s.lamp === 'kept' && junoIsClose(s) && s.gone !== 'stayed', shut: null, set: (s) => { s.end = 'passed'; }, next: 'write', show: { cast: ['you'], candle: true, beam: true },
        after: ['“It’s a hundred and twelve steps,” you tell her. “Don’t count them.” She’s gone before you’ve finished.', 'You stand at the window and count them for her. You get to a hundred and twelve, and nothing. A hundred and thirteen, and nothing. And then the whole bay jumps out of the dark.', 'She comes back soaked and grinning, with the book under her coat. “It’s your turn,” she says. “I only did the stairs.”'] },
      { on: 'biglamp', do: 'Light the great lamp', say: 'Light the great lamp in your front window', note: 'Lit the lamp in the front window', if: (s) => s.lamp === 'home', shut: null, set: (s) => { s.end = 'window'; }, next: 'write', hold: 'lamp', later: steady, show: { biglamp: true, candle: false },
        after: (s) => ['You’ve kept it filled. You never told anybody that. You’ve kept it filled and trimmed for twenty years, and polished the glass on Sundays, and told people it was an ornament.', oldMatch(s)].filter(Boolean) },
      { on: 'right', do: 'Knock on every door', how: 'knock', say: 'Knock on every door in the terrace', note: 'Got the whole street to light a candle', if: (s) => s.lamp === 'gone', shut: null, set: (s) => { s.end = 'street'; }, next: 'write', show: { place: 'quay', weather: 'storm', dark: true, candle: false, candles: true, cast: ['crowd', 'you'] },
        after: ['“Candles,” you say, at every door. “In the front window. All of them. Now.” You’re eighty-four, in your slippers, in the rain. Nobody argues.', 'One window, then six, then the whole terrace, then the street behind. From out at sea, somebody tells you later, it looked as if the town had opened its eyes. Three boats come in along it like people coming up a church.'] },
      { on: 'candle', do: 'One candle', say: 'Put one candle in the window', note: 'Put a candle in the window', if: (s) => s.lamp !== 'home', shut: null, set: (s) => { s.end = 'candle'; }, next: 'write',
        after: (s) => [`${hasMatch(s) ? oldMatch(s) + ' It lights first time. ' : ''}It’s not much, a candle. You sit beside it with your hand cupped round the flame, because of the draught. You sit there half the night.`, 'In the morning a man you’ve never met knocks on the door, holding his hat. “Was that you?” he says. He was in the smallest boat. He’d seen a thing no bigger than a full stop, and he’d steered for it.'] },
      { on: 'left', do: 'Go to bed', say: 'Stay in bed. Somebody else will see to it.', note: 'Left it dark', if: (s) => s.lamp !== 'gone', shut: null, set: (s) => { s.end = 'dark'; }, next: 'ending', show: { candle: false },
        after: ['You lie and listen to the rain. You’re very old. It isn’t your job. It never was anybody’s job.', 'There were three boats. In the morning there are two.'] },
    ],
  },

  write: {
    age: (s) => (s.early ? 31 : 84), place: 'lamp', weather: (s) => (s.early ? 'clear' : 'storm'), dark: true, night: true, lit: true, beam: true, bookOpen: true, cast: (s) => (s.early ? ['ines-adult', 'theo-adult'] : ['you']), ask: 'line',
    text: (s) => (s.early
      ? ['The lamp is lit on the Point that night, though nobody ever finds out who broke the lock. Ines still has the brick in her hand.', 'There’s a book up there. A date, a line, a name. Theo holds the pen for a long time. “What would you have put?” he says, to the empty chair.']
      : [`${{ climbed: 'There’s a book. There’s always been a book.', passed: 'You turn to the last page with writing on it, and then to the next one.', window: 'The book’s on the shelf. It came with the lamp.', street: 'The book’s in the kitchen drawer. It was the one thing Theo got out of the skip.', candle: s.lamp === 'gone' ? 'The book’s in the kitchen drawer. It was the one thing Theo got out of the skip.' : 'The book’s beside you. You brought it down years ago, to keep it dry.' }[s.end]} A date, a line, a name.`, boatsIn(s) + ' Down in the terrace the shouting stops, and then somebody very small begins.', 'Somebody will read this one day, or nobody will. You pick up the pen.']),
    next: 'ending' },
};

// ───────────────────────────── Endings ─────────────────────────────
// Checked from the top. The first that fits is yours.
const ENDINGS = [
  { id: 'early', title: 'Not Every Day Is Long', when: (s) => s.early,
    text: ['It’s five past eleven in the morning. The sun was still climbing.', 'The whole of Merrow comes down to the quay, and nobody goes home. They stand there until it’s dark, and then until it’s light. After that the lamp is lit every year, on the same night, by whoever gets there first.'] },
  { id: 'quiet', title: 'The Quiet House', when: (s) => !s.partner && s.theo <= -2 && !junoIsClose(s) && !s.forgiven,
    text: (s) => ['You were nobody’s enemy. You always answered the phone. There are three clean cups in the cupboard and one by the sink.', 'The man who comes to read the meter finds the book open on the table. He’s a stranger. He reads the last page standing up, and then he sits down, and reads it again.'] },
  { id: 'chairs', title: 'Two Chairs', when: (s) => s.partner === 'late',
    text: ['Twelve years. You’d both had whole lives already, and you brought them along, and there was just about room.', 'There are two chairs by the window, and the dent in the second one is the shape of a cat. In the drawer there’s a list in Robin’s spelling, headed “Things to do tomorow”. None of it is crossed out. It’s a very good list.'] },
  { id: 'years', title: 'Forty-One Years', when: (s) => s.path === 'harbour' && s.partner === 'robin' && !s.van,
    text: ['They ask how long you were married, and you have to explain that you weren’t, that Robin only stopped to mend an axle.', 'The merry-go-round still goes round on Sundays. There’s one horse nobody rides, a grey one, on the outside. The children don’t know why. They just know it’s taken.'] },
  { id: 'towns', title: 'Eleven Towns a Year', when: (s) => s.van,
    text: ['You worked it out once, on the back of a ticket. Three hundred and some towns, and a hundred thousand children, near enough, all of them going past with their arms out, shouting at somebody to look.', 'You looked. That was the job, in the end. Somebody has to stand there and look, every single time round.'] },
  { id: 'school', title: 'Everybody’s Boat', when: (s) => s.yard === 'school',
    text: ['Six hundred and twelve boats, all of them terrible. There’s one in a garden in Denmark with beans growing in it. There’s one that a dentist asked to be buried in, and was.', 'On the morning after, somebody counts forty of them out in the bay, leaning at every possible angle, not going anywhere. They just didn’t want to be indoors.'] },
  { id: 'yard', title: 'Your Name on the Door', when: (s) => s.yard === 'kept',
    text: ['You bet your mother’s house on a shed full of wood, and it came good, and you never slept properly again. There are boats of yours on every sea there is.', 'The door is still there. Two names, both a bit faded. The S has been put right so many times that the wood’s worn hollow.'] },
  { id: 'view', title: 'A Very Nice View', when: (s) => s.yard === 'sold',
    text: ['You did well out of it. Everybody said so. You had a warm house, and a good coat, and never owed anybody a penny.', 'There’s a boy on the ground floor of the flats who keeps finding wood shavings in the flower bed. He’s got a jar of them. They still smell, he says, if you warm them up in your hand.'] },
  { id: 'table', title: 'The Same Table', when: (s) => s.path === 'city' && s.partner === 'robin',
    text: (s) => [byGift(s, 'There are nineteen songs, and two names on every one of them.', 'There are nineteen buildings, and two names on every one of them.', 'There are nineteen books, and two names on every one of them.') + ' People write to ask who did what. You used to reply, “Yes.”', 'They wanted the table for a museum. It’s covered in pencil marks, and rings from mugs, and there’s a duck in one corner, in crayon, that neither of you would ever let anybody clean off.'] },
  { id: 'help', title: 'I Had Help', when: (s) => s.gave,
    text: (s) => [byGift(s, 'It’s been sung at weddings, and at football matches, and once from a submarine.', 'It’s in all the books about buildings. Children draw it when you ask them to draw a library.', 'It’s been put into thirty-one languages. People have the line tattooed on them.') + ' Everybody knows it, and nobody knows it was yours.', 'You never minded. You minded a bit. You were in the shop once, and you heard it, and you thought: go on, then. Go and see everybody.'] },
  { id: 'mine', title: 'Mine', when: (s) => s.juno === 'mine',
    text: (s) => ['They’ll say you never had a family. It’ll be in the paper, in a short piece, near the end.', 'There’s a woman cutting it out. She gets a pen. She crosses out the word “never”, and the word “had”, and the word “family”, until there’s only your name left, and beside it, very small, she writes the same thing that she wrote on the form.'] },
  { id: 'nameonit', title: 'The Name on It', when: (s) => s.path === 'city',
    text: (s) => [byGift(s, 'It’s your name on the record.', 'It’s your name on the wall, in brass.', 'It’s your name on the spine.') + ' You used to go and look at it. It was always spelled right.', 'There’s a young man who’s writing your life. He’s very thorough. He rings you up to ask who the other cup was for, in the photograph, the one on the arm of the sofa. You tell him you don’t recall. He can hear you not hanging up.'] },
  { id: 'ship', title: 'Good Morning, Out Loud', when: (s) => s.sea === 'captain',
    text: ['Twenty-two thousand sunrises, near enough. You never lost a soul. When the Halcyon went for scrap you asked for the lamps, and they gave you the lamps.', 'There are ships still working where the crew light everything up at dusk and couldn’t tell you why. It’s just what you do. Then in the morning somebody goes out on deck, usually the youngest, feeling a bit of a fool, and says it.'] },
  { id: 'turn', title: 'Whose Turn It Is', when: (s) => s.sea === 'island',
    text: ['It was a small island and a bad bar. The blue came off the shutters every winter, and every spring you put it back.', 'In all those years the lamp went out some four hundred times, and four hundred times somebody swore, and put their feet on a cold floor, and went. Neither of you ever let on that you’d been awake already, and waiting to see if you could get there first.'] },
  { id: 'place', title: 'We’ve Kept Your Place', when: () => true,
    text: ['You went all the way round the world, and it turned out to be a circle. People asked what the best bit was, and you’d think about it, and say, “The bus.”', 'Your hook’s still by the door in the yard, with your coat on it. Nobody’s moved it. Now and then somebody new asks whose it is, and Ines says, “Never you mind. They’re only out.”'] },
];

// What happened to everybody else, in a line each
const AFTERMATH = [
  (s) => (s.early ? 'Theo never sold the boat.' : s.debt === 'stood' ? 'Theo pulled forty-four people out of the sea. He kept a list, and your name’s at the top of it.' : s.debt === 'gave' ? 'Theo’s last envelope came on the first of the month, as usual.' : s.theo >= 3 ? 'Theo sits in your kitchen on Saturdays. He still has facts about squid.' : s.theo <= -2 ? 'Theo came to the funeral. He sat at the back, next to an empty seat.' : 'Theo told the squid one at the funeral. It went down well.'),
  (s) => (s.early ? null : s.kids ? 'A hundred and sixty children learned the sea from you. Somebody still has your hat.' : s.juno === 'daughter' ? (s.gone === 'stayed' ? 'Juno has the house now. The letter’s still in the drawer.' : 'Juno does up strangers’ top buttons, on trains, if they look as if they need it.') : s.juno === 'mine' || s.juno === 'latch' ? (s.gone === 'stayed' ? 'Juno closed her place for the day. She left the music on.' : 'Juno still uses your mug. She keeps it exactly where she put it.') : s.juno === 'limes' ? 'Juno planted a lime tree. It isn’t the right weather for it. It doesn’t seem to know.' : s.forgiven ? 'Juno still writes now and then. She doesn’t need an answer.' : 'Juno lives four streets from somewhere you used to live. You never knew.'),
  (s) => (s.early || s.end === 'dark' ? null : { climbed: `${s.theo <= -2 ? 'They' : 'Theo'} found you in the morning. The kettle was still warm.`, passed: 'Juno goes up on bad nights. She says she isn’t counting.', window: 'The lamp’s still in the front window. People slow down when they walk past.', street: 'They do it every winter now, the whole terrace, whether the power’s out or not.', candle: 'The man with the hat comes by every year. He brings candles.' }[s.end]),
  (s) => (s.early || !['climbed', 'window'].includes(s.end) || !got(s, 'boats').told ? null : got(s, 'boats').score === 3 ? 'Eleven people walked home off those three boats. At the funeral they took up two whole rows.' : 'There’s a name cut into the harbour wall. Somebody leaves flowers under it every winter, and somebody else leaves a lamp.'),
  (s) => (s.end === 'dark' ? 'Down in the terrace somebody was born that night, in the dark, and shouted until it was light.' : null),
];

// ───────────────────────────── Someone else’s day ─────────────────────────────
// Each voice says whether it has something to say about this life. You get to hear one.
const VOICES = [
  { who: 'Theo', look: 'theo-old', as: 'your brother',
    when: (s) => s.early || Math.abs(s.theo) >= 2,
    text: (s) => (s.early
      ? [`I’m eighty-one. ${s.name} was thirty-one. I’ve done that sum a lot of different ways.`, 'I kept the jumper. I went back out in that boat the next spring, because somebody had to, and I’ve been out in it since for every one that was late coming home. I’ve never told anybody why I sing. It’s so that if there’s someone behind me, they’ll know I haven’t stopped rowing.']
      : s.saved && s.debt !== 'no'
        ? [`There was a wave out there with both our names on it. I’ve thought about it most days since. ${s.name} leaned, and I leaned, and it went past.`, 'And that’s all I know about anything, really. You can’t stop them coming. I tell the young ones this, on the boat. You just want somebody in there with you who leans when you do.']
      : s.theo <= -2
        ? [`I always rang at Christmas, and ${s.name} always picked up. We’d do the weather. Then we’d do the football, which neither of us follows.`, 'I used to hold on to the phone for a bit afterwards, in case. I think we both did. You can hear it, when somebody hasn’t hung up. That was us, that was. Two people listening to each other not hang up.']
        : s.window === 'silent'
          ? [`When I was seven, ${s.name} let me take the blame for ${byTurn(s, 'trouble', 'a window. I’m not complaining. It was my window.', 'a boat. I’m not complaining. I was holding the rope.', 'some lobsters. I’m not complaining. They were my lobsters.')} But I’d have followed ${s.name} off a cliff, and I learned that day to look first.`, 'And then I turned up in the rain with the worst thing I’d ever done, and I hadn’t even finished saying it. So now I’ve got two stories. I tell people both. I tell them in that order.']
          : [`When I was seven I ${byTurn(s, 'trouble', 'broke a window', 'set a boat loose', 'let forty lobsters go')}, and ${s.name} ${s.window === 'took' ? byTurn(s, 'trouble', 'said, “Me.”', 'said, “I did it.”', 'said, “It was my idea.”') : byTurn(s, 'trouble', 'put a hand on my back and waited.', 'waited for me to find my own hands.', 'held my wet hand and waited.')} That’s it. That’s the whole story. I’ve tried telling it to people, and they wait for the rest.`, 'But I’ve walked into every room since then as somebody who’d had that happen to him. You’d be amazed what you can say out loud, once you have.']) },

  { who: 'Juno', look: 'juno-grown', as: (s) => ({ daughter: 'your daughter', mine: 'the girl from upstairs', latch: 'the girl who climbed in', limes: 'the girl under the tarpaulin', lost: 'the girl on the gangway', rang: 'the girl in the blue car', upstairs: 'the girl on the stairs' })[s.juno],
    when: (s) => !!s.juno && !s.early,
    text: (s) => ({
      daughter: s.gone === 'stayed'
        ? [`I never went. I tell people I didn’t want to, and it’s nearly true. ${s.name} asked me to stay, out loud, just like that, and I’d never been asked for anything so plainly in my life. So I did.`, 'I know where every cup is in this house. I’m not unhappy. But I kept the letter, and it’s got the time of the train on it. 10.14. I look up sometimes and it’s quarter past, and I think, there you go, then. And I put the kettle on.']
        : s.away
          ? [`I’ve got a box with three hundred and sixty-five letters in it, from when I was nought. I couldn’t read, so I don’t know who ${s.name} thought they were for.`, 'I’ve read them now. They’re very good. I’d have swapped the lot for one Tuesday. Don’t tell anyone I said that. No, actually. Do.']
          : ['I went home once without telling anybody, and there were the two of them having their tea, and three places laid. I said, who’s coming? And they both looked at the table as if somebody else had done it.', `I’ve got my own place now, and a top button I can’t do up without thinking about ${s.name}. I lay one extra. I couldn’t tell you who for. It turns out you just do.`],
      mine: [`The form said “relationship to child”, and I wrote “mine”, because I was twelve, and I thought it was asking me. Nobody ever corrected it. It’s on file somewhere. It’s official.`, `I’ve been asked, since, what it was that ${s.name} did. People want there to have been a talk. There wasn’t any talk. There was a door, and it was open. Do you know how long I’d been looking at doors?`],
      latch: ['I came in through a window. That was the first time. The second time, somebody had left it on the latch, and there was a cheese sandwich on the bench, and nobody said a word about it.', `I’ve got certificates now. I’ve got a card with my name on. But if you want to know what ${s.name} taught me, it’s that. You leave it on the latch. You don’t say a word.`],
      limes: ['I was nine, and I’d decided that nobody was any good. I had evidence. Then a tarpaulin moved, and somebody looked at me, and I could see them thinking about how much trouble they’d be in. And I saw them decide. I actually watched it happen. It takes about a second.', `I’ve got two boys and three ships, and a tree that gives limes. All of it was inside that second. I never told ${s.name} that. I’ve just tried, ever since, to be quick.`],
      lost: s.forgiven
        ? ['A woman selling oranges took me home with her that same night, and she’s my mother, and that’s my life, and it’s been a good one.', `But I’d kept that face for thirty-three years. I knew every bit of it. I went a very long way to hand it back. And ${s.name} said two words, and I thought, oh, good, it’s only a person. I’d been so tired of carrying a face.`]
        : ['A woman selling oranges took me home with her that same night, and she’s my mother, and that’s my life, and it’s been a good one. I don’t think about the rest as much as you’d expect.', 'I’ll tell you what I do remember, though. It isn’t the captain. It’s the young one, who looked at the deck. I’ve wanted to say it all these years. You could have looked up. I’d have waved.'],
      rang: ['Two kind women and a blue car. I was so angry. I was angry until I was thirty, and I had a little girl, and she had a friend upstairs who was always hungry. And one night I was standing there in my own hall with the phone in my hand.', `And I thought, oh. Oh, you poor thing. You rang. You stood there just like this, and it was horrible, and you rang. I’d like ${s.name} to know that I got there in the end.`],
      upstairs: ['You could hear it through the floor. It was the only nice thing in that building. I used to lie on the boards with my ear flat. I don’t suppose anyone knew.', `I’m not saying it to make anybody feel bad. It’s only that I never had the chance to say so. I was there. I was there for all of it. You were very good company, ${s.name}.`],
    })[s.juno] },

  { who: 'Robin', look: 'robin-old', as: (s) => (s.partner === 'late' ? 'from two hours away' : s.partner ? { axle: 'who stopped to mend an axle', lift: 'who had room in the van', sofa: 'who had the sofa', room: 'who had a room going' }[s.how] : s.path === 'city' ? 'who had the sofa' : 'from the fair'),
    when: (s) => !s.early,
    text: (s) => (s.partner === 'late'
      ? ['People say, all those wasted years. I had a very good life in those years, thank you, and I won’t have it called a waiting room.', `But I’ll say this. When the doorbell went, I was cross, because I’d just got the cat settled. And then I saw who it was. And I didn’t think “at last”, or anything like that. I thought, oh, there you are, ${s.name}. The way you do when you’ve lost your glasses, and somebody hands them to you.`]
      : s.partner
        ? [`${{ axle: 'I only stopped for an axle.', lift: 'I only offered a lift.', sofa: 'I only asked for the sofa.', room: 'I only said there was a room.' }[s.how]} I want that understood. I had a perfectly good life. Then ${s.name} came along and it was suddenly full of somebody’s boots.`, 'There were bad years. There was a year when we only spoke about the boiler. But every night, all that time, whoever came up second would put a hand on the other one’s back, just to say, that’s me in. I’ve forgotten nearly everything now. I haven’t forgotten which side.']
        : s.stole
          ? (s.wrote ? [`Eleven pages. ${s.name} never could be brief. I read it standing in the hall with my coat on.`, `It was only ever a ${byGift(s, 'tune', 'window', 'sentence')}. I had plenty more where that came from. What I didn’t have was somebody who’d been there on the bus. I’ve got the letter in my wallet. It’s ruined the wallet.`]
            : [byGift(s, 'It was eight bars. I still hear it in lifts.', 'It was a round window. I still walk past it, on the way to the dentist.', 'It was one sentence. I still see it on posters.') + ' I never wanted the money.', `I’d have given it to ${s.name} for a birthday present, if I’d been asked. That’s what I can’t get over. I was right there. I was on the sofa.`])
          : s.gave
            ? ['I told them I had help. Every single time, in four languages. And every time they laughed, as though I was being modest.', `The prizes are in the downstairs loo. When I won the big one I stood there in all those lights, and I looked out at all those faces, and I thought, the only person who knows is ${s.name}, and ${s.name} is probably buying yoghurt.`]
            : ['You meet a lot of people in eleven towns a year, and you meet every one of them once. That’s the whole trick of it. You learn to be good at once.', `${s.robin === 0 ? `${s.name} shook my hand, and held on a second too long.` : `${s.name} was the only one I wasn’t any good at.`} I’ve got a photograph somewhere, of a square of yellow grass. My children think it’s a mistake. I’ve never put them right.`]) },

  { who: 'Ines', look: 'ines-old', as: 'who was two months older',
    when: (s) => s.early || s.path === 'harbour' || s.sea === 'home' || s.lamp === 'kept',
    text: (s) => (s.early
      ? ['I was holding the coat. That’s what I go back to. I was holding it, and I didn’t know if I was giving it or keeping it, and then it wasn’t in my hands.', `I’ve lit that lamp fifty-odd times now. I’m too old for the stairs. I go up on my backside, if you want to know. Somebody’s got to tell ${s.name} we got him home.`]
      : s.yard === 'sold'
        ? ['We split it fair and square, right down the middle. I went to sixty-one countries on my half, and I hated nearly all of them. I sent a card from every one, just so that somebody would know where I was.', `${s.name} answered every single one. Do you know how hard it is to write to someone who’s always moving? There was one waiting for me in Peru. All it said was, “Wear a hat.”`]
        : s.path === 'harbour' && !s.van
          ? [`They’ll tell you that ${s.name} and I were best friends. We weren’t. I didn’t even like ${s.name} much until we were forty. We just kept on being in the same place. Same shed. Same soup.`, 'And then you look up one day, and there’s somebody who knows what your face is doing before you do. I had to paint a new sign last week, and I put the S on backwards. I don’t know what I was waiting for.']
          : [`I painted two names on a door once. ${s.name} went anyway, so I painted one of them out again, and the yard did all right, and I was never sorry for myself.`, `But the thing about white paint is, it goes thin. Every few summers the name comes up through it. I don’t bother with another coat any more. ${s.sea === 'home' || s.lamp === 'kept' ? 'And then one day there you were, standing in front of it, reading.' : ''}`]) },
];

// Words offered on the last page, for anyone who doesn’t know what to say
const LINES = ['It goes quicker than you think. Bring a coat.', 'Good morning, whoever you are.', 'Knock on the door. They’d like it if you did.', 'Mind the third step.', 'I had help.'];

// What people say when you tap them for no reason
const CHAT = {
  grandad: ['Mind the varnish.', 'That’s a good strong finger.', 'I’ve got a sweet somewhere.', 'Tide’s turning.'], mum: ['Have you eaten?', 'Stand up straight. No, don’t.', 'What have you got on your face?', 'Oh, it’s you.'],
  ines: ['What?', 'You’ve got jam on you.', 'I wasn’t looking.', 'Race you.', 'Idiot.'], theo: ['Squid have three hearts.', 'A squid can’t blink. I don’t think.', 'Did you see that?', 'I’m not cold.'],
  robin: ['Mind your fingers.', 'Smell that? Chips and rain.', 'Eleven towns.', 'Ha!'], juno: ['I’m not tired.', 'Can I have a go?', 'You’re staring.', 'Got a lime?'],
  harbourmaster: ['No running.', 'I’m in my socks.'], jacket: ['Lovely views.', 'Is this paint wet?', 'Do you validate parking?'],
};

const newLife = (before) => ({ v: 1, name: 'You', look: 0, before: before || null, theo: 0, ines: 0, mum: 0, robin: 0, brave: 0, fame: 0, notes: [], saw: [], took: [], turns: {}, got: {}, at: 'birth' });
