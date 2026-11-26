'use client';

import React, { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { EngineConnect } from '@/components/EngineConnect';
import { StudySpace } from '@/components/StudySpace';
import { LectureViewer } from '@/components/LectureViewer';
import { VideoGuideModal } from '@/components/VideoGuideModal';
import { HistoryDrawer } from '@/components/HistoryDrawer';
import { ToolsHome } from '@/components/ToolsHome';
import { SelectionWizard, Selection, describeSelection } from '@/components/SelectionWizard';
import { QuizTool } from '@/components/tools/QuizTool';
import { GlossaryTool } from '@/components/tools/GlossaryTool';
import { LabTool } from '@/components/tools/LabTool';
import { FlashcardsTool } from '@/components/tools/FlashcardsTool';
import { PlannerTool } from '@/components/tools/PlannerTool';
import { UtilityTool, UtilKind } from '@/components/tools/UtilityTools';
import { TOOLS } from '@/lib/tools';
import { Footer } from '@/components/Footer';
import { 
  getSavedApiKey, 
  saveApiKey, 
  clearApiKey, 
  getSavedModel, 
  saveSelectedModel,
  getLectureHistory,
  saveLectureSummary,
  deleteLectureSummary
} from '@/lib/storage';
import { LectureSummary, SummaryMode } from '@/types';
import { Language } from '@/lib/i18n';

export default function ChemistryAssistantPage() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [selectedModel, setSelectedModel] = useState<string>('gemini-2.0-flash');
  const [history, setHistory] = useState<LectureSummary[]>([]);
  const [currentSummary, setCurrentSummary] = useState<LectureSummary | null>(null);
  const [isVideoGuideOpen, setIsVideoGuideOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [view, setView] = useState<'home' | 'wizard' | 'tool' | 'x'>('home');
  const [activeTool, setActiveTool] = useState<string>('');
  const [selection, setSelection] = useState<Selection | null>(null);

  // Language & Theme state
  const [lang, setLang] = useState<Language>('ar');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Load initial settings on client mount
  useEffect(() => {
    const savedKey = getSavedApiKey();
    const savedMod = getSavedModel();
    const hist = getLectureHistory();

    const savedLang = localStorage.getItem('chemistry_lang') as Language;
    if (savedLang) setLang(savedLang);

    const savedTheme = localStorage.getItem('chemistry_theme') as 'dark' | 'light';
    if (savedTheme) {
      setTheme(savedTheme);
      if (savedTheme === 'light') {
        document.documentElement.classList.remove('dark');
      } else {
        document.documentElement.classList.add('dark');
      }
    } else {
      document.documentElement.classList.add('dark');
    }

    try {
      const rawSel = localStorage.getItem('sci_selection');
      if (rawSel) setSelection(JSON.parse(rawSel));
    } catch {}
    setApiKey(savedKey);
    if (savedMod) setSelectedModel(savedMod);
    setHistory(hist);
    setIsLoaded(true);
  }, []);

  const handleToggleLang = (newLang: Language) => {
    setLang(newLang);
    localStorage.setItem('chemistry_lang', newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('chemistry_theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleConnect = (key: string) => {
    saveApiKey(key);
    setApiKey(key);
  };

  const handleDisconnect = () => {
    if (confirm(lang === 'ar' ? 'هل تريد بالتأكيد فصل وحذف مفتاح API من المتصفح؟' : 'Disconnect and remove API key?')) {
      clearApiKey();
      setApiKey(null);
      setCurrentSummary(null);
    }
  };

  const handleModelChange = (model: string) => {
    setSelectedModel(model);
    saveSelectedModel(model);
  };

  const handleSummaryGenerated = (
    rawMarkdown: string, 
    fileName: string, 
    mode: SummaryMode, 
    notes?: string
  ) => {
    const firstLine = rawMarkdown.split('\n').find(l => l.startsWith('# '))?.replace('# ', '').trim();
    const title = firstLine || `محاضرة: ${fileName.replace(/\.[^/.]+$/, '')}`;

    const newSummary: LectureSummary = {
      id: `lec_${Date.now()}`,
      title,
      date: new Date().toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
      fileName,
      fileSize: 0,
      mode,
      notes,
      rawMarkdown,
      modelUsed: selectedModel,
      createdAt: Date.now(),
    };

    saveLectureSummary(newSummary);
    setHistory(getLectureHistory());
    setCurrentSummary(newSummary);
  };

  const handleUpdateMarkdown = (newMarkdown: string) => {
    if (!currentSummary) return;
    const updated = {
      ...currentSummary,
      rawMarkdown: newMarkdown,
    };
    saveLectureSummary(updated);
    setCurrentSummary(updated);
    setHistory(getLectureHistory());
  };

  const handleDeleteHistoryItem = (id: string) => {
    deleteLectureSummary(id);
    setHistory(getLectureHistory());
    if (currentSummary?.id === id) {
      setCurrentSummary(null);
    }
  };

  const handlePrintPdf = () => {
    window.print();
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-[#0b0d0e] flex items-center justify-center text-cyan-400">
        <div className="w-8 h-8 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div 
      dir={lang === 'ar' ? 'rtl' : 'ltr'} 
      className="relative min-h-screen text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors duration-300"
    >

      {/* 1. Header */}
      <Header
        canExportPdf={!!currentSummary}
        onExportPdf={handlePrintPdf}
        lang={lang}
        onToggleLang={handleToggleLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* 2. Main Content Area */}
      <main className="relative z-10 flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3 sm:py-6">
        {view === 'home' ? (
          <ToolsHome
            lang={lang}
            onOpen={(id) => {
              if (id === 'lecture') setView(selection && describeSelection(selection, lang) ? 'tool' : 'wizard');
              else { setActiveTool(id); setView('x'); }
            }}
          />
        ) : view === 'x' ? (
          <div className="max-w-3xl mx-auto space-y-4">
            <button type="button" data-testid="back-tools" onClick={() => setView('home')} className="no-print px-4 py-2 rounded-full glass-card border border-cyan-500/30 text-xs font-extrabold cursor-pointer text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
              {lang === 'ar' ? '→ العودة للأدوات' : '← Back to tools'}
            </button>
            {(() => {
              const def = TOOLS.find((t) => t.id === activeTool);
              if (def?.section === 'utility') return <UtilityTool key={activeTool} kind={activeTool as UtilKind} lang={lang} />;
              if (activeTool === 'planner') return <PlannerTool lang={lang} />;
              if (!apiKey) return (
                <div className="engine-connect-section py-2">
                  <EngineConnect onConnect={handleConnect} onOpenVideoGuide={() => setIsVideoGuideOpen(true)} lang={lang} />
                </div>
              );
              const p = { apiKey, model: selectedModel, lang };
              return activeTool === 'quiz' ? <QuizTool {...p} /> : activeTool === 'glossary' ? <GlossaryTool {...p} /> : activeTool === 'lab' ? <LabTool {...p} /> : <FlashcardsTool {...p} />;
            })()}
          </div>
        ) : view === 'wizard' ? (
          <SelectionWizard
            lang={lang}
            onCancel={() => setView('home')}
            onDone={(sel) => {
              setSelection(sel);
              try { localStorage.setItem('sci_selection', JSON.stringify(sel)); } catch {}
              setView('tool');
            }}
          />
        ) : (
          <>
            {(() => {
              const info = selection ? describeSelection(selection, lang) : null;
              return (
                <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
                  <button type="button" onClick={() => { setView('home'); setCurrentSummary(null); }} className="px-3 py-1.5 rounded-full glass-card border border-cyan-500/30 font-bold cursor-pointer text-slate-800 dark:text-slate-100">
                    {lang === 'ar' ? 'الأدوات' : 'Tools'}
                  </button>
                  {info && (
                    <>
                      <span className="px-3 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 font-bold text-cyan-900 dark:text-cyan-100 max-w-full truncate">{info.text}</span>
                      <button type="button" onClick={() => setView('wizard')} className="px-3 py-1.5 rounded-full bg-slate-200/70 dark:bg-slate-800 font-bold cursor-pointer text-slate-800 dark:text-slate-100">
                        {lang === 'ar' ? 'تغيير' : 'Change'}
                      </button>
                    </>
                  )}
                </div>
              );
            })()}
        {!apiKey ? (
          <div className="engine-connect-section py-4">
            <EngineConnect
              onConnect={handleConnect}
              onOpenVideoGuide={() => setIsVideoGuideOpen(true)}
              lang={lang}
            />
          </div>
        ) : currentSummary ? (
          <LectureViewer
            summary={currentSummary}
            apiKey={apiKey}
            onUpdateMarkdown={handleUpdateMarkdown}
            onNewLecture={() => setCurrentSummary(null)}
            onPrint={handlePrintPdf}
            lang={lang}
          />
        ) : (
          <StudySpace
            apiKey={apiKey}
            onDisconnect={handleDisconnect}
            onOpenHistory={() => setIsHistoryOpen(true)}
            historyCount={history.length}
            selectedModel={selectedModel}
            onModelChange={handleModelChange}
            onSummaryGenerated={handleSummaryGenerated}
            lang={lang}
            courseContext={selection ? describeSelection(selection, lang)?.context : undefined}
          />
        )}
          </>
        )}
      </main>

      {/* 3. Footer */}
      <Footer lang={lang} />

      {/* 4. Modals */}
      <VideoGuideModal
        isOpen={isVideoGuideOpen}
        onClose={() => setIsVideoGuideOpen(false)}
        lang={lang}
      />

      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        history={history}
        onSelectSummary={(summary) => setCurrentSummary(summary)}
        onDeleteSummary={handleDeleteHistoryItem}
        lang={lang}
      />
    </div>
  );
}
