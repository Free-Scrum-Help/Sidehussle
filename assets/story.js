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
// The pictures run like one long day: the sky and the clocks go from ten past five in the morning, when you're born, to
// ten past nine at night, when you're eighty-four. The words don't mention it, they just say how many years have passed.
// Every scene says who is there, how long it's been and how you got here. If a line needs working out, it's wrong.

const FIRST_LIGHT = { name: 'E. Marsh', lines: ['The power’s off and there are three boats still out, so I’ve lit the lamp. I can hear somebody being born down in the town. Good morning, whoever you are.', 'The power’s off and there are three boats still out, so I’ve lit the lamp. Somebody’s being born on one of them. I can hear the shouting from here. Good morning, whoever you are.', 'The power’s off and there are three boats still out, so I’ve lit the lamp. Somebody’s being born in the baker’s van. I can hear the shouting from here. Good morning, whoever you are.'] };

// ── The bits you play ── `fate` is what happens to somebody who would rather let the story decide
const PLAY = {
  race: { key: 'race', game: 'race', title: 'Race Ines to the top', how: 'Tap left, right, left, right. On a keyboard, use the arrow keys.', fate: { won: true, score: 0 } },
  sledge: { key: 'sledge', game: 'steer', skin: 'snow', secs: 17, lives: 99, title: 'Stay on the tray', how: 'Slide your finger to steer. On a keyboard, use the arrow keys.', fate: { won: true, score: 0 } },
  lobsters: { key: 'lobsters', game: 'grab', secs: 15, title: 'Catch as many as you can', how: 'Tap a lobster to grab it. Not the one that’s waving. On a keyboard, use the arrow keys and the space bar.', fate: { won: true, score: 12 } },
  bumps: { key: 'bumps', game: 'bump', secs: 17, title: 'Catch Robin', how: 'Your car goes where your finger is. On a keyboard, use the arrow keys.', fate: { won: true, score: 7 } },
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
const climb = (s) => { const r = got(s, 'race'); return !r.told ? 'There are a hundred and twelve steps, and you count them all.' : r.won ? 'You race each other up a hundred and twelve steps, and you win, just.' : 'You race each other up a hundred and twelve steps, and Ines wins, and tells you so four times.'; };
const boatsIn = (s) => (['None of the boats has come in yet. You keep the light going until morning, for all three.', 'Only one of the boats comes in. You keep the light going until morning, for the others.', 'Two of the boats come in. You keep the light going until morning, for the third.', 'All three boats come home.'][s.end === 'climbed' || s.end === 'window' ? got(s, 'boats').score : 3]);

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
  lead: 'There’s a locked tin under the chair, with three little dials on it. Something’s rattling inside.',
  found: (s) => (got(s, 'tin').won ? ['Inside there’s a box of matches and a note. “For whoever lights it next,” it says. “Strike away from you.”', 'You and Ines take one match each, to keep. You put the rest back.'] : ['You can’t get it open, so you put it back under the chair.', 'For years you wonder what was in it.']),
};
const hasMatch = (s) => !!(s.got && s.got.tin && s.got.tin.won);
const oldMatch = (s) => (hasMatch(s) ? 'You’ve still got the match that you took out of the tin when you were nine. You’ve been saving it all this time.' : null);
const lastPage = (s) => `Every time somebody lit the lamp, they wrote a line in the notebook and signed it. The last line’s from the night you were born. ${bookLine(s)}${isEdda(s) ? '' : ' You’ve never heard of anybody called that.'}`;
const byGift = (s, tune, plan, page) => ({ harmonica: tune, rule: plan, chart: page })[s.gift];
const grandadTale = (s) => (s.before && s.before.early)
  ? `“I went up there the morning after you were born,” he says, “to see who’d lit it. There was nobody there. Just the lamp, still burning, and wet footprints all the way down the stairs. The name in the book was ${s.before.name}. Nobody in Merrow’s ever heard of them.”`
  : isEdda(s)
  ? '“I know who lit that lamp, the night you were born,” he says. “It was Edda Marsh. She was eighty-one. I went up there the next morning, and she’d died in her chair, with the kettle still warm. Nobody had asked her to do it. She just knew there were boats out.”'
  : `“I went up there the morning after you were born,” he says, “to see who’d lit it. It was somebody very old, called ${s.before.name}. They’d died in the chair, with the kettle still warm. Nobody had asked them to do it. They just knew there were boats out.”`;
// If you set the mirrors yourself, the beam is wider when it matters
const steady = (s) => (got(s, 'mirrors').won ? { ...PLAY.boats, wide: 1.25, how: 'Point the beam with your finger. On a keyboard, use the arrow keys. A boat in the light can find its way. A boat in the dark drifts on to the rocks. You set these mirrors yourself, so the beam’s good and wide.' } : PLAY.boats);
const junoIsYours = (s) => s.juno === 'daughter' || s.juno === 'mine';
const junoIsClose = (s) => junoIsYours(s) || s.juno === 'latch' || s.juno === 'limes';
const junoIsLost = (s) => s.juno === 'lost' || s.juno === 'rang' || s.juno === 'upstairs';

