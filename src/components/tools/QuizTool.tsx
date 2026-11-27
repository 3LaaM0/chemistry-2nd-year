'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { geminiGenerate, fileToPart, parseJson, friendlyError, printWithTitle, Part } from '@/lib/toolsAi';
import { FileOrText, PdfButton, CopyButton, Busy, ErrorBox, ToolTitle, cardCls, inputCls, btnPrimary, btnGhost } from './common';

interface Q {
  type: 'mcq' | 'tf' | 'term' | 'why' | 'compare' | 'discuss';
  q: string;
  options?: string[];
  answer: number | boolean | string;
  explanation?: string;
  keyPoints?: string[];
}
const OPEN = ['why', 'compare', 'discuss'];
const norm = (t: string) => t.toLowerCase().replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^a-z0-9\u0600-\u06FF ]/g, ' ').replace(/\s+/g, ' ').trim();
export function termMatches(typed: string, answer: string): boolean {
  const t = norm(typed); if (!t) return false;
  const variants = String(answer).split(/[()\/،,;]|\bor\b|أو/).map(norm).filter(Boolean).concat(norm(answer));
  return variants.some((v) => v && (t === v || (v.length > 3 && t.includes(v))));
}
interface Props { apiKey: string; model: string; lang: Language }

const TYPES = [
  { id: 'mcq', ar: 'اختيار من متعدد (MCQ)', en: 'Multiple choice (MCQ)' },
  { id: 'tf', ar: 'صح وخطأ', en: 'True / False' },
  { id: 'term', ar: 'مصطلح علمي', en: 'Scientific term' },
  { id: 'why', ar: 'علل', en: 'Explain why (علل)' },
  { id: 'compare', ar: 'قارن', en: 'Compare (قارن)' },
  { id: 'discuss', ar: 'تكلم عن', en: 'Discuss (تكلم عن)' },
  { id: 'mix', ar: 'امتحان شامل', en: 'Full exam (mixed)' },
];

export function normalizeQuestions(raw: unknown): Q[] {
  const arr = Array.isArray(raw) ? raw : (raw as { questions?: unknown[] })?.questions;
  if (!Array.isArray(arr)) throw new Error('BAD_JSON');
  const out: Q[] = [];
  for (const x of arr as Record<string, unknown>[]) {
    const type = (['mcq', 'tf', 'term', 'why', 'compare', 'discuss'].includes(String(x.type)) ? x.type : 'term') as Q['type'];
    const q = String(x.q ?? x.question ?? '').trim();
    if (!q) continue;
    if (type === 'mcq') {
      const options = Array.isArray(x.options) ? (x.options as unknown[]).map(String) : [];
      let ans = Number(x.answer);
      if (!Number.isInteger(ans) || ans < 0 || ans >= options.length) {
        const idx = options.findIndex((o) => o.trim() === String(x.answer).trim());
        ans = idx;
      }
      if (options.length < 2 || ans < 0) continue;
      out.push({ type, q, options, answer: ans, explanation: String(x.explanation ?? '') });
    } else if (type === 'tf') {
      const a = x.answer === true || String(x.answer).toLowerCase() === 'true' || String(x.answer) === 'صح';
      out.push({ type, q, answer: a, explanation: String(x.explanation ?? '') });
    } else {
      const kp = Array.isArray(x.keyPoints) ? (x.keyPoints as unknown[]).map((k) => String(k).trim()).filter(Boolean) : [];
      out.push({ type, q, answer: String(x.answer ?? ''), explanation: String(x.explanation ?? ''), ...(kp.length ? { keyPoints: kp } : {}) });
    }
  }
  if (!out.length) throw new Error('BAD_JSON');
  return out;
}

