"""Plays with real hands, with everything moving: walking about, dragging, holding, knocking, talking to people, and
then makes every single choice in the story once and checks that the one you touched is the one that happened.
   python3 tools/test-hands.py [quick]"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; QUICK = 'quick' in sys.argv
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'; bad = []; good = 0
BASE = dict(v=1, name='Kit', look=1, before=None, theo=2, ines=3, mum=1, robin=2, brave=0, fame=0, notes=[], saw=[], took=[], turns={}, gift='rule', path='harbour', book=True, truth=True, lamp='kept', juno='daughter', partner='robin', how='axle', gone='let')
def ok(name, v):
    global good
    if v: good += 1
    else: bad.append(name); print('  no:', name)
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'; b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    def page(w=390, h=844, touch=True):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch); p = c.new_page(); p.on('pageerror', lambda e: bad.append('error: ' + str(e)[:300])); p.goto(URL); return p
    def at(p, k, **v):
        keys = p.evaluate("Object.values(EVERY).map(x=>x.key)"); life = {**BASE, 'got': {q: {'won': True, 'score': 3, 'told': False} for q in keys}, 'at': k, **v}
        if p.evaluate("k=>SCENES[k].born", k): p.evaluate("k=>{const i=TURNS.birth.indexOf(k);localStorage.clear();localStorage.setItem('light.clock','false');localStorage.setItem('light.lives',i)}", k); p.reload(); p.click('text=Be born')
        else: p.evaluate("l=>{localStorage.clear();localStorage.setItem('light.life',JSON.stringify(l));localStorage.setItem('light.clock','false')}", life); p.reload(); p.locator('text=/Carry on/').first.click()
        p.wait_for_selector('#spots .choice'); p.wait_for_timeout(800)
    took = lambda p: p.evaluate("JSON.parse(localStorage.getItem('light.life')||'{}').took||[]"); where = lambda p: p.evaluate("Art.at")
    def mid(p, i): r = p.locator('#spots .choice').nth(i).bounding_box(); return r['x'] + r['width'] / 2, r['y'] + r['height'] / 2
    def drag(p, a, z, steps=8): p.mouse.move(*a); p.mouse.down(); p.mouse.move(*z, steps=steps); p.mouse.up()
    p = page()
    # walking
    at(p, 'window'); size = p.evaluate("Art.size"); x0 = where(p); p.mouse.click(40, size['H'] * 0.93); p.wait_for_timeout(300); x1 = where(p); ok('tapping the ground walks you there', abs(x1 - x0) > 3); p.wait_for_timeout(2500); ok('and you stop', where(p) == (p.wait_for_timeout(200) or where(p))); ok('nothing chosen by walking', took(p) == [])
    r = p.evaluate("(()=>{const e=[...document.querySelectorAll('#spots .choice')].map(q=>q.getBoundingClientRect()), y=Art.spots.you, c=document.getElementById('pic').getBoundingClientRect(), i=SCENES.window.choices.findIndex(c=>c.on==='you');return i<0?0:Math.abs(e[i].left+e[i].width/2-y.x-c.left)})()"); ok(f'the ring on you comes with you ({r:.0f}px off)', r < 26)
    p.keyboard.down('ArrowRight'); p.wait_for_timeout(500); p.keyboard.up('ArrowRight'); x2 = where(p); ok('arrow keys walk', x2 > x1 - 40 and x2 != x1)
    # people talk, the sky and sea answer
    at(p, 'launch'); q = p.evaluate("Art.spots.grandad"); p.mouse.click(q['x'], q['y'] - q['r'] * 1.4); p.wait_for_timeout(100); t = p.locator('.bubble').inner_text(); ok('people answer: ' + t, t != 'What’s this for?'); p.wait_for_timeout(3000); ok('and then ask again', p.locator('.bubble').inner_text() == 'What’s this for?'); p.mouse.click(200, 80); p.mouse.click(180, 260); ok('nothing chosen by poking', took(p) == [])
    # being born: hold to scream, let go too soon, drag your hand to Mum
    at(p, 'birth'); base = p.evaluate("SCENES.birth.choices.map(c=>c.on)"); i = base.index('baby'); j = base.index('mum' if 'mum' in base else base[0])
    p.mouse.move(*mid(p, i)); p.mouse.down(); p.wait_for_timeout(1500); p.mouse.up(); p.wait_for_timeout(300); ok('holding screams', took(p) == [f'birth/{i}'])
    at(p, 'birth'); a, z = mid(p, i), mid(p, j); drag(p, a, (a[0] + 90, a[1] - 130)); p.wait_for_timeout(500); ok('letting go of nothing chooses nothing', took(p) == []); drag(p, a, z); p.wait_for_timeout(900); ok('dragging your hand to somebody takes theirs', took(p) == [f'birth/{j}'])
    # taking something off the bench
    at(p, 'pockets'); a = mid(p, 1); drag(p, a, (a[0] - 20, a[1] - 200)); p.wait_for_timeout(500); ok('dropping it somewhere else puts it back', took(p) == []); you = p.evaluate("Art.spots.you"); drag(p, a, (you['x'], you['y'])); p.wait_for_timeout(700); ok('dragging it to yourself takes it', took(p) == ['pockets/1'])
    # knocking
    at(p, 'last', lamp='gone'); k = p.evaluate("(()=>{const l=[...document.querySelectorAll('#spots .choice')];return l.findIndex(e=>/knock/.test(e.textContent))})()"); ok('there is a door to knock on', k >= 0); p.mouse.click(*mid(p, k)); p.wait_for_timeout(350); one = took(p); p.wait_for_timeout(4000); ok('one tap is not enough at once, but gets there', one == [] and len(took(p)) == 1)
    # a hold that is let go carries on by itself, more slowly
    at(p, 'step'); k = p.evaluate("SCENES.step.choices.findIndex(c=>c.how==='hold')"); p.mouse.click(*mid(p, k)); p.wait_for_timeout(500); one = took(p); p.wait_for_timeout(3500); ok('a tap on a hold gets there', one == [] and took(p) == [f'step/{k}'])
    # keys
    p2 = page(1366, 768, False); at(p2, 'letter'); p2.keyboard.press('2'); p2.wait_for_timeout(3500); ok('number keys work', took(p2) == ['letter/1']); at(p2, 'letter'); p2.keyboard.down('ArrowLeft'); p2.wait_for_timeout(1700); p2.keyboard.up('ArrowLeft'); p2.wait_for_timeout(100); ok('and what you walked up to lights up', p2.locator('.near').count() == 1); p2.evaluate('document.activeElement.blur()'); p2.keyboard.press('Enter'); p2.wait_for_timeout(3000); ok('walk with the arrows, Enter does what is nearest', len(took(p2)) == 1)
    # changing your mind is not possible twice, and turning the phone round is
    at(p, 'storm'); p.mouse.dblclick(*mid(p, 0)); p.wait_for_timeout(3500); ok('a double tap chooses once', len(took(p)) == 1); at(p, 'storm'); p.set_viewport_size({'width': 844, 'height': 390}); p.wait_for_timeout(500); r = p.evaluate("[...document.querySelectorAll('#spots .choice')].every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})"); ok('turning the phone moves the rings', r); p.set_viewport_size({'width': 390, 'height': 844}); p.wait_for_timeout(300); p.reload(); p.locator('text=/Carry on/').first.click(); p.wait_for_selector('#spots .choice'); ok('and reloading brings them back', p.locator('#spots .choice').count() >= 3)
    # every choice in the story, by touch
    if not QUICK:
        from collections import Counter
        done = Counter()
        for k in p.evaluate("Object.keys(SCENES).filter(k=>SCENES[k].choices)"):
            for v in ([{}, {'lamp': 'gone'}, {'lamp': 'home'}] if k == 'last' else [{}]):
                at(p, k, **v); names = p.evaluate("[...document.querySelectorAll('#spots .choice')].map(e=>e.getAttribute('aria-label'))")
                for i, name in enumerate(names):
                    if i: at(p, k, **v)
                    p.touchscreen.tap(*mid(p, i))
                    for _ in range(90):
                        if took(p): break
                        p.wait_for_timeout(100)
                    else: bad.append(f'{k}: touching “{name}” did nothing'); continue
                    t = took(p)[-1].split('/'); say = p.evaluate("([k,i])=>SCENES[k].choices[i].say", [t[0], int(t[1])]); done[t[0] + '/' + t[1]] += 1
                    if t[0] != k or not name.startswith(say): bad.append(f'{k}: touched “{name}”, got “{say}”')
        total = p.evaluate("Object.values(SCENES).reduce((a,s)=>a+(s.choices||[]).length,0)"); print(f'{len(done)} of {total} choices made by touch.'); missed = [f'{k}/{i}' for k, m in p.evaluate("Object.entries(SCENES).filter(([,s])=>s.choices).map(([k,s])=>[k,s.choices.length])") for i in range(m) if not done[f'{k}/{i}']]; print('Not offered to this person:', ' '.join(missed) or 'none')
    b.close()
print(f'{good} things tried by hand worked.'); print('\n'.join(['PROBLEMS'] + bad) if bad else 'No problems.'); sys.exit(bool(bad))
