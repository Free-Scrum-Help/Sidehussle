// Lives a great many lives without a browser, and complains about anything that isn't right.
//   node tools/check-story.mjs [how many lives]
import { readFileSync } from 'node:fs'; import vm from 'node:vm';
const ctx = vm.createContext({}); vm.runInContext(readFileSync(new URL('../assets/story.js', import.meta.url), 'utf8') + ';globalThis.X={TURNS,SCENES,ENDINGS,AFTERMATH,VOICES,newLife}', ctx);
const { TURNS, SCENES, ENDINGS, AFTERMATH, VOICES, newLife } = ctx.X, val = (v, s) => (typeof v === 'function' ? v(s) : v), list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const problems = new Set(), used = {}, ends = {}, seen = new Map(), voices = {}, N = +process.argv[2] || 60000; let words = 0, screens = 0;
const look = (where, t, s) => list(val(t, s)).forEach((p) => { if (typeof p !== 'string' || !p.trim()) problems.add(`${where}: not text: ${p}`); else { if (/undefined|null|NaN|\[object|\$\{/.test(p)) problems.add(`${where}: ${p.slice(0, 120)}`); if (/[—–]|--|  | \.|"|'/.test(p)) problems.add(`${where}: punctuation: ${p.slice(0, 120)}`); if (!seen.has(p)) seen.set(p, where); words += p.split(' ').length; } });
for (let n = 0; n < N; n++) {
  const s = newLife([null, { name: 'Pat', line: 'Mind the step.' }, { name: 'Lou', line: 'Hello.', early: true }][n % 3]); s.name = 'Kit'; Object.keys(TURNS).forEach((k) => { s.turns[k] = Math.floor(Math.random() * 3); }); let at = TURNS.birth[s.turns.birth], steps = 0;
  while (at !== 'ending') {
    if (++steps > 40) { problems.add('went round in circles at ' + at); break; } const sc = SCENES[at]; if (!sc) { problems.add('no such scene: ' + at); break; } if (sc.route) { at = sc.route(s); continue; }
    screens++; look(at, sc.text, s); if (val(sc.cast, s)?.some((c) => !c)) problems.add('cast ' + at); if (sc.ask) { at = val(sc.next, s); continue; }
    const can = sc.choices.filter((c) => !c.if || c.if(s)); if (can.length < 2) problems.add(`${at}: only ${can.length} choice`); sc.choices.filter((c) => !can.includes(c) && c.shut).forEach((c) => look(at + ' shut', c.shut, s));
    const c = can[Math.floor(Math.random() * can.length)]; c.set?.(s); used[at + '/' + sc.choices.indexOf(c)] = (used[at + '/' + sc.choices.indexOf(c)] || 0) + 1; look(at + ' > ' + c.say, c.after, s); if (!c.note) problems.add('no note: ' + c.say); at = val(c.next, s);
  }
  const e = ENDINGS.find((x) => x.when(s)); ends[e.id] = (ends[e.id] || 0) + 1; look('ending ' + e.id, e.text, s); AFTERMATH.forEach((a) => { const t = a(s); if (t !== null) look('aftermath', t, s); }); const v = VOICES.filter((x) => x.when(s)); if (!v.length) problems.add('nobody to speak: ' + e.id); v.forEach((x) => { look('voice ' + x.who, x.text, s); look('voice as', x.as, s); voices[x.who] = (voices[x.who] || 0) + 1; });
}
const never = Object.entries(SCENES).flatMap(([k, sc]) => (sc.choices || []).map((_, i) => k + '/' + i)).filter((k) => !used[k]); if (never.length) problems.add('never possible: ' + never.join(', ')); ENDINGS.filter((e) => !ends[e.id]).forEach((e) => problems.add('never reached: ' + e.title));
console.log(`${N} lives. ${Object.keys(SCENES).length} scenes, ${Object.keys(used).length} choices, ${seen.size} different passages, about ${Math.round(words / N)} words a life (with all voices), ${(screens / N).toFixed(1)} scenes a life.`); console.log('Endings, % of random lives:', Object.fromEntries(ENDINGS.map((e) => [e.title, +((100 * (ends[e.id] || 0)) / N).toFixed(1)]))); console.log('Voices available:', voices);
if (process.argv.includes('--read')) for (const [p, w] of seen) console.log(`[${w}] ${p}`); console.log(problems.size ? 'PROBLEMS\n' + [...problems].join('\n') : 'No problems.'); process.exit(problems.size ? 1 : 0);
