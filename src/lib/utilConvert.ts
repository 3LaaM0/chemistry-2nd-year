// Client-side converters. Nothing is uploaded anywhere: files are processed in the browser.

export type Orientation = 'portrait' | 'landscape';
export type PageSize = 'a4' | 'original';
export type SlideRatio = '16:9' | '4:3';
export type FitMode = 'contain' | 'cover' | 'stretch';

export interface Img { dataUrl: string; w: number; h: number }

export function fmtSize(b: number): string {
  if (b >= 1048576) return (b / 1048576).toFixed(2) + ' MB';
  return Math.max(1, Math.round(b / 1024)) + ' KB';
}

// Estimated download time on a given connection (Mbps).
export function downloadSeconds(bytes: number, mbps: number): number {
  return (bytes * 8) / (mbps * 1_000_000);
}
export function fmtSeconds(s: number, ar: boolean): string {
  if (s < 1) return ar ? 'أقل من ثانية' : '< 1 s';
  if (s < 60) return Math.round(s) + (ar ? ' ث' : ' s');
  const m = Math.floor(s / 60), r = Math.round(s % 60);
  return m + (ar ? ' د ' : ' m ') + r + (ar ? ' ث' : ' s');
}

export async function fileToImage(file: File, maxSide = 2000, quality = 0.85): Promise<Img> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close?.();
  return { dataUrl: c.toDataURL('image/jpeg', quality), w, h };
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

const A4 = { w: 595.28, h: 841.89 };

function placeRect(imgW: number, imgH: number, boxW: number, boxH: number, fit: FitMode) {
  if (fit === 'stretch') return { x: 0, y: 0, w: boxW, h: boxH };
  const r = fit === 'cover' ? Math.max(boxW / imgW, boxH / imgH) : Math.min(boxW / imgW, boxH / imgH);
  const w = imgW * r, h = imgH * r;
  return { x: (boxW - w) / 2, y: (boxH - h) / 2, w, h };
}

