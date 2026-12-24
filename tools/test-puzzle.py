"""Solves every puzzle by touch on five sizes of screen. On a phone and a computer it does them again with nothing but the hint
button, and with nothing but the keyboard, and on a phone it turns the screen round part way through. Then starts each one hundreds of times to see that it can always be done.
   python3 tools/test-puzzle.py [starts]"""
import functools, http.server, os, pathlib, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; N = int(sys.argv[1]) if len(sys.argv) > 1 else 160; bad = []; good = 0
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(ROOT))); threading.Thread(target=srv.serve_forever, daemon=True).start()
AGE = dict(tin=9, tinCount=9, tinFlash=9, shelf=15, cupboard=72, wheel=18, organ=18, cogs=36, tickets=24, course=29, mirrors=64)
START = """([k,age])=>{document.body.className='play';document.getElementById('text').replaceChildren();document.getElementById('skip').hidden=document.getElementById('hint').hidden=false;document.getElementById('home').hidden=true;window.R=null;Play.run({...SOLVE[k],gift:['chart','rule','harmonica'][window.n=((window.n||0)+1)%3]},{age,look:1,name:'Kit',hour:5+1/6+age*16/84},r=>{window.R=r})}"""
AIM = "()=>Play.state&&!Play.state.over?Puzzles.MADE[Play.spec.game].aim():null"
# Which key comes next, for somebody who only has a keyboard
KEY = r"""()=>{const S=Play.state;if(!S||S.over)return null;const G=Puzzles.MADE[Play.spec.game],n=Play.spec.game,a=G.aim();if(!a.length)return '';
  const go=(pts,to)=>{if(S.cur===to)return 'Enter';const D={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown'},from={[S.cur]:null},q=[S.cur];while(q.length){const c=q.shift();if(c===to){let k=c,d;while(from[k]){d=from[k][1];k=from[k][0]}return D[d]}for(const d in D){const m=Puzzles.nav(pts,c,d);if(!(m in from)){from[m]=[c,d];q.push(m)}}}return 'STUCK'},at=(pts,p)=>pts.map((q,i)=>[Math.hypot(q[0]-p[0],q[1]-p[1]),i]).sort((x,y)=>x[0]-y[0])[0][1];
  if(n==='lock'){const i=S.d.findIndex((v,j)=>v!==S.code[j]);return S.cur<i?'ArrowRight':S.cur>i?'ArrowLeft':(S.code[i]-S.d[i]+10)%10<=5?'ArrowUp':'ArrowDown'}
  if(n==='shelf'){const i=at(S.slot,a[0]);return S.cur<i?'ArrowRight':S.cur>i?'ArrowLeft':'Enter'} if(n==='bulbs'){return at(S.at,a[0])===S.cur?'Enter':'ArrowRight'} if(n==='tune'){const i=at(S.pipe.map(q=>[q.x+q.w/2,q.y+q.h*0.6]),a[0]);return S.cur<i?'ArrowRight':S.cur>i?'ArrowLeft':'Enter'}
  if(n==='course'){const w=G.way(S.ship);return !w||S.days+w.length>5?'Backspace':'Arrow'+w[0][0].toUpperCase()+w[0].slice(1)} const pts=n==='cogs'?G.all():n==='tickets'?S.at:G.pts();return go(pts,at(pts,a[0]))}"""
MANY = r"""([names,N])=>{const out={},cv=Art.kit.canvas;let game;const real=Art.takeOver;Art.takeOver=(g)=>{game=g;Art.show(g.scene)};const ev=(t,[x,y])=>{const r=cv.getBoundingClientRect();cv.dispatchEvent(new PointerEvent(t,{pointerType:'touch',clientX:r.left+x,clientY:r.top+y,cancelable:true,pressure:.5}))};
  for(const k of names){const r=out[k]={won:0,most:0,all:0,least:1e9,stuck:0,wild:0};for(let n=0;n<N;n++){let end=null;Play.run({...SOLVE[k],gift:['chart','rule','harmonica'][n%3]},{age:30,look:1,name:'Kit',hour:12},(e)=>{end=e});const G=Puzzles.MADE[SOLVE[k].game];let taps=0,t=0;for(let i=0;i<12;i++){game.step(1/30);game.draw()}
      if(n%4===3)for(let i=0;i<25&&!end&&!Play.state.over;i++){const W=Art.kit.W,H=Art.kit.H,p=[Math.random()*W,60+Math.random()*(H-60)];ev('pointerdown',p);if(Math.random()<.4){const z=[Math.random()*W,60+Math.random()*(H-60)];ev('pointermove',z);game.draw();ev('pointerup',z)}else ev('pointerup',p);for(let j=0;j<9&&!end;j++)game.step(1/30);if(!end)game.draw();r.wild++}
      while(!end&&t++<6000){const S=Play.state;if(!S.over){const a=G.aim();if(a.length){ev('pointerdown',a[0]);ev('pointerup',a[0]);taps++}}if(end)break;for(let j=0;j<4&&!end;j++)game.step(1/30);if(!end)game.draw()}
      if(end?.won||(end&&k==='course'&&n%4===3))r.won++;else if(!end){r.stuck++;Play.skip()}if(n%4!==3){r.all+=taps;r.most=Math.max(r.most,taps);r.least=Math.min(r.least,taps)}}r.all=+(r.all/(N*.75)).toFixed(1)}Art.takeOver=real;return out}"""
