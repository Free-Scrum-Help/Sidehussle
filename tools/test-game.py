"""Plays the game in a real browser and complains about anything that isn't right.
   pip install playwright, then: python3 tools/test-game.py [lives]"""
import base64, functools, http.server, json, os, pathlib, random, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'; LIVES = int(sys.argv[1]) if len(sys.argv) > 1 else 40; bad = []; done = []
FAST = "(()=>{let o=0;const n=performance.now.bind(performance);performance.now=()=>n()+(o+=500)})()"  # skips the short pause that guards against double taps
def ok(name, cond, extra=''):
    (done if cond else bad).append(name); print(('ok    ' if cond else 'WRONG ') + name, '' if cond else extra)
def enc(o): return base64.urlsafe_b64encode(json.dumps(o, ensure_ascii=False).encode()).decode().rstrip('=')
words = lambda p: p.inner_text('#text')
def watch(p, errs): p.on('pageerror', lambda e: errs.append(str(e)[:300])); p.on('console', lambda m: m.type in ('error', 'warning') and 'favicon' not in m.text and errs.append(m.text[:300]))

def step(p, rng, name='Kit', line='Mind the step.'):
    """One tap. Returns False at the last page."""
    if p.locator('.keep').count(): return False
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
            if len(t) < 40 or 'undefined' in t or 'null' in t: blanks += 1; print(repr(t[:200]))
            if rng.random() < .12 and not p.locator('.keep').count() and not p.locator('#name').count():
                p.reload(); q = p.locator('text=/Carry on|Back to/'); 
                if not q.count():
                    if 'about to arrive' not in t: mismatches += 1; print('no way back', t[:80])
                    p.click('text=Be born')
                else:
                    q.first.click(); 
                    if words(p) != t and not p.locator('.big').count(): mismatches += 1; print('changed after reload:', t[:90], '||', words(p)[:90])
            if taps > 60: bad.append('endless life'); break
        ends.add(p.inner_text('#text p').split('.')[0]); 
        if n < LIVES - 1: p.click('text=Live again')
    ok(f'{LIVES} whole lives, {len(ends)} different endings', not blanks); ok('closing the page mid-life brings you back to the same words', not mismatches, mismatches)
    bk = p.evaluate("JSON.parse(localStorage.getItem('light.book'))"); ok('the book fills up and stays a sensible size', 1 < len(bk) <= 40, len(bk))
    p.click('text=Read the book'); ok('the book opens', p.locator('.entry').count() == len(bk) + 1); ok('found endings are counted', f"Endings: {len(p.evaluate('JSON.parse(localStorage.getItem(`light.found`))'))} of 15" in p.inner_text('#book')); p.keyboard.press('Escape')
    # Your last line is what the next life finds
    p.click('text=Live again'); p.keyboard.press('1'); p.click('.go'); p.fill('#name', 'Pat'); p.click('.go'); p.keyboard.press('1'); p.keyboard.press('Enter'); p.keyboard.press('1'); ok('the next life finds your own line in the book', bk[-1]['line'] in words(p), words(p)[:400])
    ok('no errors in the browser', not errs, errs[:4]); ctx.close()

    # Only the keyboard
    errs = []; ctx = b.new_context(viewport={'width': 1200, 'height': 800}, reduced_motion='reduce'); p = ctx.new_page(); watch(p, errs); p.goto(URL); p.keyboard.press('Tab'); 
    for _ in range(4):
        if p.evaluate("document.activeElement.textContent") == 'Be born': break
        p.keyboard.press('Tab')
    p.keyboard.press('Enter'); p.wait_for_timeout(450); n = 0
    while not p.locator('.keep').count() and n < 60:
        n += 1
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
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, reduced_motion='reduce'); ctx.add_init_script(FAST); p = ctx.new_page(); errs = []; watch(p, errs); p.goto(link); ok('a friend sees who left the light', 'Zoë O’Brien 🙂 left this one on for you' in words(p) and 'Здравствуй' in words(p)); p.click('text=Be born'); p.keyboard.press('1'); p.click('.go'); p.fill('#name', 'Al'); p.click('.go'); p.keyboard.press('1'); p.click('.go'); p.keyboard.press('1'); ok('and finds their line in the book', 'Здравствуй' in words(p) and 'You don’t know anybody called that' in words(p))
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
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, has_touch=True, is_mobile=True); p = ctx.new_page(); errs = []; watch(p, errs); p.goto((ROOT / 'index.html').as_uri()); p.wait_for_timeout(300); p.tap('text=Be born'); p.wait_for_timeout(500); p.tap('.choice'); p.wait_for_timeout(500); p.tap('.go'); p.wait_for_timeout(500); p.tap('.go'); p.wait_for_timeout(600); r = p.locator('#canvas').bounding_box(); u = r['height'] / 100; p.touchscreen.tap(r['x'] + r['width'] / 2 + 11 * u, r['y'] + 77 * u); p.wait_for_timeout(300); ok('works from a file, and you can tap the chart on the bench', 'It opens out bigger than you are' in words(p) and not errs, (words(p)[:80], errs[:3]))
    p.wait_for_timeout(500); p.tap('.go'); p.wait_for_selector('.choice'); p.wait_for_timeout(500); p.evaluate("()=>{const b=document.querySelectorAll('.choice')[0];b.click();b.click();document.querySelector('.go').click()}"); ok('a double tap can’t skip a page', p.locator('.go').count() == 1 and p.evaluate("JSON.parse(localStorage.getItem('light.life')).notes.length") == 3, words(p)[:200]); ctx.close()

    # Speed: the picture on a phone four times slower than this computer
    ctx = b.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=2); p = ctx.new_page(); p.goto(URL); p.evaluate("""()=>{window.DRAW=[];const f=requestAnimationFrame.bind(window);window.requestAnimationFrame=c=>f(t=>{const a=performance.now();c(t);window.DRAW.push(performance.now()-a)})}"""); p.wait_for_timeout(300); cdp = ctx.new_cdp_session(p); cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); slow = {}
    for name, sc in {'title': {'place': 'title'}, 'quay in a storm': {'place': 'quay', 'weather': 'storm', 'dark': True, 'beam': True, 'cast': ['ines-adult', 'theo-adult', 'you']}, 'merry-go-round': {'place': 'quay', 'carousel': True, 'van': True, 'cast': ['robin-adult', 'you']}, 'lamp': {'place': 'lamp', 'lit': True, 'weather': 'storm', 'cast': ['you'], 'bookOpen': True}, 'fair': {'place': 'fair'}, 'flat': {'place': 'flat', 'cast': ['robin-adult', 'you']}, 'candles': {'place': 'quay', 'candles': True, 'dark': True, 'weather': 'storm', 'cast': ['crowd', 'you']}}.items():
        p.evaluate("([s])=>{Art.show({age:40,...s},12);window.DRAW=[]}", [sc]); p.wait_for_timeout(1800); d = sorted(p.evaluate('window.DRAW.slice(5)')); slow[name] = round(d[len(d) // 2], 1) if d else None
    print('      drawing time per frame on a slow phone, ms:', slow); ok('smooth enough on a slow phone (under 24 ms a frame)', all(v and v < 24 for v in slow.values()), slow); b.close()
print(f'\n{len(done)} right, {len(bad)} wrong'); sys.exit(bool(bad))