const SCENES = {
  // ───────────────────────────── Morning ─────────────────────────────
  birth: {
    age: 0, born: true, place: 'room', weather: 'storm', cast: ['mum-bed', 'grandad', 'baby'], candle: true, beam: true, dark: true,
    text: ['Merrow is a small fishing town, and tonight your mum is having a baby. That’s you.', 'There’s a storm, and at ten past five in the morning the power goes off. The whole town’s dark. A minute later you’re born, by candlelight, and you’re furious.', 'Then somebody lights the old lighthouse. It’s been shut for eleven years, and nobody knows who’s done it. By its light you can see two people leaning over you: your mum, and your grandad.'],
    choices: [
      { on: 'mum', do: 'Mum’s finger', say: 'Grab Mum’s finger', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: 'You hold on so hard that Mum laughs. “Well,” she says. “You’re not shy.” She’ll tell that story at every birthday you ever have.'},
      { on: 'grandad', do: 'Grandad’s thumb', say: 'Grab Grandad’s thumb', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'Grandad doesn’t move his hand for forty minutes, and his tea goes cold. “I can’t drink it,” he tells the midwife. “I’m being held.”'},
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Ignore them both and scream', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'You scream so loudly that a neighbour comes round to see what’s wrong. She’s carrying her own baby, who’s two months old and called Ines. Ines is going to be your best friend.'},
    ],
  },

  ferry: {
    age: 0, place: 'boat', weather: 'storm', cast: ['grandad', 'mum'], bundle: true, beam: true, dark: true, born: true,
    text: ['Merrow is a small fishing town, and tonight your mum is having a baby. That’s you.', 'The road to the hospital is flooded, so Grandad is rowing her across the bay. Halfway over, there’s a power cut. The whole town goes dark, and he can’t see where he’s going.', 'You’re born there and then, in the boat. And up on the hill, somebody lights the old lighthouse. It’s been shut for eleven years, and nobody knows who’s done it. But now Grandad can see the way home.'],
    choices: [
      { on: 'mum', do: 'Mum’s hand', say: 'Hold on to Mum’s hand', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: 'Her hand’s been shaking all night. Now it stops. “Well,” says Mum. “One of us knows what we’re doing.” She’ll say it again on your first day at school, and before every exam.'},
      { on: 'grandad', do: 'Grandad’s hand', say: 'Hold on to Grandad’s hand', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'So Grandad has to row the rest of the way with one arm, and you go round in a circle twice. “I’m not asking for it back,” he tells your mum. “You ask.”'},
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Let go of everybody and scream', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'People on the quay can hear you before they can see the boat. A neighbour runs down to help. She’s carrying her own baby, who’s two months old and called Ines. Ines is going to be your best friend.'},
    ],
  },

  breadvan: {
    age: 0, place: 'quay', weather: 'storm', cast: ['grandad', 'mum'], bundle: true, bread: true, beam: true, dark: true, born: true,
    text: ['Merrow is a small fishing town, and tonight your mum is having a baby. That’s you.', 'There isn’t time to wait for an ambulance, so Grandad’s borrowed the baker’s van. Halfway to the hospital there’s a power cut. The whole town goes dark, and then the van breaks down.', 'So you’re born in the back, between the rolls and the doughnuts. And up on the hill, somebody lights the old lighthouse. It’s been shut for eleven years, and nobody knows who’s done it.'],
    choices: [
      { on: 'mum', do: 'Mum’s hand', say: 'Grab Mum’s hand', note: 'Held on to Mum', set: (s) => { s.close = 'mum'; s.mum++; }, next: 'name',
        after: '“Oh,” says Mum. “It’s you.” She says it as if she’d been expecting somebody else. She’ll say it again every time you come in through the front door, for the rest of her life.'},
      { on: 'grandad', do: 'Grandad’s doughnut', say: 'Grab Grandad’s hand, the one with the doughnut in it', note: 'Held on to Grandad', set: (s) => { s.close = 'grandad'; }, next: 'name',
        after: 'Grandad doesn’t move until it gets light, with you holding on to his thumb. The baker sends him a bill for the doughnut. He has it framed.'},
      { on: 'baby', do: 'Scream', how: 'hold', say: 'Ignore them both and scream', note: 'Came in shouting', set: (s) => { s.close = 'self'; s.ines++; }, next: 'name',
        after: 'You scream so loudly that a neighbour comes out to complain. When she sees what’s going on, she climbs in to help. She’s carrying her own baby, who’s two months old and called Ines. Ines is going to be your best friend.'},
    ],
  },

  name: { age: 0, place: 'room', weather: 'rain', cast: ['mum-bed', 'grandad', 'baby'], candle: true, beam: true, dark: true, ask: 'name',
    text: (s) => [byTurn(s, 'birth', 'Mum has to fill in a form about you, and the first thing it asks for is your name.', 'Mum has to fill in a form about you. Under “place of birth” Grandad has written “wet”. Next it asks for your name.', 'Mum has to fill in a form about you. Under “place of birth” she’s written “bread van”. Next it asks for your name.'), s.before ? `She looks at you for a long time. “Not ${s.before.name},” she says. “I don’t know why that came into my head.”` : 'She looks at you for a long time, and she can’t decide.'],
    next: turn('gift') },

  pockets: {
    asks: ['grandad', 'Just one.'],
    age: 6, place: 'shed', cast: ['grandad', 'you'], bench: true,
    text: ['You live with your mum, your baby brother Theo, and Grandad, who builds boats. You spend most days in his shed, getting in the way.', 'Today’s your birthday. Grandad empties his pockets on to the workbench, and says you can have one thing to keep. “Choose carefully,” he says. “You’ll have it all your life.”'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Take the harmonica', note: 'Took the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It sounds like a duck being sat on. You play it all the way home, and all through tea, and under the covers. By the end of the week there’s nearly a tune in it. You’re going to be good at this.'},
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Take the folding rule, for measuring things', note: 'Took the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'You measure the boat, the stove, the cat and Grandad, and you write it all down. After that you can’t walk into a room without working out how somebody built it. You’re going to be good at this.'},
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Take the sea chart', note: 'Took the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'It’s a map of the sea, and it opens out bigger than you are. “That’s us,” says Grandad, and points to a dot. You look at all the other dots, and make up a story for every one of them. You’re going to be good at this.'},
    ],
  },

  jumble: {
    asks: ['grandad', 'Just the one.'],
    age: 6, place: 'parish', weather: 'rain', cast: ['grandad', 'you'], bench: true,
    text: ['You live with your mum, your baby brother Theo, and Grandad, who builds boats. Today’s your birthday, and he’s taken you to the jumble sale in the church hall.', 'He gives you a pound to spend on whatever you like. “Choose carefully,” he says. “You’ll have it all your life.” On the very last table there’s a tray of odds and ends.'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Buy the harmonica', note: 'Bought the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It sounds like a gate. You play it all the way home, and Grandad walks four steps ahead and pretends he doesn’t know you. A week later he’s asking for songs. You’re going to be good at this.'},
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Buy the folding rule, for measuring things', note: 'Bought the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'You measure the table, the door, the vicar and a cake, which is two inches smaller than it says on the label. After that you can’t walk into a room without working out how somebody built it. You’re going to be good at this.'},
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Buy the sea chart', note: 'Bought the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'It’s a map of the sea, with a tea stain in the middle. You pin it over your bed, and decide that the stain’s an island. You make up stories about everybody who lives there. You’re going to be good at this.'},
    ],
  },

  washed: {
    asks: ['grandad', 'Just one.'],
    age: 6, place: 'beach', cast: ['grandad', 'you'], bench: true,
    text: ['You live with your mum, your baby brother Theo, and Grandad, who builds boats. Today’s your birthday.', 'There was a storm last night, and the beach is covered in things that the sea’s washed up. Grandad says you can choose one to keep. “Choose carefully,” he says. “You’ll have it all your life.”'],
    choices: [
      { on: 'thing0', do: 'Harmonica', how: 'take', say: 'Keep the harmonica', note: 'Kept the harmonica', set: (s) => { s.gift = 'harmonica'; }, next: turn('dare'),
        after: 'It takes a week to dry, and after that it only works when you breathe in. So that’s how you learn. Years later a music teacher asks who on earth taught you to play like that. “The sea,” you say. You’re going to be good at this.'},
      { on: 'thing1', do: 'Folding rule', how: 'take', say: 'Keep the folding rule, for measuring things', note: 'Kept the folding rule', set: (s) => { s.gift = 'rule'; }, next: turn('dare'),
        after: 'It’s gone green, and Grandad shows you how to clean it with ketchup. You measure the rocks, the boats and the harbour wall. After that you can’t walk into a room without working out how somebody built it. You’re going to be good at this.'},
      { on: 'thing2', do: 'Sea chart', how: 'take', say: 'Keep the sea chart', note: 'Kept the sea chart', set: (s) => { s.gift = 'chart'; }, next: turn('dare'),
        after: 'It’s a map of the sea. You dry it on the stove, and find that somebody’s drawn a pencil line on it that goes right off the edge of the paper. “Where does it go?” you ask. Grandad doesn’t know, so you make it up. You’re going to be good at this.'},
    ],
  },

  dare: {
    asks: ['ines', 'Are you scared?'],
    age: 9, place: 'point', wind: true, cast: ['ines', 'you'],
    text: ['Ines lives three doors away, and she’s your best friend. Today she wants to break into the old lighthouse.', 'Somebody lit it on the night you were born, and nobody’s ever found out who. It’s been locked for twenty years. Ines has already broken the padlock with a brick.', '“They might still be up there,” she says.'],
    choices: [
      { on: 'door', do: 'Go up with her', say: 'Go up with her', note: 'Climbed the lighthouse', set: (s) => { s.book = true; s.ines += 2; }, play: PLAY.race, later: SOLVE.tin, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true },
        after: (s) => [`${climb(s)} There’s nobody at the top. There’s just a chair, a kettle, the big lamp, and a notebook.`, lastPage(s), 'You both swear never to tell anybody.']},
      { on: 'ines', do: 'Wait at the bottom', say: 'Wait at the bottom and keep watch', note: 'Kept watch at the bottom', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'Ines goes up on her own. She’s gone a long time, and when she comes down she’s very pale. “There’s a book up there,” she says. “You’re in it.” She won’t tell you what it says. “Go and look for yourself.” You mean to. You mean to for years.'},
      { on: 'left', do: 'Go home', say: 'Go home, and say you’ll tell on her', note: 'Said you’d tell on Ines', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: '“You wouldn’t,” says Ines. She goes up on her own. You go home, and you never do tell anybody, but she doesn’t know that. She doesn’t speak to you for most of a year.'},
    ],
  },

  snow: {
    asks: ['ines', 'Shall we go up?'],
    age: 9, place: 'point', snow: true, cast: ['ines', 'you'], tray: true,
    prelude: ['Ines lives three doors away, and she’s your best friend. It never snows in Merrow, but last night it did, and she’s borrowed her mum’s best tea tray to use as a sledge.', 'The two of you climb the steepest hill in town. The old lighthouse is halfway down it.'], play: PLAY.sledge,
    text: (s) => [`${!got(s, 'sledge').told ? 'You go down eleven times. The twelfth time, you can’t stop.' : got(s, 'sledge').score === 0 ? 'You don’t hit a single thing, all the way down. But then you can’t stop.' : got(s, 'sledge').score < 4 ? '“That was a sheep,” says Ines. “It’s fine,” you say. And then you find you can’t stop.' : 'You hit nearly everything on the hill, and Ines can’t breathe for laughing. And then you find you can’t stop.'} You crash into the lighthouse door, and it bursts open.`, 'It’s been locked for twenty years. Somebody lit the lamp in there on the night you were born, and nobody’s ever found out who. “They might still be up there,” says Ines.'],
    choices: [
      { on: 'door', do: 'Go up', say: 'Go up', note: 'Climbed the lighthouse in the snow', set: (s) => { s.book = true; s.ines += 2; }, later: SOLVE.tinCount, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true, snow: true, tray: false },
        after: (s) => ['There are a hundred and twelve steps. There’s nobody at the top. There’s just a chair, a kettle, the big lamp, and a notebook.', lastPage(s), 'You both swear never to tell anybody.']},
      { on: 'tray', do: 'Look after the tray', say: 'Stay at the bottom and look after the tray', note: 'Waited at the bottom of the lighthouse', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'Ines goes up on her own. She’s gone a long time, and when she comes down she’s very pale. “There’s a book up there,” she says. “You’re in it.” She won’t tell you what it says. “Go and look for yourself.” You mean to. You mean to for years.'},
      { on: 'left', do: 'Go home', say: 'Say you’re cold, and go home', note: 'Went home instead of going up', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: '“You’re not cold,” says Ines. She’s right. You’re scared. She goes up on her own, and you take the tray back to her mum, who hadn’t known it was missing. She doesn’t speak to you for most of a year.'},
    ],
  },

  seal: {
    asks: ['ines', 'It’s drying out.'],
    age: 9, place: 'beach', seal: true, cast: ['ines', 'you'],
    text: ['Ines lives three doors away, and she’s your best friend. This morning the two of you have found a baby seal, stranded on the rocks under the old lighthouse. It needs water.', 'There’s a bucket inside. You can see it through the window. But the lighthouse has been locked for twenty years. Somebody lit it on the night you were born, and nobody’s ever found out who.', 'Ines has found a brick. “They might still be in there,” she says.'],
    choices: [
      { on: 'ines', do: 'Go in with her', say: 'Go in with her', note: 'Climbed the lighthouse for a bucket', set: (s) => { s.book = true; s.ines += 2; }, play: PLAY.race, later: SOLVE.tinFlash, lead: TIN.lead, found: TIN.found, next: turn('trouble'), show: { place: 'lamp', cast: ['ines', 'you'], book: true },
        after: (s) => [`You get the bucket. Then you both look up the stairs. ${climb(s)} There’s nobody at the top. There’s just a chair, a kettle, the big lamp, and a notebook.`, lastPage(s), 'You keep the seal wet until the tide comes in, and it swims away. You both swear never to tell anybody.']},
      { on: 'seal', do: 'Stay with the seal', say: 'Stay with the seal', note: 'Stayed with the seal', set: (s) => { s.ines++; }, next: turn('trouble'),
        after: 'Ines goes in on her own. She comes back with the bucket after far too long, and she’s very pale. “There’s a book up there,” she says. “You’re in it.” She won’t tell you what it says. “Go and look for yourself.” You mean to. You mean to for years.'},
      { on: 'left', do: 'Fetch a grown-up', say: 'Run and fetch a grown-up', note: 'Fetched a grown-up', set: (s) => { s.ines -= 2; }, next: turn('trouble'),
        after: 'You fetch the harbour master, and he saves the seal. Then he sees the broken door. Ines gets the blame, and she isn’t allowed out for a month. She doesn’t speak to you for most of a year.'},
    ],
  },

  window: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], smashed: true, fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: ['Your little brother Theo is seven now, and he follows you everywhere. This morning he threw a stone as hard as he could, and it went through the harbour master’s front window.', 'The harbour master comes out in his socks, and he’s furious. Theo’s too frightened to speak. He looks at you.'],
    choices: [
      { on: 'harbourmaster', do: 'Say it was you', say: '“It was me,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'You have to sweep the harbour office every Saturday until Christmas. Theo comes with you every week, sits on a bucket and tells you facts about squid. He never says thank you, but he never misses a Saturday.'},
      { on: 'theo', do: 'Stand by Theo', say: 'Stand next to Theo until he owns up', note: 'Stood behind Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: 'It takes him a while. “It was me,” he says, very quietly. The harbour master looks at him for a long time, and then he hands him a dustpan. “Come on, then,” he says. “Help me clear it up.” Theo never forgets that you stood next to him.'},
      { on: 'you', do: 'Say nothing', say: 'Say nothing', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: '“I thought so,” the harbour master says to Theo. Theo looks at you, just once. He has to sweep the harbour office for six Saturdays, on his own. Nobody ever mentions it again. You both remember it.'},
    ],
  },

  adrift: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], adrift: true, fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: ['Your little brother Theo is seven now, and he follows you everywhere. This morning he wanted to know if a boat would come home by itself, like a cat. So he untied one.', 'It’s the harbour master’s boat, and it’s halfway across the bay. The harbour master comes out in his socks, and he’s furious. Theo’s hiding the rope behind his back. He looks at you.'],
    choices: [
      { on: 'harbourmaster', do: 'Say it was you', say: '“It was me,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'You have to scrape other people’s boats clean every Saturday until Christmas. Theo comes with you every week, sits on a bucket and tells you facts about squid. He never says thank you, but he never misses a Saturday.'},
      { on: 'theo', do: 'Stand by Theo', say: 'Stand next to Theo until he owns up', note: 'Stood by Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: 'It takes him a while. Then he holds out the rope. “It was me,” he says, very quietly. The harbour master looks at him for a long time. “Come on, then,” he says. “Help me fetch it.” The three of you row out after it, and he lets Theo steer. Theo never forgets that you stood next to him.'},
      { on: 'you', do: 'Say nothing', say: 'Say nothing', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: '“I thought so,” the harbour master says to Theo. Theo looks at you, just once. He has to scrape other people’s boats clean for six Saturdays, on his own. Nobody ever mentions it again. You both remember it.'},
    ],
  },

  lobsters: {
    asks: ['harbourmaster', 'Which of you?'],
    age: 12, place: 'quay', cast: ['harbourmaster', 'theo', 'you'], lobsters: true,
    prelude: ['Your little brother Theo is seven now, and he follows you everywhere. This morning he felt sorry for the lobsters in the harbour tank, because one of them waved at him. So he let them all out.', 'Now there are forty lobsters walking along the quay. Theo’s got wet sleeves and a bucket. “Help me,” he says.'], play: PLAY.lobsters,
    fuse: { ask: '“Which of you?”', secs: 7, idle: 2, late: 'You take too long to say anything.' },
    text: (s) => [got(s, 'lobsters').told && !got(s, 'lobsters').score ? 'You don’t catch a single one. Theo’s quite pleased about it.' : `You get ${got(s, 'lobsters').told ? inWords(got(s, 'lobsters').score) : 'a dozen'} of them into the bucket. Theo lets one of them out again, because it’s the one that waved.`, 'The harbour master comes out in his socks, and he’s furious. Theo’s too frightened to speak. He looks at you.'],
    choices: [
      { on: 'harbourmaster', do: 'Say it was you', say: '“It was me,” you say', note: 'Took the blame for Theo', set: (s) => { s.theo += 2; s.window = 'took'; }, next: turn('lastrow'),
        after: 'You have to scrub the lobster tank every Saturday until Christmas. Theo comes with you every week, sits on a bucket and tells you facts about squid. He never says thank you, but he never misses a Saturday.'},
      { on: 'theo', do: 'Hold his hand', say: 'Hold Theo’s hand until he owns up', note: 'Stood by Theo', set: (s) => { s.theo += 2; s.window = 'stood'; }, next: turn('lastrow'),
        after: 'It takes him a while. “It was me,” he says, very quietly. “One of them waved.” The harbour master looks at him for a long time. Then he starts picking up lobsters, in his socks. “Come on, then,” he says. “Help me.” Theo never forgets that you stood next to him.'},
      { on: 'right', do: 'Say nothing', say: 'Take a step away from him, and say nothing', note: 'Let Theo take it alone', set: (s) => { s.theo -= 1; s.window = 'silent'; }, next: turn('lastrow'),
        after: '“I thought so,” the harbour master says to Theo. Theo looks at you, just once. He has to scrub the lobster tank for six Saturdays, on his own. Nobody ever mentions it again. You both remember it.'},
    ],
  },

  lastrow: {
    asks: ['grandad', 'Don’t tell your mum.'],
    age: 15, place: 'room', cast: ['grandad', 'you-bed'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad’s memory is going. Last week he put his glasses in the breadbin, and called you by his brother’s name.', 'Today he’s taken all his tools down to clean them, and he can’t remember where they go. “I know what goes next to what,” he says. “I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'You got every tool back on the right nail, and Grandad was so pleased that he fetched the neighbours to look.' : 'You put the tools back as best you could, and Grandad said it was perfect. That night you heard him out there, moving them all round.', 'A week later he wakes you up before it’s light, in his good jumper. He’s finally finished the boat that he’s been building all your life, and he wants you to take him out in it.', '“Don’t tell your mum,” he says.'],
    choices: [
      { on: 'grandad', do: 'Take him', say: 'Take him out in the boat', note: 'Took Grandad round the Point', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'you'] },
        after: (s) => ['The sea’s flat calm. When you get to the lighthouse he stops rowing, and looks up at the lamp.', grandadTale(s), 'He dies that November, in his sleep. You’ll always have had that morning.']},
      { on: 'right', do: 'Wake Mum', say: 'Wake Mum and ask her to come too', note: 'Took Grandad and Mum out in the boat', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'mum', 'you'] },
        after: (s) => ['Mum’s up before you’ve finished asking. She rows, in her dressing gown. Grandad sits at the front and sings something rude.', `When you get to the lighthouse he stops singing, and looks up at the lamp. ${grandadTale(s)} Mum had never heard any of this.`, 'He dies that November, in his sleep. At the funeral somebody asks Mum for one happy memory, and she tells them about the boat.']},
      { on: 'window', do: 'Say it’s too rough', say: 'Tell him it’s too rough today', note: 'Told Grandad it was too rough', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['It isn’t rough. You can both see that through the window. “So it is,” he says, kindly, and he goes back to bed in his good jumper.', 'He dies that November, in his sleep. He never did go out in his boat. You think about that for years.']},
    ],
  },

  step: {
    asks: ['grandad', 'I’m waiting to be let in.'],
    age: 15, place: 'point', step: true, cast: ['grandad', 'you'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad’s memory is going. Last week he put his glasses in the breadbin, and called you by his brother’s name.', 'Today he’s taken all his tools down to clean them, and he can’t remember where they go. “I know what goes next to what,” he says. “I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'You got every tool back on the right nail, and Grandad was so pleased that he fetched the neighbours to look.' : 'You put the tools back as best you could, and Grandad said it was perfect. That night you heard him out there, moving them all round.', 'A week later you wake up and his bed’s empty. You look all over Merrow for him. At last you find him up at the old lighthouse, sitting on the doorstep on his own, in his slippers.'],
    choices: [
      { on: 'grandad', do: 'Sit with him', how: 'hold', say: 'Sit down next to him', note: 'Waited on the step with Grandad', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { step: 'all' },
        after: (s) => ['His hands are cold, so you hold them. You sit there together until the sun’s up. Then he looks up at the lamp.', grandadTale(s), 'After that he lets you walk him home. He dies that November, in his sleep. You’ll always have had that morning.']},
      { on: 'town', do: 'Fetch Mum', say: 'Run home and fetch Mum', note: 'Fetched Mum to sit on the step', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { step: 'all', cast: ['grandad', 'mum', 'you'] },
        after: (s) => ['Mum comes up the hill in her dressing gown, with a flask and two coats. She isn’t cross. The three of you sit in a row on the doorstep and drink tea.', `Then Grandad looks up at the lamp. ${grandadTale(s)} Mum had never heard any of this.`, 'He dies that November, in his sleep. At the funeral somebody asks Mum for one happy memory, and she tells them about the doorstep.']},
      { on: 'left', do: 'Take him home', say: 'Tell him there’s nobody in, and take him home', note: 'Took Grandad home', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['“Isn’t there?” he says. “No. I suppose not.” He starts to tell you something about the night you were born, and then he loses it. You take his arm, and walk him home.', 'He dies that November, in his sleep. You never find out what he was going to tell you.']},
    ],
  },

  launch: {
    asks: ['grandad', 'What’s this for?'],
    age: 15, place: 'quay', launch: true, bunting: true, cast: ['crowd', 'mum', 'grandad', 'you'],
    first: { place: 'shed', cast: ['grandad', 'you'], step: false, launch: false, bunting: false },
    prelude: ['Grandad’s memory is going. Last week he put his glasses in the breadbin, and a chisel in the fridge.', 'Today he’s taken all his tools down to clean them, and he can’t remember where they go. “I know what goes next to what,” he says. “I just can’t see it.”'], play: SOLVE.shelf,
    text: (s) => [got(s, 'shelf').won ? 'You got every tool back on the right nail, and Grandad was so pleased that he fetched the neighbours to look.' : 'You put the tools back as best you could, and Grandad said it was perfect. That night you heard him out there, moving them all round.', 'And he’s finally finished the boat that he’s been building all your life. Today half of Merrow’s come to see it go into the water. There’s a flag, and a cake.', 'Grandad’s supposed to make a speech. He looks at all the faces. “What’s this for?” he whispers to you. “Don’t tell them I’ve forgotten.”'],
    choices: [
      { on: 'launch', do: 'Row away with him', say: 'Get in the boat with him and row away', note: 'Took Grandad out before the speeches', set: (s) => { s.truth = true; s.brave++; }, next: turn('fair'), show: { place: 'boat', cast: ['grandad', 'you'], bunting: false },
        after: (s) => ['You’re out in the bay before anybody can stop you. It’s quiet out there. When you get to the lighthouse he looks up at the lamp.', grandadTale(s), 'He dies that November, in his sleep. You’ll always have had that day.']},
      { on: 'mum', do: 'Get Mum to help him', say: 'Get Mum to stand next to him and help', note: 'Launched the boat with Grandad and Mum', set: (s) => { s.truth = true; s.mum += 2; }, next: turn('fair'), show: { cast: ['crowd', 'grandad', 'mum', 'you'] },
        after: (s) => ['They break the bottle on the boat together. It takes three goes, and everybody cheers. When they’ve all gone home, the three of you sit in the boat and finish the cake.', `Then Grandad looks over at the lighthouse. ${grandadTale(s)} Mum had never heard any of this.`, 'He dies that November, in his sleep. At the funeral somebody asks Mum for one happy memory, and she tells them about the cake.']},
      { on: 'crowd', do: 'Make the speech', say: 'Make the speech for him', note: 'Made Grandad’s speech for him', set: (s) => { s.rough = true; }, next: turn('fair'),
        after: ['You’re good at it. You get two laughs and a big cheer. Grandad claps politely with everybody else, and asks the man next to him whose boat it is.', 'He dies that November, in his sleep. You remember that he’d had his mouth open, just before you started. You never find out what he was going to say.']},
    ],
  },

  robin: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', -37, 90]],
    age: 18, place: 'fair', cast: ['robin', 'you'],
    prelude: ['It’s three years since Grandad died, and you and Ines look after his boatyard now.', 'Every summer the travelling fair comes to Merrow. This year you’ve been every night, because of Robin, who works on the bumper cars. Tonight’s the last night. When everybody’s gone home, Robin lets you on for nothing, and gets into the pink car. “You’ll never catch me,” says Robin.'], play: PLAY.bumps, fuse: { ask: 'Say something', secs: 9, idle: 2, late: 'Neither of you says it in time.' },
    text: (s) => [`${!got(s, 'bumps').told ? 'You do catch Robin, about seven times.' : got(s, 'bumps').score < 3 ? 'You don’t, or hardly ever. Robin’s had a lot of practice.' : `You catch Robin ${inWords(got(s, 'bumps').score)} times. Robin says it was ${inWords(Math.max(1, got(s, 'bumps').score - 3))}.`} Then the music stops, and it’s just the two of you.`, '“We pack up at six,” says Robin. “It’s eleven towns a year, and this is the only one I ever mind leaving.”', 'You’ve been trying to say something all week.'],
    choices: [
      { on: 'robin', do: 'Kiss Robin', how: 'hold', say: 'Kiss Robin', note: 'Kissed Robin at the fair', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It’s a very good kiss. In the morning the fair’s gone, and there’s just a square of yellow grass where it was. But you’ve got Robin’s phone number, written on your arm. You copy it out three times, to be safe.'},
      { on: 'envelope', do: 'Promise to write', say: '“I’ll write to you,” you say', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: 'You write, and Robin writes back. You hadn’t expected that. The letters come from all over the country. They’re funny, and badly spelled, and they go on for years. You keep them in the flour tin, where Theo won’t look.'},
      { on: 'you', do: 'Shake hands', say: 'Shake hands and say goodbye', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: '“That’s very polite of you,” says Robin, and shakes your hand, and holds it for a second too long. In the morning the fair’s gone, and there’s just a square of yellow grass where it was. You walk round it for weeks.'},
    ],
  },

  wheel: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', 0, 50, 'bare']],
    age: 18, place: 'wheel', cast: ['robin', 'you'], fuse: { ask: 'Say something', secs: 9, idle: 2, late: 'Neither of you says it in time.' },
    first: { props: [] },
    prelude: ['It’s three years since Grandad died, and you and Ines look after his boatyard now.', 'Every summer the travelling fair comes to Merrow. This year you’ve been every night, because of Robin, who works on the big wheel. Tonight’s the last night, and you’re having one ride together.', 'Then somebody switches it off and goes home, with you both still at the top. “If we light the lamps, they’ll see us,” says Robin. The switches are under the seat.'], play: SOLVE.wheel,
    text: (s) => [got(s, 'wheel').won ? 'All the lamps come on. Down in the field a man looks up, waves, and goes home. He thinks you’re just being friendly. So you’re stuck up here until morning.' : 'You can’t get them all lit, and nobody sees you. So you’re stuck up here until morning.', '“We pack up at six,” says Robin. “It’s eleven towns a year, and this is the only one I ever mind leaving.”', 'You’ve been trying to say something all week.'],
    choices: [
      { on: 'robin', do: 'Kiss Robin', how: 'hold', say: 'Kiss Robin', note: 'Kissed Robin on the big wheel', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It’s a very good kiss. At six in the morning the wheel starts up again, and you go round three times before either of you notices. By lunchtime the fair’s gone, and there’s just a square of yellow grass where it was. But you’ve got Robin’s phone number, written on your arm. You copy it out three times, to be safe.'},
      { on: 'envelope', do: 'Promise to write', say: 'Promise to write', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: 'They get you down at six in the morning, and by lunchtime the fair’s gone. But you write, and Robin writes back. You hadn’t expected that. The letters come from all over the country. They’re funny, and badly spelled, and they go on for years. You keep them in the flour tin, where Theo won’t look.'},
      { on: 'you', do: 'Shake hands', say: 'Shake hands when you get down', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: 'They get you down at six in the morning. “That’s very polite of you,” says Robin, and shakes your hand, and holds it for a second too long. By lunchtime the fair’s gone, and there’s just a square of yellow grass where it was. You walk round it for weeks.'},
    ],
  },

  gallopers: {
    asks: ['robin', 'We pack up at six.'],
    props: [['envelope', 0, 33, 'bare']],
    age: 18, place: 'gallopers', weather: 'rain', cast: ['robin', 'you'], fuse: { ask: 'You’re level', secs: 9, idle: 2, late: 'And then you’re not level any more.' },
    first: { props: [] },
    prelude: ['It’s three years since Grandad died, and you and Ines look after his boatyard now.', 'Every summer the travelling fair comes to Merrow. This year you’ve been every night, because of Robin, who works on the merry-go-round. Tonight’s the last night. It’s pouring with rain and nobody else has come, so Robin starts it up just for you.', 'But the organ’s so old that it’s forgotten its tune. “You try,” says Robin.'], play: SOLVE.organ,
    text: (s) => [got(s, 'organ').won ? 'The organ plays the whole tune, and Robin gets on the horse next to yours. You feel as if you’ve known that tune all your life.' : 'The organ gives up after four notes. Robin gets on the horse next to yours, and hums the rest.', '“We pack up at six,” says Robin. “It’s eleven towns a year, and this is the only one I ever mind leaving.”', 'You’ve been trying to say something all week. But when your horse goes up, Robin’s goes down. You’re only level for a second at a time.'],
    choices: [
      { on: 'robin', do: 'Kiss Robin', how: 'hold', say: 'Kiss Robin, when you’re level', note: 'Kissed Robin on the merry-go-round', set: (s) => { s.robin = 2; }, next: 'letter',
        after: 'It takes a few goes to get it right, because of the horses. Then it’s a very good kiss. In the morning the fair’s gone, and there’s just a square of yellow grass where it was. But you’ve got Robin’s phone number, written on your arm. You copy it out three times, to be safe.'},
      { on: 'envelope', do: 'Promise to write', say: 'Promise to write', note: 'Wrote letters to Robin', set: (s) => { s.robin = 1; }, next: 'letter',
        after: 'You write, and Robin writes back. You hadn’t expected that. The letters come from all over the country. They’re funny, and badly spelled, and they go on for years. You keep them in the flour tin, where Theo won’t look.'},
      { on: 'you', do: 'Shake hands', say: 'Shake hands when it stops', note: 'Shook Robin’s hand', set: (s) => { s.robin = 0; }, next: 'letter',
        after: '“That’s very polite of you,” says Robin, and shakes your hand, and holds it for a second too long. In the morning the fair’s gone, and there’s just a square of yellow grass where it was. You walk round it for weeks.'},
    ],
  },

  // ───────────────────────────── The fork ─────────────────────────────
  letter: {
    asks: ['theo-teen', 'Are you going to go?'],
    props: [['sign', -35, 88]],
    age: 19, place: 'quay', cast: ['theo-teen', 'mum', 'you'], ship: true, train: true,
    text: (s) => ['It’s time to decide what to do with your life, and this week there are three choices.', byGift(s, 'The music college in the city has offered you a place.', 'A firm of architects in the city has offered you a job.', 'A newspaper in the city has offered you a job.') + ' There’s a train on Thursday.', `Or you could stay, and build boats with Ines. She’s already painted both your names on the sign.${s.ines < 0 ? ' It’s her way of saying that she’s forgiven you.' : ''}`, 'Or there’s a ship in the harbour, the Halcyon. She’s going all the way round the world, and she needs one more pair of hands.'],
    choices: [
      { on: 'sign', do: 'Stay and build boats', say: 'Stay in Merrow and build boats', note: 'Stayed in Merrow', set: (s) => { s.path = 'harbour'; s.ines++; s.theo++; }, next: 'yard', show: { place: 'shed', cast: ['ines-teen', 'you'], sign: true },
        after: 'You turn the city down, and you walk to the boatyard. “You’ve put the S on backwards,” you tell Ines. “I know,” she says. “I wanted to see if you’d come and fix it.”'},
      { on: 'train', do: 'Go to the city', say: 'Take the train to the city', note: 'Took the train to the city', set: (s) => { s.path = 'city'; }, next: 'thief', show: { place: 'station', cast: ['mum', 'you'], leaving: true },
        after: 'Mum makes you enough sandwiches for nine people. On the platform she does up your top button, undoes it again, and gets out of the way. An hour later you can’t hear the sea. It’s the first time in your life.'},
      { on: 'ship', do: 'Go to sea', say: 'Go to sea on the Halcyon', note: 'Went to sea', set: (s) => { s.path = 'sea'; s.brave++; }, next: 'stowaway', show: { place: 'ship', cast: ['you'], leaving: true },
        after: 'You’ve got eleven minutes to pack. Mum runs the whole length of the quay after the ship, shouting. You think she’s shouting “stop”. A year later you work out that it was “socks”.'},
    ],
  },

  // ───────────────────────────── The harbour ─────────────────────────────
  yard: {
    asks: ['ines-adult', 'Say something.'],
    props: [['paper', -34, 88]],
    age: 25, place: 'shed', cast: ['jacket', 'ines-adult', 'you'],
    text: ['The boatyard’s in trouble. You and Ines build wooden boats, and nobody wants them now, because plastic ones are cheaper. You’ve been living on soup since January.', 'Then a man in a very clean jacket offers to buy the place. He wants to knock it down and build flats. It’s more money than your family’s ever seen. Ines is waiting for you to say something.'],
    choices: [
      { on: 'jacket', do: 'Sell it', say: 'Sell it, and split the money down the middle', note: 'Sold the yard', set: (s) => { s.yard = 'sold'; }, next: 'storm',
        after: 'You and Ines take half each. She goes travelling, and sends you a postcard from every country she hates. You buy Mum’s house for her. Some evenings you walk past the new flats. They’ve called them The Boatyard.'},
      { on: 'boatshed', do: 'Teach people to build', say: 'Keep it, and teach people to build their own', note: 'Turned the yard into a school', set: (s) => { s.yard = 'school'; s.ines += 2; }, next: 'storm',
        after: 'Your first class is a dentist, two sisters, and a boy who’s been sent by the court. The boats they build are terrible, and people cry when they float. By the summer there’s a waiting list. You never have to live on soup again.'},
      { on: 'paper', do: 'Borrow on Mum’s house', say: 'Keep it, and borrow money against Mum’s house', note: 'Bet Mum’s house on the yard', set: (s) => { s.yard = 'kept'; s.brave++; s.ines++; }, next: 'storm',
        after: 'If the boatyard fails, Mum will lose her house. You don’t dare tell her. You don’t sleep properly for three years. Then a film company orders forty rowing boats, and you pay it all back. “Oh, good,” says Mum. “I did wonder.” She’d known the whole time.'},
    ],
  },

  storm: {
    asks: ['ines-adult', 'He hasn’t got two hours.'],
    age: 31, place: 'quay', weather: 'storm', dark: true, cast: ['ines-adult', 'you'], fuse: { ask: 'Decide now', secs: 9, idle: 3, late: 'You can’t decide, and then it’s too late to do anything else.' },
    text: (s) => [`Your brother Theo’s a fisherman now, in the boat that Grandad built.${s.yard === 'sold' ? ' Ines is home for a week from her travels.' : ''}`, 'Today there’s a terrible storm. One by one all the boats come back to the harbour, except for Theo’s.', 'The lifeboat’s out on another rescue, and it can’t get here for two hours. Theo hasn’t got two hours. Ines is standing next to you, holding your coat.'],
    choices: [
      { on: 'boat', do: 'Go. On your own', say: 'Row out and look for him, on your own', note: 'Went out for Theo alone', whole: true, set: (s) => { s.theo += 3; s.brave += 2; }, play: PLAY.alone, done: (s) => { s.early = !got(s, 'alone').won; s.saved = got(s, 'alone').won; }, next: (s) => (s.early ? 'write' : 'robinback'), show: { place: 'boat', weather: 'storm', dark: true, cast: (s) => (s.early ? ['theo-adult'] : ['you', 'theo-adult']), alone: true },
        after: (s) => (s.saved ? ['You find him a mile out, holding on to his upturned boat, and singing to keep himself awake. You pull him in.', 'Then a wave hits you from the side. You both lean the same way at the same moment, and it goes past.', 'It’s dark by the time you get back. Neither of you can let go of the oars, and Ines has to undo your fingers one at a time. “Idiots,” she says, to every finger.'] : ['You find him a mile out, holding on to his upturned boat, and singing to keep himself awake. You pull him in. You give him the oars, because rowing will keep him warm.', 'Then a wave hits you from the side.', 'Theo rows all the way home in the dark. He thinks you’re sitting behind him, keeping quiet. You aren’t there.'])},
      { on: 'ines-adult', do: 'Take Ines', say: 'Ask Ines to row with you', note: 'Went out for Theo with Ines', if: (s) => s.ines >= 1, shut: 'You’d ask Ines to row with you, if you’d been a better friend to her.', set: (s) => { s.theo += 3; s.ines += 2; s.oars = true; }, play: PLAY.pair, next: 'robinback', show: { place: 'boat', weather: 'storm', dark: true, cast: ['ines-adult', 'theo-adult', 'you'] },
        after: (s) => (got(s, 'pair').won ? ['“Budge up,” says Ines, before you’ve finished asking. It takes the two of you four hours. You find Theo holding on to his upturned boat, singing to keep himself awake, and you bring him home.', got(s, 'pair').told && got(s, 'pair').score === 0 ? 'There isn’t a scratch on your boat. Ines loses her hat, and brings it up every year.' : 'Ines loses the feeling in two of her fingers, and never gets it back. She says they were the two she used least.'] : ['“Budge up,” says Ines, before you’ve finished asking. But the waves are too big, and your boat turns over. In the end it’s Theo who finds you. He’s sitting on his own upturned boat, singing. “Who’s rescuing who?” he says.', 'The three of you hold on, and sing, until the lifeboat comes. Ines loses the feeling in two of her fingers, and never gets it back.'])},
      { on: 'light', do: 'Light the lamp', say: 'Break into the lighthouse and light the lamp', note: 'Lit the lamp for Theo', if: (s) => s.book || s.truth, shut: 'There’s the old lighthouse. But you’ve never been up there, and nobody’s ever told you about it.', set: (s) => { s.theo += 3; s.book = true; s.litOnce = true; }, play: PLAY.theo, next: 'robinback', show: { place: 'quay', weather: 'storm', dark: true, beam: true, cast: ['ines-adult', 'theo-adult', 'you'] },
        after: (s) => [`You break the lock, and run up the hundred and twelve steps.${hasMatch(s) ? ' The matches are still in the tin.' : ''} It takes three goes, and most of the skin off your knuckles. Then the lamp catches, and it lights up the whole bay.`, got(s, 'theo').won ? 'Theo tells you afterwards that he’d given up. Then he saw the light, and he knew which way was home.' : 'You can’t hold the light on him, and his boat goes on to the rocks. But Theo doesn’t. He climbs out of the sea with one boot on, and shouts up at you to point that thing somewhere else.']},
      { on: 'left', do: 'Wait for the lifeboat', say: 'Wait for the lifeboat', note: 'Waited for the lifeboat', set: (s) => { s.theo -= 3; s.inland = true; }, next: 'robinback',
        after: 'They find him at midnight, alive. Everybody tells you that you did the right thing, and Theo’s the first to say so. But he sells the boat in the spring, and moves to a town a long way from the sea. He rings at Christmas.'},
    ],
  },

  robinback: {
    asks: ['robin-adult', 'It’s you!'],
    props: [['spanner', 30, 88]],
    age: 36, place: 'quay', cast: ['robin-adult', 'you'], van: true,
    prelude: ['There’s a van parked by the harbour, with half a merry-go-round on the back. Somebody’s underneath it, swearing. You’d know that voice anywhere. It’s Robin, from the fair.', '“Pass us that cog,” says Robin, without looking. “No. The other one.”'], play: SOLVE.cogs,
    text: (s) => [got(s, 'cogs').won ? 'Between you, you get the merry-go-round turning. Robin crawls out, covered in oil, and sees who’s been helping.' : 'You can’t get the merry-go-round to turn. Robin crawls out, covered in oil, and sees who’s been helping.', s.robin === 2 ? '“You never rang me,” says Robin. “I rang every day for a month,” you say. “It was a chip shop in Hull.” You’d copied the number down wrong.' : s.robin === 1 ? '“You stopped writing,” says Robin. “You stopped having an address,” you say. Then you both start laughing.' : '“You shook my hand,” says Robin. “I’ve been thinking about it for eighteen years.”', 'The van’s broken as well. It needs a new axle, and that’ll take a week.'],
    choices: [
      { on: 'robin-adult', do: 'Ask Robin to stay', say: 'Ask Robin to stay', note: 'Asked Robin to stay', set: (s) => { s.partner = 'robin'; s.how = 'axle'; s.juno = 'daughter'; }, next: 'theoasks', show: { carousel: true, cast: ['robin-adult', 'you', 'juno-small'] },
        after: ['“Take two weeks,” you say. Robin stays for forty-one years.', 'You put the merry-go-round up on the quay, and children ride on it for nothing every Sunday. Two years later you have a daughter. You call her Juno.']},
      { on: 'spanner', do: 'Just fix the axle', say: 'Fix the axle, and say goodbye', note: 'Fixed Robin’s axle', set: (s) => { s.juno = 'latch'; }, next: 'theoasks', show: { cast: ['juno-small', 'you'], van: false },
        after: ['You do a good job of it. Robin drives off on Tuesday, waving out of the window until the van’s gone round the bend.', 'The next spring a nine-year-old girl climbs in through the window of your workshop, and starts sanding one of your boats. Her name’s Juno. Nobody seems to be looking after her, so you do. You teach her to build boats.']},
      { on: 'van', do: 'Leave with Robin', say: 'Ask if there’s room for you in the van', note: 'Left with Robin and a merry-go-round', set: (s) => { s.partner = 'robin'; s.how = 'lift'; s.van = true; s.juno = 'daughter'; s.brave++; }, next: 'theoasks', show: { place: 'field', van: true, carousel: true, cast: ['robin-adult', 'you', 'juno-small'] },
        after: ['You leave a note for Ines, a note for Theo, and a casserole. After that you and Robin take the merry-go-round to eleven towns a year.', 'Two years later you have a daughter, born by the side of the road in a hailstorm. You call her Juno.']},
    ],
  },

  // ───────────────────────────── The city ─────────────────────────────
  credit: {
    asks: ['robin-adult', 'What will you tell them?'],
    age: 24, place: 'flat', cast: ['robin-adult', 'you'],
    prelude: (s) => ['Robin, from the fair, has turned up at your flat with one bag and a bad cough. That was in the autumn. Robin’s been sleeping on your sofa ever since.', byGift(s, 'Tonight, on the bus home, you get an idea for a song.', 'Tonight, on the bus home, you get an idea for a library.', 'Tonight, on the bus home, you get an idea for a book.') + ' It’s the best idea you’ve ever had. You write it down on nine old bus tickets, and by the time you’re home they’re all mixed up.'], play: (s) => ({ ...SOLVE.tickets, gift: s.gift }),
    text: (s) => [got(s, 'tickets').won ? 'You get them back in the right order, and it’s all there.' : 'You give up and go to bed. In the morning Robin’s put them back in the right order for you.', byGift(s, 'But the best part of the song, the part in the middle, isn’t yours. It’s in Robin’s writing. Robin made it up last week, doing the washing-up. Now a record company wants the song.', 'But the best part of the library, the big round window in the middle, isn’t yours. It’s in Robin’s writing. Robin drew it last week, doing the washing-up. Now the council wants to build the library.', 'But the best line in the book, the one in the middle, isn’t yours. It’s in Robin’s writing. Robin made it up last week, doing the washing-up. Now a publisher wants the book.'), 'They want to know whose name to put on it.'],
    choices: [
      { on: 'you', do: 'Just mine', say: 'Tell them it’s all yours', note: 'Put your own name on it', set: (s) => { s.fame = 2; s.robin = -2; s.stole = true; }, next: 'curtain',
        after: (s) => `It’s only a small lie, and it makes you famous. ${byGift(s, 'By June your song’s on the radio.', 'By June your library’s in all the magazines.', 'By June your book’s in every shop window.')} Robin hears you tell a reporter that you thought of it all by yourself, on a bus. Robin doesn’t say anything. A week later you come home, and Robin’s gone. The spare key’s on the mat.`},
      { on: 'desk', do: 'Both of ours', say: 'Tell them it belongs to both of you', note: 'Shared it with Robin', set: (s) => { s.fame = 1; s.partner = 'robin'; s.how = 'sofa'; s.robin = 3; }, next: 'curtain',
        after: 'Robin reads the contract four times, and then has to go and stand outside for a minute. It does well for both of you. By the winter you’re in love, which surprises nobody but you. Every Sunday you work at the same table, passing one pencil back and forth.'},
      { on: 'robin-adult', do: 'Robin’s', say: 'Tell them it’s all Robin’s', note: 'Gave it all to Robin', set: (s) => { s.fame = 0; s.gave = true; s.robin = 2; }, next: 'curtain',
        after: (s) => ['It makes Robin famous. Robin goes all over the world with it, and rings you from hotel bathrooms. “They keep asking how I thought of it,” says Robin. “I tell them I had help.” Nobody ever asks who.', byGift(s, 'One day, in a shop, the person in front of you is humming it. You don’t say anything.', 'One day you go and look at it. A small boy’s lying on the floor under the round window, staring up. You don’t say anything.', 'One day the person next to you on the bus is reading it, and gets to the best line, and smiles. You don’t say anything.')]},
    ],
  },

  thief: {
    age: 21, place: 'street', weather: 'rain', bike: true, cast: ['you'],
    text: (s) => [byGift(s, 'You’ve been in the city for two years. You study music all day, and write your own songs at night.', 'You’ve been in the city for two years. You draw car parks for other people all day, and your own buildings at night.', 'You’ve been in the city for two years. You write about weddings for the newspaper all day, and your own stories at night.'), 'Tonight you’re walking home in the rain when a boy on a bicycle pulls your bag off your shoulder. All your work’s in it. There isn’t another copy.'],
    choices: [
      { on: 'bike', do: 'Run after him', say: 'Run after him', note: 'Chased a thief across the city', set: (s) => { s.brave++; }, play: PLAY.thief, next: 'credit', show: { bike: false, cast: ['you', 'juno-small'] },
        after: (s) => (got(s, 'thief').won ? ['You catch him by the canal, when the chain comes off his bicycle. He’s about twelve. Neither of you can speak for a while.', '“It’s only paper,” he says, and gives you the bag back. He’s hungry, so you buy him a pie.'] : ['You lose him by the canal. You walk home, and you don’t sleep.', 'In the morning the bag’s on your doorstep, with everything still in it. He’s written on the top page, in pencil. “The third one is the best,” it says.'])},
      { on: 'you', do: 'Shout at him', say: 'Shout at him', note: 'Shouted at a thief', set: () => {}, next: 'credit',
        after: '“There’s only paper in there!” you shout. He stops, and has a look. You’re right. He hangs the bag on somebody’s gate, and rides off, shaking his head.'},
      { on: 'left', do: 'Let him go', say: 'Let him go, and start again', note: 'Started again from nothing', set: () => {}, next: 'credit',
        after: 'You go home, and do it all again from memory. You can’t remember most of it. But the bits you do remember turn out to be the good bits.'},
    ],
  },

  curtain: {
    age: 30, place: 'hall', cast: ['you'], fuse: { ask: 'They’re calling your name', secs: 9, idle: 2, late: 'You’re still holding the phone when the curtain goes up.' },
    text: (s) => [byGift(s, 'You’re doing well now. Tonight two thousand people have come to hear you play.', 'You’re doing well now. Tonight your biggest building opens, and two hundred people have come to hear you speak.', 'You’re doing well now. Tonight your book might win a prize, and two hundred people have come to hear you read.'), 'Just before you go on, your brother Theo rings from Merrow. “Mum’s had a fall,” he says. “She says she’s fine. She isn’t. She keeps asking when you’ll be here.”', 'There’s one last train home tonight.'],
    choices: [
      { on: 'right', do: 'Catch the last train', say: 'Leave now, and catch the last train', note: (s) => (got(s, 'train').won ? 'Caught the last train home to Mum' : 'Got home to Mum on a milk lorry'), set: (s) => { s.mum += 2; s.theo++; s.fame = Math.max(0, s.fame - 1); }, play: PLAY.train, stand: { place: 'station', cast: ['you'], dark: true }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { place: 'station', cast: ['you'], dark: true },
        after: (s) => (got(s, 'train').won ? 'They have to do the show without you. You jump in through the last door just as the train’s leaving. Mum’s in bed, with her arm in a sling. “I told him not to ring,” she says, and moves over to make room for you. You have eleven more days with her, and she beats you at cards on ten of them.' : ['You miss it by a few seconds. So you walk out to the main road in your good shoes, and a milk lorry stops for you. You’re home by six in the morning, smelling of yoghurt.', 'Mum’s in bed, with her arm in a sling. “I told him not to ring,” she says, and moves over to make room for you. You have ten more days with her, and she beats you at cards on nine of them.'])},
      { on: 'phone', do: 'Let Mum listen', say: 'Ask Theo to hold the phone up, so that she can listen', note: 'Let Mum listen down the phone', set: (s) => { s.mum += 2; s.theo++; }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { curtain: 'open' },
        after: ['You do the whole thing for a room full of strangers, and for her. When everybody claps, you can just hear her voice on the phone. “That’s mine, that is,” she’s telling somebody.', 'You go home the next day. She lives until the spring, and you’re there for most of it.']},
      { on: 'curtain', do: 'Go on stage', say: 'Go on stage, and catch the first train in the morning', note: 'Went on stage, and caught the morning train', set: (s) => { s.fame++; s.late = true; }, next: (s) => (s.partner ? 'offer' : 'stairs'), show: { curtain: 'open' },
        after: 'You’re the best you’ve ever been. Then you catch the first train home. Theo’s waiting for you on the platform, and you can tell from the way he’s standing. Mum died in the night.'},
    ],
  },

  offer: {
    asks: ['robin-adult', 'It’s up to you.'],
    props: [['suitcase', -28, 88], ['cot', 38, 89]],
    age: 37, place: 'flat', cast: ['robin-adult', 'you'],
    text: (s) => ['You and Robin have been together for thirteen years. You’ve always wanted a child, and now one’s on the way. You’re going to call her Juno.', `But this week you’ve also been offered the biggest job of your life. ${byGift(s, 'It’s a whole year of concerts, all round the world.', 'It’s a whole year abroad, putting up the biggest thing you’ve ever drawn.', 'It’s a whole year of travelling, and writing about whatever you like.')}`, '“It’s up to you,” says Robin. It doesn’t sound as if it is.'],
    choices: [
      { on: 'robin-adult', do: 'Stay at home', say: 'Turn the job down, and stay at home', note: 'Stayed home for Juno’s first year', set: (s) => { s.juno = 'daughter'; s.duck = true; }, next: 'theoasks', show: { cast: ['robin-adult', 'you', 'juno-small'] },
        after: 'Somebody else gets the job. Juno says her first word to you, at four in the morning. It’s “duck”. You’ve won prizes, and none of them ever felt like that.'},
      { on: 'suitcase', do: 'Go, and write home', say: 'Take the job, and write home every day', note: 'Went away and wrote every day', set: (s) => { s.juno = 'daughter'; s.fame++; s.away = true; }, next: 'theoasks', show: { cast: ['robin-adult', 'juno-small', 'you'] },
        after: 'You do write home, every single day. But you miss her first tooth, her first word and her first steps. When you come back, a small girl opens the door, looks at you politely, and shouts, “Robin, there’s someone here.”'},
      { on: 'cot', do: 'Take them both with you', say: 'Take the job, and take Robin and the baby with you', note: 'Took Juno round the world', set: (s) => { s.juno = 'daughter'; s.brave++; s.duck = true; }, next: 'theoasks', show: { place: 'station', cast: ['robin-adult', 'you', 'juno-small'], leaving: true },
        after: 'It’s madness, and it’s the best year of your life. Juno gets her first tooth in an airport, and takes her first steps on a night train, with nine strangers holding out their arms. You do the job badly, and you don’t care.'},
    ],
  },

  stairs: {
    asks: ['juno-small', 'Hello.'],
    props: [['telephone', -34, 88]],
    age: 37, place: 'flat', cast: ['juno-small', 'you'], night: true,
    text: (s) => ['You live on your own now, and you work most nights.', `There’s a girl who sits on the stairs outside your flat. She’s about nine, and her name’s Juno. ${byGift(s, 'She says she can hear you playing through the floor.', 'She says she’s seen the drawings you throw away, and some of them are good.', 'She says she can hear you typing through the floor.')} She lives in the flat above, and there’s always shouting up there.`, 'Tonight something smashes. Juno looks at your door. She doesn’t ask.'],
    choices: [
      { on: 'juno-small', do: 'Let her in', say: 'Leave your door open for her', note: 'Left the door open for Juno', set: (s) => { s.juno = 'mine'; }, next: 'theoasks',
        after: 'The first time, she stays for ten minutes. The next time, she stays for tea. You never ask about the shouting. You just buy more fish fingers. After three years you adopt her. The form asks what you are to her, and she fills it in herself. She writes “mine”.'},
      { on: 'telephone', do: 'Ring for help', say: 'Ring somebody who can help her', note: 'Rang for help for Juno', set: (s) => { s.juno = 'rang'; }, next: 'theoasks', show: { cast: ['you'] },
        after: 'Two kind women come and take her somewhere safe. She looks back at your window from the car. Everybody says it was the right thing to do, and it was. But nobody can tell you where she’s gone, and you never stop wondering.'},
      { on: 'desk', do: 'Shut your door', say: 'Shut your door, and go back to work', note: 'Shut the door', set: (s) => { s.juno = 'upstairs'; s.fame++; }, next: 'theoasks', show: { cast: ['you'] },
        after: (s) => `You tell yourself it’s none of your business. In the spring the flat upstairs is empty, and there’s a note under your door. ${byGift(s, '“I could hear you playing,” it says. “It helped.”', 'It’s one of your own drawings, one that you’d thrown away. “It helped,” she’s written on the back.', '“I could hear you typing,” it says. “It helped.”')}`},
    ],
  },

  // ───────────────────────────── The sea ─────────────────────────────
  stowaway: {
    asks: ['juno-small', 'Don’t tell.'],
    age: 23, place: 'ship', cast: ['juno-small', 'you'], tarp: true,
    text: ['You’ve been working on the Halcyon for four years. Today, three days out at sea, you lift up a sheet of canvas and find a girl hiding underneath.', 'She’s about nine, and her name’s Juno. She’s been living on limes.', 'The captain has a rule about stowaways. He puts them off at the next port. But the next port’s a dangerous place for a child on her own.'],
    choices: [
      { on: 'tarp', do: 'Hide her', say: 'Keep her hidden until it’s safe for her to get off', note: 'Hid Juno on the ship', set: (s) => { s.juno = 'limes'; s.brave++; }, next: 'wedding',
        after: 'You hide her for nineteen days, and share all your meals with her. On the twentieth day you reach a port where she’s got an aunt, who picks her straight up off the ground. “Write to me,” says Juno. You do.'},
      { on: 'juno-small', do: 'Speak up for her', say: 'Take her to the captain and speak up for her', note: 'Spoke up for Juno', set: (s) => { s.juno = 'limes'; s.spoke = true; }, next: 'wedding',
        after: '“She’s got no papers,” says the captain. “Nor had I,” you say, which isn’t true. “Nor had I,” says the cook, which is. One after another the whole crew says it. So the captain lets her stay, until you can get her to an aunt who wants her. “Write to me,” says Juno. You do.'},
      { on: 'funnel', do: 'Tell the captain', say: 'Tell the captain that she’s here', note: 'Gave Juno up to the captain', set: (s) => { s.juno = 'lost'; }, next: 'wedding', show: { cast: ['you'] },
        after: 'He puts her off at the next port. She doesn’t cry, or call you anything. She just looks at your face, as if she’s learning it. For years you look for her in every port you stop at. You never find her.'},
    ],
  },

  wedding: {
    props: [['money', -6, 88], ['envelope', 28, 88]],
    age: 29, place: 'port', cast: ['you'],
    text: ['You’re on the other side of the world when a letter comes from your brother Theo. “Mum’s ill,” it says. “She told me not to tell you. Also, I’m getting married on the 14th, and I want you standing next to me.”', 'It’s the 9th today. You could just about get home in time, but it would cost everything you’ve got.'],
    choices: [
      { on: 'boats', do: 'Go home. Now', say: 'Spend everything you’ve got, and go home', note: (s) => (got(s, 'course').won ? 'Got home for Theo’s wedding' : 'Got home late for Theo’s wedding'), set: (s) => { s.theo += 3; s.mum += 2; }, play: SOLVE.course, next: 'gale', show: { place: 'quay', cast: ['theo-adult', 'you', 'mum-old'], bunting: true },
        after: (s) => [got(s, 'course').won ? 'You get there with a few minutes to spare, and salt on your boots. Theo’s standing at the front of the church, with an empty space next to him. He’s been keeping it for you.' : 'You’re too late. The wedding’s over, and there’s confetti all down the hill. But Theo’s still in his good suit. “Right,” he says, and shouts to everybody, and they do the whole thing again in Mum’s kitchen, with you standing next to him.', 'Afterwards Mum dances with you, for one song, holding on to the worktop. You both know it’s the last time.']},
      { on: 'money', do: 'Send money', say: 'Send Theo the money instead', note: 'Sent money to the wedding', set: (s) => { s.gap = true; }, next: 'gale',
        after: 'It’s a lot of money, and it does a lot of good. Mum gets the best doctor there is, and two more years. Theo sends you a photograph of the wedding. Everybody’s squashed up on one side, and on the other there’s a gap, about as wide as you.'},
      { on: 'envelope', do: 'Write and explain', say: 'Write back, and explain why you can’t come', note: 'Missed the wedding', set: (s) => { s.theo -= 3; s.gap = true; s.late = true; }, next: 'gale',
        after: 'You write three pages, about how busy you are, and how next year will be easier. Theo doesn’t answer until the spring. “Mum died on Sunday,” he writes. “I thought you’d want to know.”'},
    ],
  },

  gale: {
    props: [['wheel', 14, 88]],
    age: 33, place: 'ship', weather: 'storm', dark: true, cast: ['you'],
    text: ['You’re still on the Halcyon, and tonight she’s caught in the worst storm you’ve ever seen. The captain’s broken his arm, and there’s nobody at the wheel.', 'About a mile away there’s a gap in the storm. You can see stars through it. It’s closing.', '“Who’s steering?” somebody shouts. Everybody looks at you.'],
    fuse: { ask: '“Who’s steering?”', secs: 9, idle: 1, late: 'You take too long to decide, and the gap closes.' },
    choices: [
      { on: 'wheel', do: 'Take the wheel', say: 'Take the wheel, and steer for the gap', note: (s) => (got(s, 'gale').won ? 'Steered the Halcyon through the gap' : 'Very nearly steered the Halcyon through the gap'), set: (s) => { s.brave++; }, play: PLAY.gale, next: 'halcyon', show: { weather: 'clear', dark: false, lamps: true },
        after: (s) => (got(s, 'gale').won ? ['You come out on the other side into calm water and starlight, so suddenly that the cook falls over. Everybody’s safe.', 'The captain looks at you, still holding on to the wheel. “It suits you,” he says.'] : ['You nearly make it. The last wave takes the mast, the chickens and the captain’s piano, and then it puts you down in calm water on the other side.', 'You count everybody, and then you count them again. They’re all there. “It suits you,” the captain says, looking at you holding on to the wheel.'])},
      { on: 'left', do: 'Turn and run', say: 'Turn the ship round, and run from the storm', note: 'Ran before the storm', set: () => {}, next: 'halcyon', show: { weather: 'rain', dark: false },
        after: 'It takes nine days, and you have to throw the cargo over the side to stop her sinking. It’s forty pianos. The owners are furious. But everybody’s alive, and the captain says he’d have done the same.'},
      { on: 'funnel', do: 'Fetch the captain', say: 'Fetch the captain, and steer it with him', note: 'Steered with the captain’s good arm', set: () => {}, next: 'halcyon', show: { weather: 'clear', dark: false, lamps: true },
        after: 'He takes one side of the wheel, with his good arm, and you take the other. After an hour or so you know what he’s going to do before he does it. When it gets light, you find that he let go a long time ago, and he’s been drinking tea.'},
    ],
  },

  halcyon: {
    asks: ['robin-adult', 'There’s a room upstairs.'],
    age: 37, place: 'port', cast: ['robin-adult', 'you'], bar: true,
    text: (s) => ['The old captain’s retiring, and he wants you to take over. The Halcyon would be yours, and you’d be at sea for the rest of your life.', `Then the ship stops at a small island, and the person running the bar is Robin, from the fair. ${s.robin === 2 ? '“You never rang me,” says Robin. “I rang every day for a month,” you say. “It was a chip shop in Hull.” You’d copied the number down wrong.' : s.robin === 1 ? '“I’ve still got all your letters,” says Robin.' : '“You shook my hand,” says Robin. “I’ve been thinking about it for nineteen years.”'}`, 'There’s an empty room over the bar. It’s yours if you want it.'],
    choices: [
      { on: 'boats', do: 'Be the captain', say: 'Take the ship, and be the captain', note: 'Became captain of the Halcyon', set: (s) => { s.sea = 'captain'; }, next: 'theoasks', show: { place: 'ship', cast: ['you'], bar: false, lamps: true },
        after: 'You’re good at it. In all your years at sea you never lose anybody. You light every lamp on the ship when it gets dark, and you couldn’t say why. In the morning you go out on deck and say good morning to the sunrise.'},
      { on: 'bar', do: 'Stay with Robin', say: 'Stay on the island with Robin', note: 'Took the room over Robin’s bar', set: (s) => { s.sea = 'island'; s.partner = 'robin'; s.how = 'room'; }, next: 'theoasks', show: { barlamp: true },
        after: 'You’re a terrible barman, but Robin doesn’t mind. Every night the two of you hang a lamp outside for the fishing boats. When the wind blows it out, one of you has to get up and light it again. You always argue about whose turn it is. You’re very happy.'},
      { on: 'right', do: 'Go home', say: 'Take neither of them, and go home to Merrow', note: 'Went home to Merrow', set: (s) => { s.sea = 'home'; s.theo += 2; s.ines += 2; }, next: 'theoasks', show: { place: 'quay', cast: ['theo-adult', 'you'], bar: false },
        after: 'Theo’s waiting at the bus stop with your name on a piece of cardboard, as if there might be a crowd. Ines hands you a broom, and shows you where the boatyard needs sweeping. “We’ve kept your place,” she says.'},
    ],
  },

  // ───────────────────────────── Afternoon ─────────────────────────────
  theoasks: {
    asks: ['theo-old', 'I’ve done something stupid.'],
    props: [['umbrella', 28, 88]],
    age: 47, place: (s) => (s.van ? 'field' : s.path === 'city' ? 'flat' : s.sea === 'captain' ? 'ship' : s.sea === 'island' ? 'port' : 'quay'), weather: 'rain', cast: ['theo-old', 'you'], bar: (s) => s.sea === 'island', van: (s) => s.van,
    text: (s) => [s.theo <= -2 ? 'You haven’t seen your brother Theo for years. Tonight he turns up at your door in the rain.' : s.path === 'harbour' && !s.van ? 'Mum died in the autumn, quite peacefully, having told everybody where everything was. Now it’s winter, and tonight your brother Theo turns up at your door in the rain.' : (s.path === 'harbour' && !s.van) || s.sea === 'home' ? 'Tonight your brother Theo turns up at your door in the rain.' : 'Tonight your brother Theo turns up at your door in the rain. He’s come all the way from Merrow.',
      `“I’ve done something stupid,” he says. ${s.inland ? 'He moved back to Merrow a few years ago, and he looks after the money for the lifeboat there.' : 'He looks after the money for the Merrow lifeboat.'} He borrowed some of it, and he can’t pay it back, and now the lifeboat needs a new engine.`, 'If he can’t find the money by Friday, he’ll go to prison. It’s about as much as you’ve got in the world.'],
    choices: [
      { on: 'theo-old', do: 'Give him the money', say: 'Give him the money', note: 'Gave Theo everything you had', set: (s) => { s.theo += 3; s.debt = 'gave'; }, next: 'juno',
        after: (s) => `You tell him it’s a loan, so that he can look you in the eye. He pays it back at forty pounds a month, for twenty-three years. ${s.path === 'harbour' && !s.van || s.sea === 'home' ? 'He brings it round himself, in an envelope. When it’s all paid off he keeps coming round anyway.' : 'It comes in an envelope, with a letter. When it’s all paid off the letters keep coming anyway.'}`},
      { on: 'umbrella', do: 'Go with him', say: 'Go with him, while he tells them the truth', note: 'Stood beside Theo in the lifeboat hall', set: (s) => { s.theo += 2; s.debt = 'stood'; }, next: 'juno', show: { place: 'quay', weather: 'clear', cast: ['theo-old', 'you', 'crowd'], bar: false, van: false },
        after: (s) => [`You stand next to him in the lifeboat hall, in front of thirty people who’ve known you both all your lives. He owns up to everything${s.window === 'stood' ? ', just like he did when he was seven, with you next to him' : ''}.`, 'There’s a long silence. Then somebody at the back says, “Well, he’d better learn to drive the thing, then.” So he does. He’s on the lifeboat for nineteen years, and he pulls forty-four people out of the sea.']},
      { on: 'you', do: 'Say no', say: 'Say no', note: 'Said no to Theo', set: (s) => { s.theo -= 4; s.debt = 'no'; }, next: 'juno',
        after: '“That’s fair enough,” he says, quite kindly. He goes to prison for eight months. After that, when you ring him up, his wife says he’s out. He’s out a lot.'},
    ],
  },

  // Juno turns up in every life. What she is to you depends on what you did.
  juno: { age: 56, route: (s) => (s.juno === 'daughter' ? 'junoGoes' : s.juno === 'mine' || s.juno === 'latch' ? 'junoKeys' : s.juno === 'limes' ? 'junoShips' : 'junoFinds') },

  junoGoes: {
    asks: ['juno-grown', 'Only if you don’t mind.'],
    props: [['envelope', -28, 88], ['suitcase', 27, 88]],
    age: 56, place: (s) => (s.path === 'city' ? 'flat' : s.van ? 'field' : 'quay'), van: (s) => s.van, carousel: (s) => s.partner && s.path === 'harbour', cast: ['juno-grown', 'you'],
    text: ['Your daughter Juno’s eighteen now. She’s got Robin’s laugh.', 'She’s been offered a place at a college, a very long way away. She hasn’t told you about it. She just keeps leaving the letter in places where you’ll find it.', '“I’ll only go if you don’t mind,” she says.'],
    choices: [
      { on: 'juno-grown', do: 'Take her to the train', say: 'Tell her to go, and take her to the train', note: 'Let Juno go', set: (s) => { s.gone = 'let'; }, play: PLAY.lunch, stand: { place: 'station', cast: ['juno-grown', 'you'], van: false, carousel: false }, next: 'sale', show: { place: 'station', cast: ['juno-grown', 'you'], leaving: true, van: false, carousel: false },
        after: (s) => (!got(s, 'lunch').told ? 'On the platform you do up her top button, undo it again, and get out of the way.' : got(s, 'lunch').won ? 'She’s left her sandwiches on the bench. You run the whole length of the platform, at fifty-six, and get them in through the window just in time. You’re both laughing too much to say goodbye.' : 'She’s left her sandwiches on the bench. You run the whole length of the platform, and you don’t make it. So you sit down and eat them yourself.') + ' When you get home you lay the table for three, out of habit. She rings every Sunday, and tells you things that she’d never have told you across a table.'},
      { on: 'envelope', do: 'Ask her to stay', say: 'Tell her that you’d rather she stayed', note: 'Asked Juno to stay', set: (s) => { s.gone = 'stayed'; }, next: 'sale',
        after: 'She looks at you for a long time. “All right,” she says. She puts the letter in a drawer, and neither of you mentions it again. She’s cheerful, and she’s kind to you. But some nights you can hear her walking up and down.'},
      { on: 'suitcase', do: 'Go with her', say: 'Go with her, until she’s settled in', note: 'Went along to settle Juno in', set: (s) => { s.gone = 'settled'; }, next: 'sale', show: { place: 'station', cast: ['juno-grown', 'you'], leaving: false, van: false, carousel: false },
        after: 'You last four days. You buy her a saucepan, and introduce yourself to all her neighbours. On the fifth morning she walks you to the station. “Go home,” she says. “I’ve got this.” She has, too.'},
    ],
  },

  junoKeys: {
    asks: ['juno-grown', 'I want to change it.'],
    props: [['key', -30, 88]],
    age: 56, place: (s) => (s.path === 'city' ? 'flat' : 'shed'), cast: ['juno-grown', 'you'],
    text: (s) => [s.path === 'city' ? 'Juno’s twenty-eight now. You took her in when she was nine, and she’s worked with you ever since she grew up.' : 'Juno’s twenty-eight now. She climbed in through your workshop window when she was nine, and she’s been building boats with you ever since.', s.path === 'city' ? 'She’s better at it than you are, and you both know it. Now she wants to take over. She wants the room with the good light, and she wants to change everything.' : 'She’s better at it than you are, and you both know it. Now she wants to take over. She wants new machines, and a new roof, and music on.', 'You’ve been doing it your way for a very long time.'],
    choices: [
      { on: 'key', do: 'Give her the keys', say: 'Give her the keys, and let her take over', note: 'Gave Juno the keys', set: (s) => { s.gone = 'let'; }, next: 'sale',
        after: 'An hour later you go back, to see if she needs any help. She doesn’t. She’s moved your mug. It’s in a much better place.'},
      { on: 'you', do: 'Tell her not yet', say: 'Tell her that you’re not ready to stop', note: 'Wouldn’t let Juno change it', set: (s) => { s.gone = 'stayed'; }, next: 'sale',
        after: '“It’s your place,” she says. A month later she leaves, and opens one of her own along the coast. It’s wonderful. People come from miles away. You go once, and stand on the other side of the road, and don’t go in.'},
      { on: 'juno-grown', do: 'Run it together', say: 'Run it together, and argue every day', note: 'Went halves with Juno', set: (s) => { s.gone = 'settled'; }, next: 'sale',
        after: 'You argue about the roof, the music, and whether soup’s a meal. Customers come in just to listen. In the first year you do the best work of your life, and it takes you both a week to admit it.'},
    ],
  },

  junoShips: {
    asks: ['juno-grown', 'You’re not too old.'],
    age: 56, place: (s) => (s.sea === 'home' ? 'quay' : s.sea === 'island' ? 'port' : 'ship'), bar: (s) => s.sea === 'island', cast: ['juno-grown', 'you'],
    text: ['Do you remember Juno, the girl you found hiding on the Halcyon? She’s forty-two now, and she owns three ships. Today she’s come to see you, with a lime in her pocket.', 'She’s bought a fourth ship, for children who’ve got nowhere to go. She wants you to help her run it.', '“You’re not too old,” she says. “I didn’t ask anybody. I just decided.”'],
    choices: [
      { on: 'juno-grown', do: 'Say yes', say: 'Say yes, and go to sea again', note: 'Sailed with Juno’s children', set: (s) => { s.gone = 'let'; s.kids = true; }, next: 'sale', show: { place: 'ship', cast: ['juno-grown', 'you', 'kids'], bar: false },
        after: 'In seven years you look after a hundred and sixty children. You teach them about the sea, and they take turns to steal your hat. Whenever you lift up a sheet of canvas, you do it slowly, and you say good morning first.'},
      { on: 'you', do: 'Have a rest', say: 'Say you’ve earned a rest', note: 'Chose a quiet life', set: (s) => { s.gone = 'settled'; }, next: 'sale',
        after: '“You have,” says Juno, and she means it. She sends you a photograph every Christmas, with more children in it every time. They’ve named one of the lifeboats after you. It’s the smallest one, and it leaks. You’ve never been so proud.'},
    ],
  },

  junoFinds: {
    asks: ['juno-grown', 'You won’t remember me.'],
    age: 56, place: (s) => (s.path === 'city' ? 'station' : 'port'), cast: ['juno-grown', 'you'],
    text: (s) => [`A woman in a good coat stops you ${s.path === 'city' ? 'at the station' : 'by the harbour'}, and says your name. “You won’t remember me,” she says.`, s.juno === 'lost' ? 'But you do. She’s Juno, the girl who hid on the Halcyon. You told the captain about her, and he put her off at the next port.' : s.juno === 'rang' ? 'But you do. She’s Juno, the girl from the stairs. You rang for help, and two women took her away in a car.' : 'But you do. She’s Juno, the girl from the stairs. You heard what was going on up there, and you shut your door.', 'You’ve thought about her ever since.'],
    choices: [
      { on: 'juno-grown', do: 'Say sorry', say: '“I’m sorry,” you say', note: 'Said sorry to Juno', set: (s) => { s.forgiven = true; }, next: 'sale',
        after: (s) => `She nods for a while. “I’ve had a good life,” she says. “I came to tell you that, in case you’ve been worrying about it.” You have been, for years. After that she writes to you now and then. She signs her letters “${s.juno === 'lost' ? 'the girl from the ship' : 'the girl from upstairs'}”.`},
      { on: 'you', do: 'Explain', say: 'Explain why you did it', note: 'Explained yourself to Juno', set: () => {}, next: 'sale',
        after: 'It takes you a long time. She listens politely, right to the end. “I know all that,” she says. “I just wanted to see if you did.” Then she shakes your hand and goes. It’s only afterwards that you realise you never said sorry.'},
      { on: 'left', do: 'Say you don’t know her', say: 'Say that you don’t remember her', note: 'Pretended not to know Juno', set: (s) => { s.denied = true; }, next: 'sale',
        after: 'She looks at you for a moment. “My mistake,” she says. You watch her walk away, all the way to the corner. She doesn’t turn round. You knew exactly who she was.'},
    ],
  },

  sale: {
    asks: ['ines-old', 'Well?'],
    age: 64, place: 'point', cast: ['jacket', 'ines-old', 'you'],
    text: (s) => [(s.path === 'harbour' && !s.van) || s.sea === 'home' ? 'The council’s selling the old lighthouse. A man in a very clean jacket wants to turn it into a hotel, and take out the lamp. There’s a meeting about it tonight.' : 'Your old friend Ines writes to you from Merrow. The council’s selling the lighthouse. A man in a very clean jacket wants to turn it into a hotel, and take out the lamp. So you go home for the meeting.', s.litOnce ? 'You lit that lamp once yourself, to bring Theo home. You’ve still got the scars on your knuckles.' : s.truth ? 'You think about what Grandad told you, about the person who lit it on the night you were born.' : s.book ? 'You think about the notebook at the top, and the line that was written on the night you were born.' : 'Somebody lit that lamp on the night you were born. You’ve told people about it all your life, and you’ve never once been up there.', 'Ines looks at you. “Well?” she says.'],
    choices: [
      { on: 'forsale', do: 'Fight for it', say: 'Stand up at the meeting, and fight for it', note: 'Saved the lighthouse', set: (s) => { s.lamp = 'kept'; s.ines++; }, next: 'evening', later: SOLVE.mirrors, there: { place: 'lamp', cast: ['you'] },
        lead: 'Over the years, all the mirrors round the lamp have been knocked out of place. If anybody lit it now, the light wouldn’t go anywhere. You’ve got about an hour of sun left to put that right.',
        found: (s) => (got(s, 'mirrors').won ? ['The sunlight goes in through one side of the lamp, and straight out across the bay. It works.', 'You don’t light it. But now you could, if anybody ever needed it.'] : ['You can’t get it right, but it’s better than it was.', 'It’ll probably do. Nobody’s needed it for years.']),
        after: (s) => [`You’re no good at speeches, so you just tell them about the night you were born. The power was off, and there were three boats out at sea, and somebody climbed up there and lit the lamp without being asked. ${s.truth && isEdda(s) ? 'You tell them that her name was Edda Marsh. ' : ''}Without a light, they’d have drowned.`, `You win by four votes. They give you the key, because nobody else wants it.${(s.path === 'harbour' && !s.van) || s.sea === 'home' ? '' : s.partner ? ' You’d only come for the day, but you and Robin never do go back.' : ' You’d only come for the day, but you never do go back.'}`, s.book ? 'That evening you climb up to the lamp again.' : `That evening you climb up there for the first time in your life. There’s a chair, a kettle, the big lamp, and a notebook. The last line in it is from the night you were born. ${bookLine(s)}`]},
      { on: 'light', do: 'Buy the lamp', say: 'Let them have the building, and buy the lamp', note: 'Bought the lamp', set: (s) => { s.lamp = 'home'; }, next: 'evening', later: SOLVE.mirrors,
        lead: 'It’s come in pieces, with a box of mirrors and no instructions.',
        found: (s) => (got(s, 'mirrors').won ? 'You get it working. You don’t light it. But on clear nights the moon shines in through one side, and sends little patches of light swimming round the walls like fish.' : 'You get most of the mirrors in the right place. It’ll probably do. It’s only an ornament, after all.'), show: { place: 'room', cast: ['you'], biglamp: true },
        after: (s) => `The lamp’s as big as a wardrobe. ${(s.path === 'harbour' && !s.van) || s.sea === 'home' ? '' : 'You buy a little house in Merrow to put it in. '}You have to take the front door off to get it inside. People think you’ve gone soft. But there it is in your front window, looking out to sea.`},
      { on: 'jacket', do: 'Let it go', say: 'Let it go. It’s only a building.', note: 'Let the lighthouse go', set: (s) => { s.lamp = 'gone'; }, next: 'evening',
        after: (s) => `They make a good job of the hotel, and the restaurant wins a prize. The lamp goes in a skip. Theo went to rescue it, but he was too late. All he managed to save was the notebook, and he gave it to you.${(s.path === 'harbour' && !s.van) || s.sea === 'home' ? '' : ' You move back to Merrow anyway. It’s home.'}`},
    ],
  },

  // ───────────────────────────── Evening ─────────────────────────────
  evening: { age: 72, route: (s) => (s.partner ? 'breadbin' : 'box') },

  breadbin: {
    asks: ['robin-old', 'Come on. We pack up at six.'],
    props: [['telephone', -30, 88]],
    age: 72, place: 'room', biglamp: (s) => s.lamp === 'home', cast: ['robin-old', 'you'],
    prelude: (s) => ['You and Robin are old now, and Robin’s memory is going. Last week the glasses were in the breadbin. That’s how it started with Grandad.', got(s, 'shelf').won ? 'When you were fifteen, you helped Grandad put his tools back in the right place. So now you do the same thing with the kitchen shelf.' : 'When you were fifteen, you couldn’t put Grandad’s tools back in the right place for him. Now you try again, with the kitchen shelf.'], play: SOLVE.cupboard,
    text: (s) => [got(s, 'cupboard').won ? 'You put a label under every single thing, and for most of a year it works.' : 'It helps a bit, for a while.', 'Then one morning you wake up before it’s light, and Robin’s standing at the end of the bed, fully dressed. “Come on,” says Robin. “We pack up at six.”', 'Robin thinks that you’re both eighteen, and it’s the last night of the fair.'],
    choices: [
      { on: 'right', do: 'Go to the fair', say: 'Take Robin to the fair', note: 'Took Robin back to the fair', set: (s) => { s.robin += 2; }, next: 'last', show: { place: 'field', cast: ['robin-old', 'you'], car: (s) => (turnOf(s, 'fair') === 1 ? 'still' : true), biglamp: false },
        after: (s) => [`There hasn’t been a fair in that field for years, but you take Robin there anyway, in the car. ${byTurn(s, 'fair', 'You drive round and round on the wet grass, like the bumper cars, and you do the noises yourself.', 'You park at the very top of the hill, where you can see the whole town, and rock the car from side to side, like the big wheel.', 'You drive round and round on the wet grass, very slowly, humming the tune from the merry-go-round.')}`, 'Robin laughs and laughs. “This is the only one I ever mind leaving,” says Robin. There are some very bad mornings after that. But you’ve always got this one.']},
      { on: 'robin-old', do: '“You’re home”', say: '“It’s all right,” you say. “You’re home.”', note: 'Told Robin, every morning, “You’re home”', set: () => {}, next: 'last',
        after: '“Am I?” says Robin, and has a good look round. “It’s nice. Whose is it?” “Ours,” you say. You have the same conversation every morning for five years. Every single time, Robin’s delighted.'},
      { on: 'telephone', do: 'Ring your daughter', say: 'Ring your daughter Juno', note: 'Rang Juno for help', if: (s) => s.juno === 'daughter', shut: null, set: () => {}, next: 'last', show: { place: 'field', car: true, cast: ['robin-old', 'juno-old'], biglamp: false },
        after: 'She comes on the first train. She gets into the parked car next to Robin, and says, “Where to?” They visit all eleven towns without leaving the drive. You watch them from the kitchen window, with two cups of tea.'},
    ],
  },

  box: {
    props: [['envelope', -28, 88], ['box', -8, 88]],
    age: 72, place: 'room', biglamp: (s) => s.lamp === 'home', cast: ['you'],
    text: (s) => ['You live on your own. Today you finally open a box that you’ve carried from house to house for years.', s.stole ? 'There’s a key in it. It’s the spare key to your old flat, the one that Robin left on the mat, after you’d taken all the credit. You never said sorry.' : s.gave ? 'It’s full of letters from Robin, who got famous with your idea. The last one’s only three weeks old. “Come and see me,” it says. “I’ve got a cat.”' : s.path === 'sea' ? 'There’s a beer mat in it, from the bar on the island. Robin offered you a room there, and you said no. You’ve thought about it ever since.' : 'There’s a photograph in it, of a merry-go-round on the back of a van. You fixed the axle, and you let Robin drive away. You’ve thought about it ever since.', 'It turns out that Robin lives two hours away. There’s a bus.'],
    choices: [
      { on: 'right', do: 'Go and find Robin', say: 'Get on the bus, and go and find Robin', note: 'Went to find Robin', set: (s) => { s.partner = 'late'; s.robin = 3; }, next: 'last', show: { cast: ['robin-old', 'you'], chairs: true, biglamp: false },
        after: (s) => [s.stole ? 'Robin opens the door. You’re both very old. “I’m sorry,” you say, before you’ve even said hello. “I know,” says Robin. “I’ve been waiting forty-eight years for you to say it.”' : `Robin opens the door. You’re both very old. ${s.gave ? '“I always told them I had help,” says Robin. “I know,” you say.' : s.path === 'sea' ? '“I’ve come about the room,” you say.' : '“How’s the axle?” you say. “Best one I ever had,” says Robin.'}`, 'You get twelve years together. People say what a pity it is, all that wasted time. You never think of it like that. You’re too busy.']},
      { on: 'envelope', do: 'Write to Robin', say: 'Write a letter, and post it', note: 'Wrote to Robin at last', set: (s) => { s.wrote = true; }, next: 'last',
        after: (s) => `You write eleven pages, and you post them. ${s.stole ? 'Robin sends back one line. “That’s all I ever wanted,” it says.' : 'But you’re too late. What comes back is a card from Robin’s family. “We found a photograph,” it says, “of a square of yellow grass. We always wondered why. Thank you.”'}`},
      { on: 'box', do: 'Close the box', say: 'Put it all back in the box', note: 'Closed the box', set: () => {}, next: 'last',
        after: 'You put everything back in the box, and you put the box back where it was. Once, in the spring, you get as far as the bus stop.'},
    ],
  },

  last: {
    props: [['key', 26, 88]],
    age: 84, place: 'room', weather: 'storm', dark: true, candle: true, night: true, biglamp: (s) => s.lamp === 'home', chairs: (s) => s.partner === 'late', cast: (s) => (s.partner === 'late' ? ['robin-old', 'you'] : ['you']),
    text: (s) => [...(s.partner && s.partner !== 'late' ? ['Robin lives in the nursing home at the top of the road now. You go there for your tea every day, and then you come home again on your own.'] : []), `There’s a storm tonight. At ten past nine the power goes off, and the whole of Merrow’s dark.${s.partner === 'late' ? ' Robin’s asleep, and could sleep through anything.' : ''}`, `You go to the window and count the boats, the way you always do. There are three of them still out there, and they can’t see the harbour.${s.lamp === 'gone' ? ' There isn’t a lighthouse any more.' : ''}`, 'Then you hear somebody shouting, down the street. You know what that is. Somebody’s having a baby.', 'You’re very old. But somebody once did this for you.'],
    choices: [
      { on: 'window', do: 'Light the lighthouse', say: 'Climb up to the lighthouse, and light the lamp', note: 'Climbed up and lit the lamp', if: (s) => s.lamp === 'kept', set: (s) => { s.end = 'climbed'; }, next: 'write', hold: 'lamp', later: steady, show: { place: 'lamp', cast: ['you'], candle: false, biglamp: false, props: [] },
        after: (s) => ['It’s a hundred and twelve steps. You have to stop twice.', `It’s all still there: the chair, the kettle, and the big lamp${got(s, 'mirrors').won ? ', with every mirror just where you left it' : ''}. ${hasMatch(s) ? 'You open the tin, and take out the old matches.' : s.got?.tin ? 'So’s the tin that you couldn’t open when you were nine. You look at the three little dials, and suddenly it’s easy. Inside there’s a box of matches, and a note. “For whoever lights it next,” it says.' : 'There’s a box of matches next to the kettle.'}`]},
      { on: 'key', do: 'Send Juno up', say: 'Give Juno the key, and send her up', note: 'Sent Juno up to light the lamp', if: (s) => s.lamp === 'kept' && junoIsClose(s) && s.gone !== 'stayed', shut: null, set: (s) => { s.end = 'passed'; }, next: 'write', show: { cast: ['you'], candle: true, beam: true },
        after: ['Juno’s staying with you this week. “It’s a hundred and twelve steps,” you tell her, and she runs.', 'You stand at the window and count them for her. You get to a hundred and twelve, and nothing happens. Then the whole bay lights up.', 'She comes back soaking wet and grinning, with the notebook under her coat. “You’ve got to write in it,” she says. “I only did the stairs.”']},
      { on: 'biglamp', do: 'Light the lamp', say: 'Light the lamp in your front window', note: 'Lit the lamp in the front window', if: (s) => s.lamp === 'home', shut: null, set: (s) => { s.end = 'window'; }, next: 'write', hold: 'lamp', later: steady, show: { biglamp: true, candle: false },
        after: (s) => ['You’ve kept it filled and polished for twenty years, and told everybody that it was only an ornament.', oldMatch(s) || 'You find a box of matches in the kitchen.']},
      { on: 'right', do: 'Knock on every door', how: 'knock', say: 'Knock on every door in the street', note: 'Got the whole street to light a candle', if: (s) => s.lamp === 'gone', shut: null, set: (s) => { s.end = 'street'; }, next: 'write', show: { place: 'quay', weather: 'storm', dark: true, candle: false, candles: true, cast: ['crowd', 'you'] },
        after: ['“Put candles in your windows,” you tell everybody. “All of you. Now.” You’re eighty-four, and you’re standing in the rain in your slippers. Nobody argues.', 'One window lights up, then six, then the whole street. From out at sea it looks as if the town’s opened its eyes. All three boats come home.']},
      { on: 'candle', do: 'Light one candle', say: 'Put one candle in the window', note: 'Put a candle in the window', if: (s) => s.lamp !== 'home', shut: null, set: (s) => { s.end = 'candle'; }, next: 'write',
        after: (s) => [`${hasMatch(s) ? oldMatch(s) + ' It lights first time. ' : ''}It isn’t much, one candle. You sit next to it half the night, with your hand round the flame to keep the draught off.`, 'In the morning a man you’ve never met knocks on the door. He was on the smallest boat. He’d seen one tiny light, and he’d steered for it.']},
      { on: 'left', do: 'Go to bed', say: 'Stay in bed. Somebody else will see to it.', note: 'Left it dark', if: (s) => s.lamp !== 'gone', shut: null, set: (s) => { s.end = 'dark'; }, next: 'ending', show: { candle: false },
        after: ['You lie there and listen to the rain. You’re very old, and it isn’t your job. It never was anybody’s job.', 'There were three boats out there. In the morning there are two.']},
    ],
  },

  write: {
    age: (s) => (s.early ? 31 : 84), place: 'lamp', weather: (s) => (s.early ? 'clear' : 'storm'), dark: true, night: true, lit: true, beam: true, bookOpen: true, cast: (s) => (s.early ? ['ines-adult', 'theo-adult'] : ['you']), ask: 'line',
    text: (s) => (s.early
      ? ['You don’t come home. Theo does, because you went out to get him. Ines breaks the lock on the old lighthouse, and lights the lamp for you. It’s too late, but she lights it anyway.', 'There’s a notebook up there, with a line in it for every time the lamp’s been lit. Theo picks up the pen. “What would you have put?” he says, to nobody.']
      : [`${{ climbed: 'The notebook’s still there, on the chair.', passed: 'You open the notebook.', window: 'You’ve still got the notebook. It came with the lamp.', street: 'You’ve still got the notebook that Theo saved from the lighthouse.', candle: s.lamp === 'gone' ? 'You’ve still got the notebook that Theo saved from the lighthouse.' : 'You’ve got the notebook here. You brought it down years ago, to keep it dry.' }[s.end]} There’s a line in it for every time somebody’s lit the lamp.`, boatsIn(s) + ' And down the street the shouting stops, and a baby starts to cry.', s.end === 'climbed' ? 'Now it’s your turn to write something. That baby might climb up here and read it one day.' : 'Now it’s your turn to write something. That baby might read it one day.']),
    next: 'ending' },
};

