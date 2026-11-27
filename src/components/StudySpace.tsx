'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  UploadCloud, 
  FileAudio, 
  FileVideo, 
  FileText, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Cpu, 
  LogOut, 
  History, 
  FileCheck2, 
  Loader2,
  Minimize2,
  Download,
  Clock,
  FlaskConical,
  Atom
} from 'lucide-react';
import { SummaryMode, ChemistrySubject, ProcessingState } from '@/types';
import { CourseStep } from '@/components/CourseStep';
import type { Selection } from '@/components/SelectionWizard';
import { compressAudioToMp3 } from '@/lib/audioCompressor';
import { generateLectureSummary, getMediaDurationSeconds } from '@/lib/geminiApi';
import { Language, translations } from '@/lib/i18n';
import { ChemistryHeroBanner, SubjectCartoonIcon } from '@/components/ChemistryArt';

interface StudySpaceProps {
  apiKey: string;
  onDisconnect: () => void;
  onOpenHistory: () => void;
  historyCount: number;
  selectedModel: string;
  onModelChange: (model: string) => void;
  onSummaryGenerated: (rawMarkdown: string, fileName: string, mode: SummaryMode, notes?: string) => void;
  lang: Language;
  courseContext?: string;
  selection: Selection | null;
  onSelectionChange: (sel: Selection | null) => void;
}

