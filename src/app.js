// Paperwork Pack. Everything runs in the browser; there is no server.

// Set this to a Ko-fi or Buy Me a Coffee address to show a tip link in the footer.
const SUPPORT_URL = '';

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const mb = (n) => (n < 1e6 ? `${Math.max(1, Math.round(n / 1e3))} KB` : `${(n / 1e6).toFixed(1)} MB`);
const A4 = [595.28, 841.89];

/* ---------- PDF reader, unpacked from this same file ---------- */

function unpack(id) {
  const raw = atob($(id).textContent.trim());
  const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  return URL.createObjectURL(new Blob([bytes], { type: 'text/javascript' }));
}
let reader;
function getReader() {
  reader ||= (async () => {
    const pdfjs = await import(unpack('lib-pdfjs'));
    const worker = new pdfjs.PDFWorker({ port: new Worker(unpack('lib-worker')) });
    return { pdfjs, worker };
  })();
  return reader;
}

/* ---------- State ---------- */

const state = {
  people: [{ name: '', work: 'employed' }, { name: '', work: 'employed' }],
  two: false,
  gift: false,
  extras: [],
  skipped: new Set(),
  docs: new Map(), // item key -> pages
  busy: new Map(), // item key -> message
};
let nextId = 1;
let resultUrl = null;

const pagesOf = (key) => state.docs.get(key) || [];
const personName = (i) => state.people[i].name.trim() || (state.two ? `Applicant ${i + 1}` : '');

const PER_PERSON = [
  { id: 'id', title: 'Photo ID', hint: 'Passport or photocard driving licence, in date.' },
  { id: 'address', title: 'Proof of address', hint: 'A council tax bill, utility bill or bank statement from the last three months.' },
  { id: 'payslips', title: 'Payslips', hint: 'The latest three months.', work: 'employed' },
  { id: 'p60', title: 'P60', hint: 'The most recent one from your employer.', work: 'employed' },
  { id: 'sa302', title: 'Tax calculations and tax year overviews', hint: 'The latest two years from HMRC. The calculation is also called an SA302.', work: 'self' },
  { id: 'bank', title: 'Bank statements', hint: 'The latest three months, every page. Some lenders ask for six.' },
];
const SHARED = [
  { id: 'deposit', title: 'Proof of deposit', hint: 'Statements showing the money and how it built up.' },
  { id: 'gift', title: 'Gift letter', hint: 'Signed by the person giving you the money.', when: () => state.gift },
];

function items() {
  const out = [];
  state.people.forEach((person, i) => {
    for (const d of PER_PERSON) {
      const key = `${d.id}-${i}`;
      const fits = (i === 0 || state.two) && (!d.work || person.work === 'both' || person.work === d.work);
      if (fits || pagesOf(key).length) out.push({ key, title: d.title, hint: d.hint, person: i });
    }
  });
  for (const d of SHARED) {
    if (!d.when || d.when() || pagesOf(d.id).length) out.push({ key: d.id, title: d.title, hint: d.hint, person: -1 });
  }
  for (const x of state.extras) out.push({ key: x.key, title: x.title, hint: '', person: -1, extra: true });
  return out;
}
const fullTitle = (it) => (state.two && it.person >= 0 ? `${it.title}, ${personName(it.person)}` : it.title);

/* ---------- Drawing the page ---------- */

function drawPeople() {
  const n = state.two ? 2 : 1;
  $('people').innerHTML = state.people.slice(0, n).map((p, i) => `
    <div class="person">
      <label>${i ? 'Their name' : 'Your name'}
        <input type="text" data-name="${i}" value="${esc(p.name)}" autocomplete="off" maxlength="80"></label>
      <label>${i ? 'Their work' : 'Your work'}
        <select data-work="${i}">
          ${[['employed', 'Employed'], ['self', 'Self-employed'], ['both', 'Both'], ['none', 'Neither']]
            .map(([v, t]) => `<option value="${v}"${p.work === v ? ' selected' : ''}>${t}</option>`).join('')}
        </select></label>
    </div>`).join('');
}