// ───────────────────────────── Endings ─────────────────────────────
// Checked from the top. The first that fits is yours.
const ENDINGS = [
  { id: 'early', title: 'Not Every Day Is Long', when: (s) => s.early,
    text: ['You were thirty-one. Everybody in Merrow comes down to the harbour that night, and nobody goes home until it’s light.', 'Every year after that, on the same night, somebody climbs up and lights the lamp for you. It’s whoever gets there first.']},
  { id: 'quiet', title: 'The Quiet House', when: (s) => !s.partner && s.theo <= -2 && !junoIsClose(s) && !s.forgiven,
    text: (s) => ['You lived on your own, at the end. You’d never quarrelled with anybody. You’d just stopped ringing people.', s.line ? 'The man who comes to read the meter finds the notebook open on your kitchen table. He never met you. He reads your line standing up, and then he sits down and reads it again.' : 'There are three clean cups in your cupboard, and one by the sink.']},
  { id: 'chairs', title: 'Two Chairs', when: (s) => s.partner === 'late',
    text: ['You and Robin had twelve years together, right at the end. You’d both had whole lives already. You brought them with you, and there was just about room.', 'There are still two chairs by the window. In the drawer there’s a list in Robin’s terrible spelling, called “Things to do tomorow”. You never got round to any of them. It’s a very good list.']},
  { id: 'years', title: 'Forty-One Years', when: (s) => s.path === 'harbour' && s.partner === 'robin' && !s.van,
    text: ['You and Robin had forty-one years together, and you never did get married. Robin had only stopped to fix an axle.', 'The merry-go-round still goes round on the quay every Sunday. There’s one grey horse that nobody ever rides. The children don’t know why. It was yours.']},
  { id: 'towns', title: 'Eleven Towns a Year', when: (s) => s.van,
    text: ['You and Robin spent your lives on the road, with a merry-go-round. That’s about a hundred thousand children, all going past with their arms out, shouting at somebody to look.', 'You looked, every single time. That turned out to be the job.']},
  { id: 'school', title: 'Everybody’s Boat', when: (s) => s.yard === 'school',
    text: ['You taught six hundred and twelve people to build a boat, and all of the boats were terrible. There’s one in a garden in Denmark, with beans growing in it.', 'On the day of your funeral forty of them come out into the bay, leaning at every possible angle. They don’t go anywhere. They just wanted to be there.']},
  { id: 'yard', title: 'Your Name on the Door', when: (s) => s.yard === 'kept',
    text: ['You bet your mum’s house on a boatyard, and it worked. There are boats of yours on every sea there is.', 'The sign’s still up over the door, with two names on it, yours and Ines’s. She’s never taken yours down.']},
  { id: 'view', title: 'A Very Nice View', when: (s) => s.yard === 'sold',
    text: ['You sold the boatyard, and you did well out of it. You had a warm house and a good coat, and you never owed anybody a penny.', 'There’s a boy who lives in the flats they built there. He keeps finding wood shavings in the flower bed, and he saves them in a jar. He says that they still smell, if you warm them up in your hand.']},
  { id: 'table', title: 'The Same Table', when: (s) => s.path === 'city' && s.partner === 'robin',
    text: (s) => [byGift(s, 'You and Robin wrote nineteen songs together, with both your names on every one.', 'You and Robin designed nineteen buildings together, with both your names on every one.', 'You and Robin wrote nineteen books together, with both your names on every one.'), `A museum asked for the table that you worked at. It’s covered in pencil marks, and rings from mugs${s.duck ? ', and there’s a duck in one corner, in crayon, that neither of you would ever let anybody clean off' : ''}.`]},
  { id: 'help', title: 'I Had Help', when: (s) => s.gave,
    text: (s) => [byGift(s, 'Everybody knows your song. It’s been sung at weddings, and at football matches, and once on a submarine.', 'Everybody knows your library. If you ask children to draw a library, that’s the one they draw.', 'Everybody knows your book. It’s been put into thirty-one languages.') + ' But they all think it was Robin’s. Nobody knows that you had anything to do with it.', 'You told people that you didn’t mind. You did mind, a bit. But then you’d see somebody enjoying it, and you’d go home happy.']},
  { id: 'mine', title: 'Mine', when: (s) => s.juno === 'mine',
    text: ['The newspaper prints a few lines about you. It says that you never had any children.', 'Juno cuts it out. She takes a pen and crosses that part out, and next to it she writes the same thing that she wrote on the form, all those years ago. “Mine.”']},
  { id: 'nameonit', title: 'The Name on It', when: (s) => s.path === 'city',
    text: (s) => [byGift(s, 'It’s your name on the record.', 'It’s your name on the wall of the library, in brass.', 'It’s your name on the front of the book.') + ' It was always just your name. You used to go and look at it.', 'A young man’s writing a book about your life. He rang you up once, to ask who else was in the photograph, sitting on the arm of your sofa. You told him that you couldn’t remember. He could hear that you hadn’t hung up.']},
  { id: 'ship', title: 'Good Morning, Out Loud', when: (s) => s.sea === 'captain',
    text: ['You were captain of the Halcyon for nearly thirty years, and you never lost anybody. When she went for scrap, you asked for her lamps, and they gave them to you.', 'There are still ships out there where the crew light every lamp when it gets dark, and say good morning to the sunrise. They don’t know why they do it. They got it from you.']},
  { id: 'turn', title: 'Whose Turn It Is', when: (s) => s.sea === 'island',
    text: ['You and Robin ran a small bar on a small island. You were never any good at it.', 'Whenever the wind blew out the lamp for the fishing boats, one of you had to get up and light it, and you always argued about whose turn it was. Neither of you ever admitted that you’d been lying awake, hoping to get there first.']},
  { id: 'place', title: 'We’ve Kept Your Place', when: () => true,
    text: ['You went all the way round the world, and then you came home. When people asked what the best part was, you’d say, “The bus home.”', 'Your coat’s still hanging by the door in the boatyard. Now and then somebody new asks whose it is. “Never you mind,” says Ines. “They’re only out.”']},
];