export const StudySpace: React.FC<StudySpaceProps> = ({
  apiKey,
  onDisconnect,
  onOpenHistory,
  historyCount,
  onSummaryGenerated,
  lang,
  courseContext,
  selection,
  onSelectionChange,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<ChemistrySubject | undefined>(undefined);
  const [selectedMode, setSelectedMode] = useState<SummaryMode>('comprehensive');
  const [extraNotes, setExtraNotes] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [compressionMessage, setCompressionMessage] = useState('');
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [originalSize, setOriginalSize] = useState<number | null>(null);

  const [processing, setProcessing] = useState<ProcessingState>({
    stage: 'idle',
    percent: 0,
    message: '',
  });

  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
  const [fileDurationSecs, setFileDurationSecs] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (processing.stage === 'uploading' || processing.stage === 'analyzing' || processing.stage === 'generating') {
      interval = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev === null || prev <= 1) return 1;
          return prev - 1;
        });
      }, 1000);
    } else {
      setSecondsRemaining(null);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [processing.stage]);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setCompressedFile(null);
    setOriginalSize(file.size);
    setFileDurationSecs(null);
    getMediaDurationSeconds(file).then((dur) => {
      if (dur && dur > 0) setFileDurationSecs(dur);
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!courseContext) return;
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const isFileOversized = (selectedFile?.size || 0) > 150 * 1024 * 1024;

  const handleManualCompress = async () => {
    if (!selectedFile) return;
    try {
      setIsCompressing(true);
      setCompressionProgress(10);
      setCompressionMessage(lang === 'ar' ? 'جاري ضغط الصوت إلى MP3 بنظام Mono 64kbps لتسريع الرفع...' : 'Compressing audio to 64kbps Mono MP3...');
      
      const comp = await compressAudioToMp3(selectedFile, ({ ratio, message }) => {
        setCompressionProgress(Math.round(ratio * 100));
        setCompressionMessage(message);
      });

      setCompressedFile(comp);
      setSelectedFile(comp);
      setIsCompressing(false);
    } catch (err: unknown) {
      console.error('Compression failed', err);
      setIsCompressing(false);
      const msg = err instanceof Error ? err.message : 'Compression error';
      alert(lang === 'ar' ? `حدث خطأ أثناء الضغط: ${msg}` : `Compression error: ${msg}`);
    }
  };

  const calculateEstimatedSeconds = (file: File, mode: SummaryMode): number => {
    const sizeMb = file.size / (1024 * 1024);
    let base = 60;
    if (sizeMb > 100) base = 20 * 60;
    else if (sizeMb > 50) base = 15 * 60;
    else if (sizeMb > 20) base = 10 * 60;
    else if (sizeMb > 5) base = 5 * 60;
    else base = 2 * 60;

    if (mode === 'comprehensive') base = Math.max(base, 12 * 60);
    return base;
  };

  const formatRemainingTime = (secs: number | null): string => {
    if (secs === null) return '';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    if (m > 0) {
      return `${m} دقيقة و ${s} ثانية`;
    }
    return `${s} ثانية`;
  };

  const handleStartProcessing = async () => {
    const fileToProcess = compressedFile || selectedFile;
    if (!fileToProcess) {
      alert(lang === 'ar' ? 'يرجى اختيار ملف المحاضرة أولاً.' : 'Please select a lecture file first.');
      return;
    }

    const estimatedSecs = calculateEstimatedSeconds(fileToProcess, selectedMode);
    setSecondsRemaining(estimatedSecs);

    try {
      setProcessing({
        stage: 'uploading',
        percent: 10,
        message: lang === 'ar' ? 'جاري تهيئة الاتصال المباشر ورفع المحاضرة...' : 'Initializing connection and uploading lecture...',
        estimatedSecondsLeft: estimatedSecs,
      });

      const markdown = await generateLectureSummary(
        fileToProcess,
        apiKey,
        selectedMode,
        courseContext || selectedSubject,
        extraNotes,
        ({ stage, percent, message, currentPass, totalPasses, pagesGeneratedSoFar, wordsGeneratedSoFar, modelActive }) => {
          setProcessing(prev => ({
            ...prev,
            stage,
            percent,
            message,
            currentPass: currentPass ?? prev.currentPass,
            totalPasses: totalPasses ?? prev.totalPasses,
            pagesGeneratedSoFar: pagesGeneratedSoFar ?? prev.pagesGeneratedSoFar,
            wordsGeneratedSoFar: wordsGeneratedSoFar ?? prev.wordsGeneratedSoFar,
            modelActive: modelActive ?? prev.modelActive,
          }));
        }
      );

      setProcessing({
        stage: 'completed',
        percent: 100,
        message: lang === 'ar' ? 'تم تفريغ وتلخيص المحاضرة بنجاح!' : 'Lecture transcribed and summarized successfully!',
      });

      onSummaryGenerated(
        markdown,
        fileToProcess.name,
        selectedMode,
        extraNotes.trim() || undefined
      );

    } catch (err: unknown) {
      console.error('Processing error', err);
      const errMessage = err instanceof Error ? err.message : 'Error';
      setProcessing({
        stage: 'error',
        percent: 0,
        message: lang === 'ar' ? 'تعذر إكمال التلخيص' : 'Summary failed',
        error: errMessage,
      });
    }
  };

  const getFileIcon = (file: File) => {
    const type = file.type;
    if (type.startsWith('audio/')) return <FileAudio className="w-8 h-8 text-cyan-500" />;
    if (type.startsWith('video/')) return <FileVideo className="w-8 h-8 text-violet-500" />;
    return <FileText className="w-8 h-8 text-emerald-500" />;
  };

  const maskedKey = apiKey.length > 10 
    ? `${apiKey.slice(0, 6)}...${apiKey.slice(-4)}`
    : apiKey;

  const modeKeys: SummaryMode[] = ['comprehensive', 'exam_focus', 'definitions', 'quick_capsule'];

  const subjectList: {
    id: ChemistrySubject;
    title: string;
    desc: string;
    activeClass: string;
    idleBorder: string;
  }[] = [
    {
      id: 'linear_abstract_algebra',
      title: t.subjects.linear_abstract_algebra.title,
      desc: t.subjects.linear_abstract_algebra.desc,
      activeClass: 'bg-gradient-to-br from-indigo-500 to-violet-600 text-white border-indigo-400 shadow-lg shadow-indigo-500/30',
      idleBorder: 'hover:border-indigo-400/60',
    },
    {
      id: 'organic_chemistry',
      title: t.subjects.organic_chemistry.title,
      desc: t.subjects.organic_chemistry.desc,
      activeClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white border-emerald-400 shadow-lg shadow-emerald-500/30',
      idleBorder: 'hover:border-emerald-400/60',
    },
    {
      id: 'dynamics',
      title: t.subjects.dynamics.title,
      desc: t.subjects.dynamics.desc,
      activeClass: 'bg-gradient-to-br from-orange-500 to-amber-500 text-white border-orange-400 shadow-lg shadow-orange-500/30',
      idleBorder: 'hover:border-orange-400/60',
    },
    {
      id: 'physics',
      title: t.subjects.physics.title,
      desc: t.subjects.physics.desc,
      activeClass: 'bg-gradient-to-br from-sky-500 to-blue-600 text-white border-sky-400 shadow-lg shadow-sky-500/30',
      idleBorder: 'hover:border-sky-400/60',
    },
    {
      id: 'calculus',
      title: t.subjects.calculus.title,
      desc: t.subjects.calculus.desc,
      activeClass: 'bg-gradient-to-br from-pink-500 to-rose-600 text-white border-pink-400 shadow-lg shadow-pink-500/30',
      idleBorder: 'hover:border-pink-400/60',
    },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-1 sm:px-4 py-3 sm:py-6 space-y-5 sm:space-y-6">
      {/* 0. Cartoon Chemistry Lab Hero Banner */}
      <ChemistryHeroBanner lang={lang} />

      {/* 1. Connection Status Bar */}
      <div className="p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm dark:shadow-xl transition-colors duration-300">
        <div className="flex items-center justify-between sm:justify-start gap-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5 sm:h-3 sm:w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 sm:h-3 sm:w-3 bg-emerald-500"></span>
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
              {t.engineConnected}
            </span>
          </div>
          <span className="text-[11px] sm:text-xs font-mono text-cyan-700 dark:text-cyan-300 bg-cyan-50 dark:bg-[#101314] px-2.5 py-1 rounded-xl border border-cyan-400/30" dir="ltr">
            {maskedKey}
          </span>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-1.5 bg-violet-50 dark:bg-violet-500/15 border border-violet-400/35 rounded-xl sm:rounded-2xl px-2.5 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs text-violet-700 dark:text-violet-300">
            <Cpu className="w-3.5 h-3.5 text-violet-500 shrink-0" />
            <span className="font-bold hidden xs:inline">{lang === 'ar' ? 'محرك ذكي تلقائي' : 'Auto AI Engine'}</span>
            <span className="font-bold xs:hidden">AI</span>
          </div>

          <button
            onClick={onOpenHistory}
            className="flex items-center gap-1.5 px-3 py-1 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold bg-slate-100 dark:bg-[#101314] border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-cyan-400/60 transition-colors shadow-xs cursor-pointer"
          >
            <History className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
            <span>{t.myHistory}</span>
            {historyCount > 0 && (
              <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 text-[10px] flex items-center justify-center font-bold">
                {historyCount}
              </span>
            )}
          </button>

          <button
            onClick={onDisconnect}
            className="flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl sm:rounded-2xl text-[11px] sm:text-xs font-bold text-rose-500 hover:bg-rose-500/10 border border-rose-500/25 transition-all shadow-xs cursor-pointer"
            title={t.disconnect}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden xs:inline">{t.disconnect}</span>
          </button>
        </div>
      </div>

      {/* 1b. Step 1: course selection (required before upload) */}
      <CourseStep lang={lang} selection={selection} onChange={onSelectionChange} />

      {/* 2. Drag & Drop File Upload Zone */}
      <div data-testid="upload-card" className={`p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] shadow-md dark:shadow-2xl space-y-4 sm:space-y-5 transition-colors duration-300 ${courseContext ? '' : 'opacity-50 pointer-events-none select-none'}`} aria-disabled={!courseContext}>
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Atom className="w-5 h-5 text-cyan-500 shrink-0" />
            <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
              {lang === 'ar' ? 'الخطوة 2: ' : 'Step 2: '}{t.uploadHeader}
            </h3>
          </div>
          <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0">
            {t.uploadMax}
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => { if (courseContext) fileInputRef.current?.click(); }}
          className={`border-2 border-dashed rounded-2xl sm:rounded-3xl p-5 sm:p-8 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
              : selectedFile
              ? 'border-emerald-400/70 bg-emerald-50/70 dark:bg-emerald-500/10'
              : 'border-cyan-300/60 dark:border-slate-700 hover:border-cyan-400 bg-sky-50/50 dark:bg-[#101314]/80 hover:bg-sky-50 dark:hover:bg-[#101314]'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            data-testid="lecture-file"
            disabled={!courseContext}
            accept="audio/*,video/*,.pdf,.docx,.txt"
            onChange={(e) => {
              if (e.target.files && e.target.files[0]) {
                handleFileSelect(e.target.files[0]);
              }
            }}
            className="hidden"
          />

          {selectedFile ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="shrink-0">{getFileIcon(selectedFile)}</div>
                <div className="space-y-0.5 text-right min-w-0 flex-1">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {selectedFile.name}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                    <span>{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</span>
                    {fileDurationSecs && fileDurationSecs > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 text-[10px] font-bold border border-cyan-400/35">
                        ⏱️ {Math.ceil(fileDurationSecs / 60)} {lang === 'ar' ? 'دقيقة' : 'min'}
                      </span>
                    )}
                    {compressedFile && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold border border-emerald-400/35">
                        {lang === 'ar' ? 'تم الضغط بنجاح' : 'Compressed'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedFile(null);
                  setCompressedFile(null);
                }}
                className="w-full sm:w-auto text-xs text-slate-500 dark:text-slate-400 hover:text-rose-500 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-rose-500/30 transition-colors cursor-pointer text-center"
              >
                {t.changeFile}
              </button>
            </div>
          ) : (
            <div className="space-y-2.5 sm:space-y-3 py-1">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center mx-auto text-white shadow-lg shadow-cyan-500/25">
                <UploadCloud className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <p className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {t.dropTitle}
                </p>
                <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
                  {t.dropSub}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Oversize Warning */}
        {selectedFile && isFileOversized && !compressedFile && (
          <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-amber-500/10 border-2 border-amber-400/50 space-y-2.5 sm:space-y-3">
            <div className="flex items-start gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-amber-800 dark:text-amber-300">
                  {lang === 'ar' 
                    ? `تنبيه: حجم الملف كبير (${(selectedFile.size / (1024 * 1024)).toFixed(1)} ميجابايت)` 
                    : `Notice: Large File (${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB)`}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {lang === 'ar'
                    ? 'نوصي بضغط الملف إلى MP3 خفيف لتسريع الرفع وتوفير الباقة مع بقاء الصوت واضحاً تماماً.'
                    : 'We recommend compressing it to lightweight MP3 to save time and bandwidth.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleManualCompress}
              disabled={isCompressing}
              className="w-full sm:w-auto py-2.5 px-4 rounded-xl text-xs font-extrabold bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              <Minimize2 className="w-4 h-4 shrink-0" />
              <span>{lang === 'ar' ? 'ضغط الصوت الآن إلى MP3 خفيف' : 'Compress to MP3 Now'}</span>
            </button>
          </div>
        )}

        {/* Audio Compressor Card */}
        <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-sky-50/70 dark:bg-[#101314] border border-cyan-500/20 space-y-3 transition-colors duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
                <Minimize2 className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-cyan-700 dark:text-cyan-300">
                  {t.compressBoxTitle}
                </h4>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {t.compressBoxDesc}
                </p>
              </div>
            </div>

            {selectedFile && !compressedFile && (selectedFile.type.startsWith('audio/') || selectedFile.type.startsWith('video/')) && (
              <button
                type="button"
                onClick={handleManualCompress}
                disabled={isCompressing}
                className="w-full sm:w-auto shrink-0 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-cyan-500 to-emerald-500 text-white hover:brightness-105 transition-all shadow-sm cursor-pointer text-center"
              >
                {isCompressing ? (
                  <span className="flex items-center justify-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>جاري الضغط...</span>
                  </span>
                ) : (
                  <span>{t.compressBtn}</span>
                )}
              </button>
            )}
          </div>

          {isCompressing && (
            <div className="p-3 rounded-xl bg-white dark:bg-[#141819] border border-cyan-400/40 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-cyan-600 dark:text-cyan-300">{compressionMessage}</span>
                <span className="font-mono text-emerald-500 font-bold">{compressionProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-500 transition-all duration-300"
                  style={{ width: `${compressionProgress}%` }}
                />
              </div>
            </div>
          )}

          {compressedFile && originalSize && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/35 flex items-center justify-between gap-2 text-xs text-emerald-700 dark:text-emerald-300">
              <div className="space-y-0.5 min-w-0">
                <div className="flex items-center gap-1.5 font-bold truncate">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span className="truncate">{lang === 'ar' ? 'تم تقليص حجم الملف بنجاح!' : 'Compressed Successfully!'}</span>
                </div>
                <p className="text-[10px] sm:text-[11px] opacity-85">
                  {(originalSize / (1024 * 1024)).toFixed(1)} MB → {(compressedFile.size / (1024 * 1024)).toFixed(1)} MB ({Math.round((1 - compressedFile.size / originalSize) * 100)}% {lang === 'ar' ? 'توفير' : 'saved'})
                </p>
              </div>
              <a
                href={URL.createObjectURL(compressedFile)}
                download={compressedFile.name}
                className="shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/40 cursor-pointer font-bold text-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>MP3</span>
              </a>
            </div>
          )}
        </div>
      </div>

      {/* 3. Vibrant Subjects Selector Cards with Cartoon Icons */}
      {false && (
      <div className="p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-emerald-500/25 bg-white dark:bg-[#141819] shadow-md dark:shadow-2xl space-y-4 transition-colors duration-300">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FlaskConical className="w-5 h-5 text-emerald-500 shrink-0" />
            <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
              {t.selectSubject}
            </h3>
          </div>
          <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0 hidden sm:inline">
            {t.selectSubjectSub}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {subjectList.map((sub) => {
            const isSelected = selectedSubject === sub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubject(isSelected ? undefined : sub.id)}
                className={`p-3.5 rounded-2xl text-right transition-all duration-200 border-2 flex items-center gap-3 cursor-pointer hover:-translate-y-0.5 ${
                  isSelected
                    ? `${sub.activeClass} scale-[1.02]`
                    : `bg-slate-50 dark:bg-[#101314] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 ${sub.idleBorder}`
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-white/20 backdrop-blur-xs' : 'bg-white dark:bg-[#141819] shadow-xs'
                  }`}
                >
                  <SubjectCartoonIcon subject={sub.id} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className={`text-xs sm:text-sm font-extrabold truncate ${isSelected ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                    {sub.title}
                  </div>
                  <div className={`text-[10px] sm:text-[11px] mt-0.5 leading-snug ${isSelected ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'}`}>
                    {sub.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      )}

      {/* 4. The 4 Core Transcription & Study Modes */}
      <div className="p-4 sm:p-7 rounded-2xl sm:rounded-3xl border border-violet-500/25 bg-white dark:bg-[#141819] shadow-md dark:shadow-2xl space-y-4 sm:space-y-5 transition-colors duration-300">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 sm:pb-4 gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-5 h-5 text-violet-500 shrink-0" />
            <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
              {t.selectMode}
            </h3>
          </div>
          <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400 shrink-0">
            {t.selectModeSub}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {modeKeys.map((key) => {
            const mode = t.modes[key];
            const isSelected = selectedMode === key;
            return (
              <div
                key={key}
                onClick={() => setSelectedMode(key)}
                className={`p-4 sm:p-5 rounded-2xl sm:rounded-3xl border-2 transition-all cursor-pointer space-y-1.5 sm:space-y-2 relative overflow-hidden active:scale-[0.99] ${
                  isSelected
                    ? 'border-cyan-400 bg-gradient-to-br from-cyan-500/10 via-emerald-500/10 to-violet-500/10 shadow-md shadow-cyan-500/15'
                    : 'border-slate-200 dark:border-slate-800 hover:border-cyan-400/50 bg-slate-50/70 dark:bg-[#101314]/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] sm:text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                    isSelected 
                      ? 'bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 border-cyan-400/40' 
                      : 'bg-white dark:bg-[#141819] text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                  }`}>
                    {mode.badge}
                  </span>
                  <div className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-cyan-400 bg-cyan-500 text-white' : 'border-slate-300 dark:border-slate-600'
                  }`}>
                    {isSelected && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                </div>

                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white pt-0.5">
                  {mode.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {mode.desc}
                </p>
              </div>
            );
          })}
        </div>

        {/* Optional Extra Notes Input */}
        <div className="pt-1 sm:pt-2 space-y-1.5 sm:space-y-2">
          <label className="block text-xs font-bold text-cyan-700 dark:text-cyan-300">
            {t.extraNotesLabel}
          </label>
          <input
            type="text"
            value={extraNotes}
            onChange={(e) => setExtraNotes(e.target.value)}
            placeholder={t.extraNotesPlaceholder}
            className="w-full bg-slate-50 dark:bg-[#101314] text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 rounded-xl sm:rounded-2xl px-3.5 py-3 sm:py-3.5 border border-slate-200 dark:border-slate-700 focus:outline-none focus:border-cyan-400 transition-all"
          />
        </div>
      </div>

      {/* 5. Processing Progress */}
      {processing.stage !== 'idle' && (
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-cyan-400/40 bg-white dark:bg-[#141819] shadow-xl space-y-3 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              {processing.stage === 'error' ? (
                <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0" />
              ) : processing.stage === 'completed' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              ) : (
                <Loader2 className="w-5 h-5 text-cyan-500 animate-spin shrink-0" />
              )}
              <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                {processing.message}
              </span>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-2 text-xs">
              {secondsRemaining !== null && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-cyan-50 dark:bg-[#101314] border border-cyan-400/30 text-cyan-700 dark:text-cyan-300 font-bold text-[11px] sm:text-xs">
                  <Clock className="w-3.5 h-3.5" />
                  <span>الوقت المقدر: ~{formatRemainingTime(secondsRemaining)}</span>
                </span>
              )}
              <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400 text-sm">
                {processing.percent}%
              </span>
            </div>
          </div>

          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                processing.stage === 'error' ? 'bg-rose-500' : 'bg-gradient-to-r from-cyan-400 via-emerald-400 to-violet-500'
              }`}
              style={{ width: `${processing.percent}%` }}
            />
          </div>

          {processing.error && (
            <div className="p-3 sm:p-3.5 rounded-xl sm:rounded-2xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500 dark:text-rose-300 leading-relaxed">
              {processing.error}
            </div>
          )}
        </div>
      )}

      {/* 6. Vibrant Start Processing Button */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={handleStartProcessing}
          disabled={!courseContext || !selectedFile || isCompressing || (processing.stage !== 'idle' && processing.stage !== 'completed' && processing.stage !== 'error')}
          className={`w-full py-3.5 sm:py-4 px-4 sm:px-6 rounded-2xl sm:rounded-3xl text-sm sm:text-base font-extrabold transition-all shadow-lg sm:shadow-xl flex items-center justify-center gap-2 active:scale-[0.99] ${
            selectedFile && !isCompressing && processing.stage === 'idle'
              ? 'bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 text-white shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-[1.01] cursor-pointer'
              : 'bg-slate-200 dark:bg-[#141819] text-slate-400 dark:text-slate-500 border border-slate-300 dark:border-slate-700 cursor-not-allowed'
          }`}
        >
          {processing.stage === 'uploading' || processing.stage === 'analyzing' || processing.stage === 'generating' ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>{t.analyzingBtn}</span>
            </>
          ) : (
            <>
              <FileCheck2 className="w-5 h-5" />
              <span>{t.startBtn}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
