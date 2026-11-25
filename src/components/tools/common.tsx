'use client';

import React, { useRef, useState } from 'react';
import { Upload, X, Copy, Check, Printer, Loader2 } from 'lucide-react';
import { copyText } from '@/lib/toolsAi';

export const cardCls = 'glass-card p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-cyan-500/25 space-y-4';
export const inputCls = 'w-full rounded-xl px-3 py-2.5 text-sm border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/70 text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30';
export const btnPrimary = 'px-5 py-2.5 rounded-xl text-sm font-extrabold text-white bg-gradient-to-r from-cyan-500 to-emerald-500 shadow-lg shadow-cyan-500/25 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2';
export const btnGhost = 'px-3.5 py-2 rounded-xl text-xs font-bold border border-cyan-500/30 bg-white/60 dark:bg-slate-900/60 text-slate-800 dark:text-slate-100 hover:border-cyan-400 cursor-pointer flex items-center gap-1.5';

export const FileOrText: React.FC<{
  ar: boolean;
  text: string;
  onText: (v: string) => void;
  file: File | null;
  onFile: (f: File | null) => void;
  accept?: string;
  label?: string;
  withText?: boolean;
}> = ({ ar, text, onText, file, onFile, accept = '.pdf,.txt,.md,application/pdf,text/plain', label, withText = true }) => {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      {label && <label className="block text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{label}</label>}
      {withText && (
        <textarea
          value={text}
          onChange={(e) => onText(e.target.value)}
          rows={5}
          placeholder={ar ? 'الصق نص المحاضرة هنا...' : 'Paste lecture text here...'}
          className={inputCls}
        />
      )}
      <div className="flex flex-wrap items-center gap-2">
        <input ref={ref} type="file" accept={accept} className="hidden" onChange={(e) => onFile(e.target.files?.[0] || null)} />
        <button type="button" className={btnGhost} onClick={() => ref.current?.click()}>
          <Upload className="w-3.5 h-3.5" />
          {ar ? (accept.includes('image') ? 'ارفع صورة' : 'ارفع ملف PDF') : accept.includes('image') ? 'Upload image' : 'Upload PDF'}
        </button>
        {file && (
          <span className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-900 dark:text-cyan-100 max-w-full">
            <span className="truncate max-w-[200px]">{file.name}</span>
            <button type="button" aria-label="remove" onClick={() => { onFile(null); if (ref.current) ref.current.value = ''; }} className="cursor-pointer"><X className="w-3 h-3" /></button>
          </span>
        )}
      </div>
    </div>
  );
};

export const CopyButton: React.FC<{ ar: boolean; getText: () => string }> = ({ ar, getText }) => {
  const [done, setDone] = useState(false);
  return (
    <button type="button" className={btnGhost} onClick={async () => { if (await copyText(getText())) { setDone(true); setTimeout(() => setDone(false), 1800); } }}>
      {done ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
      {done ? (ar ? 'تم النسخ' : 'Copied') : ar ? 'نسخ' : 'Copy'}
    </button>
  );
};

export const PdfButton: React.FC<{ ar: boolean; onClick: () => void }> = ({ ar, onClick }) => (
  <button type="button" className={btnGhost} onClick={onClick}>
    <Printer className="w-3.5 h-3.5" />
    {ar ? 'تصدير PDF' : 'Export PDF'}
  </button>
);

export const Busy: React.FC<{ ar: boolean; msg?: string }> = ({ ar, msg }) => (
  <div className="flex items-center gap-2 text-xs font-bold text-cyan-800 dark:text-cyan-200">
    <Loader2 className="w-4 h-4 animate-spin" />
    {msg || (ar ? 'جاري التحضير بالذكاء الاصطناعي...' : 'Working with AI...')}
  </div>
);

export const ErrorBox: React.FC<{ msg: string }> = ({ msg }) => (
  <div role="alert" className="text-xs font-bold text-rose-600 dark:text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl p-3">{msg}</div>
);

export const ToolTitle: React.FC<{ title: string; sub: string }> = ({ title, sub }) => (
  <div className="space-y-1 no-print">
    <h2 className="hero-gradient text-2xl sm:text-3xl font-black leading-tight pb-1">{title}</h2>
    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">{sub}</p>
  </div>
);
