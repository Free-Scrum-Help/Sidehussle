"""Plays every game hundreds of times with players of different skill, to see that each can be won and can be lost.
   python3 tools/test-play.py [rounds]"""
import functools, http.server, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
N = int(sys.argv[1]) if len(sys.argv) > 1 else 60; bad = []
BOT = r"""
(N) => { const K = Art.kit, cv = K.canvas, out = {}; let game; const real = Art.takeOver; Art.takeOver = (g) => { game = g; K.now; Art.show(g.scene); };
  const move = (x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointermove', { pointerType: 'mouse', clientX: r.left + x, clientY: r.top + y })); }, down = (x, y) => { const r = cv.getBoundingClientRect(); cv.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse', clientX: r.left + x, clientY: r.top + y, cancelable: true })); }, key = (k, t) => document.dispatchEvent(new KeyboardEvent(t, { key: k, bubbles: true, cancelable: true }));
  // They act on what the screen showed `lag` seconds ago, look `see` of the way ahead, aim badly by `miss`, and drift off now and then (`doze`).
  // Clumsy players also stare at one boat at a time.
  const PLAYERS = { 'does nothing': null, clumsy: { wait: 0.22, lag: 0.42, see: 0.3, taps: 4, miss: 0.5, doze: 0.2, stare: true }, ordinary: { wait: 0.16, lag: 0.3, see: 0.36, taps: 5.2, miss: 0.32, doze: 0.12 }, sharp: { wait: 0.1, lag: 0.2, see: 0.36, taps: 6.6, miss: 0.12, doze: 0.03 } };
  const play = (what, who) => { let end = null; Play.run(what, { age: 30, look: 1, name: 'Kit', hour: 12 }, (r) => { end = r; }); let next = 0, foot = 0, t = 0, on = null; const past = []; const dt = 1 / 60;
    while (!end && t < 120) { const S = Play.state; t += dt; if (who && what.game === 'steer' && S.objs) { past.push({ t, objs: S.objs.map((o) => ({ ...o })) }); while (past.length > 1 && past[1].t < t - who.lag) past.shift(); }
      if (who && t >= next && (what.game !== 'steer' || S.R)) { next = t + who.wait * (0.7 + Math.random() * 0.6); if (Math.random() < who.doze) next += 0.5; const seen = past[0]?.objs || [], ago = past[0] ? t - past[0].t : 0;
        if (what.game === 'steer') { let best = S.x, bs = 1e9; for (let x = -1; x <= 1.001; x += 0.1) { let c = Math.abs(x - S.x) * 0.25 + Math.abs(x) * 0.03; seen.forEach((o0) => { const o = { ...o0, z: o0.z - ago * S.speed * 0.8 }; if (o.z < 0.0 || o.z > who.see || o.gone) return; const clear = o.wall ? o.w - Math.abs(x - o.x) : Math.abs(x - (o.x + (o.vx || 0) * 0.5)) - o.r - 0.12; if (clear < 0.06) c += (1.2 - o.z) * 3; }); if (c < bs) { bs = c; best = x; } } best += (Math.random() - 0.5) * who.miss * 0.6; move(K.cx + best * S.R * 0.82, K.H * 0.8); }
        else if (what.game === 'race') { next = t + 1 / who.taps; const wrong = Math.random() < who.miss * 0.2; if (!wrong) foot ^= 1; key(foot ? 'ArrowLeft' : 'ArrowRight', 'keydown'); key(foot ? 'ArrowLeft' : 'ArrowRight', 'keyup'); }
        else if (what.game === 'bump') { const m = Math.min(K.W, K.H) * 0.05, w = Math.min(K.W - 2 * m, K.H * 1.25), r = S.cars[1]; move(K.cx - w / 2 + r.x * w, 118 + r.y * (K.H - 118 - m * 1.4)); }
        else if (what.game === 'grab') { const l = S.all.filter((q) => !q.wave && q.x > 0.05 && q.x < 0.95)[Math.floor(Math.random() * 5)]; if (l && Math.random() > who.miss) { const q = K.W / 420, z = 6; down(l.x * K.W, K.Y(34) + (K.Y(88) - K.Y(34)) * l.y - 8); } next = t + who.wait * 1.6 + 0.12; }
        else { const open = S.boats.filter((b) => !b.home && !b.lost).sort((a, b) => b.d - a.d), keep = open.find((b) => b.i === on), pickd = open[0] && (who.stare ? (keep && open[0].d < 0.8 ? keep : open[0]) : open[0].d > 0.55 ? open[0] : keep || [...open].sort((a, b) => b.k - a.k)[0]); on = pickd ? pickd.i : null; if (pickd) { const W = Math.min(K.W, K.H * 1.1), n = what.boats, i = pickd.i, k = pickd.k, top = n === 1 ? 0 : (i - 1) * 0.36, bot = n === 1 ? 0 : (i - 1) * 0.2, sway = n === 1 ? Math.sin(S.t * 0.9 + k * 6) * 0.27 * (1 - k * 0.7) : 0, x = K.cx + (top + (bot - top) * k + sway) * W + pickd.side * pickd.d * (n === 1 ? 0.12 : 0.1) * W, y = K.Y(33) + (K.Y(79) - K.Y(33)) * Math.pow(k, 1.25); move(x + (Math.random() - 0.5) * who.miss * Math.min(K.W, 700) * 0.3, y); } next = t + who.lag + who.wait; }
      }
      game.step(dt); }
    return { ...(end || { won: null, score: -1 }), t }; };
  for (const [name, what] of Object.entries(PLAY)) { out[name] = {}; for (const [who, p] of Object.entries(PLAYERS)) { const r = Array.from({ length: N }, () => play(what, p)); out[name][who] = { won: Math.round((100 * r.filter((q) => q.won).length) / N), score: +(r.reduce((a, q) => a + q.score, 0) / N).toFixed(1), secs: +(r.reduce((a, q) => a + q.t, 0) / N).toFixed(1), stuck: r.filter((q) => q.won === null).length }; } }
  Art.takeOver = real; return out; }"""
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'; b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    for tag, (w, h) in (('phone', (390, 760)), ('computer', (1280, 800))):
        p = b.new_page(viewport={'width': w, 'height': h}); errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:300])); p.goto(f'http://127.0.0.1:{srv.server_port}/'); p.wait_for_timeout(300); p.evaluate("document.body.className='play'"); p.wait_for_timeout(200); r = p.evaluate(BOT, N); print(f'\n{tag}: % won / average score / seconds')
        for g, who in r.items():
            print(f'  {g:9}' + ''.join(f'{k}: {v["won"]:3}% {v["score"]:5} {v["secs"]:5}s   ' for k, v in who.items()))
            if any(v['stuck'] for v in who.values()): bad.append(f'{tag} {g} never ends')
            if g in ('alone', 'pair', 'theo', 'thief', 'train', 'gale', 'lunch', 'race', 'boats'):
                if who['sharp']['won'] < 85: bad.append(f'{tag} {g}: too hard for a sharp player ({who["sharp"]["won"]}%)')
                if not 45 <= who['ordinary']['won'] <= 98 and not (g in ('boats', 'theo', 'pair') and 15 <= who['clumsy']['won'] <= 85): bad.append(f'{tag} {g}: ordinary player wins {who["ordinary"]["won"]}%')
                if who['does nothing']['won'] > 25: bad.append(f'{tag} {g}: you can win by doing nothing ({who["does nothing"]["won"]}%)')
        if errs: bad.append(errs[0])
    b.close()
print('\n' + ('PROBLEMS\n' + '\n'.join(bad) if bad else 'Every game can be won, and can be lost.')); sys.exit(bool(bad))