export async function imagesToPdf(files: File[], opt: { orientation: Orientation; size: PageSize } = { orientation: 'portrait', size: 'original' }): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  for (const f of files) {
    const im = await fileToImage(f);
    const img = await doc.embedJpg(im.dataUrl);
    if (opt.size === 'a4') {
      const pw = opt.orientation === 'landscape' ? A4.h : A4.w;
      const ph = opt.orientation === 'landscape' ? A4.w : A4.h;
      const page = doc.addPage([pw, ph]);
      const m = 18; // margin in points
      const p = placeRect(im.w, im.h, pw - 2 * m, ph - 2 * m, 'contain');
      page.drawImage(img, { x: m + p.x, y: m + p.y, width: p.w, height: p.h });
    } else {
      // original image size; orientation flips the page when the image is the other way round
      const wantLandscape = opt.orientation === 'landscape';
      const isLandscape = im.w >= im.h;
      if (wantLandscape === isLandscape) {
        const page = doc.addPage([im.w, im.h]);
        page.drawImage(img, { x: 0, y: 0, width: im.w, height: im.h });
      } else {
        const long = Math.max(im.w, im.h), short = Math.min(im.w, im.h);
        const W = wantLandscape ? long : short, H = wantLandscape ? short : long;
        const page = doc.addPage([W, H]);
        const p = placeRect(im.w, im.h, W, H, 'contain');
        page.drawImage(img, { x: p.x, y: p.y, width: p.w, height: p.h });
      }
    }
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function cropToRatio(im: Img, ratio: number): Promise<Img> {
  const el = new Image();
  await new Promise<void>((res, rej) => { el.onload = () => res(); el.onerror = () => rej(new Error('img')); el.src = im.dataUrl; });
  let sw = im.w, sh = im.h;
  if (im.w / im.h > ratio) sw = Math.round(im.h * ratio); else sh = Math.round(im.w / ratio);
  const sx = Math.round((im.w - sw) / 2), sy = Math.round((im.h - sh) / 2);
  const c = document.createElement('canvas'); c.width = sw; c.height = sh;
  c.getContext('2d')!.drawImage(el, sx, sy, sw, sh, 0, 0, sw, sh);
  return { dataUrl: c.toDataURL('image/jpeg', 0.88), w: sw, h: sh };
}

async function buildPptx(images: Img[], opt: { ratio: SlideRatio; fit: FitMode } = { ratio: '16:9', fit: 'contain' }): Promise<Blob> {
  const PptxGenJS = (await import('pptxgenjs')).default;
  const p = new PptxGenJS();
  const SW = 10, SH = opt.ratio === '16:9' ? 5.625 : 7.5;
  p.defineLayout({ name: 'CUSTOM', width: SW, height: SH });
  p.layout = 'CUSTOM';
  for (const im of images) {
    const s = p.addSlide();
    s.background = { color: 'FFFFFF' };
    if (opt.fit === 'cover') {
      // crop the image itself to the slide ratio so every viewer fills the slide the same way
      const c = await cropToRatio(im, SW / SH);
      s.addImage({ data: c.dataUrl, x: 0, y: 0, w: SW, h: SH });
    } else {
      const q = placeRect(im.w, im.h, SW, SH, opt.fit);
      s.addImage({ data: im.dataUrl, x: q.x, y: q.y, w: q.w, h: q.h });
    }
  }
  return (await p.write({ outputType: 'blob' })) as Blob;
}

export async function imagesToPptx(files: File[], opt: { ratio: SlideRatio; fit: FitMode } = { ratio: '16:9', fit: 'contain' }): Promise<Blob> {
  const ims: Img[] = [];
  for (const f of files) ims.push(await fileToImage(f));
  return buildPptx(ims, opt);
}

let pdfjsP: Promise<typeof import('pdfjs-dist')> | null = null;
async function pdfjs() {
  if (!pdfjsP) pdfjsP = import('pdfjs-dist').then((m) => { m.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString(); return m; });
  return pdfjsP;
}

async function openPdf(file: File | Blob) {
  const lib = await pdfjs();
  return lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
}

// Render one PDF page to a canvas at a target long-side in pixels.
async function renderPage(doc: Awaited<ReturnType<typeof openPdf>>, n: number, opt: { longSide?: number; scale?: number }): Promise<HTMLCanvasElement> {
  const page = await doc.getPage(n);
  const base = page.getViewport({ scale: 1 });
  const scale = opt.scale ?? Math.max(0.5, (opt.longSide ?? 1600) / Math.max(base.width, base.height));
  const vp = page.getViewport({ scale });
  const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
  await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
  page.cleanup();
  return c;
}

export async function pdfPageCount(file: File): Promise<number> {
  const doc = await openPdf(file);
  const n = doc.numPages;
  return n;
}

export async function pdfToPptx(file: File, onProgress?: (done: number, total: number) => void, opt: { ratio: SlideRatio; fit: FitMode } = { ratio: '16:9', fit: 'contain' }): Promise<Blob> {
  const doc = await openPdf(file);
  const ims: Img[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await renderPage(doc, i, { longSide: 1600 });
    ims.push({ dataUrl: c.toDataURL('image/jpeg', 0.88), w: c.width, h: c.height });
    onProgress?.(i, doc.numPages);
  }
  return buildPptx(ims, opt);
}

export async function mergePdfs(files: File[], onProgress?: (d: number, t: number) => void): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const out = await PDFDocument.create();
  let i = 0;
  for (const f of files) {
    const src = await PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
    onProgress?.(++i, files.length);
  }
  return new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' });
}

// "1-3, 5, 8-10" -> [0,1,2,4,7,8,9] (zero based, in the written order, no duplicates removed on purpose off)
export function parseRanges(spec: string, total: number): number[] {
  const out: number[] = [];
  const parts = spec.replace(/[،؛;]/g, ',').split(',').map((s) => s.trim()).filter(Boolean);
  if (!parts.length) throw new Error('empty');
  for (const p of parts) {
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = +m[1], b = +m[2];
      if (a < 1 || b > total || a > b) throw new Error('range');
      for (let i = a; i <= b; i++) out.push(i - 1);
    } else if (/^\d+$/.test(p)) {
      const n = +p;
      if (n < 1 || n > total) throw new Error('range');
      out.push(n - 1);
    } else throw new Error('range');
  }
  return out;
}

async function pdfFromPages(srcBytes: ArrayBuffer, idx: number[]): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await PDFDocument.load(srcBytes, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, idx);
  pages.forEach((p) => out.addPage(p));
  return new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' });
}

