'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Upload, X, Download, ArrowUp, ArrowDown, ShieldCheck } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { Busy, ErrorBox, ToolTitle, cardCls, btnPrimary, btnGhost, inputCls } from './common';
import {
  download, imagesToPdf, imagesToPptx, pdfToPptx, mergePdfs, extractPages, splitEvery, pdfToImages,
  compressImage, compressPdf, pdfPageCount, fmtSize, downloadSeconds, fmtSeconds,
  Orientation, PageSize, SlideRatio, FitMode, Compressed,
} from '@/lib/utilConvert';

export type UtilKind = 'pdf2ppt' | 'img2pdf' | 'img2ppt' | 'pdfmerge' | 'pdfsplit' | 'pdf2img' | 'compress';

const MAX = 60;

const META: Record<UtilKind, { t: [string, string]; sub: [string, string]; how: [string, string] }> = {
  pdf2ppt: {
    t: ['تحويل PDF إلى PowerPoint', 'PDF to PowerPoint'],
    sub: ['كل صفحة من الـ PDF بتتحول لشريحة.', 'Each PDF page becomes a slide.'],
    how: ['بنرسم كل صفحة على جهازك بجودة عالية (مكتبة PDF.js) وبنحطها كصورة في شريحة. الرسومات والجداول بتفضل واضحة زي ما هي، بس النص جوه الشريحة صورة مش نص قابل للتعديل.', 'Each page is drawn on your device in high quality (PDF.js) and placed on a slide as an image. Graphics and tables stay sharp, but the slide text is an image, not editable text.'],
  },
  img2pdf: {
    t: ['تحويل الصور إلى PDF', 'Images to PDF'],
    sub: ['اجمع صور كتير في ملف PDF واحد، وغيّر الترتيب واتجاه الصفحة والمقاس.', 'Combine images into one PDF. Reorder, choose orientation and page size.'],
    how: ['الصور بتتضغط بجودة عالية على جهازك وتتحط في الصفحات بالترتيب اللي أنت اخترته.', 'Images are prepared on your device and placed on the pages in the order you chose.'],
  },
  img2ppt: {
    t: ['تحويل الصور إلى PowerPoint', 'Images to PowerPoint'],
    sub: ['كل صورة بتبقى شريحة. رتّبها واختار مقاس الشريحة وطريقة وضع الصورة.', 'Each image becomes a slide. Reorder, pick the slide size and how the image fits.'],
    how: ['الشرائح بتتبني على جهازك بمكتبة PptxGenJS، والصور بتتوزع حسب الاختيارات اللي تحت.', 'Slides are built on your device with PptxGenJS, with images placed using the options below.'],
  },
  pdfmerge: {
    t: ['دمج ملفات PDF', 'Merge PDFs'],
    sub: ['ادمج أكتر من ملف PDF في ملف واحد بعد ما ترتّبهم.', 'Merge several PDFs into one after ordering them.'],
    how: ['الصفحات بتتنسخ زي ما هي بدون إعادة رسم، فالنص بيفضل قابل للتحديد والبحث والجودة ما بتقلش.', 'Pages are copied as they are, with no re-rendering, so text stays selectable and quality is unchanged.'],
  },
  pdfsplit: {
    t: ['تقسيم ملف PDF', 'Split PDF'],
    sub: ['استخرج صفحات محددة أو قسّم الملف لأجزاء أصغر.', 'Extract a page range or split the file into smaller parts.'],
    how: ['الصفحات بتتنسخ زي ما هي بدون إعادة رسم. لو طلع أكتر من جزء بتاخدهم في ملف ZIP.', 'Pages are copied as they are. If there is more than one part you get a ZIP.'],
  },
  pdf2img: {
    t: ['تحويل PDF إلى صور', 'PDF to images'],
    sub: ['حوّل صفحات الـ PDF لصور JPG أو PNG.', 'Turn PDF pages into JPG or PNG images.'],
    how: ['كل صفحة بتترسم على جهازك بالجودة اللي تختارها. لو في أكتر من صفحة بتنزل الصور في ملف ZIP.', 'Each page is drawn on your device at the quality you choose. Several pages download as a ZIP.'],
  },
  compress: {
    t: ['ضغط الصور و PDF', 'Compress images and PDF'],
    sub: ['صغّر حجم الصور وملفات PDF وشوف الحجم قبل وبعد وسرعة التحميل.', 'Shrink images and PDFs and see size before and after, with download time.'],
    how: ['الصور بتتصغّر وتتضغط JPEG. الـ PDF بيتعاد رسم كل صفحة فيه كصورة مضغوطة، فبيصغر كتير لو هو ممسوح ضوئيًا، لكن النص جواه مش هيفضل قابل للتحديد. لو الملف ما صغرش بنرجّع الأصلي.', 'Images are shrunk and re-encoded as JPEG. A PDF has every page re-drawn as a compressed image, so scanned files shrink a lot but the text is no longer selectable. If a file does not get smaller we keep the original.'],
  },
};

