'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { TOOLS, ToolDef } from '@/lib/tools';
import { CardArt } from '@/components/CardArt';
import { MoleculeHero } from '@/components/MoleculeHero';

interface Props {
  lang: Language;
  onOpen: (toolId: string) => void;
}


export const ToolsHome: React.FC<Props> = ({ lang, onOpen }) => {
  const ar = lang === 'ar';
  const [dark, setDark] = useState(false);
  React.useEffect(() => { const f = () => setDark(document.documentElement.classList.contains('dark')); f(); const o = new MutationObserver(f); o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] }); return () => o.disconnect(); }, []);
  const Arrow = ar ? ChevronLeft : ChevronRight;
  const COL: Record<string, string> = { lecture: '#0f766e', quiz: '#d97706', glossary: '#4f46e5', lab: '#15803d', flashcards: '#e11d48', bilingual: '#0e7490', planner: '#0369a1', pdf2ppt: '#ea580c', img2pdf: '#7c3aed', img2ppt: '#be185d', pdfmerge: '#0f766e', pdfsplit: '#b45309', pdf2img: '#1d4ed8', compress: '#475569' };
  const card = (tool: ToolDef) => {
    return (
      <button
        key={tool.id}
        type="button"
        data-testid={`tool-${tool.id}`}
        onClick={() => onOpen(tool.id)}
        className="glass-card text-start rounded-xl border overflow-hidden hover:border-teal-500 transition-colors cursor-pointer group flex flex-col"
      >
        <span className="relative block h-36 sm:h-40 w-full p-4 overflow-hidden" style={{ background: COL[tool.id] || '#0f766e', ['--c' as string]: COL[tool.id] || '#0f766e' }}>
          <CardArt id={tool.id} />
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
  const main = TOOLS.filter((t) => t.section === 'main');
  const util = TOOLS.filter((t) => t.section === 'utility');
  return (
    <div className="max-w-6xl mx-auto py-2 space-y-5">
      <div className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#141819] h-64 sm:h-72">
        <MoleculeHero dark={dark} hint={ar ? 'اسحب الذرات • اضغط على فراغ لإضافة ذرة • ضغطتين على ذرة لحذفها' : 'Drag atoms • tap empty space to add one • double-tap an atom to remove it'} />
        <div className="absolute top-0 start-0 p-5 sm:p-8 space-y-1 pointer-events-none max-w-[60%]">
          <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight text-slate-900 dark:text-white">{ar ? 'أدوات كلية العلوم' : 'Faculty of Science Tools'}</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{ar ? 'اختار الأداة اللي محتاجها وابدأ.' : 'Pick a tool to get started.'}</p>
        </div>
      </div>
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
