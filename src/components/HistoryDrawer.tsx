'use client';

import React, { useState } from 'react';
import { 
  X, 
  Search, 
  Trash2, 
  Calendar, 
  FileText, 
  ChevronLeft,
  ChevronRight,
  FlaskConical
} from 'lucide-react';
import { LectureSummary } from '@/types';
import { Language, translations } from '@/lib/i18n';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  history: LectureSummary[];
  onSelectSummary: (summary: LectureSummary) => void;
  onDeleteSummary: (id: string) => void;
  lang: Language;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  history,
  onSelectSummary,
  onDeleteSummary,
  lang,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const t = translations[lang];
  const isRtl = lang === 'ar';

  if (!isOpen) return null;

  const filteredHistory = history.filter((item) => {
    const q = searchTerm.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.fileName.toLowerCase().includes(q) ||
      (item.notes && item.notes.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/65 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-full sm:max-w-md h-full bg-white dark:bg-[#141819] border-l border-cyan-500/25 flex flex-col shadow-2xl text-slate-900 dark:text-white transition-colors duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-sky-50/70 dark:bg-[#0b0d0e]">
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <h3 className="text-sm sm:text-base font-extrabold">{t.historyTitle}</h3>
            <FlaskConical className="w-4 h-4 text-cyan-500" />
          </div>
        </div>

        <div className="p-3.5 sm:p-4 border-b border-slate-200 dark:border-slate-800">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.searchHistoryPlaceholder}
              className="w-full bg-slate-50 dark:bg-[#101314] text-xs text-slate-900 dark:text-white placeholder-slate-400 rounded-xl sm:rounded-2xl pr-9 pl-4 py-2.5 sm:py-3 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-400"
            />
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredHistory.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <FileText className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs text-slate-500 dark:text-slate-400">{t.noHistory}</p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500">{t.noHistorySub}</p>
            </div>
          ) : (
            filteredHistory.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-[#101314] border border-slate-200 dark:border-slate-800 hover:border-cyan-400/60 transition-all space-y-2 group cursor-pointer shadow-xs"
                onClick={() => {
                  onSelectSummary(item);
                  onClose();
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-cyan-500 shrink-0" />
                    <h4 className="text-xs font-bold line-clamp-1 group-hover:text-cyan-600 dark:group-hover:text-cyan-300 transition-colors">
                      {item.title}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm('هل أنت متأكد من رغبتك في حذف هذه المحاضرة؟')) {
                        onDeleteSummary(item.id);
                      }
                    }}
                    className="text-slate-400 hover:text-rose-500 p-1 rounded-lg transition-colors cursor-pointer"
                    title="حذف المحاضرة"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{item.date}</span>
                  </span>
                  <span className="flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-bold">
                    <span>{t.openDoc}</span>
                    {isRtl ? (
                      <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                    ) : (
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                    )}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
