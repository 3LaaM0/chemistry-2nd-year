'use client';

import React, { useEffect, useState } from 'react';
import { Download, X, Share, PlusSquare } from 'lucide-react';
import { Language } from '@/lib/i18n';

interface BIPEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }

export const InstallApp: React.FC<{ lang: Language }> = ({ lang }) => {
  const ar = lang === 'ar';
  const [deferred, setDeferred] = useState<BIPEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [installed, setInstalled] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [steps, setSteps] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    const ua = navigator.userAgent;
    const isIos = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIos(isIos);
    setInstalled(standalone);
    try { const t = Number(localStorage.getItem('sci_install_hide') || 0); if (t && Date.now() - t < 7 * 864e5) setHidden(true); } catch { /* ignore */ }
    const onPrompt = (e: Event) => { e.preventDefault(); setDeferred(e as BIPEvent); };
    const onInstalled = () => { setInstalled(true); setDeferred(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    }
    return () => { window.removeEventListener('beforeinstallprompt', onPrompt); window.removeEventListener('appinstalled', onInstalled); };
  }, []);

  if (installed || hidden || (!deferred && !ios)) return null;

  const install = async () => {
    if (deferred) { await deferred.prompt(); const c = await deferred.userChoice; setDeferred(null); if (c.outcome === 'accepted') setInstalled(true); }
    else setSteps(true);
  };
  const hide = () => { setHidden(true); try { localStorage.setItem('sci_install_hide', String(Date.now())); } catch { /* ignore */ } };

  return (
    <>
      <div className="no-print fixed z-40 flex items-center gap-1 rounded-full border border-teal-300/40 bg-teal-700 text-white shadow-lg shadow-black/40" style={{ bottom: 'calc(16px + env(safe-area-inset-bottom))', insetInlineStart: 16 }} data-testid="install-wrap">
        <button type="button" onClick={install} data-testid="install-btn" className="flex items-center gap-2 ps-4 pe-2 py-2.5 text-xs sm:text-sm font-extrabold cursor-pointer">
          <Download className="w-4 h-4" />
          {ar ? 'ثبّت التطبيق' : 'Install app'}
        </button>
        <button type="button" onClick={hide} aria-label={ar ? 'إخفاء' : 'Hide'} className="pe-3 ps-1 py-2.5 opacity-80 hover:opacity-100 cursor-pointer"><X className="w-3.5 h-3.5" /></button>
      </div>
      {steps && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center p-4" onClick={() => setSteps(false)} data-testid="ios-steps">
          <div className="w-full max-w-sm rounded-3xl border border-teal-500/40 bg-[#101314] text-white p-5 space-y-3" onClick={(e) => e.stopPropagation()} dir={ar ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between"><h3 className="font-extrabold text-base">{ar ? 'ثبّت التطبيق على الآيفون' : 'Install on iPhone'}</h3><button type="button" onClick={() => setSteps(false)} aria-label="close" className="cursor-pointer"><X className="w-4 h-4" /></button></div>
            <ol className="space-y-2.5 text-sm">
              <li className="flex items-start gap-2.5"><span className="font-extrabold text-teal-300">1</span><span>{ar ? 'افتح الموقع من Safari.' : 'Open this site in Safari.'}</span></li>
              <li className="flex items-start gap-2.5"><span className="font-extrabold text-teal-300">2</span><span className="flex items-center gap-1.5 flex-wrap">{ar ? 'اضغط زر المشاركة' : 'Tap the Share button'} <Share className="w-4 h-4 inline" /></span></li>
              <li className="flex items-start gap-2.5"><span className="font-extrabold text-teal-300">3</span><span className="flex items-center gap-1.5 flex-wrap">{ar ? 'اختار "إضافة إلى الشاشة الرئيسية"' : 'Choose "Add to Home Screen"'} <PlusSquare className="w-4 h-4 inline" /></span></li>
              <li className="flex items-start gap-2.5"><span className="font-extrabold text-teal-300">4</span><span>{ar ? 'اضغط "إضافة" وهتلاقي الأيقونة على شاشتك.' : 'Tap Add. The icon appears on your home screen.'}</span></li>
            </ol>
            <button type="button" onClick={() => setSteps(false)} className="w-full py-2.5 rounded-xl bg-teal-700 font-extrabold text-sm cursor-pointer">{ar ? 'تمام' : 'Got it'}</button>
          </div>
        </div>
      )}
    </>
  );
};
