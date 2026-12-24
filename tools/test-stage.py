"""Opens every scene that has choices, in every version of it, and checks that each choice is really there in the
picture: on screen, not covered by another, its label readable, and that touching it does what it should.
   python3 tools/test-stage.py [folder for pictures]"""
import functools, http.server, json, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; OUT = sys.argv[1] if len(sys.argv) > 1 else None
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/'; bad = []; n = 0
BASE = dict(v=1, name='Kit', look=1, before=None, theo=2, ines=3, mum=1, robin=2, brave=0, fame=0, notes=[], saw=[], took=[], turns={}, gift='rule', path='harbour', book=True, truth=True, lamp='kept', juno='daughter', partner='robin', how='axle', gone='let')
VERSIONS = {'theoasks': [{}, {'van': True}, {'path': 'city'}, {'path': 'sea', 'sea': 'captain'}, {'path': 'sea', 'sea': 'island'}, {'path': 'sea', 'sea': 'home'}], 'junoGoes': [{}, {'van': True}, {'path': 'city'}], 'junoKeys': [{'juno': 'latch'}, {'path': 'city', 'juno': 'mine'}], 'junoShips': [{'path': 'sea', 'sea': x, 'juno': 'limes'} for x in ('home', 'island', 'captain')], 'junoFinds': [{'path': 'city', 'juno': 'rang'}, {'path': 'sea', 'sea': 'captain', 'juno': 'lost'}], 'last': [{}, {'lamp': 'home'}, {'lamp': 'gone'}, {'partner': 'late'}], 'breadbin': [{}, {'lamp': 'home'}, {'juno': 'latch'}], 'box': [{'partner': None}, {'partner': None, 'lamp': 'home'}], 'storm': [{}, {'ines': 0, 'book': False, 'truth': False}], 'credit': [{'path': 'city', 'gift': g} for g in ('rule', 'harmonica', 'chart')]}
LOOK = r"""() => { const S = document.getElementById('spots'), R = S.getBoundingClientRect(), pic = document.getElementById('pic').getBoundingClientRect(), box = (e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, over = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.y, b.y)), at = Art.spots, id = JSON.parse(localStorage.getItem('light.life')).at, sc = SCENES[id];
  const spots = [...S.querySelectorAll('.spot')].map((e) => ({ name: e.getAttribute('aria-label'), ring: box(e), tag: box(e.querySelector('.tag')) })), out = [], bub = S.querySelector('.bubble:not([hidden])'); sc.choices.forEach((c) => { if (spots.some((q) => q.name.startsWith(c.say)) && !at[c.on]) out.push('nothing called ' + c.on); }); if (sc.asks && !at[sc.asks[0]]) out.push('nobody to say ' + sc.asks[1]); if (!spots.length) out.push('nothing to do');
  spots.forEach((a, i) => { [['ring', a.ring], ['label', a.tag]].forEach(([k, q]) => { if (q.x < pic.left - 1 || q.r > pic.right + 1 || q.y < pic.top - 1 || q.b > pic.bottom + 1) out.push(`${k} off the picture: ${a.name}`); }); const d = document.elementFromPoint((a.ring.x + a.ring.r) / 2, (a.ring.y + a.ring.b) / 2); if (!d?.closest('.spot') || d.closest('.spot').getAttribute('aria-label') !== a.name) out.push('covered: ' + a.name); spots.slice(i + 1).forEach((b) => { if (over(a.tag, b.tag) > 6) out.push(`labels overlap: ${a.name} / ${b.name}`); if (over(a.tag, b.ring) > b.ring.w * b.ring.h * 0.3 || over(b.tag, a.ring) > a.ring.w * a.ring.h * 0.3) out.push(`label on a ring: ${a.name} / ${b.name}`); }); const far = (q) => { const x = (q.x + q.r) / 2, y = (q.y + q.b) / 2; return Math.hypot(Math.max(a.tag.x, Math.min(a.tag.r, x)) - x, Math.max(a.tag.y, Math.min(a.tag.b, y)) - y) - q.w / 2; }; spots.forEach((b) => { if (b !== a && far(b.ring) < 14 && far(b.ring) + 10 < far(a.ring)) out.push(`label looks like it belongs to another: ${a.name} / ${b.name}`); }); if (bub && over(box(bub), a.tag) > 6) out.push('bubble on a label: ' + a.name); Object.entries(at).forEach(([who, p]) => { const f = p.head; if (!f) return; const q = { x: f.x - f.r + pic.left, r: f.x + f.r + pic.left, y: f.y - f.r + pic.top, b: f.y + f.r + pic.top }; if (over(a.tag, q) > 4 * f.r * f.r * 0.25) out.push(`label on ${who}’s face: ${a.name}`); if (!i && bub && over(box(bub), q) > 4 * f.r * f.r * 0.25) out.push(`bubble on ${who}’s face`); }); }); return out; }"""
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'; b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    for tag, (w, h) in (('phone', (390, 844)), ('short', (375, 640)), ('desk', (1366, 768)), ('side', (844, 390)), ('tablet', (820, 1180))):
        ctx = b.new_context(viewport={'width': w, 'height': h}, reduced_motion='reduce', has_touch=tag != 'desk', is_mobile=tag != 'desk'); p = ctx.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:200])); p.goto(URL); ids = p.evaluate("Object.keys(SCENES).filter(k=>SCENES[k].choices)"); keys = p.evaluate("Object.values(EVERY).map(x=>x.key)")
        for k in ids:
            for i, v in enumerate(VERSIONS.get(k, [{}])):
                life = {**BASE, 'got': {q: {'won': True, 'score': 3, 'told': False} for q in keys}, 'at': k, **v}; p.evaluate("l=>{localStorage.clear();localStorage.setItem('light.life',JSON.stringify(l));localStorage.setItem('light.clock','false')}", life); p.reload(); q = p.locator('text=/Carry on|Be born/').first; 
                if p.evaluate("SCENES[JSON.parse(localStorage.getItem('light.life')).at].born"): p.evaluate("t=>{window.go=t}", k)
                born = p.evaluate("k=>SCENES[k].born", k)
                if born: p.evaluate("k=>{const i=TURNS.birth.indexOf(k);localStorage.clear();localStorage.setItem('light.clock','false');localStorage.setItem('light.lives',i)}", k); p.reload(); p.click('text=Be born')
                else: q.click()
                p.wait_for_timeout(70); r = p.evaluate(LOOK); n += 1; bad += [f'{tag} {k}{i or ""}: {x}' for x in r]
                if OUT: p.screenshot(path=f'{OUT}/st-{tag}-{k}{i or ""}.png')
        if errs: bad += [f'{tag}: {e}' for e in sorted(set(errs))[:4]]
        ctx.close()
    b.close()
print(f'{n} scenes looked at.'); print('\n'.join(['PROBLEMS'] + sorted(set(bad))) if bad else 'Everything is where it should be.'); sys.exit(bool(bad))
