"""End-to-end check in a real browser. Needs: playwright, reportlab, pypdf, pillow, poppler.
Run `npm run build` first, then `npm test`."""
import io, os, pathlib, re, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
from reportlab.pdfgen import canvas

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'tests/out'
OUT.mkdir(exist_ok=True)
CHROME = os.environ.get('CHROME')


def pdf(name, pages, password=None, owner=None):
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=(595, 842))
    for lines in pages:
        c.setFont('Helvetica', 16)
        for i, l in enumerate(lines):
            c.drawString(60, 760 - i * 40, l)
        c.showPage()
    c.save()
    path = OUT / name
    w = PdfWriter(clone_from=PdfReader(io.BytesIO(buf.getvalue())))
    if password is not None:
        w.encrypt(password, owner or 'owner', algorithm='AES-256')
    w.write(path)
    return str(path)


def photo(name, size=(3000, 4000)):
    im = Image.effect_noise(size, 28).convert('RGB').filter(ImageFilter.GaussianBlur(1))
    d = ImageDraw.Draw(im)
    d.rectangle([300, 400, 2700, 3600], fill=(225, 220, 205))
    for y in range(600, 3400, 110):
        d.rectangle([450, y, 2300, y + 30], fill=(40, 40, 50))
    shade = Image.linear_gradient('L').resize(size).point(lambda v: 110 + v * 145 // 255)
    im = Image.composite(im, Image.new('RGB', size), shade)
    im.save(OUT / name, quality=92)
    return str(OUT / name)


def text(path):
    return subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True).stdout


fails = []
def check(label, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + label, extra)
    if not ok:
        fails.append(label)