function itemHtml(it) {
  const pages = pagesOf(it.key);
  const skipped = state.skipped.has(it.key) && !pages.length;
  const busy = state.busy.get(it.key);
  const foot = pages.length
    ? `<button class="link" type="button" data-act="solo" data-key="${it.key}">Save these pages as their own PDF</button>`
    : it.extra
      ? `<button class="link" type="button" data-act="drop" data-key="${it.key}">Take off the list</button>`
      : `<button class="link" type="button" data-act="skip" data-key="${it.key}">${skipped ? 'I do need this' : "I don't need this"}</button>`;
  return `
    <div class="item${skipped ? ' skip' : ''}" data-item="${it.key}">
      <div><h3>${esc(it.title)}</h3>${it.hint && !skipped ? `<p>${esc(it.hint)}</p>` : ''}
        ${busy ? `<p class="busy" role="status">${esc(busy)}</p>` : ''}
        ${pages.length ? `<p class="count">${plural(pages.length, 'page')} added</p>` : ''}</div>
      ${skipped ? '' : `<div class="act"><button class="btn" type="button" data-act="add" data-key="${it.key}" aria-label="Add ${pages.length ? 'more ' : ''}files: ${esc(fullTitle(it))}">${pages.length ? 'Add more' : 'Add files'}</button></div>`}
      ${pages.length ? `<div class="thumbs">${pages.map((p, i) => `<button class="thumb" type="button" data-act="edit" data-key="${it.key}" data-i="${i}" aria-label="Edit page ${i + 1} of ${esc(fullTitle(it))}"><img src="${p.thumb}" alt=""></button>`).join('')}</div>` : ''}
      <div class="foot">${foot}</div>
    </div>`;
}

function drawList() {
  const act = document.activeElement?.dataset || {};
  let html = '';
  let group = null;
  for (const it of items()) {
    if (state.two && it.person !== group) {
      html += `<h3 class="who">${it.person >= 0 ? esc(personName(it.person)) : 'For the application'}</h3>`;
      group = it.person;
    }
    html += itemHtml(it);
  }
  $('list').innerHTML = html;
  if (act.act && act.key) {
    const same = [...$('list').querySelectorAll(`[data-key="${CSS.escape(act.key)}"]`)];
    (same.find((b) => b.dataset.act === act.act && b.dataset.i === act.i) || same[0])?.focus();
  }
  drawPack();
}

let lastSheets = 0;
let wasTied = false;
function drawPack() {
  const all = items();
  const needed = all.filter((it) => pagesOf(it.key).length || !state.skipped.has(it.key));
  const have = needed.filter((it) => pagesOf(it.key).length);
  const missing = needed.filter((it) => !pagesOf(it.key).length);
  const total = have.reduce((n, it) => n + pagesOf(it.key).length, 0);
  const tied = total > 0 && !missing.length;

  $('status').textContent = !total
    ? 'Empty so far. Add your first document to start.'
    : missing.length
      ? `${plural(total, 'page')} so far. Still to add: ${missing.map(fullTitle).join('; ')}.`
      : `${plural(total, 'page')}. Everything on your list is in.`;
  $('make').disabled = !total || state.busy.size > 0 || working;

  // The bundle: one sheet per document, tied with legal tape when the list is complete.
  const n = Math.min(have.length, 9);
  let s = '<rect x="22" y="236" width="164" height="8" fill="#16243a" opacity=".12"/>';
  for (let i = 0; i < n; i++) {
    const dx = [0, 5, -4, 3, -6, 2, -2, 6, -3][i];
    s += `<g transform="translate(${dx} ${-i * 3})"><rect class="${i >= lastSheets ? 'sheet-in' : ''}" x="24" y="30" width="160" height="210" fill="#fff" stroke="#97a5b4"/></g>`;
  }
  const y = -(Math.max(n, 1) - 1) * 3;
  if (!n) s += '<rect x="24" y="30" width="160" height="210" fill="none" stroke="#6d7c8f" stroke-width="1.5" stroke-dasharray="7 6"/>';
  if (n) {
    s += `<g transform="translate(0 ${y})">`;
    for (let r = 0; r < 5; r++) s += `<rect x="42" y="${54 + r * 13}" width="${[84, 120, 108, 116, 62][r]}" height="4" fill="#c5cfd9"/>`;
    s += '</g>';
  }
  if (tied) {
    s += `<g fill="#e23d78"><rect x="98" y="${29 + y}" width="12" height="${212 - y}"/><rect x="19" y="140" width="170" height="12"/>
      <g class="${wasTied ? '' : 'bow'}"><path d="M104 146C84 112 50 116 54 134s34 18 50 12zM104 146c20-34 54-30 50-12s-34 18-50 12z" stroke="#b3265a" stroke-width="1.5"/>
      <path d="M102 146l-24 48 11 3 19-46zM106 146l26 44-10 6-22-45z" stroke="#b3265a" stroke-width="1.5"/><rect x="95" y="137" width="18" height="18" rx="4" stroke="#b3265a" stroke-width="1.5"/></g></g>`;
  } else {
    s += '<path d="M18 262c30-16 46 12 78-2s52 10 92-4" fill="none" stroke="#e23d78" stroke-width="10"/>';
  }
  $('bundle').innerHTML = `<svg viewBox="8 0 200 276">${s}</svg>`;
  lastSheets = n;
  wasTied = tied;
}

