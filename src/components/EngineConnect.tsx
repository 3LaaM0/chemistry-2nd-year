'use client';

import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  Play, 
  Lock, 
  Target, 
  Gauge, 
  Shield, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from 'lucide-react';
import { Language, translations } from '@/lib/i18n';
import { ChemistryHeroBanner, CartoonFlaskLogo } from '@/components/ChemistryArt';

interface EngineConnectProps {
  onConnect: (apiKey: string) => void;
  onOpenVideoGuide: () => void;
  lang: Language;
}

export const EngineConnect: React.FC<EngineConnectProps> = ({ 
  onConnect, 
  onOpenVideoGuide,
  lang 
}) => {
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const t = translations[lang];
  const isRtl = lang === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setError(lang === 'ar' ? 'يرجى لصق مفتاح API أولاً للمتابعة.' : 'Please paste your API key first.');
      return;
    }
    if (trimmed.length < 10) {
      setError(lang === 'ar' ? 'يرجى إدخال مفتاح API صحيح.' : 'Please enter a valid API key.');
      return;
    }
    setError(null);
    onConnect(trimmed);
  };

  const isKeyValid = apiKey.trim().length >= 10;

  return (
    <div className="w-full max-w-2xl mx-auto px-1 sm:px-4 py-4 sm:py-6 space-y-5 sm:space-y-6">
      {/* Cartoon Chemistry Hero Banner */}
      <ChemistryHeroBanner lang={lang} />

      {/* Main Card: Connect Engine */}
      <div className="glass-card p-4 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] shadow-lg dark:shadow-2xl space-y-5 transition-colors duration-300">
        <div className="flex flex-col items-center text-center space-y-2.5">
          <CartoonFlaskLogo className="w-12 h-12" />
          <h3 className="hero-gradient text-2xl sm:text-4xl font-black leading-tight tracking-tight pb-1">
            {t.engineConnectTitle}
          </h3>
          <p className="text-[11px] sm:text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
            {t.engineConnectDesc}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-xs sm:text-sm font-bold text-cyan-700 dark:text-cyan-300">
              {t.apiKeyLabel}
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => {
                  setApiKey(e.target.value);
                  if (error) setError(null);
                }}
                placeholder={t.apiKeyPlaceholder}
                dir="ltr"
                className="w-full bg-slate-50 dark:bg-[#101314] text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl sm:rounded-2xl px-3.5 py-3 sm:py-3.5 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30 transition-all pl-11"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500 p-1 cursor-pointer"
                title={showKey ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {error && (
              <div className="flex items-center gap-1.5 text-xs text-rose-500 pt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          <a
            href="https://aistudio.google.com/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-2.5 sm:py-3 px-4 rounded-xl sm:rounded-2xl border border-cyan-400/35 bg-cyan-50 dark:bg-cyan-500/10 hover:bg-cyan-100 dark:hover:bg-cyan-500/20 text-xs sm:text-sm font-bold text-cyan-800 dark:text-cyan-300 transition-all cursor-pointer"
          >
            <span>{t.openKeyPage}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <div
            onClick={onOpenVideoGuide}
            className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl border border-violet-400/30 bg-violet-50/70 dark:bg-violet-500/10 hover:border-violet-400 cursor-pointer transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center shrink-0 group-hover:scale-105 transition-all shadow-md shadow-violet-500/25">
                <Play className="w-4 h-4 text-white fill-white ml-0.5" />
              </div>
              <div className="space-y-0.5 min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                  {t.watchGuide}
                </h4>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                  {t.watchGuideSub}
                </p>
              </div>
            </div>
            {isRtl ? (
              <ChevronLeft className="w-4 h-4 text-violet-500 shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-violet-500 shrink-0" />
            )}
          </div>

          <div className="p-3.5 rounded-xl sm:rounded-2xl bg-slate-50 dark:bg-[#101314] border border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-[10px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed text-justify">
              {t.privacyNote}
            </p>
            <button
              type="button"
              onClick={onOpenVideoGuide}
              className="text-xs text-cyan-600 dark:text-cyan-400 hover:underline font-bold cursor-pointer"
            >
              {t.howItWorks}
            </button>
          </div>

          <button
            type="submit"
            className={`w-full py-3.5 sm:py-4 px-5 rounded-xl sm:rounded-2xl text-sm sm:text-base font-extrabold transition-all shadow-lg cursor-pointer ${
              isKeyValid
                ? 'bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 text-white shadow-cyan-500/30 hover:scale-[1.01]'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
            }`}
          >
            {t.activateBtn}
          </button>
        </form>
      </div>

      {/* Bottom 2x2 Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl border border-cyan-500/20 bg-white dark:bg-[#141819] space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2 text-cyan-500">
            <Lock className="w-4 h-4 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{t.privacyCardTitle}</h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{t.privacyCardDesc}</p>
        </div>

        <div className="p-4 rounded-2xl border border-emerald-500/20 bg-white dark:bg-[#141819] space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2 text-emerald-500">
            <Target className="w-4 h-4 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{t.qualityCardTitle}</h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{t.qualityCardDesc}</p>
        </div>

        <div className="p-4 rounded-2xl border border-violet-500/20 bg-white dark:bg-[#141819] space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2 text-violet-500">
            <Shield className="w-4 h-4 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{t.securityCardTitle}</h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{t.securityCardDesc}</p>
        </div>

        <div className="p-4 rounded-2xl border border-amber-500/20 bg-white dark:bg-[#141819] space-y-1.5 shadow-xs">
          <div className="flex items-center gap-2 text-amber-500">
            <Gauge className="w-4 h-4 shrink-0" />
            <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{t.usageCardTitle}</h4>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">{t.usageCardDesc}</p>
        </div>
      </div>
    </div>
  );
};
