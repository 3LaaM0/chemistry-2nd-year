'use client';

import React, { useState } from 'react';
import { Language } from '@/lib/i18n';
import { geminiGenerate, fileToPart, parseJson, friendlyError, printWithTitle, Part } from '@/lib/toolsAi';
import { FileOrText, PdfButton, CopyButton, Busy, ErrorBox, ToolTitle, cardCls, inputCls, btnPrimary } from './common';

interface Row { ar: string; en: string }
interface Result { titleAr: string; titleEn: string; rows: Row[] }
interface Props { apiKey: string; model: string; lang: Language }

export function normalizeBilingual(raw: unknown): Result {
  const o = (Array.isArray(raw) ? { rows: raw } : raw) as Record<string, unknown>;
  const arr = (o?.rows ?? o?.points ?? o?.summary) as unknown;
  if (!Array.isArray(arr)) throw new Error('BAD_JSON');
  const rows = (arr as Record<string, unknown>[]).map((x) => ({ ar: String(x.ar ?? '').trim(), en: String(x.en ?? '').trim() })).filter((x) => x.ar || x.en);
  if (!rows.length) throw new Error('BAD_JSON');
  return { titleAr: String(o.titleAr ?? o.title_ar ?? '').trim(), titleEn: String(o.titleEn ?? o.title_en ?? '').trim(), rows };
}

// Spaced review: same day, then +1, +3, +7, +14, +30 days.
export const REVIEW_OFFSETS = [0, 1, 3, 7, 14, 30];
export function buildReview(start: string): { date: string; offset: number }[] {
  const d0 = new Date(start + 'T00:00:00');
  return REVIEW_OFFSETS.map((offset) => {
    const d = new Date(d0); d.setDate(d.getDate() + offset);
    const p = (n: number) => String(n).padStart(2, '0');
    return { offset, date: `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}` };
  });
}

