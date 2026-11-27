'use client';

import React from 'react';
import { BookOpen, Check } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { DEPARTMENTS, YEAR_LABELS } from '@/lib/curriculum';
import { Selection } from '@/components/SelectionWizard';

interface Props {
  lang: Language;
  selection: Selection | null;
  onChange: (sel: Selection | null) => void;
}

const OTHER = '__other__';

const selectCls =
  'w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#101314] text-xs sm:text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 cursor-pointer';

export const CourseStep: React.FC<Props> = ({ lang, selection, onChange }) => {
  const ar = lang === 'ar';
  const dept = DEPARTMENTS.find((d) => d.id === selection?.deptId) || null;
  const year = selection?.year || 0;
  const tracks = dept && year ? dept.years[year] || [] : [];
  const track = tracks.find((t) => t.id === selection?.trackId) || null;
  const done = !!(dept && year && track && selection);

  // partial picks are kept in the parent as a selection with empty fields, so the state lives in one place
  const base: Selection = selection || { deptId: '', year: 0, trackId: '', course: '\u0000' };
  const courseValue = !done ? '' : selection!.course === '' ? OTHER : selection!.course;

  const setDept = (id: string) => onChange({ deptId: id, year: 0, trackId: '', course: '\u0000' });
  const setYear = (y: number) => {
    const d = DEPARTMENTS.find((x) => x.id === base.deptId);
    const list = d && y ? d.years[y] || [] : [];
    onChange({ deptId: base.deptId, year: y, trackId: list.length === 1 ? list[0].id : '', course: '\u0000' });
  };
  const setTrack = (id: string) => onChange({ ...base, trackId: id, course: '\u0000' });
  const setCourse = (v: string) => onChange({ ...base, course: v === OTHER ? '' : v });

  const courseChosen = base.course !== '\u0000';
  const complete = done && courseChosen;

  return (
    <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] shadow-md dark:shadow-2xl space-y-3 sm:space-y-4 transition-colors duration-300" data-testid="course-step">
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-5 h-5 text-cyan-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 font-bold">{ar ? 'الخطوة 1' : 'Step 1'}</div>
            <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white">
              {ar ? 'اختار القسم والفرقة والمادة' : 'Choose department, year and course'}
            </h3>
          </div>
        </div>
        {complete && (
          <span className="flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-400/35 shrink-0">
            <Check className="w-3.5 h-3.5" />
            {ar ? 'تم الاختيار' : 'Selected'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <label className="space-y-1 block">
          <span className="text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">{ar ? 'القسم' : 'Department'}</span>
          <select data-testid="sel-dept" className={selectCls} value={base.deptId} onChange={(e) => setDept(e.target.value)}>
            <option value="">{ar ? '— اختار —' : '— choose —'}</option>
            {DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.id}>{ar ? d.ar : d.en}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1 block">
          <span className="text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">{ar ? 'الفرقة' : 'Year'}</span>
          <select data-testid="sel-year" className={selectCls} value={base.year || ''} disabled={!base.deptId} onChange={(e) => setYear(Number(e.target.value))}>
            <option value="">{ar ? '— اختار —' : '— choose —'}</option>
            {[1, 2, 3, 4].map((y) => (
              <option key={y} value={y}>{ar ? YEAR_LABELS[y].ar : YEAR_LABELS[y].en}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1 block">
          <span className="text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">{ar ? 'الشعبة' : 'Track'}</span>
          <select data-testid="sel-track" className={selectCls} value={base.trackId} disabled={!tracks.length} onChange={(e) => setTrack(e.target.value)}>
            <option value="">{ar ? '— اختار —' : '— choose —'}</option>
            {tracks.map((t) => (
              <option key={t.id} value={t.id}>{t.ar}</option>
            ))}
          </select>
        </label>

        <label className="space-y-1 block">
          <span className="text-[11px] font-extrabold text-cyan-700 dark:text-cyan-300">{ar ? 'المادة' : 'Course'}</span>
          <select data-testid="sel-course" className={selectCls} value={courseChosen ? courseValue || OTHER : ''} disabled={!track} onChange={(e) => setCourse(e.target.value)}>
            <option value="">{ar ? '— اختار —' : '— choose —'}</option>
            {track && [1, 2].map((term) => {
              const list = track.courses.filter((c) => c.t === term);
              if (!list.length) return null;
              return (
                <optgroup key={term} label={term === 1 ? (ar ? 'الفصل الدراسي الأول' : 'First term') : (ar ? 'الفصل الدراسي الثاني' : 'Second term')}>
                  {list.map((c) => (
                    <option key={c.n + term} value={c.n}>{c.n}</option>
                  ))}
                </optgroup>
              );
            })}
            {track && <option value={OTHER}>{ar ? 'مادة تانية / مش في القائمة' : 'Another course / not listed'}</option>}
          </select>
        </label>
      </div>

      {!complete && (
        <p className="text-[11px] sm:text-xs font-bold text-amber-700 dark:text-amber-300 leading-relaxed">
          {ar ? 'لازم تختار القسم والفرقة والشعبة والمادة الأول، وبعدها يتفتح رفع الملف.' : 'Pick department, year, track and course first. File upload unlocks after that.'}
        </p>
      )}
    </div>
  );
};