let toastTimer;
function toast(msg) {
  $('toast').textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').textContent = ''), 9000);
}

function changed() {
  clearResult();
  drawList();
}
function clearResult() {
  $('result').innerHTML = '';
  if (resultUrl) URL.revokeObjectURL(resultUrl);
  resultUrl = null;
}

/* ---------- Adding files ---------- */

$('pw-skip').addEventListener('click', () => $('pw').close('skip'));

function askPassword(name, wrong) {
  return new Promise((resolve) => {
    $('pw-text').textContent = wrong ? `That password didn't open ${name}. Check it and try again.` : `Enter the password for ${name}. It is only used here, on this device.`;
    $('pw-input').value = '';
    const d = $('pw');
    d.returnValue = 'skip';
    d.onclose = () => resolve(d.returnValue === 'open' ? $('pw-input').value : null);
    d.showModal();
    $('pw-input').focus();
  });
}

async function openPdf(file) {
  const { pdfjs, worker } = await getReader();
  const bytes = new Uint8Array(await file.arrayBuffer());
  const task = pdfjs.getDocument({ data: bytes.slice(), worker, isEvalSupported: false });
  let skipped = false;
  task.onPassword = async (retry, reason) => {
    const pw = await askPassword(file.name, reason === pdfjs.PasswordResponses.INCORRECT_PASSWORD);
    if (pw === null) { skipped = true; task.destroy(); } else retry(pw);
  };
  let pdf;
  try {
    pdf = await task.promise;
  } catch (e) {
    if (skipped) return null;
    throw e;
  }
  // Locked PDFs can be viewed but not copied, so those pages get redrawn as images on export.
  let lib = null;
  try { lib = await PDFLib.PDFDocument.load(bytes, { updateMetadata: false }); } catch { /* redrawn instead */ }
  return { type: 'pdf', pdf, lib };
}

async function decodeImage(file) {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    } finally { URL.revokeObjectURL(url); }
  }
}

const newPage = (src, index, w, h) => ({ id: nextId++, src, index, w, h, turn: 0, tilt: 0, clean: false, crop: null, covers: [], thumb: '' });

async function addFiles(key, files) {
  const problems = [];
  for (const file of files) {
    state.busy.set(key, `Opening ${file.name}`);
    drawList();
    try {
      const head = new TextDecoder('latin1').decode(await file.slice(0, 1024).arrayBuffer());
      const added = [];
      if (head.includes('%PDF-')) {
        const src = await openPdf(file);
        if (!src) continue;
        for (let i = 0; i < src.pdf.numPages; i++) {
          const vp = (await src.pdf.getPage(i + 1)).getViewport({ scale: 1 });
          added.push(newPage(src, i, vp.width, vp.height));
        }
      } else {
        const bmp = await decodeImage(file);
        added.push(newPage({ type: 'image', file }, 0, bmp.width, bmp.height));
        bmp.close?.();
      }
      for (const p of added) await makeThumb(p);
      state.docs.set(key, [...pagesOf(key), ...added]);
    } catch (e) {
      console.warn(e);
      problems.push(file.name);
    }
  }
  state.busy.delete(key);
  changed();
  if (problems.length) toast(`Couldn't open ${problems.join(', ')}. Use a PDF, JPG or PNG. If it's an iPhone HEIC photo, take a screenshot of it and add that.`);
}

/* ---------- Turning a page into pixels ---------- */

function canvasOf(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}
const isSideways = (p) => p.turn % 180 !== 0;

// The untouched page at a given scale.
async function sourceCanvas(p, scale) {
  const c = canvasOf(p.w * scale, p.h * scale);
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  if (p.src.type === 'pdf') {
    const page = await p.src.pdf.getPage(p.index + 1);
    // "print" keeps drawing even when this tab is in the background.
    await page.render({ canvasContext: g, viewport: page.getViewport({ scale }), intent: 'print' }).promise;
  } else {
    const bmp = await decodeImage(p.src.file);
    g.imageSmoothingQuality = 'high';
    g.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close?.();
  }
  return c;
}

// Maps source pixels to the turned and straightened page.
function matrixFor(p, sw, sh) {
  const [w, h] = isSideways(p) ? [sh, sw] : [sw, sh];
  return { w, h, m: new DOMMatrix().translate(w / 2, h / 2).rotate(p.turn + p.tilt).translate(-sw / 2, -sh / 2) };
}