export const BilingualTool: React.FC<Props> = ({ apiKey, model, lang }) => {
  const ar = lang === 'ar';
  const today = new Date().toISOString().slice(0, 10);
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [start, setStart] = useState(today);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [res, setRes] = useState<Result | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});

  const run = async () => {
    setErr('');
    if (!text.trim() && !file) { setErr(ar ? 'الصق نص المحاضرة أو ارفع ملف.' : 'Paste text or upload a file.'); return; }
    setBusy(true); setRes(null); setDone({});
    try {
      const parts: Part[] = [];
      if (file) parts.push(await fileToPart(file, false));
      if (text.trim()) parts.push({ text: `نص المحاضرة:\n${text.trim()}` });
      parts.push({ text: `لخّص المحاضرة أعلاه تلخيصاً ثنائي اللغة (عربي وإنجليزي) لمراجعة الامتحان، اعتماداً على المحتوى فقط ولا تضف معلومات من خارجه.
قسّم الملخص إلى نقاط قصيرة ومرتبة كما وردت في المحاضرة (من 10 إلى 30 نقطة حسب طول المحاضرة). كل نقطة تأتي بالعربية في ar وبالإنجليزية في en بنفس المعنى، وأبقِ المصطلح العلمي بالإنجليزية بين قوسين في النص العربي.
أرجع JSON فقط: {"titleAr":"عنوان المحاضرة بالعربية","titleEn":"Lecture title in English","rows":[{"ar":"..","en":".."}]}` });
      setRes(normalizeBilingual(parseJson(await geminiGenerate({ apiKey, model, parts, json: true, temperature: 0.2 }))));
    } catch (e) { setErr(friendlyError(e, ar)); } finally { setBusy(false); }
  };

  const review = buildReview(start || today);
  const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString(ar ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const task = (o: number) => (o === 0 ? (ar ? 'ذاكر الملخص كله مرة' : 'Read the whole summary once') : o === 1 ? (ar ? 'راجع من الذاكرة ثم قارن بالملخص' : 'Recall from memory, then check the summary') : o === 3 ? (ar ? 'حل أسئلة على المحاضرة' : 'Solve practice questions') : o === 7 ? (ar ? 'راجع البطاقات والنقاط الصعبة' : 'Review flashcards and weak points') : o === 14 ? (ar ? 'اختبر نفسك بامتحان قصير' : 'Self-test with a short exam') : ar ? 'مراجعة نهائية سريعة' : 'Final quick review');
  const plain = () => (res ? [res.titleAr, res.titleEn, '', ...res.rows.map((r, i) => `${i + 1}. ${r.ar}\n   ${r.en}`), '', ...review.map((r) => `${fmt(r.date)}: ${task(r.offset)}`)].join('\n') : '');
  const title = ar ? 'ملخص ثنائي اللغة وجدول مراجعة' : 'Bilingual summary and review schedule';

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'ملخص ثنائي اللغة + جدول مراجعة' : 'Bilingual Summary + Review Schedule'} sub={ar ? 'ملخص عربي وإنجليزي جنب بعض، وجدول مراجعة متباعدة (اليوم، 1، 3، 7، 14، 30) جاهز للطباعة.' : 'An Arabic and English summary side by side, plus a spaced review schedule (day 0, 1, 3, 7, 14, 30) ready to print.'} />
      <div className={cardCls + ' no-print'}>
        <FileOrText ar={ar} text={text} onText={setText} file={file} onFile={setFile} label={ar ? 'المحاضرة' : 'Lecture'} />
        <div className="space-y-1 max-w-xs">
          <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'تاريخ أول مذاكرة' : 'First study date'}</label>
          <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <button type="button" className={btnPrimary + ' w-full'} onClick={run} disabled={busy}>{ar ? 'اعمل الملخص والجدول' : 'Build summary and schedule'}</button>
        {busy && <Busy ar={ar} />}
        {err && <ErrorBox msg={err} />}
      </div>
      {res && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">{ar ? res.titleAr || res.titleEn : res.titleEn || res.titleAr}</span>
              <div className="flex gap-2"><CopyButton ar={ar} getText={plain} /><PdfButton ar={ar} onClick={() => printWithTitle(title)} /></div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-xs sm:text-sm text-slate-900 dark:text-slate-100" data-testid="bi-table">
                <thead><tr><th className="p-2.5 text-start font-extrabold bg-cyan-500/10 border-b border-slate-300 dark:border-slate-600">العربية</th><th className="p-2.5 text-start font-extrabold bg-emerald-500/10 border-b border-slate-300 dark:border-slate-600" dir="ltr">English</th></tr></thead>
                <tbody>{res.rows.map((r, i) => <tr key={i} className="border-b border-slate-200/70 dark:border-slate-700/70"><td className="p-2.5 align-top" dir="rtl">{r.ar}</td><td className="p-2.5 align-top" dir="ltr">{r.en}</td></tr>)}</tbody>
              </table>
            </div>
            <div className="text-sm font-extrabold text-slate-900 dark:text-white pt-2">{ar ? 'جدول المراجعة' : 'Review schedule'}</div>
            <div className="grid sm:grid-cols-2 gap-2" data-testid="review">
              {review.map((r) => {
                const id = `${start}-${r.offset}`;
                return (
                  <label key={r.offset} className="flex items-start gap-2.5 p-3 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 cursor-pointer text-slate-900 dark:text-slate-100">
                    <input type="checkbox" className="w-4 h-4 mt-0.5 accent-cyan-500" checked={!!done[id]} onChange={() => setDone((d) => ({ ...d, [id]: !d[id] }))} />
                    <span className={done[id] ? 'line-through opacity-60' : ''}>
                      <span className="block text-xs font-extrabold text-cyan-700 dark:text-cyan-300">{fmt(r.date)}{r.offset ? ` (+${r.offset})` : ''}</span>
                      <span className="text-sm">{task(r.offset)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{res.titleAr || res.titleEn}</h1>
            {res.titleEn && res.titleAr && <h2 dir="ltr">{res.titleEn}</h2>}
            <table><thead><tr><th>العربية</th><th dir="ltr">English</th></tr></thead>
              <tbody>{res.rows.map((r, i) => <tr key={i}><td dir="rtl">{r.ar}</td><td dir="ltr">{r.en}</td></tr>)}</tbody></table>
            <h2>{ar ? 'جدول المراجعة' : 'Review schedule'}</h2>
            <table><thead><tr><th>{ar ? 'التاريخ' : 'Date'}</th><th>{ar ? 'المطلوب' : 'Task'}</th><th>✓</th></tr></thead>
              <tbody>{review.map((r) => <tr key={r.offset}><td>{fmt(r.date)}</td><td>{task(r.offset)}</td><td>{done[`${start}-${r.offset}`] ? '☑' : '☐'}</td></tr>)}</tbody></table>
          </div>
        </>
      )}
    </div>
  );
};