const isImg = (k: UtilKind) => k === 'img2pdf' || k === 'img2ppt';
const acceptOf = (k: UtilKind) => (k === 'compress' ? 'image/*,application/pdf,.pdf' : isImg(k) ? 'image/*' : 'application/pdf,.pdf');
const multiOf = (k: UtilKind) => k === 'img2pdf' || k === 'img2ppt' || k === 'pdfmerge' || k === 'compress';
const needsReorder = (k: UtilKind) => k === 'img2pdf' || k === 'img2ppt' || k === 'pdfmerge';

const Seg: React.FC<{ value: string; onChange: (v: string) => void; options: [string, string][]; label: string; id: string }> = ({ value, onChange, options, label, id }) => (
  <div className="space-y-1.5">
    <div className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{label}</div>
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([v, l]) => (
        <button key={v} type="button" role="radio" aria-checked={value === v} data-testid={`${id}-${v}`} onClick={() => onChange(v)}
          className={'px-3.5 py-2 rounded-xl text-xs font-bold border cursor-pointer ' + (value === v ? 'bg-cyan-500/20 border-cyan-400 text-slate-900 dark:text-white' : 'border-cyan-500/25 bg-white/60 dark:bg-slate-900/60 text-slate-700 dark:text-slate-200')}>
          {l}
        </button>
      ))}
    </div>
  </div>
);

const Thumb: React.FC<{ file: File }> = ({ file }) => {
  const u = useMemo(() => URL.createObjectURL(file), [file]);
  useEffect(() => () => URL.revokeObjectURL(u), [u]);
  // eslint-disable-next-line @next/next/no-img-element
  return u ? <img src={u} alt="" className="w-10 h-10 rounded-lg object-cover border border-cyan-500/25 shrink-0" /> : null;
};

type Out = { blob: Blob; name: string; note?: string };

