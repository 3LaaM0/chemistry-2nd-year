'use client';

import React, { useState } from 'react';
import { FileAudio, ListChecks, BookA, Microscope, Layers, CalendarDays, Presentation, FileImage, Film, ChevronLeft, ChevronRight } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { TOOLS, ToolDef } from '@/lib/tools';

interface Props {
  lang: Language;
  onOpen: (toolId: string) => void;
}

const ICONS: Record<string, React.ElementType> = { audio: FileAudio, quiz: ListChecks, book: BookA, microscope: Microscope, cards: Layers, calendar: CalendarDays, ppt: Presentation, pdf: FileImage, video: Film };

export const ToolsHome: React.FC<Props> = ({ lang, onOpen }) => {
  const ar = lang === 'ar';
  const [filter, setFilter] = useState<'all' | 'ai' | 'util'>('all');
  const Arrow = ar ? ChevronLeft : ChevronRight;
  const PHOTO: Record<string, [string, string]> = {
    lecture: ['t2', 'center 30%'], quiz: ['t3', 'center 60%'], glossary: ['t1', 'center 50%'], lab: ['t4', 'center 70%'], flashcards: ['t3', 'center 20%'], planner: ['t2', 'center 80%'],
    pdf2ppt: ['t1', 'center 20%'], img2pdf: ['t4', 'center 30%'], img2ppt: ['t3', 'center 80%'], vidcompress: ['t2', 'center 55%'],
  };
  const card = (tool: ToolDef) => {
    const Icon = ICONS[tool.icon] || FileAudio;
    const [img, pos] = PHOTO[tool.id] || ['t1', 'center'];
    return (
      <button
        key={tool.id}
        type="button"
        data-testid={`tool-${tool.id}`}
        onClick={() => onOpen(tool.id)}
        className="glass-card text-start rounded-xl border overflow-hidden hover:border-teal-500 transition-colors cursor-pointer group flex flex-col"
      >
        <span className="relative block h-32 sm:h-36 w-full" style={{ backgroundImage: `url('/${img}.jpg')`, backgroundSize: 'cover', backgroundPosition: pos }}>
          <span className="absolute inset-0 bg-black/25" />
          <span className="absolute bottom-2.5 start-2.5 w-9 h-9 rounded-lg bg-white/95 dark:bg-black/70 flex items-center justify-center">
            <Icon className="w-[18px] h-[18px] text-teal-700 dark:text-teal-300" />
          </span>
        </span>
        <span className="block p-3.5 space-y-1">
          <span className="flex items-center justify-between gap-2">
            <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{ar ? tool.ar : tool.en}</span>
            <Arrow className="w-4 h-4 text-teal-600 shrink-0 group-hover:translate-x-0.5 transition-transform" />
          </span>
          <span className="block text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{ar ? tool.descAr : tool.descEn}</span>
        </span>
      </button>
    );
  };
  const pill = (id: 'all' | 'ai' | 'util', label: string) => (
    <button key={id} type="button" onClick={() => setFilter(id)} className={`px-4 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${filter === id ? 'bg-teal-700 border-teal-700 text-white' : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-teal-500'}`}>{label}</button>
  );
  const main = TOOLS.filter((t) => t.section === 'main' && (filter === 'all' || (filter === 'ai' && t.needsKey) || (filter === 'util' && !t.needsKey)));
  const util = TOOLS.filter((t) => t.section === 'utility' && (filter === 'all' || filter === 'util'));
  return (
    <div className="max-w-6xl mx-auto py-2 space-y-5">
      <div className="relative overflow-hidden rounded-xl h-52 sm:h-72 flex items-end" style={{ backgroundImage: "linear-gradient(180deg, rgba(8,30,30,.15) 0%, rgba(8,30,30,.78) 100%), url('/hero-lab.jpg')", backgroundSize: 'cover', backgroundPosition: 'center 35%' }}>
        <div className="p-5 sm:p-8 space-y-1 text-white">
          <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight">{ar ? 'أدوات كلية العلوم' : 'Faculty of Science Tools'}</h2>
          <p className="text-xs sm:text-sm text-white/85">{ar ? 'اختار الأداة اللي محتاجها وابدأ.' : 'Pick a tool to get started.'}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">{pill('all', ar ? 'الكل' : 'All')}{pill('ai', ar ? 'بالذكاء الاصطناعي' : 'AI tools')}{pill('util', ar ? 'بدون مفتاح' : 'No key needed')}</div>
      {main.length > 0 && <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{main.map((t) => card(t))}</div>}
      {util.length > 0 && (
        <div className="space-y-3 pt-2">
          <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">{ar ? 'أدوات مساعدة' : 'Utility tools'}</h3>
          <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400">{ar ? 'بتشتغل كلها على جهازك ومش بتحتاج مفتاح ولا بترفع ملفاتك لأي مكان.' : 'All run on your device: no key needed and your files are never uploaded.'}</p>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">{util.map((t) => card(t))}</div>
        </div>
      )}
    </div>
  );
};
