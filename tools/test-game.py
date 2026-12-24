"""Plays the game in a real browser and complains about anything that isn't right.
   pip install playwright, then: python3 tools/test-game.py [lives]"""
import base64, functools, http.server, json, os, pathlib, random, re, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'; LIVES = int(sys.argv[1]) if len(sys.argv) > 1 else 40; bad = []; done = []
FAST = "(()=>{let o=0;const n=performance.now.bind(performance);performance.now=()=>n()+(o+=800)})()"  # skips the short pause that guards against double taps
def ok(name, cond, extra=''):
    (done if cond else bad).append(name); print(('ok    ' if cond else 'WRONG ') + name, '' if cond else extra)
def enc(o): return base64.urlsafe_b64encode(json.dumps(o, ensure_ascii=False).encode()).decode().rstrip('=')
words = lambda p: p.inner_text('#text')
def watch(p, errs): p.on('pageerror', lambda e: errs.append(str(e)[:300])); p.on('console', lambda m: m.type in ('error', 'warning') and 'favicon' not in m.text and errs.append(m.text[:300]))

def step(p, rng, name='Kit', line='Mind the step.'):
    """One tap. Returns False at the last page."""
    if p.locator('.keep').count(): return False
    if p.evaluate("document.body.className") == 'play': p.click('#skip'); return True
    if p.locator('.todo').count(): p.click('text=Let the story decide') if rng.random() < .8 else p.click('.go'); return True
    if p.locator('#name').count(): p.fill('#name', name); p.locator('.look input').nth(rng.randrange(5)).check(force=True); p.click('.go')
    elif p.locator('#line').count():
        if rng.random() < .5: p.fill('#line', line)
        else: p.locator('.hints button').nth(rng.randrange(3)).click()
        p.click('.go')
    elif p.locator('.big').count(): p.evaluate("document.querySelector('.big').click()"); p.click('.go')
    elif p.locator('.choice').count(): q = p.locator('.choice'); q.nth(rng.randrange(q.count())).click()
    else: p.click('.go')
    return True