function compose(p, source) {
  const { w, h, m } = matrixFor(p, source.width, source.height);
  const c = canvasOf(w, h);
  const g = c.getContext('2d', { willReadFrequently: p.clean });
  g.fillStyle = '#fff';
  g.fillRect(0, 0, w, h);
  g.setTransform(m);
  g.drawImage(source, 0, 0);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (p.clean) cleanUp(c, g);
  // Covers are stored against the source page, so they stay put when it is turned or straightened.
  g.setTransform(m);
  g.fillStyle = '#000';
  for (const poly of p.covers) {
    g.beginPath();
    poly.forEach(([x, y]) => g.lineTo(x * source.width, y * source.height));
    g.fill();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return c;
}

// Divide by the local paper brightness, which removes shadows from photos.
function cleanUp(c, g) {
  const small = canvasOf(c.width / 40, c.height / 40);
  const sg = small.getContext('2d', { willReadFrequently: true });
  sg.imageSmoothingQuality = 'high';
  sg.drawImage(c, 0, 0, small.width, small.height);
  const sd = sg.getImageData(0, 0, small.width, small.height);
  const lum = new Float32Array(small.width * small.height);
  for (let i = 0; i < lum.length; i++) lum[i] = 0.3 * sd.data[i * 4] + 0.59 * sd.data[i * 4 + 1] + 0.11 * sd.data[i * 4 + 2];
  for (let y = 0; y < small.height; y++) {
    for (let x = 0; x < small.width; x++) {
      let top = 0;
      for (let j = Math.max(0, y - 2); j <= Math.min(small.height - 1, y + 2); j++) {
        for (let i = Math.max(0, x - 2); i <= Math.min(small.width - 1, x + 2); i++) top = Math.max(top, lum[j * small.width + i]);
      }
      const o = (y * small.width + x) * 4;
      sd.data[o] = sd.data[o + 1] = sd.data[o + 2] = top;
    }
  }
  sg.putImageData(sd, 0, 0);
  const bg = canvasOf(c.width, c.height);
  const bgx = bg.getContext('2d', { willReadFrequently: true });
  bgx.imageSmoothingQuality = 'high';
  bgx.drawImage(small, 0, 0, c.width, c.height);
  const paper = bgx.getImageData(0, 0, c.width, c.height).data;
  const img = g.getImageData(0, 0, c.width, c.height);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const v = (0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2]) / Math.max(40, paper[i]);
    d[i] = d[i + 1] = d[i + 2] = Math.max(0, Math.min(1, (v - 0.25) / 0.6)) * 255;
  }
  g.putImageData(img, 0, 0);
}

function cropCanvas(c, crop) {
  if (!crop) return c;
  const out = canvasOf(crop.w * c.width, crop.h * c.height);
  out.getContext('2d').drawImage(c, -Math.round(crop.x * c.width), -Math.round(crop.y * c.height));
  return out;
}

// Finished size in points before scaling, after turning and cropping.
function finishedSize(p) {
  const [w, h] = isSideways(p) ? [p.h, p.w] : [p.w, p.h];
  return p.crop ? [w * p.crop.w, h * p.crop.h] : [w, h];
}

async function renderPage(p, longPx) {
  let scale = longPx / Math.max(...finishedSize(p));
  if (p.src.type === 'image') scale = Math.min(scale, 1);
  scale = Math.min(scale, 5000 / Math.max(p.w, p.h));
  return cropCanvas(compose(p, await sourceCanvas(p, scale)), p.crop);
}

async function makeThumb(p) {
  p.thumb = (await renderPage(p, 300)).toDataURL('image/jpeg', 0.75);
}

const jpegBytes = (canvas, q) => new Promise((resolve, reject) => canvas.toBlob(
  (b) => (b ? b.arrayBuffer().then((a) => resolve(new Uint8Array(a)), reject) : reject(new Error('Could not make image'))), 'image/jpeg', q));

/* ---------- Building the PDF ---------- */

const LEVELS = [
  { dpi: 200, q: 0.85 },
  { dpi: 150, q: 0.75 },
  { dpi: 130, q: 0.65, shrink: true },
  { dpi: 110, q: 0.55, shrink: true },
];

// Pages with nothing changed (beyond a turn) are copied exactly. Anything covered,
// cropped or straightened is redrawn as an image, so hidden content is really gone.
const canCopy = (p) => p.src.type === 'pdf' && p.src.lib && !p.covers.length && !p.crop && !p.tilt && !p.clean;

