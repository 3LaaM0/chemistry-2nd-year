'use client';

import React from 'react';
import { X, ExternalLink, CheckCircle2, Sparkles } from 'lucide-react';
import { Language } from '@/lib/i18n';

interface VideoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
}

export const VideoGuideModal: React.FC<VideoGuideModalProps> = ({ isOpen, onClose, lang }) => {
  if (!isOpen) return null;
  const ar = lang === 'ar';
  const steps = ar
    ? [
        ['افتح صفحة المفاتيح', 'ادخل على aistudio.google.com/apikey بحساب جوجل.'],
        ['أنشئ مفتاح جديد', 'اضغط Create API key واختار المشروع الافتراضي.'],
        ['الصق المفتاح', 'انسخه والصقه في خانة الاتصال بالموقع. ما تشاركوش مع حد.'],
      ]
    : [
        ['Open the keys page', 'Go to aistudio.google.com/apikey and sign in with Google.'],
        ['Create a key', 'Click Create API key and keep the default project.'],
        ['Paste it', 'Copy it and paste it in the site connection field. Never share it.'],
      ];

  const tips = ar
    ? [
        'المفتاح بيبدأ غالباً بـ AIza أو AQ. انسخه كامل من غير مسافات في أوله أو آخره.',
        'ما تشاركش المفتاح مع حد. لو اتسرب امسحه من AI Studio واعمل واحد جديد.',
        'لو زرار Create API key مش شغال، ممكن حسابك (جامعة أو مدرسة) عليه قيود. جرّب حساب Gmail شخصي.',
        'الاستخدام المجاني ليه حدود. لو ظهرت رسالة حد الاستخدام استنى شوية وجرب تاني.',
        'الموقع بيحفظ المفتاح في متصفحك بس. تقدر تفصله في أي وقت من داخل الأداة.',
      ]
    : [
        'The key usually starts with AIza or AQ. Copy it whole, with no spaces at the start or end.',
        'Never share your key. If it leaks, delete it in AI Studio and create a new one.',
        'If Create API key is disabled, your account (school or work) may be restricted. Try a personal Gmail account.',
        'Free usage has limits. If you see a rate-limit message, wait a bit and try again.',
        'The site keeps the key in your browser only. You can disconnect it any time inside the tool.',
      ];
  const links = [
    { href: 'https://ai.google.dev/gemini-api/docs/api-key', label: ar ? 'الصفحة الرسمية من Google: Using Gemini API keys (إنجليزي)' : 'Official Google page: Using Gemini API keys' },
    { href: 'https://www.youtube.com/watch?v=8g3OXzM5UHQ', label: ar ? 'فيديو: How To Get Your Gemini API Key in Google AI Studio (إنجليزي)' : 'Video: How To Get Your Gemini API Key in Google AI Studio' },
    { href: 'https://www.youtube.com/watch?v=PX_cGeXbSfE', label: ar ? 'فيديو: How to Create API Key in Google AI Studio (إنجليزي)' : 'Video: How to Create API Key in Google AI Studio' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-cyan-600/20 dark:border-cyan-400/30 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 sm:py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950">
          <button
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-base font-bold text-slate-900 dark:text-slate-100">
              {ar ? 'دليل استخراج مفتاح Google AI Studio' : 'Google AI Studio Key Guide'}
            </span>
            <Sparkles className="w-4 h-4 text-cyan-500" />
          </div>
        </div>

        <div className="p-3.5 sm:p-6 space-y-4 sm:space-y-6 max-h-[85vh] overflow-y-auto">
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-slate-200 dark:border-slate-700">
            <video
              className="w-full h-full"
              controls
              playsInline
              preload="metadata"
              poster="/poster.jpg"
              src="/api-key-guide.mp4"
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500" />
            {ar ? 'شرح مصور بالخطوات (٥٧ ثانية بصوت وشرح). مجاني تماماً.' : 'Narrated steps (57 s, Arabic voice). Free to use.'}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {steps.map(([t, d], i) => (
              <div key={i} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-xs font-bold flex items-center justify-center">{i + 1}</span>
                  {i === 0 && <ExternalLink className="w-4 h-4 text-slate-400" />}
                </div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{t}</h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{ar ? 'معلومات مفيدة' : 'Useful tips'}</h4>
            <ul className="text-[12px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1.5 list-disc ps-5">
              {tips.map((x, i) => <li key={i}>{x}</li>)}
            </ul>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{ar ? 'روابط وفيديوهات إضافية (خارجية)' : 'More guides (external)'}</h4>
            <div className="grid gap-2">
              {links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-cyan-400 text-xs font-bold text-slate-800 dark:text-slate-100">
                  <span className="min-w-0">{l.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
