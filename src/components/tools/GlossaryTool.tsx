'use client';

import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { geminiGenerate, fileToPart, parseJson, friendlyError, printWithTitle, Part } from '@/lib/toolsAi';
import { FileOrText, PdfButton, CopyButton, Busy, ErrorBox, ToolTitle, cardCls, btnPrimary, inputCls } from './common';

interface Term { term: string; pron: string; meaning: string; def: string }
interface Props { apiKey: string; model: string; lang: Language }

export function normalizeTerms(raw: unknown): Term[] {
  const arr = Array.isArray(raw) ? raw : (raw as { terms?: unknown[] })?.terms;
  if (!Array.isArray(arr)) throw new Error('BAD_JSON');
  const out = (arr as Record<string, unknown>[])
    .map((x) => ({ term: String(x.term ?? '').trim(), pron: String(x.pron ?? x.pronunciation ?? '').trim(), meaning: String(x.meaning ?? '').trim(), def: String(x.def ?? x.definition ?? '').trim() }))
    .filter((x) => x.term);
  if (!out.length) throw new Error('BAD_JSON');
  return out;
}

export const GlossaryTool: React.FC<Props> = ({ apiKey, model, lang }) => {
  const ar = lang === 'ar';
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [terms, setTerms] = useState<Term[] | null>(null);
  const [q, setQ] = useState('');
  const speak = (t: string) => { try { const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = 0.85; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); } catch { /* unsupported */ } };
  const shown = (terms || []).filter((t) => !q.trim() || [t.term, t.pron, t.meaning, t.def].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())));

  const run = async () => {
    setErr('');
    if (!text.trim() && !file) { setErr(ar ? 'اكتب نصاً علمياً أو ارفع ملف.' : 'Enter scientific text or upload a file.'); return; }
    setBusy(true); setTerms(null);
    try {
      const parts: Part[] = [];
      if (file) parts.push(await fileToPart(file, false));
      if (text.trim()) parts.push({ text: `النص العلمي:\n${text.trim()}` });
      parts.push({ text: `استخرج كل المصطلحات العلمية المهمة من المحتوى أعلاه (بيولوجي أو كيمياء أو جيولوجيا أو فيزياء).
أرجع JSON فقط: مصفوفة من عناصر {"term":"المصطلح بالإنجليزية","pron":"طريقة النطق بحروف عربية","meaning":"المعنى بالعربية","def":"تعريف علمي مختصر بالعربية"}.
النطق (pron) يُكتب بالحروف العربية كما يُنطق المصطلح الإنجليزي فعلاً مع تقسيمه لمقاطع بشرطة، مثال: Mitochondria تُكتب ميتو-كوندريا، Enzyme تُكتب إنزايم.
المعنى (meaning) هو الترجمة العربية للمصطلح، والتعريف (def) جملة أو جملتان فقط.
لا تكرر المصطلح، ورتبها كما وردت في المحتوى. لا تضف مصطلحات غير موجودة في المحتوى.` });
      setTerms(normalizeTerms(parseJson(await geminiGenerate({ apiKey, model, parts, json: true, temperature: 0.2 }))));
    } catch (e) { setErr(friendlyError(e, ar)); } finally { setBusy(false); }
  };

  const heads = ar ? ['المصطلح (English)', 'النطق بالعربي', 'المعنى', 'التعريف العلمي المختصر'] : ['Term (English)', 'Pronunciation (Arabic)', 'Meaning', 'Short scientific definition'];
  const tsv = () => [heads.join('\t'), ...(terms || []).map((t) => [t.term, t.pron, t.meaning, t.def].join('\t'))].join('\n');
  const colCls = ['bg-cyan-500/10', 'bg-emerald-500/10', 'bg-violet-500/10', 'bg-amber-500/10'];

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'قاموس المصطلحات العلمية' : 'Scientific Terms Dictionary'} sub={ar ? 'استخرج مصطلحات المحاضرة في جدول: المصطلح، النطق، المعنى، التعريف.' : 'Extract the lecture terms into a table: term, pronunciation, meaning, definition.'} />
      <div className={cardCls + ' no-print'}>
        <FileOrText ar={ar} text={text} onText={setText} file={file} onFile={setFile} label={ar ? 'المحاضرة أو النص العلمي' : 'Lecture or scientific text'} />
        <button type="button" className={btnPrimary + ' w-full'} onClick={run} disabled={busy}>{ar ? 'استخرج المصطلحات' : 'Extract terms'}</button>
        {busy && <Busy ar={ar} />}
        {err && <ErrorBox msg={err} />}
      </div>
      {terms && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">{ar ? `${shown.length} مصطلح` : `${shown.length} terms`}</span>
              <input className={inputCls + ' !w-auto flex-1 min-w-[140px] max-w-xs'} value={q} onChange={(e) => setQ(e.target.value)} placeholder={ar ? 'ابحث في المصطلحات' : 'Search terms'} data-testid="gloss-search" />
              <div className="flex gap-2"><CopyButton ar={ar} getText={tsv} /><PdfButton ar={ar} onClick={() => printWithTitle(ar ? 'قاموس المصطلحات - كلية العلوم' : 'Glossary - Faculty of Science')} /></div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
              <table className="w-full text-xs sm:text-sm text-slate-900 dark:text-slate-100" data-testid="glossary-table">
                <thead><tr>{heads.map((h, i) => <th key={i} className={`p-2.5 text-start font-extrabold ${colCls[i]} border-b border-slate-300 dark:border-slate-600`}>{h}</th>)}</tr></thead>
                <tbody>
                  {shown.map((t, i) => (
                    <tr key={i} className="border-b border-slate-200/70 dark:border-slate-700/70">
                      <td className={`p-2.5 font-bold ${colCls[0]}`} dir="ltr"><span className="inline-flex items-center gap-1.5">{t.term}<button type="button" aria-label="listen" onClick={() => speak(t.term)} className="no-print text-cyan-600 dark:text-cyan-300 cursor-pointer"><Volume2 className="w-3.5 h-3.5" /></button></span></td>
                      <td className={`p-2.5 ${colCls[1]}`}>{t.pron}</td>
                      <td className={`p-2.5 font-bold ${colCls[2]}`}>{t.meaning}</td>
                      <td className={`p-2.5 ${colCls[3]}`}>{t.def}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'قاموس المصطلحات العلمية' : 'Scientific Terms'}</h1>
            <table>
              <thead><tr>{heads.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
              <tbody>{terms.map((t, i) => <tr key={i}><td dir="ltr">{t.term}</td><td>{t.pron}</td><td>{t.meaning}</td><td>{t.def}</td></tr>)}</tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};