async function rasterPage(p, level) {
  const [fw, fh] = finishedSize(p);
  let page, box;
  if (p.src.type === 'pdf') {
    page = [fw, fh];
    box = [fw, fh];
  } else {
    page = fw > fh ? [A4[1], A4[0]] : A4;
    const k = Math.min((page[0] - 40) / fw, (page[1] - 40) / fh);
    box = [fw * k, fh * k];
  }
  const canvas = await renderPage(p, (Math.max(...box) / 72) * level.dpi);
  return { page, box, bytes: await jpegBytes(canvas, level.q) };
}

function coverCanvas(sections) {
  const k = 150 / 72;
  const c = canvasOf(A4[0] * k, A4[1] * k);
  const g = c.getContext('2d');
  g.scale(k, k);
  g.fillStyle = '#fff';
  g.fillRect(0, 0, ...A4);
  g.fillStyle = '#16243a';
  const font = (w, s) => (g.font = `${w} ${s}px Atkinson, sans-serif`);
  const fit = (text, max) => {
    if (g.measureText(text).width <= max) return text;
    while (text && g.measureText(text + '…').width > max) text = text.slice(0, -1);
    return text + '…';
  };
  let y = 104;
  font(700, 28);
  g.fillText('Mortgage application documents', 56, y);
  const names = state.people.slice(0, state.two ? 2 : 1).map((p) => p.name.trim()).filter(Boolean).join(' and ');
  font(400, 15);
  if (names) g.fillText(fit(names, 480), 56, (y += 28));
  g.fillText(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 56, (y += 22));
  y += 46;
  const gap = Math.min(28, 560 / sections.length);
  font(700, 13);
  g.fillText('Document', 56, y);
  g.textAlign = 'right';
  g.fillText('Starts on page', 539, y);
  g.fillRect(56, y + 9, 483, 1.2);
  y += 9;
  font(400, 13);
  for (const s of sections) {
    y += gap;
    g.textAlign = 'left';
    g.fillText(fit(s.title, 390), 56, y - 8);
    g.textAlign = 'right';
    g.fillText(String(s.start), 539, y - 8);
    g.fillStyle = '#c5cfd9';
    g.fillRect(56, y, 483, 0.7);
    g.fillStyle = '#16243a';
  }
  return c;
}

function addBookmarks(doc, marks) {
  const { PDFName, PDFHexString, PDFNumber } = PDFLib;
  const ctx = doc.context;
  const root = ctx.nextRef();
  const refs = marks.map(() => ctx.nextRef());
  marks.forEach((m, i) => {
    const d = ctx.obj({ Parent: root, Dest: [doc.getPage(m.index).ref, PDFName.of('Fit')] });
    d.set(PDFName.of('Title'), PDFHexString.fromText(m.title));
    if (i) d.set(PDFName.of('Prev'), refs[i - 1]);
    if (i < refs.length - 1) d.set(PDFName.of('Next'), refs[i + 1]);
    ctx.assign(refs[i], d);
  });
  ctx.assign(root, ctx.obj({ Type: 'Outlines', First: refs[0], Last: refs.at(-1), Count: PDFNumber.of(refs.length) }));
  doc.catalog.set(PDFName.of('Outlines'), root);
}

async function assemble(list, level, withCover, progress) {
  const { PDFDocument, degrees } = PDFLib;
  const doc = await PDFDocument.create();
  doc.setTitle(withCover ? 'Mortgage application documents' : fullTitle(list[0]));
  doc.setProducer('Paperwork Pack');
  doc.setCreator('Paperwork Pack');

  const all = list.flatMap((it) => pagesOf(it.key));
  const raster = new Map();
  let count = 0;
  const draw = async (p) => {
    progress(++count);
    raster.set(p.id, await rasterPage(p, level));
  };

  // Copy exact pages one source file at a time, so shared fonts are only stored once.
  const bySource = new Map();
  for (const p of all) {
    if (canCopy(p)) bySource.set(p.src, [...(bySource.get(p.src) || []), p]);
    else await draw(p);
  }
  const copies = new Map();
  for (const [src, pages] of bySource) {
    const idx = pages.map((p) => p.index);
    if (level.shrink) {
      const solo = await PDFDocument.create();
      (await solo.copyPages(src.lib, idx)).forEach((pg) => solo.addPage(pg));
      const exact = (await solo.save()).length;
      const before = count;
      for (const p of pages) await draw(p);
      if (pages.reduce((n, p) => n + raster.get(p.id).bytes.length, 0) < exact) continue;
      pages.forEach((p) => raster.delete(p.id));
      count = before;
    }
    const copied = await doc.copyPages(src.lib, idx);
    pages.forEach((p, i) => copies.set(p.id, copied[i]));
    progress((count += pages.length));
  }

  const marks = [];
  if (withCover) {
    let start = 2;
    const sections = list.map((it) => {
      const s = { title: fullTitle(it), start };
      start += pagesOf(it.key).length;
      return s;
    });
    const img = await doc.embedJpg(await jpegBytes(coverCanvas(sections), 0.85));
    doc.addPage(A4).drawImage(img, { x: 0, y: 0, width: A4[0], height: A4[1] });
  }
  for (const it of list) {
    marks.push({ title: fullTitle(it), index: doc.getPageCount() });
    for (const p of pagesOf(it.key)) {
      const copy = copies.get(p.id);
      if (copy) {
        copy.setRotation(degrees((copy.getRotation().angle + p.turn) % 360));
        doc.addPage(copy);
      } else {
        const r = raster.get(p.id);
        const img = await doc.embedJpg(r.bytes);
        doc.addPage(r.page).drawImage(img, { x: (r.page[0] - r.box[0]) / 2, y: (r.page[1] - r.box[1]) / 2, width: r.box[0], height: r.box[1] });
      }
    }
  }
  addBookmarks(doc, marks);
  return { bytes: await doc.save(), pages: doc.getPageCount() };
}