export const UtilityTool: React.FC<{ kind: UtilKind; lang: Language }> = ({ kind, lang }) => {
  const ar = lang === 'ar';
  const meta = META[kind];
  const multi = multiOf(kind);
  const ref = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState('');
  const [err, setErr] = useState('');
  const [result, setResult] = useState<Out | null>(null);
  const [comp, setComp] = useState<Compressed[] | null>(null);

  // options
  const [orient, setOrient] = useState<Orientation>('portrait');
  const [pageSize, setPageSize] = useState<PageSize>('a4');
  const [ratio, setRatio] = useState<SlideRatio>('16:9');
  const [fit, setFit] = useState<FitMode>('contain');
  const [mode, setMode] = useState<'range' | 'every'>('range');
  const [range, setRange] = useState('');
  const [every, setEvery] = useState('1');
  const [fmt, setFmt] = useState<'jpg' | 'png'>('jpg');
  const [scale, setScale] = useState('2');
  const [level, setLevel] = useState<'high' | 'medium' | 'low'>('medium');
  const [pages, setPages] = useState<number | null>(null);

  const reset = () => { setResult(null); setComp(null); setErr(''); };

  const pick = async (list: FileList | null) => {
    reset();
    if (!list) return;
    const arr = Array.from(list);
    const big = arr.find((f) => f.size > MAX * 1048576);
    if (big) { setErr(ar ? `الملف ${big.name} أكبر من ${MAX} ميجا.` : `${big.name} is larger than ${MAX} MB.`); return; }
    const okType = (f: File) => (kind === 'compress' ? f.type.startsWith('image/') || /\.pdf$/i.test(f.name) || f.type === 'application/pdf' : isImg(kind) ? f.type.startsWith('image/') : f.type === 'application/pdf' || /\.pdf$/i.test(f.name));
    const bad = arr.find((f) => !okType(f));
    if (bad) { setErr(ar ? `نوع الملف ${bad.name} مش مناسب للأداة دي.` : `${bad.name} is not a supported file type here.`); return; }
    const next = multi ? [...files, ...arr] : arr.slice(0, 1);
    setFiles(next);
    if (!multi && (kind === 'pdfsplit') && next[0]) { try { setPages(await pdfPageCount(next[0])); } catch { setPages(null); } }
  };

  const move = (i: number, d: -1 | 1) => {
    const j = i + d; if (j < 0 || j >= files.length) return;
    const n = [...files]; [n[i], n[j]] = [n[j], n[i]]; setFiles(n); reset();
  };

  const q = useMemo(() => ({ high: { jq: 0.85, side: 2200, pdfSide: 1800 }, medium: { jq: 0.7, side: 1600, pdfSide: 1300 }, low: { jq: 0.5, side: 1100, pdfSide: 900 } }[level]), [level]);

  const run = async () => {
    reset();
    if (!files.length) { setErr(ar ? 'اختار ملف الأول.' : 'Choose a file first.'); return; }
    if (kind === 'pdfmerge' && files.length < 2) { setErr(ar ? 'اختار ملفين PDF على الأقل.' : 'Choose at least two PDFs.'); return; }
    setBusy(true); setProg('');
    const p = (d: number, t: number) => setProg(`${d}/${t}`);
    try {
      const base = files[0].name.replace(/\.[^.]+$/, '');
      if (kind === 'img2pdf') setResult({ blob: await imagesToPdf(files, { orientation: orient, size: pageSize }), name: 'images.pdf' });
      else if (kind === 'img2ppt') setResult({ blob: await imagesToPptx(files, { ratio, fit }), name: 'images.pptx' });
      else if (kind === 'pdf2ppt') setResult({ blob: await pdfToPptx(files[0], p, { ratio, fit }), name: base + '.pptx' });
      else if (kind === 'pdfmerge') setResult({ blob: await mergePdfs(files, p), name: 'merged.pdf' });
      else if (kind === 'pdfsplit') {
        if (mode === 'range') {
          if (!range.trim()) { setErr(ar ? 'اكتب نطاق الصفحات، مثلًا 1-3, 5.' : 'Type a page range, e.g. 1-3, 5.'); setBusy(false); return; }
          const r = await extractPages(files[0], range);
          setResult({ blob: r.blob, name: base + '_extract.pdf', note: ar ? `${r.pages} صفحة` : `${r.pages} page(s)` });
        } else {
          const n = Math.max(1, parseInt(every, 10) || 1);
          const r = await splitEvery(files[0], n, p);
          setResult({ blob: r.blob, name: r.parts === 1 ? base + '_split.pdf' : base + '_parts.zip', note: ar ? `${r.parts} جزء` : `${r.parts} part(s)` });
        }
      } else if (kind === 'pdf2img') {
        const r = await pdfToImages(files[0], fmt, parseFloat(scale), p);
        setResult({ blob: r.blob, name: r.name, note: ar ? `${r.pages} صفحة` : `${r.pages} page(s)` });
      } else if (kind === 'compress') {
        const out: Compressed[] = [];
        let k = 0;
        for (const f of files) {
          if (f.type.startsWith('image/')) out.push(await compressImage(f, q.jq, q.side));
          else out.push(await compressPdf(f, q.jq, q.pdfSide, (d, t) => setProg(`${f.name} ${d}/${t}`)));
          p(++k, files.length);
        }
        setComp(out);
      }
    } catch (e) {
      console.error(e);
      const m = e instanceof Error ? e.message : '';
      if (m === 'range') setErr(ar ? 'نطاق الصفحات غلط. اكتب مثلًا 1-3, 5 وتأكد إن الأرقام جوه عدد صفحات الملف.' : 'Invalid page range. Example: 1-3, 5, within the page count.');
      else setErr(ar ? 'حصلت مشكلة في المعالجة. لو الملف محمي بكلمة سر أو كبير جرّب ملف تاني أو متصفح Chrome.' : 'Processing failed. If the file is password-protected or very large, try another file or Chrome.');
    } finally { setBusy(false); }
  };

  const totalBefore = comp?.reduce((a, c) => a + c.before, 0) ?? 0;
  const totalAfter = comp?.reduce((a, c) => a + c.after, 0) ?? 0;

  const downloadAllCompressed = async () => {
    if (!comp) return;
    if (comp.length === 1) { download(comp[0].blob, comp[0].name); return; }
    const { zipBlobs } = await import('@/lib/utilConvert');
    download(await zipBlobs(comp.map((c) => ({ name: c.name, blob: c.blob }))), 'compressed.zip');
  };

  const speeds: [string, number][] = [['3G ~2 Mbps', 2], ['4G ~20 Mbps', 20]];

  return (
    <div className="space-y-4" data-testid={`util-${kind}`}>
      <ToolTitle title={ar ? meta.t[0] : meta.t[1]} sub={ar ? meta.sub[0] : meta.sub[1]} />
      <div className={cardCls}>
        <div className="flex items-start gap-2 text-[11px] sm:text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
          <span><b>{ar ? 'على جهازك فقط. ' : 'On your device only. '}</b>{ar ? meta.how[0] : meta.how[1]}</span>
        </div>
        <input ref={ref} type="file" accept={acceptOf(kind)} multiple={multi} className="hidden" data-testid="util-file" onChange={(e) => { void pick(e.target.files); e.target.value = ''; }} />
        <button type="button" className={btnGhost} onClick={() => ref.current?.click()}><Upload className="w-3.5 h-3.5" />{ar ? 'اختار الملف' : 'Choose file'}{multi ? (ar ? ' (أكتر من واحد)' : ' (multiple)') : ''}</button>
        {files.length > 0 && (
          <ul className="space-y-1.5" data-testid="util-list">
            {files.map((f, i) => (
              <li key={f.name + i} className="flex items-center justify-between gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-slate-900 dark:text-slate-100">
                <span className="flex items-center gap-2 min-w-0">
                  {(isImg(kind) || (kind === 'compress' && f.type.startsWith('image/'))) && <Thumb file={f} />}
                  {needsReorder(kind) && <span className="tabular-nums text-cyan-700 dark:text-cyan-300">{i + 1}</span>}
                  <span className="truncate">{f.name} • {fmtSize(f.size)}</span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  {needsReorder(kind) && files.length > 1 && (
                    <>
                      <button type="button" aria-label={ar ? 'لفوق' : 'Move up'} data-testid={`up-${i}`} disabled={i === 0} className="cursor-pointer p-1 disabled:opacity-30" onClick={() => move(i, -1)}><ArrowUp className="w-3.5 h-3.5" /></button>
                      <button type="button" aria-label={ar ? 'لتحت' : 'Move down'} data-testid={`down-${i}`} disabled={i === files.length - 1} className="cursor-pointer p-1 disabled:opacity-30" onClick={() => move(i, 1)}><ArrowDown className="w-3.5 h-3.5" /></button>
                    </>
                  )}
                  <button type="button" aria-label="remove" className="cursor-pointer p-1" onClick={() => { setFiles(files.filter((_, k) => k !== i)); reset(); }}><X className="w-3.5 h-3.5" /></button>
                </span>
              </li>
            ))}
          </ul>
        )}

        {kind === 'img2pdf' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Seg id="orient" label={ar ? 'اتجاه الصفحة' : 'Page orientation'} value={orient} onChange={(v) => { setOrient(v as Orientation); reset(); }} options={[['portrait', ar ? 'طولي' : 'Portrait'], ['landscape', ar ? 'عرضي' : 'Landscape']]} />
            <Seg id="psize" label={ar ? 'مقاس الصفحة' : 'Page size'} value={pageSize} onChange={(v) => { setPageSize(v as PageSize); reset(); }} options={[['a4', 'A4'], ['original', ar ? 'مقاس الصورة الأصلي' : 'Original image size']]} />
          </div>
        )}
        {(kind === 'img2ppt' || kind === 'pdf2ppt') && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Seg id="ratio" label={ar ? 'أبعاد الشريحة' : 'Slide size'} value={ratio} onChange={(v) => { setRatio(v as SlideRatio); reset(); }} options={[['16:9', '16:9'], ['4:3', '4:3']]} />
            <Seg id="fit" label={ar ? 'وضع الصورة في الشريحة' : 'Image fit'} value={fit} onChange={(v) => { setFit(v as FitMode); reset(); }} options={[['contain', ar ? 'احتواء (الصورة كاملة)' : 'Contain (whole image)'], ['cover', ar ? 'ملء (قص الأطراف)' : 'Fill (crop edges)'], ['stretch', ar ? 'تمديد' : 'Stretch']]} />
          </div>
        )}
        {kind === 'pdfsplit' && (
          <div className="space-y-3">
            <Seg id="smode" label={ar ? 'طريقة التقسيم' : 'Split mode'} value={mode} onChange={(v) => { setMode(v as 'range' | 'every'); reset(); }} options={[['range', ar ? 'استخراج نطاق صفحات' : 'Extract page range'], ['every', ar ? 'تقسيم كل عدد صفحات' : 'Split every N pages']]} />
            {pages !== null && <div className="text-xs font-bold text-slate-600 dark:text-slate-300">{ar ? `عدد صفحات الملف: ${pages}` : `Pages in file: ${pages}`}</div>}
            {mode === 'range' ? (
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200" htmlFor="range">{ar ? 'الصفحات (مثال: 1-3, 5, 8-10)' : 'Pages (e.g. 1-3, 5, 8-10)'}</label>
                <input id="range" data-testid="range" dir="ltr" className={inputCls} value={range} onChange={(e) => { setRange(e.target.value); reset(); }} placeholder="1-3, 5" />
              </div>
            ) : (
              <div className="space-y-1.5">
                <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200" htmlFor="every">{ar ? 'عدد الصفحات في كل جزء' : 'Pages per part'}</label>
                <input id="every" data-testid="every" dir="ltr" type="number" min={1} className={inputCls} value={every} onChange={(e) => { setEvery(e.target.value); reset(); }} />
              </div>
            )}
          </div>
        )}
        {kind === 'pdf2img' && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Seg id="fmt" label={ar ? 'صيغة الصورة' : 'Image format'} value={fmt} onChange={(v) => { setFmt(v as 'jpg' | 'png'); reset(); }} options={[['jpg', 'JPG'], ['png', 'PNG']]} />
            <Seg id="scale" label={ar ? 'الدقة' : 'Resolution'} value={scale} onChange={(v) => { setScale(v); reset(); }} options={[['1', ar ? 'عادية' : 'Normal'], ['2', ar ? 'عالية' : 'High'], ['3', ar ? 'عالية جدًا' : 'Very high']]} />
          </div>
        )}
        {kind === 'compress' && (
          <Seg id="level" label={ar ? 'مستوى الضغط' : 'Compression level'} value={level} onChange={(v) => { setLevel(v as 'high' | 'medium' | 'low'); reset(); }} options={[['high', ar ? 'جودة عالية (ضغط أقل)' : 'High quality (less compression)'], ['medium', ar ? 'متوسط' : 'Medium'], ['low', ar ? 'أصغر حجم (جودة أقل)' : 'Smallest size (lower quality)']]} />
        )}

        <button type="button" data-testid="util-run" className={btnPrimary + ' w-full'} onClick={run} disabled={busy || !files.length}>
          {kind === 'compress' ? (ar ? 'اضغط' : 'Compress') : kind === 'pdfsplit' ? (ar ? 'قسّم' : 'Split') : kind === 'pdfmerge' ? (ar ? 'ادمج' : 'Merge') : (ar ? 'حوّل' : 'Convert')}
        </button>
        {busy && <Busy ar={ar} msg={(ar ? 'جاري المعالجة على جهازك... ' : 'Processing on your device... ') + prog} />}
        {err && <div data-testid="util-error"><ErrorBox msg={err} /></div>}
        {result && (
          <div className="space-y-2" data-testid="util-result">
            <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
              {ar ? 'تم! ' : 'Done! '}{fmtSize(result.blob.size)}{result.note ? ' • ' + result.note : ''}
            </div>
            <button type="button" data-testid="util-download" className={btnPrimary} onClick={() => download(result.blob, result.name)}><Download className="w-4 h-4" />{ar ? 'نزّل الملف' : 'Download'}</button>
          </div>
        )}
        {comp && (
          <div className="space-y-3" data-testid="util-result">
            <div className="overflow-x-auto rounded-xl border border-cyan-500/25">
              <table className="w-full text-xs">
                <thead className="bg-cyan-500/10 text-slate-900 dark:text-white"><tr>
                  <th className="p-2 text-start">{ar ? 'الملف' : 'File'}</th><th className="p-2">{ar ? 'قبل' : 'Before'}</th><th className="p-2">{ar ? 'بعد' : 'After'}</th><th className="p-2">{ar ? 'التوفير' : 'Saved'}</th>
                </tr></thead>
                <tbody className="text-slate-800 dark:text-slate-100">
                  {comp.map((c, i) => (
                    <tr key={i} className="border-t border-cyan-500/15">
                      <td className="p-2 max-w-[160px] truncate" dir="ltr">{c.name}</td>
                      <td className="p-2 text-center tabular-nums" dir="ltr">{fmtSize(c.before)}</td>
                      <td className="p-2 text-center tabular-nums" dir="ltr">{fmtSize(c.after)}</td>
                      <td className="p-2 text-center tabular-nums" dir="ltr">{c.after >= c.before ? (ar ? 'ما صغرش' : 'no gain') : Math.round((1 - c.after / c.before) * 100) + '%'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-xs font-bold text-slate-700 dark:text-slate-200 space-y-1" data-testid="util-speed">
              <div>{ar ? 'وقت التحميل التقريبي (الإجمالي):' : 'Estimated download time (total):'}</div>
              {speeds.map(([l, m]) => (
                <div key={l} dir="ltr" className="tabular-nums">{l}: {fmtSeconds(downloadSeconds(totalBefore, m), ar)} → <span className="text-emerald-700 dark:text-emerald-300">{fmtSeconds(downloadSeconds(totalAfter, m), ar)}</span></div>
              ))}
            </div>
            <button type="button" data-testid="util-download" className={btnPrimary} onClick={downloadAllCompressed}><Download className="w-4 h-4" />{ar ? 'نزّل' : 'Download'}{comp.length > 1 ? ' ZIP' : ''}</button>
          </div>
        )}
      </div>
    </div>
  );
};
