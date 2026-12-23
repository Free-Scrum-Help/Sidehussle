# Paperwork Pack

Turns photos and PDFs of your mortgage documents into one tidy PDF. Everything runs in the browser and nothing is uploaded.

## Use it

Open `index.html`. It is one self-contained file and also works from disk.

## Work on it

Edit the files in `src/`, never `index.html`, which is generated.

```
npm install
npm run build
npm test        # needs Python with playwright, reportlab, pypdf, pillow, plus poppler
```

Set `CHROME=/path/to/chrome` if Playwright has no browser of its own.

Work happens on `dev` and is merged to `main` when it is ready to release.

## How it treats documents

- A content security policy in the page stops it sending data anywhere.
- Untouched PDF pages are copied exactly. Pages that are covered, cropped or straightened are redrawn as images, so what was hidden is not in the finished file.
- Nothing is stored. Closing the page clears everything.

## Tip link

Set `SUPPORT_URL` at the top of `src/app.js` and rebuild.