let working = false;
async function makePack(list, withCover) {
  if (working || !list.length) return;
  working = true;
  clearResult();
  drawPack();
  const limit = Number($('limit').value) * 1e6;
  const total = list.reduce((n, it) => n + pagesOf(it.key).length, 0);
  let best = null;
  try {
    await document.fonts.load('700 28px Atkinson');
    for (const [i, level] of LEVELS.entries()) {
      const out = await assemble(list, level, withCover, (n) => {
        $('make').textContent = `${i ? 'Making it smaller' : 'Making page'} ${Math.min(n, total)} of ${total}`;
      });
      if (!best || out.bytes.length < best.bytes.length) best = out;
      if (!limit || best.bytes.length <= limit) break;
    }
    const who = state.people.slice(0, state.two ? 2 : 1).map((p) => p.name.trim()).filter(Boolean).join(' and ');
    const base = withCover ? 'Mortgage documents' : fullTitle(list[0]);
    const name = `${[base, withCover && who].filter(Boolean).join(' - ')}.pdf`.replace(/[^\p{L}\p{M}\p{N} ._-]/gu, '').replace(/ {2,}/g, ' ');
    showResult(best, name, limit);
  } catch (e) {
    console.error(e);
    toast("Couldn't make the PDF. Your device may be short of memory. Close other tabs and try again.");
  } finally {
    working = false;
    $('make').textContent = 'Make my pack';
    drawPack();
  }
}

function showResult(out, name, limit) {
  const file = new File([out.bytes], name, { type: 'application/pdf' });
  resultUrl = URL.createObjectURL(file);
  const over = limit && out.bytes.length > limit;
  $('result').innerHTML = `
    <p><strong>${over ? 'Your PDF is ready, but it is over your limit.' : 'Your PDF is ready.'}</strong><br>${plural(out.pages, 'page')}, ${mb(out.bytes.length)}</p>
    ${over ? '<p>Making it any smaller would leave it hard to read. Save the documents separately and send them in two or three emails.</p>' : ''}
    <a class="btn primary" id="save" href="${resultUrl}" download="${esc(name)}">Save PDF</a>`;
  if (navigator.canShare?.({ files: [file] })) {
    const b = document.createElement('button');
    b.className = 'btn';
    b.type = 'button';
    b.textContent = 'Share PDF';
    b.onclick = () => navigator.share({ files: [file] }).catch(() => {});
    $('result').append(b);
  }
  $('save').focus({ preventScroll: true });
  $('result').scrollIntoView({ block: 'nearest' });
}

/* ---------- Page editor ---------- */

const ed = { key: null, i: 0, source: null, drag: null, token: 0 };
const edPage = () => pagesOf(ed.key)[ed.i];
const tool = () => document.querySelector('input[name=tool]:checked').value;

async function openEditor(key, i) {
  ed.key = key;
  ed.i = i;
  ed.drag = null;
  if (!$('editor').open) $('editor').showModal();
  const token = ++ed.token;
  const p = edPage();
  ed.source = null;
  paint();
  drawTools();
  const source = await sourceCanvas(p, 1500 / Math.max(p.w, p.h));
  if (token !== ed.token) return;
  ed.source = source;
  paint();
}

