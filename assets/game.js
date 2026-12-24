// The game itself: what is on screen, what you chose, what is remembered.
// Anything a person typed is only ever put on the page as text, never as HTML.

(() => {
  const $ = (id) => document.getElementById(id), words = $('words'), text = $('text'), canvas = $('canvas'), book = $('book');
  const val = (v, s) => (typeof v === 'function' ? v(s) : v), list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
  const clean = (v, n) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const el = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (v != null && v !== false) k in e && k !== 'style' ? (e[k] = v) : e.setAttribute(k, v === true ? '' : v); e.append(...kids.filter((k) => k != null && k !== false)); return e; };

  // ── What is remembered, on this device only ──
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('light.' + k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem('light.' + k, JSON.stringify(v)); } catch { /* private window: play on without saving */ } },
    drop(k) { try { localStorage.removeItem('light.' + k); } catch { /* same */ } },
  };
  let s = null, left = null, ready = 0; // the life being lived, the light somebody left you, and when the next tap counts
  const entries = () => list(store.get('book', [])).filter((e) => e && e.line).map((e) => ({ name: clean(e.name, 20) || 'Somebody', line: clean(e.line, 140), end: ENDINGS.find((x) => x.id === e.end)?.id, early: !!e.early }));
  // What has been read and chosen in earlier lives. A life only adds to it when it is over, so nothing is ever
  // cut short the first time, or when you close the page and come back.
  const print = (v) => { let h = 5381; const t = [].concat(v).join('|'); for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); };
  let before = { read: new Set(list(store.get('read', []))), done: new Set(list(store.get('done', []))) };
  const settle = (l) => { if (!l || !(l.saw?.length || l.took?.length)) return; list(l.saw).forEach((x) => before.read.add(x)); list(l.took).forEach((x) => before.done.add(x)); store.set('read', [...before.read].slice(-1500)); store.set('done', [...before.done]); };
  const found = () => list(store.get('found', [])).filter((id) => ENDINGS.some((e) => e.id === id));
  const count = (path) => { if (COUNTER_CODE && /^https?:$/.test(location.protocol)) new Image().src = `https://${COUNTER_CODE}.goatcounter.com/count?p=${encodeURIComponent(path)}&rnd=${Math.random().toString(36).slice(2)}`; };

  // ── A light you can send: name, line and ending, packed after the # so no server ever sees it ──
  const pack = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unpack = (h) => { try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))), line = clean(o.l, 140), name = clean(o.n, 20); return line && name ? { line, name, end: ENDINGS.find((e) => e.id === o.e)?.id, early: o.e === 'early' } : null; } catch { return null; } };
  const address = () => (/^https?:$/.test(location.protocol) && window.top === window ? location.href.split('#')[0] : SITE_URL);

  // ── The hour ──
  const hourOf = (age) => 5 + 1 / 6 + (age * 16) / 84;
  const clock = (age) => { const m = Math.round((hourOf(age) * 60) / 5) * 5, h = Math.floor(m / 60); return `${h > 12 ? h - 12 : h}:${String(m % 60).padStart(2, '0')}`; };
  const partOfDay = (age) => { const h = hourOf(age); return h < 12 ? 'in the morning' : h < 17.9 ? 'in the afternoon' : h < 21 ? 'in the evening' : 'at night'; };
  const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = 'x x twenty thirty forty fifty sixty seventy eighty'.split(' ');
  const spell = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''));
  const caption = (at, age) => `${clock(age) === '12:00' ? 'Midday' : `${clock(age)} ${partOfDay(age)}`}. ${SCENES[at]?.born ? 'You are about to arrive.' : at === 'name' ? 'You are brand new.' : s.early ? `You were ${spell(age)}.` : `You are ${spell(age)}.`}`;

  // ── The picture ──
  const LOOKS = ['place', 'weather', 'cast', 'candle', 'beam', 'dark', 'wind', 'smashed', 'bench', 'ship', 'train', 'van', 'carousel', 'bar', 'biglamp', 'tarp', 'lit', 'bookOpen', 'chairs', 'bundle', 'bread', 'snow', 'tray', 'seal', 'adrift', 'lobsters', 'step', 'launch', 'bunting', 'car', 'bike', 'lamps', 'props'];
  const SAY = { title: 'A lighthouse on a headland at daybreak, its beam going round over the sea.', room: 'A bedroom with a window over the harbour.', shed: 'Grandad’s boat shed, with a stove and a boat on trestles.', point: 'The lighthouse on the Point, with the town across the bay.', quay: 'The quay at Merrow: painted houses, small boats and the lighthouse.', boat: 'A small green rowing boat off the Point.', fair: 'Two bumper cars nose to nose under coloured lights.', station: 'A railway platform with a red train.', flat: 'A small flat in the city, with a sofa, a desk and a view of towers.', hall: 'The side of a stage, with a red curtain.', ship: 'The deck of a ship at sea.', port: 'A warm harbour with palm trees and a white house.', field: 'A field with low hills behind it.', lamp: 'The lamp room at the top of the lighthouse, glass all round.', parish: 'A jumble sale in the church hall, with bunting and tables of clothes.', beach: 'The beach below the lighthouse, with rocks and the tide going out.', wheel: 'The top of a big wheel at night, with the lights of Merrow underneath.', gallopers: 'A merry-go-round at night, in the rain, with the lights on.', street: 'A wet city street at night, under a street lamp.', portrait: 'Somebody looking straight at you, with the lighthouse behind them.' };
  function picture(age, scene, change, soft) {
    const now = { age, name: s.name, look: s.look, gift: s.gift }; if (scene) LOOKS.forEach((k) => { if (scene[k] !== undefined) now[k] = val(scene[k], s); }); for (const k in change) now[k] = val(change[k], s);
    Art.show(now, hourOf(age), soft); canvas.setAttribute('aria-label', SAY[now.place] + (now.snow ? ' It’s snowing.' : now.weather === 'storm' ? ' There’s a storm.' : now.weather === 'rain' ? ' It’s raining.' : '')); Sound.scene(now.place, now.weather, 1 - Math.abs(hourOf(age) - 13) / 9);
  }

  // ── Putting words on the ground ──
  let page = 0;
  function put(kids, { title = false, focus = true, wait = 0 } = {}) {
    page++; clearStage(); spots.classList.remove('done'); document.body.className = title ? 'title' : ''; const box = el('div', { className: title ? '' : 'tell' }); requestAnimationFrame(more); kids.flat(3).filter(Boolean).forEach((k, i) => { k.style?.setProperty('--i', Math.min(i, 8)); box.append(k); });
    text.className = ''; text.replaceChildren(...(title ? box.childNodes : [box])); words.scrollTop = 0; $('home').hidden = title; ready = performance.now() + (wait || 350);
    if (focus) { const f = text.querySelector('.when, h1, h2'); if (f) { f.tabIndex = -1; f.focus({ preventScroll: true }); } }
  }
  // A long passage on a small screen: say that there is more of it
  const more = () => { $('more').hidden = document.body.classList.contains('title') || words.scrollHeight - words.clientHeight - words.scrollTop < 30; };
  words.addEventListener('scroll', more, { passive: true }); new ResizeObserver(more).observe(words); $('more').firstElementChild.onclick = () => words.scrollBy({ top: words.clientHeight * 0.75, behavior: Art.still ? 'auto' : 'smooth' });
  const paras = (v) => list(val(v, s)).map((p) => el('p', { textContent: p }));
  const go = (label, fn, extra) => el('div', { className: 'row' }, el('button', { type: 'button', className: 'go', textContent: label, onclick: () => { if (performance.now() < ready) return; Sound.tap(); fn(); } }), extra);
  const save = () => store.set('life', s);

  // ── Living ──
  function scene(id) {
    let sc = SCENES[id]; if (sc.route) return scene(sc.route(s)); s.at = id; s.pick = null; s.told = false; s.stage = null; s.slow = null; save();
    const first = val(sc.play, s); if (first && !s.got[first.key]) { const a = val(sc.age, s); picture(a, sc, sc.first); return card(first, a, [s.same ? el('p', { className: 'said', textContent: `${s.same}, the same as before.` }) : null, el('p', { className: 'when', textContent: caption(id, a) }), paras(sc.prelude)], () => { s.same = null; scene(id); }); }
    const age = val(sc.age, s), ps = paras(sc.text), key = print([id, ...ps.map((p) => p.textContent)]), old = !sc.ask && before.read.has(key); if (!s.saw.includes(key)) { s.saw.push(key); save(); }
    picture(age, sc); const kids = [s.same ? el('p', { className: 'said', textContent: `${s.same}, the same as before.` }) : null, el('p', { className: 'when', textContent: caption(id, age) })];
    if (old && ps.length > 1) { const more_ = el('button', { type: 'button', className: 'plain again', textContent: 'Read it all again', onclick: () => { ps.slice(0, -1).forEach((p) => ps.at(-1).before(p)); more_.remove(); more(); } }); kids.push(ps.at(-1), more_); } else kids.push(ps);
    if (sc.ask === 'name') kids.push(askName(sc)); else if (sc.ask === 'line') kids.push(askLine(sc)); else { const burn = sc.fuse && clockOn() && !(sc.choices[sc.fuse.idle].if && !sc.choices[sc.fuse.idle].if(s)); kids.push(burn ? fused(id, sc) : choices(id, sc)); put(kids); if (!burn) setStage(id, sc); return; } put(kids);
  }
  // ── Something to do ── a page that says what it is, then the game, then back to the words
  function card(what, age, before_, then) {
    const skip = () => { s.got[what.key] = { ...what.fate, told: false }; save(); then(); };
    put([...before_, el('h2', { className: 'todo', textContent: what.title }), el('p', { textContent: what.how }), what.tip && !Object.values(SOLVE).some((q) => s.got[q.key]) ? el('p', { className: 'said', textContent: 'There’s no clock on puzzles. If you’re stuck, ask for a hint.' }) : null, go('Go', () => play(what, age, then), el('button', { type: 'button', className: 'plain', textContent: 'Let the story decide', onclick: () => { if (performance.now() >= ready) skip(); } }))]);
  }
  function play(what, age, then) {
    page++; clearStage(); document.body.className = 'play'; text.replaceChildren(); $('home').hidden = true; $('skip').hidden = false; $('hint').hidden = !what.tip; more(); document.activeElement?.blur?.(); canvas.setAttribute('aria-label', what.title + '. ' + what.how);
    Play.run(what, { age, look: s.look, name: s.name, hour: hourOf(age) }, (r) => { document.body.className = ''; $('skip').hidden = $('hint').hidden = true; $('tell').textContent = ''; s.got[what.key] = r; save(); then(); });
  }
  // Choices with a fuse. Reading is never timed: the clock starts when you ask for the choices, and it can be switched off.
  const clockOn = () => store.get('clock', true) !== false;
  function fused(id, sc) {
    const f = sc.fuse, my = page + 1, box = el('div', { className: 'fused' }), ask = el('button', { type: 'button', className: 'go', textContent: f.ask, onclick: () => {
      if (performance.now() < ready) return; ready = performance.now() + 200; Sound.tap(); let left_ = f.secs, sec = Math.ceil(left_); const burn = el('i'), bar = el('div', { className: 'fuse', role: 'timer', 'aria-label': `${f.secs} seconds to choose` }, burn), stop = el('button', { type: 'button', className: 'plain again', textContent: 'Stop the clock', onclick: () => { clearInterval(tick); store.set('clock', false); bar.remove(); stop.textContent = 'The clock’s off from now on'; stop.disabled = true; } });
      setStage(id, sc); const tick = setInterval(() => { if (page !== my || !box.isConnected) return clearInterval(tick); if (document.hidden || book.open) return; left_ -= 0.1; burn.style.transform = `scaleX(${Math.max(0, left_ / f.secs)})`; if (Math.ceil(left_) < sec) { sec = Math.ceil(left_); if (sec < 4 && sec > 0) Sound.fx('tick'); bar.classList.toggle('low', sec < 4); } if (left_ <= 0) { clearInterval(tick); if (stage?.busy) return; choose(id, f.idle, f.late); } }, 100); stage.tick = tick;
      box.replaceChildren(bar, choices(id, sc), stop); spots.querySelector('.choice')?.focus({ preventScroll: true }); box.scrollIntoView({ block: 'nearest', behavior: Art.still ? 'auto' : 'smooth' }); more();
    } }); box.append(el('div', { className: 'row' }, ask)); return box;
  }
  // ── The stage ── the choices are things in the picture. Each is a real button laid over the drawing, so a finger, a
  // mouse, the Tab key and a screen reader can all use it. The words on the page only tell the story.
  let stage = null, bubble = null;
  const spots = $('spots'), numbers = matchMedia('(hover: hover) and (pointer: fine)');
  const clearStage = () => { if (stage) clearInterval(stage.tick); stage = null; clearTimeout(bubble?.t); bubble = null; spots.replaceChildren(); Art.arm(null); Art.hold(null); };
  function choices(id, sc) { // what goes on the page: a nudge, and anything that might have been
    const shut = sc.choices.filter((c) => c.if && !c.if(s) && c.shut); return el('div', { className: 'nudge' }, shut.length ? el('ul', { className: 'choices' }, ...shut.map((c) => el('li', { className: 'shut', textContent: c.shut }))) : null, s.notes.length < 3 ? el('p', { className: 'said', textContent: 'It’s up to you. Do something in the picture.' }) : null);
  }
  function setStage(id, sc) {
    clearStage(); const items = []; let n = 0;
    sc.choices.forEach((c, i) => {
      if (c.if && !c.if(s)) return; n++; const been = before.done.has(id + '/' + i), ring = el('i', { className: 'ring' }, el('b')), wire = el('u'), tag = el('span', { className: 'tag' }, numbers.matches ? el('kbd', { textContent: n, 'aria-hidden': 'true' }) : null, c.do, c.how === 'hold' ? el('em', { textContent: ' (hold)' }) : c.how === 'knock' ? el('em', { textContent: ' (knock)' }) : null, been ? el('small', { textContent: 'Chosen before' }) : null);
      const b = el('button', { type: 'button', className: 'choice spot' + (c.on === 'left' || c.on === 'right' ? ' way ' + c.on : ''), 'aria-label': c.say + (been ? ' (chosen before)' : '') }, wire, ring, tag); items.push({ el: b, ring, tag, wire, c, i, on: c.on }); spots.append(b);
    });
    stage = { id, sc, items, busy: false, tick: 0 }; items.forEach(handle); if (sc.asks) speak(sc.asks[0], sc.asks[1], 0); place(); spots.classList.toggle('still', Art.still); requestAnimationFrame(() => requestAnimationFrame(place)); if (!Art.still) requestAnimationFrame(follow(stage));
  }
  // Horses go up and down and people walk about, so the rings go with them. Whatever you’ve walked up to lights up.
  const nearest = () => { const { W, u } = Art.size, a = Art.at; return a == null || !stage?.id ? null : stage.items.map((q) => ({ q, d: Math.abs((q.x - W / 2) / u - a) })).filter(({ q, d }) => q.on !== 'you' && d < 16).sort((m, n) => m.d - n.d)[0]?.q || null; };
  function follow(st) {
    let went = false, walked = false; const go = () => {
      if (stage !== st) return; const at = Art.spots, on = Art.going; if (went && !on && !st.busy) place(); went = on; walked ||= on; st.items.forEach((it) => { const p = at[it.on]; if (!p || !it.from || it.way) return; it.el.style.transform = `translate(${(p.x - it.from.x).toFixed(1)}px,${(p.y - it.from.y).toFixed(1)}px)`; });
      if (walked && !st.busy) { const n = nearest(); st.items.forEach((it) => it.el.classList.toggle('near', it === n)); } requestAnimationFrame(go);
    }; return go;
  }
  // Lay the buttons over what they belong to, and keep the labels off one another
  const snug = (e) => { const r = document.createRange(); r.selectNodeContents(e); e.style.width = ''; const w = e.getBoundingClientRect().width; if (w) e.style.width = Math.ceil(r.getBoundingClientRect().width * e.offsetWidth / w) + 1 + 'px'; }; // no wider than its longest line
  function place() {
    const pic = $('pic'), { W, H, u } = Art.size, at = Art.spots, taken = [], heads = Object.values(at).map((p) => p.head).filter(Boolean); if (!W) return; if (bubble) snug(bubble.el); stage?.items.forEach((it) => snug(it.tag)); spots.style.cssText = `left:${pic.offsetLeft}px;top:${pic.offsetTop}px;width:${W}px;height:${H}px`;
    const hits = (r) => taken.some((q) => r.x < q.x + q.w + 5 && r.x + r.w + 5 > q.x && r.y < q.y + q.h + 4 && r.y + r.h + 4 > q.y), items = (stage?.items || []).map((it) => ({ it, p: at[it.on] || at.you || { x: W / 2, y: H * 0.6, r: 30 } }));
    const faces = (r) => heads.reduce((a, q) => a + Math.max(0, Math.min(r.x + r.w, q.x + q.r) - Math.max(r.x, q.x - q.r)) * Math.max(0, Math.min(r.y + r.h, q.y + q.r) - Math.max(r.y, q.y - q.r)), 0); // how much of anybody’s face it would hide
    items.forEach(({ it, p }) => { const R = Math.max(23, Math.min(44, p.r * 0.92)), way = it.on === 'left' ? -1 : it.on === 'right' ? 1 : 0, x = way < 0 ? R + 5 : way > 0 ? W - R - 5 : Math.max(R + 3, Math.min(W - R - 3, p.x)), y = Math.max(R + 50, Math.min(H - R - 6, p.y)); Object.assign(it, { x, y, R, way, from: at[it.on] && { x: p.x, y: p.y } }); });
    for (let n = 0; n < 24; n++) items.forEach(({ it: a }, i) => items.slice(i + 1).forEach(({ it: b }) => { const dx = b.x - a.x || 0.1, dy = b.y - a.y, d = Math.hypot(dx, dy), need = (a.R + b.R) * 0.92; if (d >= need) return; const k = (need - d) / 2 / d; [[a, -1], [b, 1]].forEach(([q, m]) => { if (q.way && Math.abs(dy) < 4) return; q.x = Math.max(q.R + 3, Math.min(W - q.R - 3, q.x + (q.way ? 0 : dx * k * m))); q.y = Math.max(q.R + 50, Math.min(H - q.R - 6, q.y + dy * k * m)); }); }));
    items.forEach(({ it: { el: e, x, y, R } }) => { e.style.cssText = `left:${x - R}px;top:${y - R}px;width:${2 * R}px;height:${2 * R}px`; });
    const talk = bubble && at[bubble.who]; if (bubble) { bubble.el.hidden = !talk; if (talk) { const w = bubble.el.offsetWidth, h = bubble.el.offsetHeight, y0 = Math.max(52, talk.y - Math.max(talk.r * 1.9, 30) - h - 14); let x = 0, y = 0, least = Infinity; [0, -0.3, 0.3, -0.42, 0.42].forEach((dx) => [0, -16, -34, -54].forEach((dy) => { const bx = Math.max(6, Math.min(W - w - 6, talk.x - w / 2 + dx * w)), by = Math.max(52, y0 + dy), cost = items.reduce((a, { it }) => a + Math.max(0, Math.min(bx + w, it.x + it.R) - Math.max(bx, it.x - it.R)) * Math.max(0, Math.min(by + h, it.y + it.R) - Math.max(by, it.y - it.R)), 0) + faces({ x: bx, y: by, w, h: h + 8 }) * 2 + Math.abs(dx) * 40 + Math.abs(dy) * 1.5; if (cost < least) { least = cost; x = bx; y = by; } })); bubble.el.style.left = x + 'px'; bubble.el.style.top = y + 'px'; bubble.el.style.setProperty('--tip', Math.max(12, Math.min(w - 12, talk.x - x)) + 'px'); taken.push({ x, y, w, h: h + 10 }); } }
    items.forEach(({ it }) => taken.push({ x: it.x - it.R * 0.72, y: it.y - it.R * 0.72, w: it.R * 1.44, h: it.R * 1.44, own: it }));
    items.sort((a, b) => a.it.x - b.it.x).forEach(({ it }) => {
      const w = it.tag.offsetWidth, h = it.tag.offsetHeight, own = taken.findIndex((q) => q.own === it), mine = taken.splice(own, 1)[0], cx = (dx) => Math.max(5, Math.min(W - w - 5, it.x - w / 2 + dx)), tries = []; [0, 1, 2, 3, 4, 5].forEach((k) => { const down = it.y + it.R + 5 + k * (h + 5), up = it.y - it.R - 5 - h - k * (h + 5); [0, -w * 0.3, w * 0.3, -w * 0.55, w * 0.55].forEach((dx) => { if (down + h < H - 2) tries.push({ x: cx(dx), y: down }); if (up > 50) tries.push({ x: cx(dx), y: up }); }); if (!k) [1, -1].forEach((q) => { const x = q > 0 ? it.x + it.R + 6 : it.x - it.R - 6 - w; if (x > 4 && x + w < W - 4) tries.push({ x, y: Math.max(50, Math.min(H - h - 4, it.y - h / 2)) }); }); });
      const mess = (r) => taken.reduce((a, q) => a + Math.max(0, Math.min(r.x + w, q.x + q.w) - Math.max(r.x, q.x)) * Math.max(0, Math.min(r.y + h, q.y + q.h) - Math.max(r.y, q.y)), 0), far = (q, to = it) => Math.hypot(Math.max(q.x, Math.min(q.x + w, to.x)) - to.x, Math.max(q.y, Math.min(q.y + h, to.y)) - to.y) - to.R, lost = (q) => items.some(({ it: o }) => o !== it && far(q, o) < 16 && far(q, o) + 6 < far(q)), cost = (q, i) => (hits({ ...q, w, h }) ? 9000 + mess(q) * 20 : 0) + (lost(q) ? 2500 : 0) + faces({ ...q, w, h }) * 8 + far(q) * 2 + i, best = tries.map((q, i) => ({ q, c: cost(q, i) })).sort((a, b) => a.c - b.c)[0]?.q || { x: cx(0), y: H - h - 4 }; taken.push(mine, { ...best, w, h }); it.tag.style.left = best.x - (it.x - it.R) + 'px'; it.tag.style.top = best.y - (it.y - it.R) + 'px'; const nx = Math.max(best.x + 6, Math.min(best.x + w - 6, it.x)), ny = Math.max(best.y, Math.min(best.y + h, it.y)), d = Math.hypot(nx - it.x, ny - it.y); if (it.wire) it.wire.style.cssText = d > it.R + 12 ? `width:${d - it.R}px;transform:rotate(${Math.atan2(ny - it.y, nx - it.x)}rad) translateX(${it.R}px)` : 'display:none';
    });
  }
  Art.onSize = () => { if (stage || bubble) place(); }; document.fonts?.load('600 16px Literata').then(Art.onSize, () => {});
  function speak(who, line, secs = 2.6) { clearTimeout(bubble?.t); bubble?.el.remove(); const b = el('p', { className: 'bubble', textContent: line }); spots.append(b); bubble = { who, el: b, t: secs ? setTimeout(() => { if (bubble?.el !== b) return; b.remove(); bubble = null; const a = stage?.sc.asks; if (a && !stage.busy) speak(a[0], a[1], 0); }, secs * 1000) : 0 }; place(); }

  // What your hand does. Whatever the gesture, a plain tap always works too: it just finishes the job for you.
  function handle(it) {
    const b = it.el, { how } = it.c, reaching = ['birth', 'ferry', 'breadvan'].includes(stage.id), local = (e) => { const r = spots.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }; let k = 0, down = null, moved = false, running = false, last = 0, by = 0;
    const fill = (v) => { it.ring.style.setProperty('--k', Math.min(1, v)); }, done = () => act(it);
    const run = (now) => { if (!stage || stage.busy || !b.isConnected) return; const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; k += dt * (down ? 1.15 : by ? 0.8 : 0.5); if (it.on === 'baby') { Art.ring(Art.spots.baby.x, Art.spots.baby.y); if (Math.random() < dt * 9) Sound.fx('wail'); } fill(k); if (k >= 1) done(); else requestAnimationFrame(run); };
    const begin = () => { if (running || !stage || stage.busy) return; if (Art.still) return done(); running = true; last = performance.now(); requestAnimationFrame(run); };
    b.onpointerdown = (e) => { if (e.button || !stage || stage.busy) return; down = local(e); moved = false; try { b.setPointerCapture(e.pointerId); } catch { /* fine */ } if (how === 'hold') { e.preventDefault(); begin(); } };
    b.onpointermove = (e) => { if (!down || !stage || stage.busy) return; const p = local(e); if (!moved && Math.hypot(p.x - down.x, p.y - down.y) < 12) return; moved = true; if (how === 'take') Art.hold({ i: +it.on.slice(5), x: p.x, y: p.y }); else if (reaching) { running = false; k = 0; fill(0); Art.arm(p); stage.items.forEach((q) => q.el.classList.toggle('near', q !== it && Math.hypot(p.x - q.x, p.y - q.y) < q.R + 16)); } };
    b.onpointerup = b.onpointercancel = (e) => {
      if (!down) return; const p = local(e); down = null; if (!stage || stage.busy || !moved) return; b.dataset.dragged = '1'; setTimeout(() => delete b.dataset.dragged, 60);
      if (how === 'take') { const me = Art.spots.you; if (me && Math.hypot(p.x - me.x, p.y - me.y) < Math.hypot(it.x - me.x, it.y - me.y) * 0.7 + 10) done(); else Art.hold(null); } else if (reaching) { const hit = stage.items.find((q) => q !== it && Math.hypot(p.x - q.x, p.y - q.y) < q.R + 16); if (hit) act(hit, p); else { Art.arm(null); stage.items.forEach((q) => q.el.classList.remove('near')); } }
    };
    b.oncontextmenu = (e) => e.preventDefault();
    b.onclick = (e) => { if (b.dataset.dragged || !stage || stage.busy || performance.now() < ready) return; if (e.detail === 0) return done(); if (how === 'hold') { by = 1; begin(); } else if (how === 'knock') { if (Art.still) return done(); k += 1 / 3; fill(k); Sound.fx('knock'); b.classList.remove('knocked'); void b.offsetWidth; b.classList.add('knocked'); if (k > 0.99) setTimeout(done, 160); else setTimeout(() => { if (stage && !stage.busy && b.isConnected) b.click(); }, 420); } else done(); };
  }
  // Doing it: walk over, put out a hand, and only then hear what came of it
  function act(it, already) {
    if (!stage || stage.busy || performance.now() < ready) return; const { id } = stage, { c, i } = it, at = Art.spots, p = at[it.on], { W, u } = Art.size, my = page; stage.busy = true; clearInterval(stage.tick); spots.classList.add('done'); it.el.classList.add('picked'); if (bubble) bubble.el.hidden = true; Sound.tap();
    const last_ = () => { if (page === my) choose(id, i, null, true); }, touch = () => { if (page !== my) return; Sound.fx('plop'); if (p) Art.ring(p.x, p.y); if (Art.still) return last_(); Art.reach(true); setTimeout(() => { Art.reach(false); last_(); }, 260); }, ux = (x) => (x - W / 2) / u;
    if (Art.still) return last_(); if (c.how === 'take' && at.you) { const from = { x: it.x, y: it.y }, to = { x: at.you.x, y: at.you.y }, t0 = performance.now(), n = +it.on.slice(5); const fly = (now) => { if (page !== my) return; const q = Math.min(1, Math.max(0, (now - t0) / 380)); Art.hold({ i: n, x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q - Math.sin(q * Math.PI) * 60 }); q < 1 ? requestAnimationFrame(fly) : (Sound.fx('plop'), last_()); }; return void requestAnimationFrame(fly); }
    if (SCENES[id].born) { if (it.on === 'baby') return last_(); const hand = already || { x: it.x, y: it.y }; Art.arm(hand); Sound.fx('plop'); Art.ring(hand.x, hand.y); return void setTimeout(last_, 420); }
    if (it.on === 'you') return touch(); if (it.on === 'left' || it.on === 'right') return Art.walk(it.on === 'left' ? -99 : 99, last_); if (!p) return last_(); const me = Art.at, x = ux(p.x), side = me != null && me < x ? -1 : 1; if (me != null && Math.abs(me - x) < 12) return touch(); Art.walk(x + side * 10, touch, -side);
  }
  // Everything else in the picture answers back
  const CHATTER = (who) => { const n = who.split('-')[0]; return [n, CHAT[n]]; }; let said = 0;
  function poke(e) {
    const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, { W, H, u } = Art.size, at = Art.spots; if (Play.spec || document.body.classList.contains('title') || (stage && stage.busy)) return;
    const who = Object.keys(at).find((n) => CHATTER(n)[1] && Math.abs(x - at[n].x) < at[n].r * 1.1 && Math.abs(y - at[n].y) < at[n].r * 2); if (who) { const lines = CHATTER(who)[1]; speak(who, lines[said++ % lines.length]); Sound.fx('tick'); return; }
    if (y > H * 0.79) { Art.ring(x, y, true); if (stage) Art.walk((x - W / 2) / u); return; } if (y < H * 0.45) { Art.fright(); Sound.fx('gull'); Art.ring(x, y); } else { Art.ring(x, y, true); Sound.fx('plop'); }
  }
  canvas.addEventListener('click', poke);
  function choose(id, i, late, sure) {
    if (!late && !sure && performance.now() < ready) return; const c = SCENES[id].choices[i]; if (late) Sound.tap(); c.set?.(s); s.pick = i; s.slow = late || null; s.told = false; s.stage = null; s.lampOn = false; s.same = null; if (!s.took.includes(id + '/' + i)) s.took.push(id + '/' + i);
    save(); const now = val(c.play, s); if (now && !s.got[now.key]) return cardFor(id, i); cameOf(id, i);
  }
  function cardFor(id, i, late) { const sc = SCENES[id], c = sc.choices[i], a = val(sc.age, s), what = val(late ? c.later : c.play, s); if (late && c.hold) lampIsLit(sc, c, a); else picture(a, sc, late ? { ...c.show, ...c.there } : c.stand || {}); card(what, a, [el('p', { className: 'when said', textContent: c.say }), late ? paras(c.lead) : null], () => { if (!late) return cameOf(id, i); s.same = null; if (c.found) { s.stage = 'found'; save(); return foundIt(id, i); } s.stage = null; scene_(val(c.next, s)); }); }
  function foundIt(id, i) { const sc = SCENES[id], c = sc.choices[i], on = () => { s.stage = null; scene_(val(c.next, s)); }, key = print([id, i, 'found', ...list(val(c.found, s))]); if (before.read.has(key) && !s.got[val(c.later, s).key]?.told) return on(); if (!s.saw.includes(key)) { s.saw.push(key); save(); } picture(val(sc.age, s), sc, { ...c.show, ...c.there }); put([el('p', { className: 'when said', textContent: val(c.later, s).title }), paras(c.found), go('Go on', on)]); }
  const owed = (c) => { const w = val(c.later, s); return !!w && !s.got[w.key]; };
  function cameOf(id, i) {
    const c = SCENES[id].choices[i], note = () => val(c.note, s); if (!s.told) { c.done?.(s); s.notes.push([val(SCENES[id].age, s), note()]); s.told = true; save(); }
    // Already read what comes of this? Then straight on to the next thing.
    if (!c.hold && !c.whole && !c.play && !s.slow && before.read.has(print([id, i, ...list(val(c.after, s))]))) { s.same = note(); if (owed(c)) { s.stage = 'late'; save(); return cardFor(id, i, true); } return scene_(val(c.next, s)); }
    save(); happened(id, i);
  }
  function happened(id, i) {
    const sc = SCENES[id], c = sc.choices[i], age = val(sc.age, s); picture(age, sc, { ...c.show, ...(c.how === 'take' ? { took: +c.on.slice(5) } : {}) }, !c.show?.place);
    const key = print([id, i, ...list(val(c.after, s))]); if (!s.saw.includes(key)) { s.saw.push(key); save(); }
    const on = () => { s.same = null; if (owed(c)) { s.stage = 'late'; save(); return cardFor(id, i, true); } scene_(val(c.next, s)); }, kids = [el('p', { className: 'when said', textContent: s.slow || c.say }), paras(c.after)];
    if (c.hold && !s.lampOn) kids.push(holdLamp(sc, c, age, on)); else { if (c.hold) lampIsLit(sc, c, age); kids.push(go('Go on', on)); } put(kids);
  }
  const scene_ = (id) => (id === 'ending' ? ending() : scene(id));

  const solved = () => { const k = [...new Set(Object.values(SOLVE).map((q) => q.key))].filter((q) => s.got[q]), n = k.filter((q) => s.got[q].won && s.got[q].told).length; return !k.length ? '' : n === k.length ? ` You solved every puzzle that came your way. There were ${spell(n)}.` : ` You solved ${n ? spell(n) : 'none'} of the ${spell(k.length)} puzzles that came your way.`; };

  function askName(sc) {
    const NAMES = ['Kit', 'Sam', 'Jo', 'Alex', 'Frankie', 'Charlie', 'Ash', 'Nicky'], other = NAMES[Math.floor(Math.random() * NAMES.length)];
    const input = el('input', { className: 'field', id: 'name', maxLength: 20, autocomplete: 'off', placeholder: other, enterkeyhint: 'done' }), looks = el('div', { className: 'looks' });
    Art.SKIN.forEach((skin, i) => looks.append(el('label', { className: 'look', style: `--s:${skin};--h:${Art.HAIR[i]}` }, el('input', { type: 'radio', name: 'look', checked: i === s.look, 'aria-label': `Look ${i + 1} of 5`, onchange: () => { s.look = i; picture(0, sc, {}, true); } }), el('span'))));
    const done = () => { s.name = clean(input.value, 20) || other; save(); scene_(val(sc.next, s)); }; input.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); done(); } };
    return [el('div', {}, el('label', { htmlFor: 'name', textContent: 'Your name' }), input), el('fieldset', { style: 'margin-top:1.1rem' }, el('legend', { textContent: 'What you’ve got from the family' }), looks), go('Fill in the form', done)];
  }

  function askLine(sc) {
    const mine = LINES.filter((l) => l !== s.before?.line).slice(0, 3), area = el('textarea', { id: 'line', maxLength: 140, rows: 3, placeholder: 'Whatever you’d want them to know', enterkeyhint: 'done' });
    const done = () => { s.line = clean(area.value, 140) || LINES[1]; const b = entries(); b.push({ name: s.name, line: s.line, end: pickEnding().id, early: !!s.early }); store.set('book', b.slice(-40)); left = null; save(); scene_(val(sc.next, s)); };
    area.onkeydown = (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); done(); } };
    const hints = el('div', { className: 'hints' }, 'Or one of these:', ...mine.map((l) => el('button', { type: 'button', textContent: l, onclick: () => { area.value = l; area.focus({ preventScroll: true }); } })));
    return [el('div', { className: 'page' }, el('label', { htmlFor: 'line', className: 'sr', textContent: 'Your line in the book' }), area, el('p', { className: 'by', textContent: s.name })), hints, go('Write it in the book', done)];
  }

  // Press and hold. Letting go loses a little, tapping gains a little, and a click from a screen reader just lights it.
  function lampIsLit(sc, c, age) { picture(age, sc, { ...c.show, lit: true, lampLit: true, keepLamp: true, beam: true }, true); }
  function holdLamp(sc, c, age, on) {
    const my = page + 1, ring = el('i', { className: 'ring' }, el('b')), btn = el('button', { type: 'button', className: 'choice spot big', 'aria-label': 'Press and hold to light the lamp' }, ring, el('span', { className: 'tag', textContent: 'Press and hold' })); let k = 0, down = false, done = false, last = performance.now();
    const light = () => { if (done) return; done = true; s.lampOn = true; save(); clearStage(); Art.lamp(1); lampIsLit(sc, c, age); Sound.lit(); const row = go('Go on', on); wrap.replaceChildren(el('p', { textContent: c.next === 'write' && s.end === 'window' ? 'It catches. The whole street goes gold, and then the whole bay jumps out of the dark like a photograph.' : 'It catches, and the whole bay jumps out of the dark like a photograph.' }), row); row.firstChild.focus({ preventScroll: true }); wrap.scrollIntoView({ block: 'nearest' }); more(); };
    const tick = (now) => { if (done || page !== my) return; const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now; k = Math.max(0, Math.min(1, k + (down ? dt / 1.9 : -dt / 7))); ring.style.setProperty('--k', k); Art.lamp(k * 0.75); if (k >= 1) light(); else requestAnimationFrame(tick); };
    const press = () => { if (!down) { down = true; k += 0.07; } }, release = () => { down = false; };
    btn.onpointerdown = (e) => { try { btn.setPointerCapture(e.pointerId); } catch { /* fine without */ } press(); }; btn.onpointerup = btn.onpointercancel = btn.onblur = release; btn.oncontextmenu = (e) => e.preventDefault();
    let viaKey = false; btn.onkeydown = (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); viaKey = true; press(); } }; btn.onkeyup = () => { release(); setTimeout(() => { viaKey = false; }, 50); }; btn.onclick = (e) => { if (e.detail === 0 && !viaKey) light(); };
    const wrap = el('div', {}, el('p', { className: 'said', textContent: 'Press and hold the lamp to light it.' })); requestAnimationFrame(() => { if (page !== my) return; spots.append(btn); stage = { id: null, sc: {}, items: [{ el: btn, ring, tag: btn.lastChild, on: 'lens', c, i: 0 }], busy: false, tick: 0 }; place(); requestAnimationFrame(place); requestAnimationFrame(tick); }); return wrap;
  }


  // ── The end of the day ──
  const pickEnding = () => ENDINGS.find((e) => e.when(s));
  function ending() {
    const e = pickEnding(); s.at = 'ending'; s.ended = e.id; s.same = null; save(); settle(s); const f = found(); if (!f.includes(e.id)) { store.set('found', [...f, e.id]); s.fresh = f.length > 0; save(); } if (!s.counted) { s.counted = true; save(); count('/ending/' + e.id); }
    const age = s.early ? 31 : 84; picture(age, null, { place: 'quay', cast: s.early || s.end === 'street' ? ['crowd'] : [], beam: s.end !== 'dark' && s.end !== 'window' && s.end !== 'candle' && s.end !== 'street', candles: s.end === 'street' || s.early, weather: 'clear', dark: false, carousel: s.how === 'axle' && !s.early }); if (s.early) Art.jump(20.35);
    put([el('h2', { textContent: e.title }), paras(e.text), el('ul', { className: 'after' }, ...AFTERMATH.map((a) => a(s)).filter(Boolean).map((t) => el('li', { textContent: t }))), go('Someone wants a word', voice)]);
  }
  function voice() {
    const can = VOICES.filter((v) => v.when(s)), heard = store.get('heard', {}); if (!s.voice || !can.some((v) => v.who === s.voice)) { const seed = s.name.length + s.notes.length * 7 + JSON.stringify(s.notes).length; s.voice = can.map((v, i) => [(+heard[v.who] || 0) * 10 + ((seed + i * 3) % 7) / 7, v]).sort((a, b) => a[0] - b[0])[0][1].who; store.set('heard', { ...heard, [s.voice]: (+heard[s.voice] || 0) + 1 }); }
    const v = can.find((x) => x.who === s.voice), rest = can.filter((x) => x !== v).map((x) => x.who); s.at = 'voice'; save(); picture(s.early ? 31 : 84, null, { place: 'portrait', speaker: val(v.look, s) }); Art.show({ place: 'portrait', speaker: v.look, look: s.look, age: 40 }, 20.1);
    put([el('h2', { textContent: v.who }), el('p', { className: 'said', textContent: val(v.as, s) }), paras(v.text), rest.length ? el('p', { className: 'said', textContent: `${rest.length > 1 ? rest.slice(0, -1).join(', ') + ' and ' + rest.at(-1) : rest[0]} had something to say about you as well. That’s for another life.` }) : null, go('See the whole day', summary)]);
  }
  let shot = null;
  function summary() {
    s.at = 'summary'; save(); const e = pickEnding(), f = found(), note = el('p', { className: 'note', role: 'status' });
    Art.show({ place: 'title', age: 40 }, 20.6); const img = el('img', { className: 'keep', alt: `A picture to keep: the lighthouse at dusk, with ${s.name}, “${e.title}”${s.line ? ` and the line “${s.line}”` : ''}.` }); shot = keepsake(e); img.src = shot.toDataURL('image/png');
    const link = () => address() + '#' + pack({ n: s.name, l: s.line, e: e.id });
    const send = async () => {
      const url = link(), msg = `I left a light on for you.`; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Someone Left a Light On', text: msg, url }); return; } catch (err) { if (err.name === 'AbortError') return; } }
      try { await navigator.clipboard.writeText(url); note.textContent = 'Link copied. Whoever opens it will be born under your light, and find your line in the book.'; } catch { note.replaceChildren('Copy this link and send it to someone:', el('input', { className: 'field link', readOnly: true, value: url, 'aria-label': 'Your link', onfocus: (ev) => ev.target.select() })); note.querySelector('input').focus(); }
    };
    const keep = () => shot.toBlob(async (b) => { const name = 'someone-left-a-light-on.png', file = new File([b], name, { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (err) { if (err.name === 'AbortError') return; } } const a = el('a', { href: URL.createObjectURL(b), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); note.textContent = 'If nothing saved, press and hold the picture (or right-click it) and save it from there.'; }, 'image/png');
    put([el('h2', { textContent: `The life of ${s.name}` }), el('p', { textContent: `${e.title}. ${f.length === ENDINGS.length ? `That’s every ending there is. All ${spell(ENDINGS.length)}. You must be tired.` : `You’ve found ${spell(f.length)} of the ${spell(ENDINGS.length)} ways a life can go.`}${solved()}` }),
      s.line ? el('p', { textContent: 'Send your light to somebody. Their life will start on the night you lit it, and your line will be waiting for them in the book.' }) : el('p', { textContent: 'You didn’t leave a light on this time, so there’s nothing to send.' }),
      el('div', { className: 'row' }, s.line ? el('button', { type: 'button', className: 'go', textContent: 'Send someone your light', onclick: send }) : null, el('button', { type: 'button', className: s.line ? 'plain' : 'go', textContent: 'Live again', onclick: () => { if (performance.now() >= ready) begin(); } }), el('button', { type: 'button', className: 'plain', textContent: 'Read the book', onclick: openBook })), note,
      /^https:\/\//.test(TIP_URL) ? el('p', { className: 'tip' }, 'The game is free, with no adverts. If this life stayed with you, you can ', el('a', { href: TIP_URL, target: '_blank', rel: 'noopener', textContent: 'put something in the lamp fund' }), '.') : null,
      img, el('div', { className: 'row' }, window.top === window ? el('button', { type: 'button', className: 'plain', textContent: 'Keep the picture', onclick: keep }) : el('p', { className: 'said', textContent: 'To keep the picture, press and hold it, or right-click it.' })),
      el('h3', { textContent: 'Your day' }), el('ol', { className: 'day' }, ...s.notes.map(([age, n]) => el('li', {}, el('span', { textContent: clock(age) }), n)))], { wait: 700 });
  }

  // The picture to keep: 1080 by 1350, which every phone and every site is happy with
  function keepsake(e) {
    return Art.snapshot(1080, 1350, { place: 'title', age: 40, look: s.look }, s.early ? 6.2 : 20.35, (g, w, h) => {
      const grd = g.createLinearGradient(0, h * 0.5, 0, h); grd.addColorStop(0, 'rgba(14,21,48,0)'); grd.addColorStop(0.45, 'rgba(14,21,48,.86)'); grd.addColorStop(1, '#0E1530'); g.fillStyle = grd; g.fillRect(0, h * 0.5, w, h);
      g.textBaseline = 'alphabetic'; g.textAlign = 'left'; const x = 84, fit = (t, size, weight, max, style = '') => { do { g.font = `${style} ${weight} ${size}px Literata, Georgia, serif`; } while (g.measureText(t).width > max && --size > 24); return size; };
      const wrap = (t, max) => { const out = []; let l = ''; t.split(' ').forEach((q) => { while (g.measureText(q).width > max) { let c = q.length; while (g.measureText(q.slice(0, c)).width > max) c--; if (l) { out.push(l); l = ''; } out.push(q.slice(0, c)); q = q.slice(c); } const n = l ? l + ' ' + q : q; if (g.measureText(n).width > max) { out.push(l); l = q; } else l = n; }); if (l) out.push(l); return out; };
      g.fillStyle = '#F5EDDD'; g.font = '800 104px Literata, Georgia, serif'; const T1 = wrap(e.title, w - 2 * x - 130); T1.forEach((l, i) => { g.font = '800 104px Literata, Georgia, serif'; g.shadowColor = 'rgba(10,14,44,.55)'; g.shadowBlur = 26; g.fillText(l, x, 176 + i * 104); }); g.shadowBlur = 0;
      let y = h - 84; g.fillStyle = '#AEB6D2'; g.font = '400 34px Literata, Georgia, serif'; g.fillText('Someone Left a Light On', x, y); y -= 78;
      g.fillStyle = '#F5B52E'; fit(s.line ? s.name : `The life of ${s.name}`, 46, 800, w - 2 * x); g.fillText(s.line ? s.name : `The life of ${s.name}`, x, y); y -= 74; if (s.line) { g.fillStyle = '#F5EDDD'; g.font = 'italic 400 54px Literata, Georgia, serif'; const L = wrap(`“${s.line}”`, w - 2 * x); L.reverse().forEach((l) => { g.fillText(l, x, y); y -= 72; }); }
    });
  }

  // ── The front door ──
  function begin() {
    const own = entries().at(-1), lived = Math.max(+store.get('lives', 0) || 0, found().length ? 1 : 0); settle(saved()); s = newLife(left || (own ? { name: own.name, line: own.line, early: own.early } : null)); s.turns = childhood(lived); store.set('lives', lived + 1); store.set('turns', s.turns); count('/life'); Sound.start(); if (location.hash) history.replaceState(null, '', location.pathname + location.search); scene(turn('birth')(s)); Art.jump(hourOf(0));
  }
  // The first three lives each get a childhood of their own. After that they are mixed, and never the same twice running.
  function childhood(lived) { const was = store.get('turns', {}) || {}, t = {}; Object.keys(TURNS).forEach((k) => { t[k] = lived < 3 ? lived : (((+was[k] || 0) + 1 + Math.floor(Math.random() * 2)) % 3); }); return t; }
  const RESUME = { ending, voice, summary };
  function carryOn() { Sound.start(); if (RESUME[s.at]) return RESUME[s.at](); const c = s.pick != null && SCENES[s.at]?.choices?.[s.pick]; if (c) return s.stage === 'late' && c.later ? cardFor(s.at, s.pick, true) : s.stage === 'found' && c.found ? foundIt(s.at, s.pick) : val(c.play, s) && !s.got[val(c.play, s).key] ? cardFor(s.at, s.pick) : s.told ? happened(s.at, s.pick) : cameOf(s.at, s.pick); scene(SCENES[s.at] ? s.at : 'birth'); }
  // Saves from before there was anything to play are brought up to date here
  const tidy = (l) => { const got_ = {}; Object.values(EVERY).forEach((p) => { const g = l.got?.[p.key]; if (g && typeof g === 'object') got_[p.key] = { won: !!g.won, score: Math.max(0, Math.min(99, Math.round(+g.score) || 0)), told: !!g.told }; }); const c = l.pick != null && SCENES[l.at]?.choices?.[l.pick]; if (c && !l.got) { const w = val(c.play, l); if (w) got_[w.key] = { ...w.fate, told: false }; } if (l.at === 'write' && !l.got) got_.boats = { ...PLAY.boats.fate, told: false }; return { ...tidyMore(l), got: got_, told: l.told === undefined ? !!c : !!l.told, slow: typeof l.slow === 'string' ? l.slow : null, stage: l.stage === 'late' || l.stage === 'found' ? l.stage : null }; };
  const tidyMore = (l) => { const t = {}; Object.keys(TURNS).forEach((k) => { t[k] = [0, 1, 2].includes(l.turns?.[k]) ? l.turns[k] : 0; }); return { saw: list(l.saw), took: list(l.took), turns: t, same: typeof l.same === 'string' ? l.same : null }; };
  const saved = () => { const l = store.get('life', null); return l && l.v === 1 && typeof l.at === 'string' && Array.isArray(l.notes) && typeof l.name === 'string' ? { ...newLife(), ...l, ...tidy(l), name: clean(l.name, 20) || 'You', look: [0, 1, 2, 3, 4].includes(l.look) ? l.look : 0 } : null; };
  function title() {
    s = saved(); const live = s && (!SCENES[s.at]?.born || s.pick != null) && s.at !== 'summary', f = found(), who = left; s ||= newLife(); Art.show({ place: 'title', age: 0, dark: true }, 5.25); Art.jump(5.25); canvas.setAttribute('aria-label', SAY.title); Sound.scene('title', 'clear', 0.2);
    const ageNow = live ? (SCENES[s.at] ? val(SCENES[s.at].age, s) : s.early ? 31 : 84) : 0;
    put([el('h1', {}, el('span', { textContent: 'Someone ' }), el('span', { textContent: 'Left a ' }), el('span', { textContent: 'Light On' })),
      el('div', { className: 'start' }, who ? el('div', { className: 'left' }, el('p', { textContent: `${who.name} left this one on for you.` }), el('p', { className: 'said', textContent: `“${who.line}”` })) : null,
        el('p', { textContent: 'A whole life in about fifteen minutes. You’re born, you choose, there are things to work out, and now and then you have to run for it.', style: 'margin-top:1rem' }),
        el('div', { className: 'row' }, live && !who ? el('button', { type: 'button', className: 'go', textContent: RESUME[s.at] ? `Back to ${s.name}’s last page` : s.at === 'name' || SCENES[s.at]?.born ? 'Carry on being born' : `Carry on as ${s.name}, ${spell(ageNow)}`, onclick: carryOn }) : null, el('button', { type: 'button', className: live && !who ? 'plain' : 'go', textContent: live && !who ? 'Start a new life' : 'Be born', onclick: begin }), s.at === 'summary' ? el('button', { type: 'button', className: 'plain', textContent: `See ${s.name}’s day again`, onclick: carryOn }) : null, f.length || entries().length ? el('button', { type: 'button', className: 'plain', textContent: 'Read the book', onclick: openBook }) : null, clockOn() ? null : el('button', { type: 'button', className: 'plain', textContent: 'Turn the clock back on', onclick: (e) => { store.set('clock', true); e.target.remove(); } })))], { title: true, focus: page > 0 });
  }

  // ── The book ──
  function openBook() {
    const b = entries(), f = found(), first = { name: FIRST_LIGHT.name, line: FIRST_LIGHT.lines[turnOf(s || {}, 'birth')] };
    book.replaceChildren(el('h2', { id: 'book-title', textContent: 'The book' }), el('p', { textContent: 'Everyone who lit the lamp, in order.' }),
      el('ol', {}, ...[first, ...b].map((x) => el('li', { className: 'entry' }, el('em', { textContent: x.line }), el('small', { textContent: x.name + (x.end ? `. ${ENDINGS.find((q) => q.id === x.end).title}` : '') })))),
      el('h3', { textContent: `Endings: ${f.length} of ${ENDINGS.length}` }), el('p', { textContent: f.length ? ENDINGS.filter((q) => f.includes(q.id)).map((q) => q.title).join(', ') + '.' : 'None yet.' }),
      el('div', { className: 'row' }, el('button', { type: 'button', className: 'go', textContent: 'Close the book', onclick: () => book.close() }), b.length || f.length ? el('button', { type: 'button', className: 'plain', textContent: 'Tear out every page', onclick: (e) => { const t = e.target; if (t.dataset.sure) { ['book', 'found', 'heard', 'life', 'read', 'done', 'lives', 'turns'].forEach((k) => store.drop(k)); before = { read: new Set(), done: new Set() }; s = null; book.close(); title(); } else { t.dataset.sure = '1'; t.textContent = 'Sure? This can’t be undone'; } } }) : null)); book.showModal(); book.scrollTop = 0;
  }
  book.addEventListener('click', (e) => { if (e.target === book) { const r = book.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) book.close(); } });

  // ── Buttons and keys ──
  const soundLabel = () => { $('sound').textContent = Sound.on ? 'Sound on' : 'Sound off'; };
  $('sound').onclick = () => { Sound.set(!Sound.on); store.set('sound', Sound.on); soundLabel(); }; $('home').onclick = () => title(); $('skip').onclick = () => Play.skip(); $('hint').onclick = (e) => { e.currentTarget.blur(); Play.hint(); };
  document.addEventListener('keydown', (e) => {
    if (Play.spec || book.open || e.ctrlKey || e.metaKey || e.altKey || e.repeat || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (/^[1-9]$/.test(e.key)) { const b = spots.querySelectorAll('.choice')[e.key - 1]; if (b) { e.preventDefault(); b.click(); } } else if (stage && !stage.busy && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); Art.stride(e.key === 'ArrowLeft' ? -1 : 1); } else if ((e.key === 'Enter' || e.key === ' ') && stage?.id && !stage.busy && Art.at != null && e.target.tagName !== 'BUTTON') { const near = nearest(); if (near) { e.preventDefault(); act(near); } } else if ((e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') { const b = text.querySelector('.go'); if (b && !document.body.classList.contains('title')) { e.preventDefault(); b.click(); } }
  });
  document.addEventListener('keyup', (e) => { if (stage && !stage.busy && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) Art.stop(); });
  words.addEventListener('pointerdown', () => text.classList.add('now')); // a tap shows the rest of the words at once

  const h = location.hash.slice(1); if (h) left = unpack(h); addEventListener('hashchange', () => { const l = unpack(location.hash.slice(1)); if (l) { left = l; title(); } });
  if (store.get('sound', true) === false) Sound.set(false); soundLabel(); Art.init(canvas); Art.jump(5.25); title();
})();
