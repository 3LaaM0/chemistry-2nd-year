'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { printWithTitle } from '@/lib/toolsAi';
import { PdfButton, CopyButton, ErrorBox, ToolTitle, cardCls, inputCls, btnPrimary, btnGhost } from './common';
import { buildPlan, Plan, SubjectIn } from '@/lib/planner';

interface Props { lang: Language }
const KEY = 'sci_planner_v1';

export const PlannerTool: React.FC<Props> = ({ lang }) => {
  const ar = lang === 'ar';
  const today = new Date().toISOString().slice(0, 10);
  const [subjects, setSubjects] = useState<SubjectIn[]>([{ name: '', lectures: 10 }]);
  const [examDate, setExamDate] = useState('');
  const [hours, setHours] = useState(4);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [err, setErr] = useState('');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const s = JSON.parse(raw); setSubjects(s.subjects); setExamDate(s.examDate); setHours(s.hours); setPlan(s.plan); setDone(s.done || {}); }
    } catch { /* ignore */ }
  }, []);
  const save = (next: { plan: Plan | null; done: Record<string, boolean>; subjects?: SubjectIn[]; examDate?: string; hours?: number }) => {
    try { localStorage.setItem(KEY, JSON.stringify({ subjects, examDate, hours, ...next })); } catch { /* ignore */ }
  };

  const generate = () => {
    setErr('');
    const clean = subjects.filter((s) => s.name.trim() && s.lectures > 0).map((s) => ({ name: s.name.trim(), lectures: Math.floor(s.lectures) }));
    if (!clean.length) { setErr(ar ? 'اكتب اسم مادة واحدة على الأقل وعدد محاضراتها.' : 'Enter at least one subject with its lectures.'); return; }
    if (!examDate) { setErr(ar ? 'اختار تاريخ بداية الامتحانات.' : 'Pick the exam start date.'); return; }
    const p = buildPlan(clean, today, examDate, hours, ar ? 'محاضرة' : 'Lecture', ar ? 'مراجعة' : 'Review');
    if (!p) { setErr(ar ? 'تاريخ الامتحانات لازم يكون بعد النهاردة.' : 'Exam date must be after today.'); return; }
    setPlan(p); setDone({}); save({ plan: p, done: {} });
  };
  const toggle = (id: string) => { const n = { ...done, [id]: !done[id] }; setDone(n); save({ plan, done: n }); };
  const upd = (i: number, patch: Partial<SubjectIn>) => setSubjects((s) => s.map((x, k) => (k === i ? { ...x, ...patch } : x)));
  const total = plan ? plan.days.reduce((a, d) => a + d.tasks.length, 0) : 0;
  const doneCount = plan ? plan.days.reduce((a, d) => a + d.tasks.filter((t) => done[t.id]).length, 0) : 0;
  const fmt = (d: string) => new Date(d + 'T00:00:00').toLocaleDateString(ar ? 'ar-EG' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' });
  const plain = () => (plan?.days || []).map((d) => `${fmt(d.date)}\n${d.tasks.map((t) => ` - ${t.label}`).join('\n')}`).join('\n\n');

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'مُخطط جدول المذاكرة' : 'Study Schedule Planner'} sub={ar ? 'اكتب موادك وعدد المحاضرات المتبقية وتاريخ الامتحانات، وخد جدول يومي واقعي تتابعه بالتشيك.' : 'Enter your subjects, remaining lectures and exam date to get a realistic daily plan you can tick off.'} />
      <div className={cardCls + ' no-print'}>
        <div className="space-y-2">
          {subjects.map((s, i) => (
            <div key={i} className="grid grid-cols-[1fr_90px_36px] gap-2 items-center">
              <input className={inputCls} value={s.name} onChange={(e) => upd(i, { name: e.target.value })} placeholder={ar ? 'اسم المادة' : 'Subject name'} aria-label="subject" />
              <input type="number" min={1} max={200} className={inputCls} value={s.lectures} onChange={(e) => upd(i, { lectures: Number(e.target.value) })} aria-label="lectures" />
              <button type="button" aria-label="remove" className="w-9 h-9 rounded-xl border border-slate-300 dark:border-slate-700 flex items-center justify-center cursor-pointer" onClick={() => setSubjects((x) => (x.length > 1 ? x.filter((_, k) => k !== i) : x))}><Trash2 className="w-4 h-4 text-rose-500" /></button>
            </div>
          ))}
          <div className="text-[11px] text-slate-500 dark:text-slate-400">{ar ? 'الرقم بجانب كل مادة = عدد المحاضرات المتبقية.' : 'The number next to each subject = lectures left.'}</div>
          <button type="button" className={btnGhost} onClick={() => setSubjects((s) => [...s, { name: '', lectures: 10 }])}><Plus className="w-3.5 h-3.5" />{ar ? 'أضف مادة' : 'Add subject'}</button>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'تاريخ بداية الامتحانات' : 'Exam start date'}</label>
            <input type="date" min={today} className={inputCls} value={examDate} onChange={(e) => setExamDate(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'ساعات المذاكرة المتاحة يومياً' : 'Study hours per day'}</label>
            <input type="number" min={1} max={16} className={inputCls} value={hours} onChange={(e) => setHours(Math.max(1, Math.min(16, Number(e.target.value) || 1)))} />
          </div>
        </div>
        <button type="button" className={btnPrimary + ' w-full'} onClick={generate}>{ar ? 'اعمل الجدول' : 'Build plan'}</button>
        {err && <ErrorBox msg={err} />}
      </div>

      {plan && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-1 min-w-[180px] flex-1">
                <div className="text-sm font-extrabold text-slate-900 dark:text-white" data-testid="progress">{ar ? `خلصت ${doneCount} من ${total}` : `Done ${doneCount} of ${total}`}</div>
                <div className="h-2 rounded-full bg-slate-300/60 dark:bg-slate-700 overflow-hidden"><div className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500 transition-all" style={{ width: `${total ? (doneCount / total) * 100 : 0}%` }} /></div>
              </div>
              <div className="flex gap-2"><CopyButton ar={ar} getText={plain} /><PdfButton ar={ar} onClick={() => printWithTitle(ar ? 'جدول المذاكرة - كلية العلوم' : 'Study plan')} /></div>
            </div>
            {plan.note && <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">{plan.note === 'tight' ? (ar ? 'الوقت ضيق: الجدول بيغطي كل المحاضرات بس بدون وقت مراجعة كافي. زود الساعات لو تقدر.' : 'Time is tight: the plan covers every lecture but with little review time. Add hours if you can.') : ''}</p>}
            <div className="grid gap-3">
              {plan.days.map((d) => (
                <div key={d.date} className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-900/50 space-y-2" data-testid="plan-day">
                  <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">{fmt(d.date)} {d.review && <span className="ms-2 px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-800 dark:text-violet-200">{ar ? 'مراجعة' : 'Review'}</span>}</div>
                  {d.tasks.map((t) => (
                    <label key={t.id} className="flex items-center gap-2.5 text-sm cursor-pointer text-slate-900 dark:text-slate-100">
                      <input type="checkbox" className="w-4 h-4 accent-cyan-500" checked={!!done[t.id]} onChange={() => toggle(t.id)} />
                      <span className={done[t.id] ? 'line-through opacity-60' : ''}>{t.label}</span>
                    </label>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'جدول المذاكرة' : 'Study plan'}</h1>
            {plan.days.map((d) => (<div key={d.date}><h2>{fmt(d.date)}</h2><ul>{d.tasks.map((t) => <li key={t.id}>{done[t.id] ? '☑' : '☐'} {t.label}</li>)}</ul></div>))}
          </div>
        </>
      )}
    </div>
  );
};