function drawTools() {
  const p = edPage();
  const pages = pagesOf(ed.key);
  const list = items();
  $('ed-title').textContent = `${fullTitle(list.find((it) => it.key === ed.key))}: page ${ed.i + 1} of ${pages.length}`;
  $('ed-tilt').value = p.tilt;
  $('ed-tilt-out').textContent = p.tilt ? `${p.tilt > 0 ? '+' : ''}${p.tilt}°` : '';
  $('ed-clean').checked = p.clean;
  $('ed-clean-row').hidden = p.src.type === 'pdf';
  const cover = tool() === 'cover';
  $('ed-help').textContent = cover
    ? 'Covered parts are removed for good in the finished PDF. Ask your lender first, as they may not accept documents with parts hidden.'
    : 'Trim away the table or background around your document.';
  $('ed-undo').textContent = cover ? 'Undo last cover' : 'Undo crop';
  $('ed-undo').disabled = cover ? !p.covers.length : !p.crop;
  $('ed-move').innerHTML = list.map((it) => `<option value="${it.key}"${it.key === ed.key ? ' selected' : ''}>${esc(fullTitle(it))}</option>`).join('');
  const q = (a) => document.querySelector(`[data-ed=${a}]`);
  q('earlier').disabled = q('prev').disabled = ed.i === 0;
  q('later').disabled = q('next').disabled = ed.i === pages.length - 1;
}

function paint() {
  const c = $('ed-canvas');
  const g = c.getContext('2d');
  if (!ed.source) { g.clearRect(0, 0, c.width, c.height); return; }
  const p = edPage();
  const done = compose(p, ed.source);
  c.width = done.width;
  c.height = done.height;
  g.drawImage(done, 0, 0);
  const d = ed.drag;
  const crop = d && d.tool === 'crop' ? rectOf(d) : p.crop;
  if (crop) {
    const [x, y, w, h] = [crop.x * c.width, crop.y * c.height, crop.w * c.width, crop.h * c.height];
    g.fillStyle = 'rgb(22 36 58 / .6)';
    g.beginPath();
    g.rect(0, 0, c.width, c.height);
    g.rect(x, y, w, h);
    g.fill('evenodd');
    g.strokeStyle = '#16243a';
    g.lineWidth = 4;
    g.strokeRect(x, y, w, h);
  }
  if (d && d.tool === 'cover') {
    const r = rectOf(d);
    g.fillStyle = '#000';
    g.fillRect(r.x * c.width, r.y * c.height, r.w * c.width, r.h * c.height);
  }
}

const rectOf = (d) => ({ x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: Math.abs(d.x1 - d.x0), h: Math.abs(d.y1 - d.y0) });
function pointAt(e) {
  const b = $('ed-canvas').getBoundingClientRect();
  const clamp = (v) => Math.max(0, Math.min(1, v));
  return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)];
}

$('ed-canvas').addEventListener('pointerdown', (e) => {
  if (!ed.source || e.button) return;
  $('ed-canvas').setPointerCapture(e.pointerId);
  const [x, y] = pointAt(e);
  ed.drag = { tool: tool(), x0: x, y0: y, x1: x, y1: y };
});
$('ed-canvas').addEventListener('pointermove', (e) => {
  if (!ed.drag) return;
  [ed.drag.x1, ed.drag.y1] = pointAt(e);
  ed.raf ||= requestAnimationFrame(() => { ed.raf = 0; paint(); });
});
$('ed-canvas').addEventListener('pointercancel', () => { ed.drag = null; paint(); });
$('ed-canvas').addEventListener('pointerup', () => {
  const d = ed.drag;
  ed.drag = null;
  if (!d) return;
  const r = rectOf(d);
  const p = edPage();
  if (d.tool === 'crop' && r.w > 0.05 && r.h > 0.05) p.crop = r;
  if (d.tool === 'cover' && r.w > 0.004 && r.h > 0.004) {
    const { w, h, m } = matrixFor(p, ed.source.width, ed.source.height);
    const back = m.inverse();
    p.covers.push([[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]].map(([x, y]) => {
      const q = back.transformPoint({ x: x * w, y: y * h });
      return [q.x / ed.source.width, q.y / ed.source.height];
    }));
  }
  touched();
});

function touched() {
  edPage().stale = true;
  clearResult();
  paint();
  drawTools();
}

function turn(p, by) {
  p.turn = (p.turn + by + 360) % 360;
  const c = p.crop;
  if (c) p.crop = by > 0 ? { x: 1 - c.y - c.h, y: c.x, w: c.h, h: c.w } : { x: c.y, y: 1 - c.x - c.w, w: c.h, h: c.w };
}