export const QuizTool: React.FC<Props> = ({ apiKey, model, lang }) => {
  const ar = lang === 'ar';
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState('mcq');
  const [count, setCount] = useState(10);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [qs, setQs] = useState<Q[] | null>(null);
  const [picked, setPicked] = useState<Record<number, number | boolean | 'shown'>>({});
  const [selfMark, setSelfMark] = useState<Record<number, boolean>>({});
  const [typed, setTyped] = useState<Record<number, string>>({});
  const [kp, setKp] = useState<Record<number, Record<number, boolean>>>({});

  const generate = async () => {
    setErr('');
    if (!text.trim() && !file) { setErr(ar ? 'الصق نص المحاضرة أو ارفع ملف.' : 'Paste text or upload a file.'); return; }
    setBusy(true); setQs(null); setPicked({}); setSelfMark({}); setTyped({}); setKp({});
    try {
      const parts: Part[] = [];
      if (file) parts.push(await fileToPart(file, false));
      if (text.trim()) parts.push({ text: `نص المحاضرة:\n${text.trim()}` });
      const typeRule =
        type === 'mix'
          ? 'اجعل الامتحان شاملاً ومتنوعاً: يضم أسئلة من الأنواع mcq و tf و term و why و compare و discuss بنسب متوازنة.'
          : `جميع الأسئلة من النوع "${type}" فقط.`;
      parts.push({
        text: `أنت مُعدّ امتحانات لكلية العلوم. اعتمد فقط على محتوى المحاضرة أعلاه ولا تضف معلومات من خارجه.
أنشئ ${count} سؤالاً باللغة العربية (مع إبقاء المصطلحات العلمية بالإنجليزية بين قوسين). ${typeRule}
أرجع JSON فقط على شكل مصفوفة، كل عنصر:
{"type":"mcq|tf|term|why|compare|discuss","q":"نص السؤال","options":["..","..","..",".."] (لـ mcq فقط, 4 اختيارات),"answer": (mcq: رقم الاختيار الصحيح يبدأ من 0 | tf: true أو false | term/why/compare/discuss: نص الإجابة النموذجية),"keyPoints":["نقطة أساسية 1","نقطة 2"] (لأنواع why و compare و discuss فقط: 2 إلى 6 نقاط تصحيح قصيرة ومستقلة تتوزع عليها الدرجة),"explanation":"شرح قصير للإجابة"}
نوع term: السؤال يطلب المصطلح العلمي لتعريف معطى. نوع why: سؤال علّل مع إجابة مختصرة. نوع compare: سؤال قارن بين شيئين أو أكثر، والإجابة النموذجية تقارن نقطة مقابل نقطة. نوع discuss: سؤال تكلم عن موضوع من المحاضرة والإجابة النموذجية فقرة مرتبة. في term اجعل الإجابة المصطلح فقط (كلمة أو مصطلح قصير، يفضل بالإنجليزية).`,
      });
      const raw = await geminiGenerate({ apiKey, model, parts, json: true, temperature: 0.4 });
      setQs(normalizeQuestions(parseJson(raw)));
    } catch (e) { setErr(friendlyError(e, ar)); }
    finally { setBusy(false); }
  };

  const termRight = (q: Q, i: number) => picked[i] === 'shown' && termMatches(typed[i] || '', String(q.answer));
  const openFrac = (q: Q, i: number) => {
    if (picked[i] !== 'shown') return 0;
    if (q.keyPoints?.length) return q.keyPoints.filter((_, k) => kp[i]?.[k]).length / q.keyPoints.length;
    return selfMark[i] ? 1 : 0;
  };
  const score = () => {
    if (!qs) return { right: 0, total: 0 };
    let right = 0;
    qs.forEach((q, i) => {
      if (q.type === 'mcq' || q.type === 'tf') { if (picked[i] !== undefined && picked[i] === q.answer) right++; }
      else if (q.type === 'term') { if (termRight(q, i) || selfMark[i]) right++; }
      else right += openFrac(q, i);
    });
    return { right: Math.round(right * 10) / 10, total: qs.length };
  };
  const answered = qs ? qs.filter((q, i) => (q.type === 'mcq' || q.type === 'tf' ? picked[i] !== undefined : picked[i] === 'shown')).length : 0;

  const answerText = (q: Q) =>
    q.type === 'mcq' ? `${'ABCD'[q.answer as number] ?? ''}) ${q.options?.[q.answer as number] ?? ''}` : q.type === 'tf' ? (q.answer ? (ar ? 'صح' : 'True') : ar ? 'خطأ' : 'False') : String(q.answer);
  const plain = () => (qs || []).map((q, i) => `${i + 1}. ${q.q}${q.options ? '\n' + q.options.map((o, k) => `   ${'ABCD'[k]}) ${o}`).join('\n') : ''}\n   ${ar ? 'الإجابة' : 'Answer'}: ${answerText(q)}${q.explanation ? `\n   ${q.explanation}` : ''}`).join('\n\n');

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'مُولّد الأسئلة والامتحانات' : 'Question & Exam Generator'} sub={ar ? 'ارفع المحاضرة أو الصق نصها، واختار نوع الأسئلة، وحلّ الاختبار أونلاين.' : 'Upload or paste the lecture, pick a question type, and take the quiz online.'} />
      <div className={cardCls + ' no-print'}>
        <FileOrText ar={ar} text={text} onText={setText} file={file} onFile={setFile} label={ar ? 'المحاضرة' : 'Lecture'} />
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'نوع الأسئلة' : 'Question type'}</label>
            <select className={inputCls} value={type} onChange={(e) => setType(e.target.value)}>
              {TYPES.map((t) => <option key={t.id} value={t.id}>{ar ? t.ar : t.en}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'عدد الأسئلة' : 'Number of questions'}</label>
            <input type="number" min={3} max={40} className={inputCls} value={count} onChange={(e) => setCount(Math.max(3, Math.min(40, Number(e.target.value) || 10)))} />
          </div>
        </div>
        <button type="button" className={btnPrimary + ' w-full'} onClick={generate} disabled={busy}>{ar ? 'ولّد الاختبار' : 'Generate quiz'}</button>
        {busy && <Busy ar={ar} />}
        {err && <ErrorBox msg={err} />}
      </div>

      {qs && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                {ar ? `النتيجة: ${score().right} من ${score().total}` : `Score: ${score().right} / ${score().total}`}
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 ms-2">{ar ? `(جاوبت ${answered})` : `(${answered} answered)`}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                <button type="button" className={btnGhost} onClick={() => { setPicked({}); setSelfMark({}); setTyped({}); setKp({}); }}><RotateCcw className="w-3.5 h-3.5" />{ar ? 'ابدأ من جديد' : 'Restart'}</button>
                <CopyButton ar={ar} getText={plain} />
                <PdfButton ar={ar} onClick={() => printWithTitle(ar ? 'اختبار - كلية العلوم' : 'Quiz - Faculty of Science')} />
              </div>
            </div>
            {qs.map((q, i) => {
              const done = q.type === 'mcq' || q.type === 'tf' ? picked[i] !== undefined : picked[i] === 'shown';
              return (
                <div key={i} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 space-y-2.5" data-testid="question">
                  <div className="text-sm font-bold text-slate-900 dark:text-white"><span className="text-cyan-600 dark:text-cyan-300">{i + 1}.</span> {q.q}</div>
                  {q.type === 'mcq' && (
                    <div className="grid gap-2">
                      {q.options!.map((o, k) => {
                        const chosen = picked[i] === k; const correct = q.answer === k;
                        const cls = !done ? 'border-slate-300 dark:border-slate-700 hover:border-cyan-400' : correct ? 'border-emerald-500 bg-emerald-500/15' : chosen ? 'border-rose-500 bg-rose-500/15' : 'border-slate-300 dark:border-slate-700 opacity-70';
                        return (
                          <button key={k} type="button" disabled={done} onClick={() => setPicked((p) => ({ ...p, [i]: k }))} className={`text-start text-xs sm:text-sm px-3 py-2 rounded-xl border-2 cursor-pointer text-slate-900 dark:text-white ${cls}`}>
                            <span className="font-extrabold me-2">{'ABCD'[k]}</span>{o}
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {q.type === 'tf' && (
                    <div className="flex gap-2">
                      {[true, false].map((v) => {
                        const chosen = picked[i] === v; const correct = q.answer === v;
                        const cls = !done ? 'border-slate-300 dark:border-slate-700 hover:border-cyan-400' : correct ? 'border-emerald-500 bg-emerald-500/15' : chosen ? 'border-rose-500 bg-rose-500/15' : 'border-slate-300 dark:border-slate-700 opacity-70';
                        return <button key={String(v)} type="button" disabled={done} onClick={() => setPicked((p) => ({ ...p, [i]: v }))} className={`flex-1 text-sm font-bold px-3 py-2 rounded-xl border-2 cursor-pointer text-slate-900 dark:text-white ${cls}`}>{v ? (ar ? 'صح' : 'True') : ar ? 'خطأ' : 'False'}</button>;
                      })}
                    </div>
                  )}
                  {(q.type === 'term' || OPEN.includes(q.type)) && !done && (
                    <div className="space-y-2">
                      {q.type === 'term'
                        ? <input className={inputCls} value={typed[i] || ''} onChange={(e) => setTyped((t) => ({ ...t, [i]: e.target.value }))} placeholder={ar ? 'اكتب المصطلح' : 'Type the term'} data-testid="term-input" />
                        : <textarea className={inputCls} rows={3} value={typed[i] || ''} onChange={(e) => setTyped((t) => ({ ...t, [i]: e.target.value }))} placeholder={ar ? 'اكتب إجابتك (اختياري) ثم قارنها بالإجابة النموذجية' : 'Write your answer (optional), then compare with the model answer'} />}
                      <button type="button" className={btnGhost} onClick={() => setPicked((p) => ({ ...p, [i]: 'shown' }))} data-testid="show-answer">{q.type === 'term' ? (ar ? 'صحّح' : 'Check') : ar ? 'اظهر الإجابة النموذجية' : 'Show model answer'}</button>
                    </div>
                  )}
                  {done && (
                    <div className="text-xs space-y-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 p-3 text-slate-800 dark:text-slate-100">
                      {(q.type === 'mcq' || q.type === 'tf') && (
                        picked[i] === q.answer
                          ? <div className="flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-300"><CheckCircle2 className="w-4 h-4" />{ar ? 'إجابة صحيحة' : 'Correct'}</div>
                          : <div className="flex items-center gap-1.5 font-extrabold text-rose-600 dark:text-rose-300"><XCircle className="w-4 h-4" />{ar ? 'إجابة خاطئة' : 'Wrong'}</div>
                      )}
                      <div><span className="font-extrabold">{ar ? 'الإجابة: ' : 'Answer: '}</span>{answerText(q)}</div>
                      {q.explanation && <div><span className="font-extrabold">{ar ? 'الشرح: ' : 'Explanation: '}</span>{q.explanation}</div>}
                      {q.type === 'term' && typed[i] && <div className="opacity-80"><span className="font-extrabold">{ar ? 'إجابتك: ' : 'Yours: '}</span>{typed[i]}</div>}
                      {q.type === 'term' && (
                        termRight(q, i)
                          ? <div className="flex items-center gap-1.5 font-extrabold text-emerald-600 dark:text-emerald-300"><CheckCircle2 className="w-4 h-4" />{ar ? 'إجابة صحيحة' : 'Correct'}</div>
                          : <>
                              <div className="flex items-center gap-1.5 font-extrabold text-rose-600 dark:text-rose-300"><XCircle className="w-4 h-4" />{ar ? 'مش مطابقة للإجابة' : 'Does not match'}</div>
                              <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={!!selfMark[i]} onChange={(e) => setSelfMark((s) => ({ ...s, [i]: e.target.checked }))} />{ar ? 'إجابتي صح (بصياغة تانية)' : 'Mine is right (different wording)'}</label>
                            </>
                      )}
                      {OPEN.includes(q.type) && (
                        q.keyPoints?.length
                          ? <div className="space-y-1">
                              <div className="font-extrabold">{ar ? 'علّم على النقاط اللي ذكرتها:' : 'Tick the points you covered:'}</div>
                              {q.keyPoints.map((k, n) => (
                                <label key={n} className="flex items-start gap-2 cursor-pointer"><input type="checkbox" className="mt-0.5" checked={!!kp[i]?.[n]} onChange={(e) => setKp((s) => ({ ...s, [i]: { ...(s[i] || {}), [n]: e.target.checked } }))} />{k}</label>
                              ))}
                              <div className="font-bold text-cyan-700 dark:text-cyan-300">{ar ? 'درجتك: ' : 'Your mark: '}{Math.round(openFrac(q, i) * 100)}%</div>
                            </div>
                          : <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={!!selfMark[i]} onChange={(e) => setSelfMark((s) => ({ ...s, [i]: e.target.checked }))} />{ar ? 'جاوبت صح' : 'I got it right'}</label>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'اختبار - كلية العلوم' : 'Quiz - Faculty of Science'}</h1>
            <ol>
              {qs.map((q, i) => (
                <li key={i}>
                  <p><strong>{q.q}</strong></p>
                  {q.options && <ul>{q.options.map((o, k) => <li key={k}>{'ABCD'[k]}) {o}</li>)}</ul>}
                  <p>{ar ? 'الإجابة: ' : 'Answer: '}{answerText(q)}</p>
                  {q.keyPoints && <ul>{q.keyPoints.map((k, n) => <li key={n}>{k}</li>)}</ul>}
                  {q.explanation && <p>{q.explanation}</p>}
                </li>
              ))}
            </ol>
          </div>
        </>
      )}
    </div>
  );
};
