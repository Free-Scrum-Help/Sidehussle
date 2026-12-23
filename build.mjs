// Joins src/ and the libraries into one self-contained index.html.
import { readFileSync as read, writeFileSync } from 'node:fs';

const nm = 'node_modules/';
const b64 = (p) => read(p).toString('base64');
const inlineJs = (s) => s.replace(/<\/script/gi, '<\\/script').replace(/^\/\/# sourceMappingURL.*$/gm, '');

// Browsers refuse module workers when the page is opened from disk, so make it a classic one.
function classicWorker() {
  const src = read(nm + 'pdfjs-dist/legacy/build/pdf.worker.min.mjs', 'utf8');
  const out = src.replace(/export\s*\{[^{}]*\};?\s*(\/\/# sourceMappingURL=\S*\s*)?$/, '').replaceAll('import.meta.url', 'self.location.href');
  if (out.length === src.length || /import\.meta/.test(out)) throw new Error('Worker format changed; check classicWorker()');
  return Buffer.from(`(()=>{${out}\n})();`).toString('base64');
}

const parts = {
  FONT: b64(nm + '@fontsource-variable/atkinson-hyperlegible-next/files/atkinson-hyperlegible-next-latin-wght-normal.woff2'),
  CSS: read('src/app.css', 'utf8'),
  PDFLIB: inlineJs(read(nm + 'pdf-lib/dist/pdf-lib.min.js', 'utf8')),
  PDFJS: b64(nm + 'pdfjs-dist/legacy/build/pdf.min.mjs'),
  PDFWORKER: classicWorker(),
  APP: inlineJs(read('src/app.js', 'utf8')),
};

let html = read('src/index.src.html', 'utf8');
for (const key of ['CSS', 'FONT', 'PDFLIB', 'PDFJS', 'PDFWORKER', 'APP']) {
  const marker = `/*{{${key}}}*/`;
  if (!html.includes(marker)) throw new Error('Missing marker ' + key);
  html = html.replace(marker, () => parts[key]);
}
writeFileSync('index.html', html);
console.log(`index.html ${(html.length / 1e6).toFixed(2)} MB`);