document.querySelector('.ed-tools').parentElement.parentElement.addEventListener('click', (e) => {
  const act = e.target.closest('[data-ed]')?.dataset.ed;
  if (!act) return;
  const p = edPage();
  const pages = pagesOf(ed.key);
  const swap = (to) => {
    [pages[ed.i], pages[to]] = [pages[to], pages[ed.i]];
    ed.i = to;
    clearResult();
    drawTools();
  };
  if (act === 'close') $('editor').close();
  else if (act === 'left') { turn(p, -90); touched(); }
  else if (act === 'right') { turn(p, 90); touched(); }
  else if (act === 'undo') { if (tool() === 'cover') p.covers.pop(); else p.crop = null; touched(); }
  else if (act === 'prev') openEditor(ed.key, ed.i - 1);
  else if (act === 'next') openEditor(ed.key, ed.i + 1);
  else if (act === 'earlier') swap(ed.i - 1);
  else if (act === 'later') swap(ed.i + 1);
  else if (act === 'delete') {
    pages.splice(ed.i, 1);
    clearResult();
    if (pages.length) openEditor(ed.key, Math.min(ed.i, pages.length - 1));
    else $('editor').close();
  }
});
$('ed-tilt').addEventListener('input', (e) => { edPage().tilt = Number(e.target.value); touched(); });
$('ed-clean').addEventListener('change', (e) => { edPage().clean = e.target.checked; touched(); });
document.querySelectorAll('input[name=tool]').forEach((r) => r.addEventListener('change', drawTools));
$('ed-move').addEventListener('change', (e) => {
  const to = e.target.value;
  const [p] = pagesOf(ed.key).splice(ed.i, 1);
  state.docs.set(to, [...pagesOf(to), p]);
  clearResult();
  openEditor(to, pagesOf(to).length - 1);
});
$('editor').addEventListener('close', async () => {
  ed.token++;
  ed.source = null;
  for (const pages of state.docs.values()) {
    for (const p of pages) if (p.stale) { p.stale = false; await makeThumb(p); }
  }
  drawList();
});

/* ---------- Page events ---------- */

$('people').addEventListener('input', (e) => {
  const { name, work } = e.target.dataset;
  if (name) state.people[name].name = e.target.value;
  else if (work) state.people[work].work = e.target.value;
  else return;
  changed();
});
$('two').addEventListener('change', (e) => { state.two = e.target.checked; drawPeople(); changed(); });
$('gift').addEventListener('change', (e) => { state.gift = e.target.checked; changed(); });
$('limit').addEventListener('change', clearResult);

let target = null;
$('list').addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const { act, key, i } = b.dataset;
  if (act === 'add') { target = key; $('file').value = ''; $('file').click(); }
  else if (act === 'edit') openEditor(key, Number(i));
  else if (act === 'solo') makePack(items().filter((it) => it.key === key), false);
  else if (act === 'skip') { if (!state.skipped.delete(key)) state.skipped.add(key); changed(); }
  else if (act === 'drop') { state.extras = state.extras.filter((x) => x.key !== key); changed(); }
});
$('file').addEventListener('change', (e) => addFiles(target, [...e.target.files]));

$('extra').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('extra-name').value.trim();
  if (!title) return $('extra-name').focus();
  state.extras.push({ key: `extra-${nextId++}`, title });
  $('extra-name').value = '';
  changed();
});

// Dropping a file anywhere else must not make the browser leave the page.
let over = null;
const setOver = (el) => { if (el !== over) { over?.classList.remove('over'); over = el; over?.classList.add('over'); } };
addEventListener('dragover', (e) => { e.preventDefault(); setOver(e.target.closest?.('.item:not(.skip)') || null); });
addEventListener('dragleave', (e) => { if (!e.relatedTarget) setOver(null); });
addEventListener('drop', (e) => {
  e.preventDefault();
  const key = over?.dataset.item;
  setOver(null);
  const files = [...(e.dataTransfer?.files || [])];
  if (!files.length || $('editor').open) return;
  if (key) addFiles(key, files);
  else toast('Drop the file on the document it belongs to, such as Payslips.');
});

$('make').addEventListener('click', () => makePack(items().filter((it) => pagesOf(it.key).length), true));
addEventListener('beforeunload', (e) => { if ([...state.docs.values()].some((p) => p.length)) e.preventDefault(); });

if (SUPPORT_URL) {
  $('support').hidden = false;
  $('support').innerHTML = `Did this save you some time? <a href="${esc(SUPPORT_URL)}" rel="noopener" target="_blank">Leave a tip</a>.`;
}

drawPeople();
drawList();
