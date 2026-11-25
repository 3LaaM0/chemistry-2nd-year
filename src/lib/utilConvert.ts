// Client-side converters. Nothing is uploaded anywhere: files are processed in the browser.
export async function fileToImageBitmapJpeg(file: File, maxSide = 2000, quality = 0.85): Promise<{ dataUrl: string; w: number; h: number }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale), h = Math.round(bmp.height * scale);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  ctx.drawImage(bmp, 0, 0, w, h);
  return { dataUrl: c.toDataURL('image/jpeg', quality), w, h };
}

export function download(blob: Blob, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export async function imagesToPdf(files: File[]): Promise<Blob> {
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  for (const f of files) {
    const im = await fileToImageBitmapJpeg(f);
    const img = await doc.embedJpg(im.dataUrl);
    const page = doc.addPage([im.w, im.h]);
    page.drawImage(img, { x: 0, y: 0, width: im.w, height: im.h });
  }
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: 'application/pdf' });
}

async function buildPptx(images: { dataUrl: string; w: number; h: number }[]): Promise<Blob> {
  const PptxGenJS = (await import('pptxgenjs')).default;
  const p = new PptxGenJS();
  p.layout = 'LAYOUT_WIDE'; // 13.33 x 7.5 in
  const SW = 13.33, SH = 7.5;
  for (const im of images) {
    const s = p.addSlide();
    s.background = { color: 'FFFFFF' };
    const r = Math.min(SW / im.w, SH / im.h);
    const w = im.w * r, h = im.h * r;
    s.addImage({ data: im.dataUrl, x: (SW - w) / 2, y: (SH - h) / 2, w, h });
  }
  return (await p.write({ outputType: 'blob' })) as Blob;
}

export async function imagesToPptx(files: File[]): Promise<Blob> {
  const ims = [];
  for (const f of files) ims.push(await fileToImageBitmapJpeg(f));
  return buildPptx(ims);
}

let pdfjsP: Promise<typeof import('pdfjs-dist')> | null = null;
async function pdfjs() {
  if (!pdfjsP) pdfjsP = import('pdfjs-dist').then((m) => { m.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString(); return m; });
  return pdfjsP;
}

export async function pdfToPptx(file: File, onProgress?: (done: number, total: number) => void): Promise<Blob> {
  const lib = await pdfjs();
  const doc = await lib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  const ims = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const base = page.getViewport({ scale: 1 });
    const scale = Math.min(2, 1600 / Math.max(base.width, base.height));
    const vp = page.getViewport({ scale: Math.max(scale, 0.5) });
    const c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: ctx, viewport: vp, canvas: c }).promise;
    ims.push({ dataUrl: c.toDataURL('image/jpeg', 0.85), w: c.width, h: c.height });
    page.cleanup();
    onProgress?.(i, doc.numPages);
  }
  return buildPptx(ims);
}

// ffmpeg.wasm (core is fetched only when this tool is used).
export async function compressVideo(file: File, opt: { height: number; crf: number }, onProgress: (p: number) => void, onStatus: (s: string) => void): Promise<Blob> {
  const { getFFmpeg } = await import('./audioCompressor');
  onStatus('load');
  const ff = await getFFmpeg();
  const cb = ({ progress }: { progress?: number }) => { if (typeof progress === 'number') onProgress(Math.max(0, Math.min(1, progress))); };
  ff.on('progress', cb);
  onStatus('run');
  try {
    await ff.writeFile('vin', new Uint8Array(await file.arrayBuffer()));
    const code = await ff.exec(['-i', 'vin', '-vf', `scale=-2:min(${opt.height}\\,ih)`, '-c:v', 'libx264', '-preset', 'ultrafast', '-crf', String(opt.crf), '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', '-y', 'vout.mp4']);
    if (code) throw new Error('FFMPEG_FAIL');
    const data = await ff.readFile('vout.mp4');
    return new Blob([data as unknown as BlobPart], { type: 'video/mp4' });
  } finally {
    ff.off?.('progress', cb);
    try { await ff.deleteFile('vin'); await ff.deleteFile('vout.mp4'); } catch { /* ignore */ }
  }
}