with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'; b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    errs = []; ctx = b.new_context(viewport={'width': 390, 'height': 760}, reduced_motion='reduce'); ctx.add_init_script(FAST); p = ctx.new_page(); watch(p, errs); rng = random.Random(7)

    # Whole lives, one after another, on the same device; every so often the page is closed in the middle
    ends = set(); mismatches = 0; blanks = 0; p.goto(URL); p.click('text=Be born')
    for n in range(LIVES):
        taps = 0
        while step(p, rng):
            taps += 1; t = words(p)
            if (len(t) < 40 and p.evaluate("document.body.className") != 'play') or 'undefined' in t or 'null' in t: blanks += 1; print(repr(t[:200]))
            burning = p.locator('.fuse').count() or p.evaluate("document.body.className") == 'play'
            if rng.random() < .12 and not p.locator('.keep').count() and not p.locator('#name').count():
                p.reload(); q = p.locator('text=/Carry on|Back to/'); 
                if not q.count():
                    if 'about to arrive' not in t: mismatches += 1; print('no way back', t[:80])
                    p.click('text=Be born')
                else:
                    q.first.click(); 
                    if words(p) != t and not p.locator('.big').count() and not burning: mismatches += 1; print('changed after reload:', t[:90], '||', words(p)[:90])
            if taps > 95: bad.append('endless life'); break
        ends.add(p.inner_text('#text p').split('.')[0]); 
        if n < LIVES - 1:
            if not p.locator('text=Live again').count(): print('STUCK', n, taps, repr(words(p)[:300]), errs[:3]); break
            p.click('text=Live again')
    ok(f'{LIVES} whole lives, {len(ends)} different endings', not blanks); ok('closing the page mid-life brings you back to the same words', not mismatches, mismatches)
    bk = p.evaluate("JSON.parse(localStorage.getItem('light.book'))"); ok('the book fills up and stays a sensible size', 1 < len(bk) <= 40, len(bk))
    p.click('text=Read the book'); ok('the book opens', p.locator('.entry').count() == len(bk) + 1); ok('found endings are counted', f"Endings: {len(p.evaluate('JSON.parse(localStorage.getItem(`light.found`))'))} of 15" in p.inner_text('#book')); p.keyboard.press('Escape')
    # Your last line is what the next life finds
    at = lambda: p.evaluate("JSON.parse(localStorage.getItem('light.life')).at")
    mine = 'A line nobody has written before.'; p.evaluate("l=>{const b=JSON.parse(localStorage.getItem('light.book'));b.push({name:'Kit',line:l,end:'years'});localStorage.setItem('light.book',JSON.stringify(b.slice(-40)))}", mine)
    p.click('text=Live again')
    while at() not in ('dare', 'snow', 'seal'): step(p, rng)
    p.locator('.todo').count() and p.click('text=Let the story decide'); p.locator('.fused .go').count() and p.click('.fused .go'); p.locator('.choice').first.click(); p.locator('.todo').count() and p.click('text=Let the story decide'); ok('the next life finds your own line in the book', mine in words(p), words(p)[:400])
    ok('no errors in the browser', not errs, errs[:4]); ctx.close()

    # Different childhoods, and a fast lane through what has been read before
    errs = []; ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); ctx.add_init_script(FAST); p = ctx.new_page(); watch(p, errs); p.goto(URL); p.click('text=Be born'); lives = []
    def live(pick):
        seen, screens = [], 0
        while not p.locator('.keep').count():
            screens += 1; a = p.evaluate("JSON.parse(localStorage.getItem('light.life')).at"); a not in seen and seen.append(a)
            if p.locator('.todo').count(): p.click('text=Let the story decide')
            elif p.locator('#name').count(): p.fill('#name', 'Kit'); p.click('.go')
            elif p.locator('#line').count(): p.fill('#line', 'Mind the step.'); p.click('.go')
            elif p.locator('.big').count(): p.evaluate("document.querySelector('.big').click()"); p.click('.go')
            elif p.locator('.choice').count(): pick(p.locator('.choice'))
            else: p.click('.go')
        return seen, screens
    first = lambda q: q.first.click()
    for n in range(5): lives.append(live(first)); n < 4 and p.click('text=Live again')
    kids = [[x for x in l[0] if x != 'name'][:6] for l in lives]; ok('the first three childhoods have nothing in common', all(len({k[i] for k in kids[:3]}) == 3 for i in range(6)), kids); ok('and after that no part is the same twice running', all(kids[2][i] != kids[3][i] != kids[4][i] for i in range(6)), kids)
    p.evaluate("localStorage.setItem('light.lives','0');const b=JSON.parse(localStorage.getItem('light.book'));localStorage.setItem('light.book',JSON.stringify([]))"); p.click('text=Live again'); p.locator('.again').count() or bad.append('no recap'); short = words(p); p.click('.again'); full = words(p); ok('a scene you’ve read is cut to its last lines, and opens up again', 'flooded' not in short and 'flooded' in full and p.locator('.again').count() == 0, (short[:200], full[:200])); ok('choices you’ve made are marked', p.locator('.choice small').count() == 1); p.locator('.choice').first.click(); ok('what came of them is not told twice', p.locator('#name').count() == 1 and 'Held on to Mum, the same as before.' in words(p), words(p)[:200]); again = live(first); ok(f'a repeated life takes far fewer taps ({lives[0][1]} screens, then {again[1]})', again[1] < lives[0][1] * .75)
    p.evaluate("localStorage.setItem('light.lives','0');localStorage.setItem('light.book','[]')"); p.click('text=Live again'); p.locator('.choice').nth(1).click(); ok('a new choice in an old scene is still told in full', 'You ask.”' in words(p) and p.locator('.go').count() == 1, words(p)[:200]); ok('no errors in the browser (replays)', not errs, errs[:4]); ctx.close()

    # Playing, and what comes of it. Here the games are told how they went, so that every outcome can be read
    def to(state, **got_): # drop into a life at a given place
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce'); p = ctx.new_page(); errs = []; watch(p, errs); p.goto(URL); base = {'v': 1, 'name': 'Kit', 'look': 1, 'before': None, 'theo': 2, 'ines': 3, 'mum': 1, 'robin': 2, 'brave': 0, 'fame': 0, 'notes': [], 'saw': [], 'took': [], 'turns': {}, 'got': got_, 'gift': 'rule', 'path': 'harbour', 'book': True, 'truth': True, **state}
        p.evaluate("l=>localStorage.setItem('light.life',JSON.stringify(l))", base); p.reload(); p.locator('text=/Carry on/').first.click(); p.wait_for_timeout(420); return ctx, p, errs
    fix = lambda p, won, score: p.evaluate("r=>{Play.run=(w,m,done)=>done({...r,told:true})}", {'won': won, 'score': score})
    # Puzzles, and what comes back years later
    W, L = {'won': True, 'score': 0, 'told': True}, {'won': False, 'score': 0, 'told': True}
    ctx, p, errs = to({'at': 'dare', 'book': False}); p.locator('.choice').first.click(); fix(p, True, 1); p.wait_for_selector('.todo'); p.wait_for_timeout(400); p.click('.go'); p.wait_for_timeout(500); p.click('.go'); p.wait_for_selector('.todo'); a = 'under the chair' in words(p); p.reload(); p.locator('text=/Carry on/').first.click(); p.wait_for_timeout(450); b_ = 'under the chair' in words(p); fix(p, True, 1); p.click('.go'); p.wait_for_timeout(450); c_ = 'box of matches' in words(p); p.reload(); p.locator('text=/Carry on/').first.click(); p.wait_for_timeout(450); d_ = 'box of matches' in words(p); p.click('.go'); p.wait_for_timeout(450); ok('the tin comes after the lighthouse, and closing the page loses nothing', a and b_ and c_ and d_ and 'twelve' in words(p), (a, b_, c_, d_, words(p)[:200])); ok('no errors (tin)', not errs, errs); ctx.close()
    for g, want in ((W, 'take out the old matches'), (L, 'suddenly it’s easy'), (None, 'matches next to the kettle')): ctx, p, errs = to({'at': 'last', 'lamp': 'kept', 'pick': 0, 'told': True}, **({'tin': g} if g else {})); ok('the tin at eighty-four: ' + want, want in words(p), words(p)); ctx.close()
    ctx, p, errs = to({'at': 'breadbin', 'partner': 'robin'}, shelf=W); a = 'you helped Grandad put his tools back' in words(p); ctx.close(); ctx, p, errs = to({'at': 'breadbin', 'partner': 'robin'}, shelf=L); ok('Robin’s kitchen remembers Grandad’s shed', a and 'you couldn’t put Grandad’s tools back' in words(p), words(p)[:300]); ctx.close()
    ctx, p, errs = to({'at': 'wedding', 'path': 'sea', 'pick': 0, 'told': False}, course=L); ok('late for the wedding', 'You’re too late. The wedding’s over' in words(p) and any('late' in n[1] for n in p.evaluate("JSON.parse(localStorage.getItem('light.life')).notes")), words(p)[:200]); ctx.close()
    ctx, p, errs = to({'at': 'last', 'lamp': 'kept', 'pick': 0, 'told': True, 'stage': 'late'}, mirrors=W); ok('mirrors you set yourself give a wider beam', 'good and wide' in words(p), words(p)); ctx.close()
    def pickit(p, n): p.locator('.fused .go').count() and (p.click('.fused .go'), p.wait_for_timeout(260)); p.locator('.choice').nth(n).click(); p.wait_for_timeout(420)
    ctx, p, errs = to({'at': 'storm'}); fix(p, True, 1); pickit(p, 0); p.click('.go'); p.wait_for_timeout(450); a = 'You both lean the same way' in words(p); p.click('.go'); p.wait_for_timeout(300); ok('row well enough and you both come home', a and 'You’re thirty-six' in words(p) and not errs, (words(p)[:200], errs)); ctx.close()
    ctx, p, errs = to({'at': 'storm'}); fix(p, False, 3); pickit(p, 0); p.click('.go'); p.wait_for_timeout(450); a = 'You aren’t there.' in words(p); p.click('.go'); p.wait_for_timeout(300); ok('row badly and you don’t', a and 'You don’t come home.' in words(p) and not errs, (words(p)[:200], errs)); ctx.close()
    for n, line in ((3, 'All three boats come home.'), (2, 'Two of the boats come in.'), (1, 'Only one of the boats comes in.')):
        ctx, p, errs = to({'at': 'last', 'lamp': 'kept', 'partner': 'robin', 'juno': 'daughter', 'gone': 'let'}); fix(p, n == 3, n); pickit(p, 0); p.evaluate("document.querySelector('.big').click()"); p.wait_for_timeout(450); p.click('.go'); p.wait_for_timeout(450); a = 'Bring them in' in words(p); p.click('.go'); p.wait_for_timeout(300); ok(f'bring in {n} of the boats and the book says so', a and line in words(p) and not errs, (words(p)[:300], errs)); ctx.close()
    ctx, p, errs = to({'at': 'window'}); a = 'in his socks' in words(p) and p.locator('.choice').count() == 0; p.click('.fused .go'); p.wait_for_timeout(300); c = p.locator('.choice').count() == 3 and p.locator('.fuse').count() == 1 and p.inner_text('.bubble') == 'Which of you?'; p.wait_for_timeout(7600); ok('say nothing in time and that’s your answer', a and c and 'You take too long to say anything.' in words(p) and 'sweep the harbour office for six Saturdays' in words(p) and not errs, (words(p)[:200], errs)); ctx.close()
    ctx, p, errs = to({'at': 'window'}); p.click('.fused .go'); p.wait_for_timeout(300); p.click('text=Stop the clock'); p.wait_for_timeout(7600); a = p.locator('.choice').count() == 3; p.click('#home'); p.locator('text=Carry on').click(); p.wait_for_timeout(300); ok('the clock can be switched off, and stays off', a and p.locator('.choice').count() == 3 and p.locator('.fuse').count() == 0 and not errs, (words(p)[:200], errs)); ctx.close()
    # and one for real: start it, close the page in the middle, come back, play it to the end
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True); p = ctx.new_page(); errs = []; watch(p, errs); p.goto(URL); p.evaluate("()=>localStorage.setItem('light.life',JSON.stringify({v:1,name:'Kit',look:1,before:null,theo:2,ines:3,mum:1,robin:2,brave:0,fame:0,notes:[],saw:[],took:[],turns:{},got:{},gift:'rule',path:'harbour',at:'dare'}))"); p.reload(); p.locator('text=Carry on').first.click(); p.wait_for_timeout(500); p.locator('.choice').first.tap(); p.wait_for_selector('.todo'); p.wait_for_timeout(450); p.tap('.go'); p.wait_for_timeout(700); on = p.evaluate("document.body.className") == 'play' and p.evaluate('!!Play.state'); p.reload(); p.locator('text=Carry on').first.click(); p.wait_for_timeout(500); back = 'Race Ines to the top' in words(p); p.tap('.go'); p.wait_for_timeout(400)
    for i in range(60):
        if p.evaluate("document.body.className") != 'play': break
        p.touchscreen.tap(90 if i % 2 else 300, 780); p.wait_for_timeout(70)
    p.wait_for_timeout(1800); ok('a real race up the stairs, by tapping', on and back and ('and you win, just' in words(p) or 'and Ines wins' in words(p)) and not errs, (on, back, words(p)[:200], errs)); ctx.close()

    # The tip link: only when there is one, and only a proper address
    for url, shown in (('', 0), ('https://ko-fi.com/example', 1), ('javascript:alert(1)', 0)):
        ctx = b.new_context(reduced_motion='reduce'); ctx.add_init_script(FAST); p = ctx.new_page(); errs = []; watch(p, errs); src = (ROOT / 'assets/site.js').read_text(); body = re.sub(r"const TIP_URL = '[^']*'", f"const TIP_URL = '{url}'", src); p.route('**/assets/site.js*', lambda route: route.fulfill(body=body, content_type='text/javascript')); p.goto(URL); p.click('text=Be born'); rng = random.Random(5)
        while step(p, rng): pass
        ok(f'tip link for {url or "nothing"!r}: {"shown" if shown else "not shown"}', p.locator('.tip a').count() == shown and (not shown or p.get_attribute('.tip a', 'href') == url) and not errs, errs); ctx.close()

    # Only the keyboard
    errs = []; ctx = b.new_context(viewport={'width': 1200, 'height': 800}, reduced_motion='reduce'); p = ctx.new_page(); watch(p, errs); p.goto(URL); p.keyboard.press('Tab'); 
    for _ in range(4):
        if p.evaluate("document.activeElement.textContent") == 'Be born': break
        p.keyboard.press('Tab')
    p.keyboard.press('Enter'); p.wait_for_timeout(450); n = 0
    while not p.locator('.keep').count() and n < 95:
        n += 1
        if p.evaluate("document.body.className") == 'play': p.wait_for_timeout(500); p.focus('#skip'); p.keyboard.press('Enter'); p.wait_for_timeout(420); continue
        if p.locator('#name').count(): p.focus('#name'); p.keyboard.type('Zoë O’Brien 🙂'); p.keyboard.press('Enter')
        elif p.locator('#line').count(): p.focus('#line'); p.keyboard.type('Bonjour. <b>Здравствуй</b> & "hello"'); p.keyboard.press('Enter')
        elif p.locator('.big').count(): p.focus('.big'); p.keyboard.down(' '); p.wait_for_timeout(2400); p.keyboard.up(' '); p.wait_for_timeout(500); p.keyboard.press('Enter')
        elif p.locator('.choice').count(): p.keyboard.press('1')
        else: p.keyboard.press('Enter')
        p.wait_for_timeout(420)
    ok('a whole life with only the keyboard', p.locator('.keep').count() == 1, words(p)[:200]); ok('names and lines are shown as typed, not as HTML', 'Zoë O’Brien 🙂' in words(p) and p.locator('#text b').count() == 0); p.click('text=Read the book'); ok('and in the book', '<b>Здравствуй</b> & "hello"' in p.inner_text('#book')); p.keyboard.press('Escape')

    # Send a light, and be born under it
    p.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.sent=t}}})"); p.click('text=Send someone your light'); p.wait_for_timeout(100); link = p.evaluate('window.sent'); ok('the link carries the light after the #', '#' in link and link.startswith(URL), link)
    p.evaluate("Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw 1}}})"); p.click('text=Send someone your light'); p.wait_for_timeout(100); ok('if copying is blocked the link is shown instead', p.locator('.link').count() == 1 and p.input_value('.link') == link)
    with p.expect_download() as d: p.click('text=Keep the picture')
    ok('the picture downloads', d.value.suggested_filename.endswith('.png')); ok('no errors in the browser (keyboard)', not errs, errs[:4]); ctx.close()
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, reduced_motion='reduce'); ctx.add_init_script(FAST); p = ctx.new_page(); errs = []; watch(p, errs); p.goto(link); ok('a friend sees who left the light', 'Zoë O’Brien 🙂 left this one on for you' in words(p) and 'Здравствуй' in words(p)); p.click('text=Be born'); p.keyboard.press('1'); p.click('.go'); p.fill('#name', 'Al'); p.click('.go'); p.keyboard.press('1'); p.click('.go'); p.keyboard.press('1'); p.click('text=Let the story decide'); ok('and finds their line in the book', 'Здравствуй' in words(p) and 'And a name: Zoë O’Brien' in words(p))
    evil = {'n': '<img src=x onerror=window.pwn=1>', 'l': '<script>window.pwn=1</script>\u202e' + 'A' * 5000, 'e': '__proto__'}; p.goto('about:blank'); p.goto(URL + '#' + enc(evil)); p.wait_for_timeout(200); ok('a hostile link is just text', p.evaluate('window.pwn') is None and p.locator('#text img').count() == 0 and len(words(p)) < 500, len(words(p)))
    p.goto('about:blank'); p.goto(URL + '#' + enc({'n': 'W' * 20, 'l': 'M' * 140, 'e': 'chairs'})); ok('a very long word doesn’t widen the page', p.evaluate('document.documentElement.scrollWidth<=innerWidth && [...document.querySelectorAll("#text p")].every(e=>e.scrollWidth<=e.clientWidth+1)'))
    for junk in ('%%%', 'abc', enc([1, 2]), enc({'n': 5, 'l': {}}), enc(None), 'e30'): p.goto('about:blank'); p.goto(URL + '#' + junk); assert 'left this one on' not in words(p) and p.locator('.row .go').count(), junk
    ok('nonsense links open the ordinary front page', True)

    # Damaged or missing saves
    for v in ('{', 'null', '[]', '{"v":1}', '{"v":1,"at":"nowhere","notes":[],"name":"X"}', '{"v":1,"at":"yard","pick":99,"notes":[],"name":""}', '{"v":9,"at":"yard","notes":[],"name":"X"}'):
        p.goto('about:blank'); p.goto(URL); p.evaluate("v=>{localStorage.setItem('light.life',v);localStorage.setItem('light.book','{\"a\":1}');localStorage.setItem('light.found','7')}", v); p.reload(); q = p.locator('.row button').first; q.click(); assert len(words(p)) > 40, v
    ok('damaged saves never stop the game', not errs, errs[:4]); ctx.close()
    ctx = b.new_context(reduced_motion='reduce'); ctx.add_init_script(FAST + ";Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); p = ctx.new_page(); errs = []; watch(p, errs); p.goto(URL); p.click('text=Be born'); rng = random.Random(3)
    while step(p, rng): pass
    ok('plays right through with storage blocked', not errs, errs[:3]); ctx.close()

    # Opened from a file, and tapping the things on the bench
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True); p = ctx.new_page(); errs = []; watch(p, errs); p.goto((ROOT / 'index.html').as_uri()); p.wait_for_timeout(300); p.tap('text=Be born'); p.wait_for_timeout(500); p.locator('.choice').first.tap(); p.wait_for_selector('.go'); p.wait_for_timeout(450); p.tap('.go'); p.wait_for_selector('#name'); p.wait_for_timeout(450); p.tap('.go'); p.wait_for_selector('.choice'); p.wait_for_timeout(700); q = p.evaluate("Art.spots.thing2"); r = p.locator('#canvas').bounding_box(); p.touchscreen.tap(r['x'] + q['x'], r['y'] + q['y']); p.wait_for_selector('.go'); ok('works from a file, and you can take the chart off the bench', 'it opens out bigger than you are' in words(p) and not errs, (words(p)[:80], errs[:3]))
    p.wait_for_timeout(500); p.tap('.go'); p.wait_for_selector('.choice'); p.wait_for_timeout(500); p.evaluate("()=>{const b=document.querySelectorAll('.choice')[0];b.click();b.click();document.querySelector('.go')?.click()}"); p.wait_for_selector('.todo'); ok('a double tap can’t skip a page', p.locator('.todo').count() == 1 and p.evaluate("JSON.parse(localStorage.getItem('light.life')).notes.length") == 2, words(p)[:200]); ctx.close()

    # Speed: the picture on a phone four times slower than this computer
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2); p = ctx.new_page(); p.goto(URL); p.evaluate("""()=>{window.DRAW=[];const f=requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>f(t=>{const a=performance.now();c(t);window.DRAW.push(performance.now()-a)})}"""); p.wait_for_timeout(300); cdp = ctx.new_cdp_session(p); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); slow = {}
    for name, sc in {'title': {'place': 'title'}, 'quay in a storm': {'place': 'quay', 'weather': 'storm', 'dark': True, 'beam': True, 'cast': ['ines-adult', 'theo-adult', 'you']}, 'merry-go-round': {'place': 'quay', 'carousel': True, 'van': True, 'cast': ['robin-adult', 'you']}, 'lamp': {'place': 'lamp', 'lit': True, 'weather': 'storm', 'cast': ['you'], 'bookOpen': True}, 'fair': {'place': 'fair'}, 'big wheel': {'place': 'wheel', 'cast': ['robin', 'you']}, 'jumble sale': {'place': 'parish', 'bench': True, 'cast': ['grandad', 'you']}, 'lobsters': {'place': 'quay', 'lobsters': True, 'cast': ['harbourmaster', 'theo', 'you']}, 'flat': {'place': 'flat', 'cast': ['robin-adult', 'you']}, 'candles': {'place': 'quay', 'candles': True, 'dark': True, 'weather': 'storm', 'cast': ['crowd', 'you']}}.items():
        p.evaluate("([s])=>{Art.show({age:40,...s},12);window.DRAW=[]}", [sc]); p.wait_for_timeout(1800); d = sorted(p.evaluate('window.DRAW.slice(5)')); slow[name] = round(d[len(d) // 2], 1) if d else None
    print('      drawing time per frame on a slow phone, ms:', slow); ok('smooth enough on a slow phone (under 24 ms a frame)', all(v and v < 24 for v in slow.values()), slow); b.close()
v = set(re.findall(r'assets/[a-z]+\.(?:js|css)(\?v=\d+)?"', (ROOT / 'index.html').read_text())); ok('every file carries the same version number', len(v) == 1 and '' not in v, v)
print(f'\n{len(done)} right, {len(bad)} wrong'); sys.exit(bool(bad))