def check(name, v):
    global good
    if v: good += 1
    else: bad.append(name); print('  no:', name)
with sync_playwright() as pw:
    exe = '/usr/bin/google-chrome'; b = pw.chromium.launch(executable_path=exe if os.path.exists(exe) else None)
    for tag, (w, h, touch) in dict(phone=(390, 844, True), short=(375, 640, True), desk=(1366, 768, False), side=(844, 390, True), tablet=(820, 1180, True)).items():
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch); p = c.new_page(); errs = []; p.on('pageerror', lambda e: errs.append(str(e)[:300])); p.goto(f'http://127.0.0.1:{srv.server_port}/'); p.wait_for_timeout(400)
        tap = lambda x, y: p.touchscreen.tap(x, y) if touch else p.mouse.click(x, y)
        def finish(step, limit=160):
            for _ in range(limit):
                if p.evaluate("window.R"): return p.evaluate("window.R")
                step()
            return None
        for k, age in AGE.items():
            for way in {'phone': ('touch', 'hint', 'keys', 'turned'), 'desk': ('touch', 'hint', 'keys'), 'side': ('touch', 'turned')}.get(tag, ('touch',)):
                p.evaluate(START, [k, age]); p.wait_for_timeout(260); used = [0]
                if way == 'touch':
                    r = p.evaluate("""()=>{const S=Play.state,b=document.getElementById('bar').getBoundingClientRect(),a=Puzzles.MADE[Play.spec.game].aim(),W=innerWidth,H=innerHeight;return a.filter(([x,y])=>x<14||y<14||x>W-10||y>H-10||(x>b.left&&y<b.bottom))}"""); check(f'{tag} {k}: something to touch is off the screen or under a button {r}', not r); told = p.inner_text('#tell'); check(f'{tag} {k}: says in words what is there', len(told) > 12)
                if way == 'turned': p.wait_for_timeout(100); p.set_viewport_size({'width': h, 'height': w}); p.wait_for_timeout(260)
                def step():
                    if way == 'keys':
                        q = p.evaluate(KEY)
                        if q == 'STUCK': bad.append(f'{tag} {k}: the keyboard can’t get there'); p.evaluate('Play.skip()'); return
                        if q: p.keyboard.press(q)
                    elif way == 'hint':
                        if p.evaluate("Play.state&&!Play.state.over&&(Play.spec.game!=='tune'||Play.state.mode==='you')&&!Play.state.anim"): p.click('#hint'); used[0] += 1; p.wait_for_timeout(30)
                        shown = p.evaluate("()=>Play.state&&Play.state.show&&!Play.state.over?Puzzles.MADE[Play.spec.game].aim():null")
                        if shown: tap(*shown[0])
                    else:
                        a = p.evaluate(AIM)
                        if a: tap(*a[0])
                    p.wait_for_timeout(16)
                e = finish(step, 1200); check(f'{tag} {k} by {way}: {e}', bool(e and e['won'])); 
                if not e: p.evaluate('Play.skip()')
                if way == 'hint' and e: check(f'{tag} {k}: hints are counted ({e["score"]} of {used[0]})', e['score'] > 0)
                if way == 'turned': p.set_viewport_size({'width': w, 'height': h}); p.wait_for_timeout(120)
            p.evaluate(START, [k, age]); p.wait_for_timeout(200); p.click('#skip'); e = p.evaluate("window.R"); check(f'{tag} {k}: can be skipped', e and not e['told'])
        if tag == 'phone':
            for k, r in p.evaluate(MANY, [list(AGE), N]).items(): print(f'  {k:9} solved {r["won"]} of {N}, in {r["least"]} to {r["most"]} touches, {r["all"]} on average'); check(f'{k}: always solvable, even after a mess', r['won'] == N)
            r = p.evaluate("""()=>{const G=Puzzles.MADE.mirrors,real=Art.takeOver;Art.takeOver=()=>{};let bad=0;for(let i=0;i<4000;i++){Play.run(SOLVE.mirrors,{age:3,look:1,name:'K',hour:12},()=>{});const S=Play.state;Object.assign(S.M,S.need);if(!G.trace().hit)bad++;Play.skip()}Art.takeOver=real;return bad}"""); check(f'{r} mirror boards in 4000 have no answer', r == 0)
        check(f'{tag}: no errors {errs[:2]}', not errs); print(tag, 'done'); c.close()
    b.close()
print(f'{good} right, {len(bad)} wrong'); print('PROBLEMS\n' + '\n'.join(bad) if bad else 'Every puzzle can be solved, every way there is.'); sys.exit(bool(bad))
