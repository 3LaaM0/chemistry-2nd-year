'use client';

import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, Check, BookOpen } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { DEPARTMENTS, YEAR_LABELS, Department, Track } from '@/lib/curriculum';

export interface Selection {
  deptId: string;
  year: number;
  trackId: string;
  course: string; // course name, or '' for "other / general"
}

export function describeSelection(sel: Selection, lang: Language): { text: string; context: string } | null {
  const dept = DEPARTMENTS.find((d) => d.id === sel.deptId);
  if (!dept) return null;
  const track = dept.years[sel.year]?.find((t) => t.id === sel.trackId);
  if (!track) return null;
  const y = YEAR_LABELS[sel.year];
  const parts = [lang === 'ar' ? dept.ar : dept.en, lang === 'ar' ? y.ar : y.en, track.ar];
  if (sel.course) parts.push(sel.course);
  const context = `المقرر: كلية العلوم، قسم ${dept.ar}، ${y.ar}، ${track.ar}${sel.course ? `، مادة ${sel.course}` : ''}.${sel.course ? '' : ' (المادة غير محددة، استنتجها من المحاضرة)'}`;
  return { text: parts.join(' • '), context };
}

interface Props {
  lang: Language;
  initial?: Selection | null;
  onDone: (sel: Selection) => void;
  onCancel: () => void;
}

const optionCls =
  'p-3.5 rounded-2xl text-start border-2 border-slate-200 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 hover:border-cyan-400 hover:-translate-y-0.5 transition-all cursor-pointer text-sm font-bold text-slate-900 dark:text-white';

export const SelectionWizard: React.FC<Props> = ({ lang, onDone, onCancel }) => {
  const ar = lang === 'ar';
  const [dept, setDept] = useState<Department | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const [track, setTrack] = useState<Track | null>(null);

  const BackIcon = ar ? ArrowRight : ArrowLeft;

  const pickYear = (d: Department, y: number) => {
    setYear(y);
    const tracks = d.years[y] || [];
    setTrack(tracks.length === 1 ? tracks[0] : null);
  };

  const tracks = dept && year ? dept.years[year] || [] : [];
  const step = !dept ? 1 : !year ? 2 : !track ? 3 : 4;

  const back = () => {
    if (step === 1) return onCancel();
    if (step === 4) {
      if (tracks.length === 1) { setYear(null); setTrack(null); } else setTrack(null);
    } else if (step === 3) setYear(null);
    else if (step === 2) setDept(null);
  };

  const title = [ar ? 'اختار القسم' : 'Choose department', ar ? 'اختار الفرقة' : 'Choose year', ar ? 'اختار الشعبة' : 'Choose track', ar ? 'اختار المادة' : 'Choose course'][step - 1];

  const crumbs: string[] = [];
  if (dept) crumbs.push(ar ? dept.ar : dept.en);
  if (year) crumbs.push(ar ? YEAR_LABELS[year].ar : YEAR_LABELS[year].en);
  if (track && tracks.length > 1) crumbs.push(track.ar);

  return (
    <div className="max-w-3xl mx-auto py-3 space-y-4">
      <div className="glass-card p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-cyan-500/25 space-y-4">
        <div className="flex items-center gap-3">
          <button type="button" onClick={back} aria-label="Back" className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-200/70 dark:bg-slate-800 hover:bg-cyan-500/20 cursor-pointer shrink-0">
            <BackIcon className="w-4 h-4 text-slate-700 dark:text-slate-200" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-[11px] text-slate-500 dark:text-slate-400 font-bold">
              {ar ? `الخطوة ${step} من 4` : `Step ${step} of 4`}
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">{title}</h3>
          </div>
        </div>

        <div className="flex gap-1.5">
          {[1, 2, 3, 4].map((n) => (
            <span key={n} className={`h-1.5 flex-1 rounded-full ${n <= step ? 'bg-gradient-to-r from-cyan-500 to-emerald-500' : 'bg-slate-300/60 dark:bg-slate-700'}`} />
          ))}
        </div>

        {crumbs.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {crumbs.map((c, i) => (
              <span key={i} className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 text-cyan-800 dark:text-cyan-200 border border-cyan-500/30">{c}</span>
            ))}
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {DEPARTMENTS.map((d) => (
              <button key={d.id} type="button" className={optionCls} onClick={() => setDept(d)}>
                {ar ? d.ar : d.en}
                {ar && <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400" dir="ltr">{d.en}</span>}
              </button>
            ))}
          </div>
        )}

        {step === 2 && dept && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[1, 2, 3, 4].map((y) => (
              <button key={y} type="button" className={optionCls} onClick={() => pickYear(dept, y)}>
                {ar ? YEAR_LABELS[y].ar : YEAR_LABELS[y].en}
              </button>
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {tracks.map((t) => (
              <button key={t.id} type="button" className={optionCls} onClick={() => setTrack(t)}>{t.ar}</button>
            ))}
          </div>
        )}

        {step === 4 && track && dept && year && (
          <div className="space-y-4">
            {[1, 2].map((term) => {
              const list = track.courses.filter((c) => c.t === term);
              if (!list.length) return null;
              return (
                <div key={term} className="space-y-2">
                  <div className="text-xs font-extrabold text-cyan-700 dark:text-cyan-300">
                    {term === 1 ? (ar ? 'الفصل الدراسي الأول' : 'First term') : (ar ? 'الفصل الدراسي الثاني' : 'Second term')}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {list.map((c) => (
                      <button key={c.n + term} type="button" className={optionCls + ' flex items-center gap-2'} onClick={() => onDone({ deptId: dept.id, year, trackId: track.id, course: c.n })}>
                        <BookOpen className="w-4 h-4 text-cyan-500 shrink-0" />
                        <span className="min-w-0">{c.n}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <button type="button" className={optionCls + ' flex items-center gap-2 border-dashed w-full'} onClick={() => onDone({ deptId: dept.id, year, trackId: track.id, course: '' })}>
              <Check className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{ar ? 'مادة تانية / مش في القائمة' : 'Another course / not listed'}</span>
            </button>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
              {ar
                ? 'قائمة المواد منقولة من صفحة المقررات الرسمية لكلية العلوم بنين أسيوط (جامعة الأزهر). لو في مادة ناقصة اختار "مادة تانية".'
                : 'Course lists come from the official course page of the Faculty of Science (Boys), Al-Azhar University, Assiut. If yours is missing, pick "Another course".'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