// What happened to everybody else, in a line each
const AFTERMATH = [
  (s) => (s.early ? null : s.end === 'dark' ? 'Down the street, a baby was born that night in the dark.' : { climbed: `${s.theo <= -2 ? 'They' : 'Theo'} found you in the morning, in the chair by the lamp. The kettle was still warm.`, passed: 'You died the next spring, in your own bed. Juno still goes up and lights the lamp on bad nights.', window: 'You died the next spring. The lamp’s still in your front window, and people slow down when they walk past.', street: 'You died the next spring. The whole street still puts candles out when there’s a storm.', candle: 'You died the next spring. The man from the smallest boat comes by every year, and brings a candle.' }[s.end]),
  (s) => (s.early || !['climbed', 'window'].includes(s.end) || !got(s, 'boats').told ? null : got(s, 'boats').score === 3 ? 'Eleven people got home safely on those three boats. At your funeral they filled two whole rows.' : 'Not everybody on those boats got home. There’s a name cut into the harbour wall, and somebody leaves a lamp under it every winter.'),
  (s) => (s.early ? 'Theo never sold the boat.' : s.debt === 'stood' ? 'Theo pulled forty-four people out of the sea. He kept a list, and he put your name at the top of it.' : s.debt === 'gave' ? 'Theo paid you back every penny, and then he kept coming anyway.' : s.theo >= 3 ? 'Theo still knows more about squid than anybody else in Merrow.' : s.theo <= -2 ? 'Theo came to your funeral. He sat at the back, next to an empty seat.' : 'Theo told a story about squid at your funeral. It went down well.'),
  (s) => (s.early ? null : s.kids ? 'A hundred and sixty children learned about the sea from you. One of them’s still got your hat.' : s.juno === 'daughter' ? (s.gone === 'stayed' ? 'Juno’s got your house now. The letter’s still in the drawer.' : 'Juno still lays an extra place at the table, out of habit.') : s.juno === 'mine' || s.juno === 'latch' ? (s.gone === 'stayed' ? 'Juno shut her place for the day, for your funeral. She left the music on.' : 'Juno still uses your mug. She keeps it exactly where she put it.') : s.juno === 'limes' ? 'Juno planted a lime tree for you. It isn’t the right weather for it, but it keeps growing.' : s.forgiven ? 'Juno came to your funeral, and sat next to Theo.' : 'Juno read about you in the newspaper. She cut it out, and she’s kept it.'),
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
          : [`When I was seven I ${byTurn(s, 'trouble', 'broke a window', 'set a boat loose', 'let forty lobsters go')}, and ${s.name} ${s.window === 'took' ? 'said, “It was me.”' : 'stood next to me until I could say it.'} That’s it. That’s the whole story. I’ve tried telling it to people, and they wait for the rest.`, 'But I’ve walked into every room since then as somebody who’d had that happen to him. You’d be amazed what you can say out loud, once you have.']) },

  { who: 'Juno', look: 'juno-grown', as: (s) => ({ daughter: 'your daughter', mine: 'the girl from upstairs', latch: 'the girl who climbed in at the window', limes: 'the girl who hid on the ship', lost: 'the girl who hid on the ship', rang: 'the girl in the blue car', upstairs: 'the girl on the stairs' })[s.juno],
    when: (s) => !!s.juno && !s.early,
    text: (s) => ({
      daughter: s.gone === 'stayed'
        ? [`I never went. I tell people I didn’t want to, and it’s nearly true. ${s.name} asked me to stay, out loud, just like that, and I’d never been asked for anything so plainly in my life. So I did.`, 'I know where every cup is in this house. I’m not unhappy. But I kept the letter, and it’s got the time of the train on it. 10.14. I look up sometimes and it’s quarter past, and I think, there you go, then. And I put the kettle on.']
        : s.away
          ? [`I’ve got a box with three hundred and sixty-five letters in it, from when I was nought. I couldn’t read, so I don’t know who ${s.name} thought they were for.`, 'I’ve read them now. They’re very good. I’d have swapped the lot for one Tuesday. Don’t tell anyone I said that. No, actually. Do.']
          : ['I went home once without telling anybody, and there were the two of them having their tea, and three places laid. I said, who’s coming? And they both looked at the table as if somebody else had done it.', `I’ve got my own place now, and a top button I can’t do up without thinking about ${s.name}. I lay one extra. I couldn’t tell you who for. It turns out you just do.`],
      mine: [`The form said “relationship to child”, and I wrote “mine”, because I was twelve, and I thought it was asking me. Nobody ever corrected it. It’s on file somewhere. It’s official.`, `I’ve been asked, since, what it was that ${s.name} did. People want there to have been a talk. There wasn’t any talk. There was a door, and it was open. Do you know how long I’d been looking at doors?`],
      latch: ['I came in through a window. That was the first time. The second time, somebody had left it on the latch, and there was a cheese sandwich on the bench, and nobody said a word about it.', `I’ve got certificates now. I’ve got a card with my name on. But if you want to know what ${s.name} taught me, it’s that. You leave it on the latch. You don’t say a word.`],
      limes: ['I was nine, and I’d decided that nobody was any good. I had evidence. Then somebody lifted up the canvas, and looked at me, and I could see them thinking about how much trouble they’d be in. And I saw them decide. I actually watched it happen. It takes about a second.', `I’ve got two boys and three ships, and a tree that gives limes. All of it was inside that second. I never told ${s.name} that. I’ve just tried, ever since, to be quick.`],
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
          ? (s.wrote ? [`Eleven pages. ${s.name} never could be brief. I read it standing in the hall with my coat on.`, `It was only ever a ${byGift(s, 'tune', 'window', 'sentence')}. I had plenty more where that came from. What I didn’t have was somebody who’d say so. I’ve got the letter in my wallet. It’s ruined the wallet.`]
            : [byGift(s, 'It was eight bars. I still hear it in lifts.', 'It was a round window. I still walk past it, on the way to the dentist.', 'It was one sentence. I still see it on posters.') + ' I never wanted the money.', `I’d have given it to ${s.name} for a birthday present, if I’d been asked. That’s what I can’t get over. I was right there. I was on the sofa.`])
          : s.gave
            ? ['I told them I had help. Every single time, in four languages. And every time they laughed, as though I was being modest.', `The prizes are in the downstairs loo. When I won the big one I stood there in all those lights, and I looked out at all those faces, and I thought, the only person who knows is ${s.name}, and ${s.name} is probably doing the washing-up.`]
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