export async function extractPages(file: File, spec: string): Promise<{ blob: Blob; pages: number }> {
  const bytes = await file.arrayBuffer();
  const { PDFDocument } = await import('pdf-lib');
  const total = (await PDFDocument.load(bytes.slice(0), { ignoreEncryption: true })).getPageCount();
  const idx = parseRanges(spec, total);
  return { blob: await pdfFromPages(bytes, idx), pages: idx.length };
}

export async function zipBlobs(items: { name: string; blob: Blob }[]): Promise<Blob> {
  const JSZip = (await import('jszip')).default;
  const z = new JSZip();
  for (const it of items) z.file(it.name, it.blob);
  return z.generateAsync({ type: 'blob', compression: 'STORE' });
}

// Split every N pages -> zip of parts.
export async function splitEvery(file: File, n: number, onProgress?: (d: number, t: number) => void): Promise<{ blob: Blob; parts: number }> {
  const bytes = await file.arrayBuffer();
  const { PDFDocument } = await import('pdf-lib');
  const total = (await PDFDocument.load(bytes.slice(0), { ignoreEncryption: true })).getPageCount();
  const base = file.name.replace(/\.pdf$/i, '');
  const items: { name: string; blob: Blob }[] = [];
  const parts = Math.ceil(total / n);
  for (let s = 0, k = 1; s < total; s += n, k++) {
    const idx: number[] = [];
    for (let i = s; i < Math.min(total, s + n); i++) idx.push(i);
    items.push({ name: `${base}_part${k}_p${idx[0] + 1}-${idx[idx.length - 1] + 1}.pdf`, blob: await pdfFromPages(bytes.slice(0), idx) });
    onProgress?.(k, parts);
  }
  if (items.length === 1) return { blob: items[0].blob, parts: 1 };
  return { blob: await zipBlobs(items), parts: items.length };
}

export async function pdfToImages(file: File, fmt: 'jpg' | 'png', scale: number, onProgress?: (d: number, t: number) => void): Promise<{ blob: Blob; name: string; pages: number }> {
  const doc = await openPdf(file);
  const base = file.name.replace(/\.pdf$/i, '');
  const items: { name: string; blob: Blob }[] = [];
  const mime = fmt === 'png' ? 'image/png' : 'image/jpeg';
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await renderPage(doc, i, { scale });
    const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), mime, 0.92));
    items.push({ name: `${base}_page${String(i).padStart(3, '0')}.${fmt}`, blob });
    onProgress?.(i, doc.numPages);
  }
  if (items.length === 1) return { blob: items[0].blob, name: items[0].name, pages: 1 };
  return { blob: await zipBlobs(items), name: base + '_images.zip', pages: items.length };
}

export interface Compressed { name: string; before: number; after: number; blob: Blob }

export async function compressImage(file: File, quality: number, maxSide: number): Promise<Compressed> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h); bmp.close?.();
  const blob: Blob = await new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob'))), 'image/jpeg', quality));
  const base = file.name.replace(/\.[^.]+$/, '');
  // never return something bigger than the original
  if (blob.size >= file.size) return { name: file.name, before: file.size, after: file.size, blob: file };
  return { name: base + '_compressed.jpg', before: file.size, after: blob.size, blob };
}

// Compress a PDF by re-rendering each page as a JPEG. Text stops being selectable (stated in the UI).
export async function compressPdf(file: File, quality: number, longSide: number, onProgress?: (d: number, t: number) => void): Promise<Compressed> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await openPdf(file);
  const out = await PDFDocument.create();
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    page.cleanup();
    const c = await renderPage(doc, i, { longSide });
    const jpg = await out.embedJpg(c.toDataURL('image/jpeg', quality));
    const p = out.addPage([base.width, base.height]);
    p.drawImage(jpg, { x: 0, y: 0, width: base.width, height: base.height });
    onProgress?.(i, doc.numPages);
  }
  const blob = new Blob([(await out.save()) as BlobPart], { type: 'application/pdf' });
  const name = file.name.replace(/\.pdf$/i, '') + '_compressed.pdf';
  if (blob.size >= file.size) return { name: file.name, before: file.size, after: file.size, blob: file };
  return { name, before: file.size, after: blob.size, blob };
}
