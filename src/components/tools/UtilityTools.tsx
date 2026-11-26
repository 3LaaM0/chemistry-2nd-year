'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Download } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { Busy, ErrorBox, ToolTitle, cardCls, btnPrimary, btnGhost, inputCls } from './common';
import { download, imagesToPdf, imagesToPptx, pdfToPptx } from '@/lib/utilConvert';

export type UtilKind = 'pdf2ppt' | 'img2pdf' | 'img2ppt';

const fmtSize = (b: number) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');

export const UtilityTool: React.FC<{ kind: UtilKind; lang: Language }> = ({ kind, lang }) => {
  const ar = lang === 'ar';
  const multi = kind === 'img2pdf' || kind === 'img2ppt';
  const accept = kind === 'pdf2ppt' ? 'application/pdf,.pdf' : 'image/*';
  const ref = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [prog, setProg] = useState('');
  const [err, setErr] = useState('');
  const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);

  const titles: Record<UtilKind, [string, string, string, string]> = {
    pdf2ppt: ['تحويل PDF إلى PowerPoint', 'PDF to PowerPoint', 'كل صفحة من الـ PDF بتتحول لشريحة. الشرائح صور (مش نص قابل للتعديل).', 'Each PDF page becomes a slide. Slides are images (not editable text).'],
    img2pdf: ['تحويل الصور إلى PDF', 'Images to PDF', 'ارفع صورة أو أكتر وخد ملف PDF واحد، بنفس ترتيب الاختيار.', 'Upload one or more images and get a single PDF in the same order.'],
    img2ppt: ['تحويل الصور إلى PowerPoint', 'Images to PowerPoint', 'كل صورة بتبقى شريحة. المعالجة كلها على جهازك.', 'Each image becomes a slide. Everything is processed on your device.'],
  };
  const MAX = 60;

  const pick = (list: FileList | null) => {
    setErr(''); setResult(null);
    if (!list) return;
    const arr = Array.from(list);
    const big = arr.find((f) => f.size > MAX * 1048576);
    if (big) { setErr(ar ? `الملف ${big.name} أكبر من ${MAX} ميجا.` : `${big.name} is larger than ${MAX} MB.`); return; }
    setFiles(multi ? [...files, ...arr] : arr.slice(0, 1));
  };

  const run = async () => {
    setErr(''); setResult(null);
    if (!files.length) { setErr(ar ? 'اختار ملف الأول.' : 'Choose a file first.'); return; }
    setBusy(true); setProg('');
    try {
      if (kind === 'img2pdf') setResult({ blob: await imagesToPdf(files), name: 'images.pdf' });
      else if (kind === 'img2ppt') setResult({ blob: await imagesToPptx(files), name: 'images.pptx' });
      else if (kind === 'pdf2ppt') setResult({ blob: await pdfToPptx(files[0], (d, t) => setProg(`${d}/${t}`)), name: files[0].name.replace(/\.pdf$/i, '') + '.pptx' });

    } catch (e) {
      console.error(e);
      setErr(ar ? 'حصلت مشكلة في التحويل. جرّب ملف أصغر أو متصفح تاني (Chrome).' : 'Conversion failed. Try a smaller file or Chrome.');
    } finally { setBusy(false); }
  };

  const t = titles[kind];
  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? t[0] : t[1]} sub={ar ? t[2] : t[3]} />
      <div className={cardCls}>
        <input ref={ref} type="file" accept={accept} multiple={multi} className="hidden" data-testid="util-file" onChange={(e) => { pick(e.target.files); e.target.value = ''; }} />
        <button type="button" className={btnGhost} onClick={() => ref.current?.click()}><Upload className="w-3.5 h-3.5" />{ar ? 'اختار الملف' : 'Choose file'}{multi ? (ar ? ' (أكتر من واحد)' : ' (multiple)') : ''}</button>
        {files.length > 0 && (
          <ul className="space-y-1.5">
            {files.map((f, i) => (
              <li key={i} className="flex items-center justify-between gap-2 text-xs font-bold px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-slate-900 dark:text-slate-100">
                <span className="truncate">{f.name} • {fmtSize(f.size)}</span>
                <button type="button" aria-label="remove" className="cursor-pointer" onClick={() => { setFiles(files.filter((_, k) => k !== i)); setResult(null); }}><X className="w-3.5 h-3.5" /></button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className={btnPrimary + ' w-full'} onClick={run} disabled={busy || !files.length}>{ar ? 'حوّل' : 'Convert'}</button>
        {busy && <Busy ar={ar} msg={(ar ? 'جاري المعالجة على جهازك... ' : 'Processing on your device... ') + prog} />}
        {err && <ErrorBox msg={err} />}
        {result && (
          <div className="space-y-2" data-testid="util-result">
            <div className="text-sm font-extrabold text-emerald-700 dark:text-emerald-300">
              {ar ? 'تم! ' : 'Done! '}{fmtSize(result.blob.size)}
            </div>
            <button type="button" className={btnPrimary} onClick={() => download(result.blob, result.name)}><Download className="w-4 h-4" />{ar ? 'نزّل الملف' : 'Download'}</button>
          </div>
        )}
      </div>
    </div>
  );
};