payslips = pdf('payslips.pdf', [[f'Payslip {m}', 'Net pay 1234.56'] for m in ('October', 'November', 'December')])
secret = pdf('statement.pdf', [['SECRET-ACCOUNT-998877', 'Bank statement page 1'], ['Statement page 2']])
locked = pdf('locked.pdf', [['Locked P60 document']], password='hunter2')
ownerlocked = pdf('ownerlocked.pdf', [['Council tax bill']], password='')
pic = photo('licence.jpg')
(OUT / 'bad.pdf').write_text('not a pdf')

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=CHROME) if CHROME else pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
    page = ctx.new_page()
    errors, requests = [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('request', lambda r: requests.append(r.url) if not r.url.startswith(('blob:', 'data:', 'file:')) else None)
    page.on('dialog', lambda d: d.accept())
    page.goto((ROOT / 'index.html').as_uri())
    page.screenshot(path=OUT / '1-empty.png')

    # The page's security policy forbids eval, which wait_for_function relies on.
    def wait(expr, timeout=60000):
        for _ in range(timeout // 100):
            if page.evaluate(expr):
                return
            page.wait_for_timeout(100)
        raise TimeoutError(f'{expr} | errors: {errors}')

    def add(key, files):
        with page.expect_file_chooser() as fc:
            page.click(f'[data-act=add][data-key={key}]')
        fc.value.set_files(files)

    def wait_pages(key, n):
        wait(f"document.querySelectorAll('[data-item={key}] .thumb').length==={n}", timeout=60000)

    def save(click):
        page.click(click)
        page.wait_for_selector('#save', timeout=180000)
        with page.expect_download() as d:
            page.click('#save')
        path = OUT / ('dl-' + d.value.suggested_filename)
        d.value.save_as(path)
        return str(path)

    check('make button disabled when empty', page.is_disabled('#make'))
    page.fill('[data-name="0"]', 'Анна Smith & Co')
    add('payslips-0', payslips); wait_pages('payslips-0', 3)
    add('bank-0', secret); wait_pages('bank-0', 2)
    add('id-0', pic); wait_pages('id-0', 1)
    add('address-0', ownerlocked); wait_pages('address-0', 1)

    add('p60-0', locked)
    page.wait_for_selector('#pw[open]')
    page.fill('#pw-input', 'wrong'); page.click('#pw-open')
    wait("document.getElementById('pw').open && document.getElementById('pw-text').textContent.includes(\"didn't\")")
    page.fill('#pw-input', 'hunter2'); page.keyboard.press('Enter')
    wait_pages('p60-0', 1)
    check('password PDF opens after a wrong attempt', True)

    add('deposit', str(OUT / 'bad.pdf'))
    wait("document.getElementById('toast').textContent.includes('bad.pdf')")
    check('bad file is reported by name', True)

    # Cover the account number, then turn and straighten: the cover must stick to it.
    page.click('[data-act=edit][data-key=bank-0][data-i="0"]')
    wait("document.getElementById('ed-canvas').width>1000")
    page.check('input[name=tool][value=cover]')
    box = page.locator('#ed-canvas').bounding_box()
    at = lambda fx, fy: (box['x'] + fx * box['width'], box['y'] + fy * box['height'])
    page.mouse.move(*at(.08, .07)); page.mouse.down(); page.mouse.move(*at(.3, .09)); page.mouse.move(*at(.6, .115)); page.mouse.up()
    page.screenshot(path=OUT / '2-cover.png')
    page.click('[data-ed=right]')
    page.eval_on_selector('#ed-tilt', "e=>{e.value=4;e.dispatchEvent(new Event('input'))}")
    page.screenshot(path=OUT / '3-turned.png')
    page.click('[data-ed=close]')

    # Crop and clean the photo.
    page.click('[data-act=edit][data-key=id-0]')
    wait("document.getElementById('ed-canvas').width>1000 && document.getElementById('ed-title').textContent.includes('Photo ID')")
    page.wait_for_timeout(1500)
    page.check('input[name=tool][value=crop]')
    box = page.locator('#ed-canvas').bounding_box()
    page.mouse.move(*at(.1, .1)); page.mouse.down(); page.mouse.move(*at(.5, .5)); page.mouse.move(*at(.9, .9)); page.mouse.up()
    page.check('#ed-clean')
    page.screenshot(path=OUT / '4-photo.png')
    page.click('[data-ed=close]')
    page.wait_for_timeout(1500)
    page.screenshot(path=OUT / '5-partial.png', full_page=True)

    page.click('[data-act=skip][data-key=deposit]')
    path = save('#make')
    page.screenshot(path=OUT / '6-done.png', full_page=True)
    r = PdfReader(path)
    t = text(path)
    check('pack has cover plus 8 pages', len(r.pages) == 9, len(r.pages))
    check('covered text is gone', 'SECRET' not in t and '998877' not in t)
    check('whole covered page is an image', 'Bank statement page 1' not in t)
    check('untouched pages keep real text', 'Payslip October' in t and 'Statement page 2' in t)
    check('bookmarks match documents', [o.title for o in r.outline] == ['Photo ID', 'Proof of address', 'Payslips', 'P60', 'Bank statements'], [o.title for o in r.outline])
    check('bookmark pages', [r.get_destination_page_number(o) for o in r.outline] == [1, 2, 3, 6, 7])
    check('file under 10 MB', os.path.getsize(path) < 10e6, os.path.getsize(path))
    check('file name is clean', 'Анна Smith' in path and '&' not in path, path)
    subprocess.run(['pdftoppm', '-r', '50', '-png', path, str(OUT / 'pack')])

    solo = save('[data-act=solo][data-key=payslips-0]')
    check('single document saves alone', len(PdfReader(solo).pages) == 3)

    # Many big photos against a tight limit.
    page.click('[data-act=skip][data-key=deposit]')
    add('deposit', [photo(f'big{i}.jpg') for i in range(6)])
    wait_pages('deposit', 6)
    page.select_option('#limit', '5')
    small = save('#make')
    said_over = 'over your limit' in page.inner_text('#result')
    check('5 MB limit met, or says it was not', os.path.getsize(small) <= 5e6 or said_over, f'{os.path.getsize(small)} over={said_over}')

    # Two applicants.
    page.check('#two')
    page.fill('[data-name="1"]', 'Sam')
    check('second applicant gets own list', page.locator('[data-item=id-1]').count() == 1)
    check('typing keeps focus in the name box', page.evaluate("document.activeElement.dataset.name") == '1')

    page.set_viewport_size({'width': 390, 'height': 844})
    page.screenshot(path=OUT / '7-phone.png', full_page=True)
    check('no sideways scroll on a phone', page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    page.click('[data-act=edit][data-key=bank-0][data-i="0"]')
    page.wait_for_timeout(1200)
    page.screenshot(path=OUT / '8-phone-edit.png')
    page.click('[data-ed=close]')

    check('page is blocked from sending data', page.evaluate("fetch('https://example.com').then(()=>false,()=>true)"))
    real = [e for e in errors if 'example.com' not in e]
    check('no script errors', not real, real)
    check('no network requests', not [u for u in requests if 'example.com' not in u], requests)
    b.close()

print('\n%s' % ('ALL PASSED' if not fails else 'FAILED: ' + ', '.join(fails)))
sys.exit(bool(fails))
