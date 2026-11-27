'use client';

import React from 'react';
import { 
  FileText, 
  Download, 
  Send, 
  Moon, 
  Sun,
  Sparkles
} from 'lucide-react';
import { Language, translations } from '@/lib/i18n';
import { CartoonFlaskLogo } from '@/components/ChemistryArt';

interface HeaderProps {
  canExportPdf: boolean;
  onExportPdf: () => void;
  lang: Language;
  onToggleLang: (lang: Language) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  canExportPdf, 
  onExportPdf,
  lang,
  onToggleLang,
  theme,
  onToggleTheme,
}) => {
  const t = translations[lang];

  return (
    <header className="w-full border-b border-cyan-500/20 dark:border-cyan-400/20 bg-white/90 dark:bg-[#0b0d0e]/90 backdrop-blur-xl sticky top-0 z-50 no-print transition-colors duration-300 shadow-sm shadow-cyan-500/5">
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-[70px] flex items-center justify-between gap-2">
        {/* Cartoon Logo and Department Brand */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <CartoonFlaskLogo className="w-9 h-9 sm:w-11 sm:h-11" />
          <div className="flex flex-col min-w-0">
            <span className="text-sm sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2 font-sans tracking-tight truncate">
              <span dir="ltr" className="bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 bg-clip-text text-transparent">
                Science
              </span>
              <span
                className="hidden md:inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-cyan-500/15 to-violet-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-400/35 shrink-0"
                dir="ltr"
              >
                Faculty of Science
              </span>
            </span>
            <span className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400 truncate font-medium">
              <span dir="ltr">Faculty of Science</span>
              {lang === 'ar' ? ' • كلية العلوم' : ''}
            </span>
          </div>
        </div>

        {/* Action Controls: Telegram Link, Language Toggle, Day/Night Theme */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {canExportPdf && (
            <button onClick={onExportPdf} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 cursor-pointer">
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t.exportPdf}</span>
            </button>
          )}
          {/* Telegram Button */}
          <a
            href="https://t.me/data13lombio"
            target="_blank"
            rel="noopener noreferrer"
            title={t.telegram}
            className="flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold text-sky-700 dark:text-sky-300 border border-sky-400/35 bg-sky-50 dark:bg-sky-500/10 hover:bg-sky-100 dark:hover:bg-sky-500/20 transition-all shadow-xs cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 text-sky-500" />
                      </a>

          {/* Language Toggle Pill */}
          <div className="flex items-center bg-slate-100 dark:bg-[#141819] border border-cyan-500/25 rounded-full p-0.5 text-[11px] sm:text-xs font-bold">
            <button
              type="button"
              onClick={() => onToggleLang('ar')}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full transition-all cursor-pointer ${
                lang === 'ar'
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-bold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              عربي
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full transition-all cursor-pointer ${
                lang === 'en'
                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-bold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {/* Day/Night Switcher */}
          <div className="flex items-center bg-slate-100 dark:bg-[#141819] border border-cyan-500/25 rounded-full p-0.5 text-[11px] sm:text-xs font-bold shadow-xs">
            <button
              type="button"
              onClick={() => {
                if (theme !== 'light') onToggleTheme();
              }}
              className={`flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-full transition-all cursor-pointer ${
                theme === 'light'
                  ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white font-bold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="الوضع النهاري (Light)"
            >
              <Sun className={`w-3.5 h-3.5 ${theme === 'light' ? 'text-white' : 'text-amber-400'}`} />
              <span className="hidden sm:inline">نهاري</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (theme !== 'dark') onToggleTheme();
              }}
              className={`flex items-center gap-1 p-1.5 sm:px-2.5 sm:py-1 rounded-full transition-all cursor-pointer ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white font-bold shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="الوضع الليلي (Dark)"
            >
              <Moon className={`w-3.5 h-3.5 ${theme === 'dark' ? 'text-white' : 'text-violet-500'}`} />
              <span className="hidden sm:inline">ليلي</span>
            </button>
          </div>
        </div>
      </div>

    </header>
  );
};
