'use client';

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Copy, 
  Check, 
  Edit3, 
  Eye, 
  RotateCcw, 
  Download, 
  Printer, 
  Calendar, 
  FileText, 
  FlaskConical,
  Sparkles,
  Loader2,
  Wand2
} from 'lucide-react';
import { LectureSummary } from '@/types';
import { Language, translations } from '@/lib/i18n';
import { formatScientificMarkdown } from '@/lib/scientificFormatter';
import { refineLectureWithAI } from '@/lib/geminiApi';

interface LectureViewerProps {
  summary: LectureSummary;
  apiKey?: string;
  onUpdateMarkdown: (newMarkdown: string) => void;
  onNewLecture: () => void;
  onPrint: () => void;
  lang: Language;
}

export const LectureViewer: React.FC<LectureViewerProps> = ({
  summary,
  apiKey,
  onUpdateMarkdown,
  onNewLecture,
  onPrint,
  lang,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [markdownContent, setMarkdownContent] = useState(() => formatScientificMarkdown(summary.rawMarkdown));
  const [copied, setCopied] = useState(false);

  // Built-in AI Smart Editor state (works on Mobile & Desktop)
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiRefining, setIsAiRefining] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState('');

  const t = translations[lang];

  const handleRunAiRefiner = async (instruction: string) => {
    if (!apiKey || !instruction.trim() || isAiRefining) return;
    try {
      setIsAiRefining(true);
      setAiStatusMsg('جاري تشغيل المساعد الذكي لتعديل وتنسيق الملزمة...');
      const updated = await refineLectureWithAI(
        markdownContent,
        instruction.trim(),
        apiKey,
        (msg) => setAiStatusMsg(msg)
      );
      setMarkdownContent(updated);
      onUpdateMarkdown(updated);
      setAiPrompt('');
      setAiStatusMsg('✅ تم تحديث وتنسيق الملزمة بنجاح وحفظها تلقائياً!');
      setTimeout(() => setAiStatusMsg(''), 4000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Error';
      alert(`حدث خطأ أثناء التعديل الذكي: ${msg}`);
      setAiStatusMsg('');
    } finally {
      setIsAiRefining(false);
    }
  };

  // Sync and auto-clean whenever a different lecture is opened from history
  useEffect(() => {
    const cleaned = formatScientificMarkdown(summary.rawMarkdown);
    setMarkdownContent(cleaned);
  }, [summary.id, summary.rawMarkdown]);

  // Set document title so print / PDF generation saves with the Faculty of Science title
  useEffect(() => {
    const originalTitle = document.title;
    document.title = `${summary.title || 'محاضرة'} - Science (Faculty of Science)`;
    return () => {
      document.title = originalTitle;
    };
  }, [summary.title]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdownContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    onUpdateMarkdown(markdownContent);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${summary.title || 'Science_Lecture'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar (hidden in print) - Mobile First Layout */}
      <div className="no-print p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs sm:shadow-md dark:shadow-xl transition-colors duration-300">
        {/* Lecture Meta & Back Button */}
        <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
          <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 overflow-hidden">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 text-cyan-600 dark:text-cyan-400 font-semibold text-xs truncate max-w-[170px] sm:max-w-[240px]">
              <FileText className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{summary.fileName}</span>
            </div>
            <div className="hidden xs:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 text-xs shrink-0">
              <Calendar className="w-3.5 h-3.5" />
              <span>{summary.date}</span>
            </div>
          </div>

          {/* New Lecture Button on Mobile */}
          <button
            onClick={onNewLecture}
            className="sm:hidden flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-rose-500 bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 cursor-pointer shrink-0"
            title={t.newLecture}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>جديدة</span>
          </button>
        </div>

        {/* Action Buttons Toolbar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Print/PDF Export Button */}
          <button
            onClick={onPrint}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl sm:rounded-2xl text-xs font-extrabold bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 text-white hover:scale-102 transition-all shadow-md shadow-cyan-500/30 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>{t.printPdf}</span>
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl sm:rounded-2xl text-xs font-semibold bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white hover:text-[#b57e3e] dark:hover:text-[#e6b87d] hover:border-[#d4a373]/50 transition-colors shadow-xs cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#d4a373]" />
                <span className="text-cyan-600 dark:text-cyan-400 hidden xs:inline">{t.copiedText}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span className="hidden xs:inline">{t.copyText}</span>
              </>
            )}
          </button>

          {/* Edit/Preview Toggle */}
          {isEditing ? (
            <button
              onClick={handleSaveEdit}
              className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl sm:rounded-2xl text-xs font-bold bg-[#d4a373]/20 border border-[#d4a373]/50 text-cyan-600 dark:text-cyan-400 hover:bg-[#d4a373]/30 transition-colors cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{t.saveEdit}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl sm:rounded-2xl text-xs font-semibold bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#261c14] dark:hover:text-[#f5ede4] hover:border-[#d4a373]/40 transition-colors cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">{t.manualEdit}</span>
            </button>
          )}

          {/* Download Raw Markdown */}
          <button
            onClick={handleDownloadMarkdown}
            title="تحميل كملف Markdown"
            className="p-2 rounded-xl sm:rounded-2xl bg-[#faf6f0] dark:bg-[#101314] border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-[#b57e3e] dark:hover:text-[#e6b87d] hover:border-[#d4a373]/40 transition-colors cursor-pointer shrink-0"
          >
            <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>

          {/* New Lecture Button on Desktop */}
          <button
            onClick={onNewLecture}
            className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.newLecture}</span>
          </button>
        </div>
      </div>

      {/* Built-in AI Smart Refiner & Editor */}
      {apiKey && (
        <div className="no-print p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl border border-cyan-400/35 bg-gradient-to-br from-sky-50 to-emerald-50/60 dark:from-[#141819] dark:to-[#20282b] shadow-md space-y-3 transition-colors duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#d4a373]/25 border border-[#d4a373]/40 flex items-center justify-center text-cyan-600 dark:text-cyan-400 shrink-0">
                <Wand2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>المساعد الذكي لتعديل وتطوير الملزمة تلقائياً</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#d4a373]/25 text-cyan-600 dark:text-cyan-400 text-[10px] font-bold">
                    مباشر في الموقع
                  </span>
                </h3>
                <p className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
                  اطلب أي تعديل على الملزمة (اختصار، شرح أكثر، جداول، أسئلة) بضغطة زر من موبايلك
                </p>
              </div>
            </div>
          </div>

          {/* 1-Click Quick AI Actions */}
          <div className="flex overflow-x-auto no-scrollbar sm:flex-wrap gap-1.5 sm:gap-2 pb-1">
            <button
              type="button"
              disabled={isAiRefining}
              onClick={() =>
                handleRunAiRefiner(
                  "قم بمراجعة الوثيقة بالكامل، ورتب المعلومات المهمة (التعريفات والمصطلحات والقوانين والمقارنات وأي بيانات قابلة للتنظيم) في جداول Markdown منظمة ومرتبة وكاملة بدون أي رموز غريبة أو علامات دولار، مع الحفاظ على كامل الشرح والتفاصيل."
                )
              }
              className="shrink-0 sm:shrink-initial px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-white dark:bg-[#101314] text-slate-900 dark:text-white border border-[#d4a373]/40 hover:border-[#d4a373] hover:bg-[#d4a373]/15 transition-all cursor-pointer disabled:opacity-50"
            >
              📋 رتّب المعلومات المهمة في جداول مرتبة
            </button>

            <button
              type="button"
              disabled={isAiRefining}
              onClick={() =>
                handleRunAiRefiner(
                  "قم بتوسيع الشرح في جميع فقرات الوثيقة وإضافة المزيد من التوضيح والأمثلة والخطوات المرتبة، مع الحفاظ على كل المحتوى الحالي وتنسيق الجداول والمصطلحات العلمية بدقة."
                )
              }
              className="shrink-0 sm:shrink-initial px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-white dark:bg-[#101314] text-slate-900 dark:text-white border border-[#d4a373]/40 hover:border-[#d4a373] hover:bg-[#d4a373]/15 transition-all cursor-pointer disabled:opacity-50"
            >
              📖 وسّع الشرح وأضف أمثلة وتفاصيل أكثر
            </button>

            <button
              type="button"
              disabled={isAiRefining}
              onClick={() =>
                handleRunAiRefiner(
                  "اكتب في نهاية الوثيقة قسماً بعنوان ملخص المراجعة السريعة يجمع أهم النقاط في قوائم قصيرة ومركزة، مع الحفاظ على كامل نص الوثيقة كما هو."
                )
              }
              className="shrink-0 sm:shrink-initial px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-white dark:bg-[#101314] text-slate-900 dark:text-white border border-[#d4a373]/40 hover:border-[#d4a373] hover:bg-[#d4a373]/15 transition-all cursor-pointer disabled:opacity-50"
            >
              ✂️ اختصرها في نقاط سريعة للمراجعة
            </button>

            <button
              type="button"
              disabled={isAiRefining}
              onClick={() =>
                handleRunAiRefiner(
                  "أضف في نهاية الوثيقة قسماً بعنوان أسئلة المراجعة يحتوي على أسئلة متنوعة (اختيار من متعدد وصح وخطأ وأسئلة مقالية) مع الإجابات النموذجية، مبنية فقط على محتوى المحاضرة، مع الحفاظ على كامل نص الوثيقة."
                )
              }
              className="shrink-0 sm:shrink-initial px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-white dark:bg-[#101314] text-slate-900 dark:text-white border border-[#d4a373]/40 hover:border-[#d4a373] hover:bg-[#d4a373]/15 transition-all cursor-pointer disabled:opacity-50"
            >
              ❓ حوّلها لأسئلة وإجابات
            </button>

            <button
              type="button"
              disabled={isAiRefining}
              onClick={() =>
                handleRunAiRefiner(
                  "أعد صياغة الأجزاء المعقدة بلغة أبسط وأوضح مع الحفاظ على المصطلحات العلمية بالإنجليزية بجانب العربية، ومن غير حذف أي معلومة."
                )
              }
              className="shrink-0 sm:shrink-initial px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-white dark:bg-[#101314] text-slate-900 dark:text-white border border-[#d4a373]/40 hover:border-[#d4a373] hover:bg-[#d4a373]/15 transition-all cursor-pointer disabled:opacity-50"
            >
              💡 بسّط الصياغة لتكون أسهل في الفهم
            </button>

          </div>

          {/* Custom Chat Instruction Input */}
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              disabled={isAiRefining}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && aiPrompt.trim()) {
                  handleRunAiRefiner(aiPrompt);
                }
              }}
              placeholder="أو اكتب أي تعديل تريده هنا (مثال: اختصر الجزء التاني، زوّد أمثلة، اعمل جدول مقارنة)..."
              className="flex-1 bg-white dark:bg-[#101314] text-xs text-slate-900 dark:text-white placeholder-[#a69280] dark:placeholder-[#716152] rounded-xl sm:rounded-2xl px-3.5 py-2.5 border border-slate-200 dark:border-slate-800 focus:outline-none focus:border-[#d4a373]"
            />
            <button
              type="button"
              disabled={isAiRefining || !aiPrompt.trim()}
              onClick={() => handleRunAiRefiner(aiPrompt)}
              className="px-4 py-2.5 rounded-xl sm:rounded-2xl text-xs font-extrabold bg-gradient-to-r from-cyan-500 via-emerald-500 to-violet-500 text-white hover:scale-[1.01] transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              {isAiRefining ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>جاري التعديل...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>تعديل بالذكاء الاصطناعي</span>
                </>
              )}
            </button>
          </div>

          {aiStatusMsg && (
            <div className="flex items-center gap-2 text-xs font-bold text-cyan-600 dark:text-cyan-400 pt-0.5">
              {isAiRefining && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />}
              <span>{aiStatusMsg}</span>
            </div>
          )}
        </div>
      )}

      {/* Main Document Content Container */}
      <div className="printable-document p-4 sm:p-8 md:p-10 rounded-2xl sm:rounded-3xl border border-cyan-500/25 bg-white dark:bg-[#141819] shadow-md dark:shadow-2xl space-y-4 sm:space-y-6 transition-colors duration-300">
        {/* Printable Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-4 sm:pb-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] sm:text-xs font-bold text-cyan-600 dark:text-cyan-400 font-mono tracking-wider flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#d4a373]" />
              <span dir="ltr">Science • Faculty of Science</span>
            </span>
            <span className="text-[10px] sm:text-xs text-slate-500 dark:text-slate-400">
              {summary.date}
            </span>
          </div>
          <h1 className="text-lg sm:text-2xl md:text-3xl font-black text-slate-900 dark:text-white mt-2 leading-tight">
            {summary.title || 'وثيقة المذاكرة وتفريغ المحاضرة'}
          </h1>
          {summary.notes && (
            <p className="text-[11px] sm:text-xs text-[#b57e3e]/90 dark:text-[#e6b87d]/80 mt-1">
              {summary.notes}
            </p>
          )}
        </div>

        {/* Edit Mode Textarea */}
        {isEditing ? (
          <div className="space-y-3">
            <textarea
              value={markdownContent}
              onChange={(e) => setMarkdownContent(e.target.value)}
              rows={24}
              dir="auto"
              className="w-full bg-[#faf6f0] dark:bg-[#101314] text-sm text-slate-900 dark:text-white p-4 rounded-3xl border border-slate-200 dark:border-slate-800 font-mono focus:outline-none focus:border-[#d4a373] leading-relaxed"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-[#d4a373] text-[#14110d] hover:bg-[#e0b078] transition-all cursor-pointer"
              >
                {t.saveEdit}
              </button>
              <button
                onClick={() => {
                  setMarkdownContent(summary.rawMarkdown);
                  setIsEditing(false);
                }}
                className="px-4 py-2.5 rounded-2xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#261c14] dark:hover:text-[#f5ede4] cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        ) : (
          /* Rendered Markdown View */
          <div className="prose dark:prose-invert max-w-none space-y-5 text-slate-900 dark:text-white leading-relaxed text-justify">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => (
                  <h1 className="text-base sm:text-xl font-black text-slate-900 dark:text-white mt-6 sm:mt-8 mb-3 sm:mb-4 pb-2 border-b-2 border-[#d4a373]/40 flex items-center gap-2">
                    {children}
                  </h1>
                ),
                h2: ({ children }) => {
                  const titleStr = String(children);
                  const isExamAlert = titleStr.includes('امتحان') || titleStr.includes('مهم') || titleStr.includes('Exam') || titleStr.includes('⚠️');
                  const isDefinition = titleStr.includes('التعريفات') || titleStr.includes('المصطلحات') || titleStr.includes('Definitions') || titleStr.includes('🏷️');

                  return (
                    <h2
                      className={`text-sm sm:text-lg font-bold mt-5 sm:mt-7 mb-2.5 sm:mb-3 px-3 py-2 rounded-xl sm:rounded-2xl flex items-center gap-2 ${
                        isExamAlert
                          ? 'text-amber-800 dark:text-amber-300 bg-amber-500/15 border-r-4 border-amber-500 print-exam-alert'
                          : isDefinition
                          ? 'text-[#9c6528] dark:text-[#e6b87d] bg-[#d4a373]/15 border-r-4 border-[#d4a373] print-definition'
                          : 'text-slate-900 dark:text-white bg-[#faf6f0] dark:bg-[#241e17] border-r-4 border-[#b57e3e] dark:border-[#8c5c28]'
                      }`}
                    >
                      {children}
                    </h2>
                  );
                },
                h3: ({ children }) => (
                  <h3 className="text-xs sm:text-base font-bold text-cyan-600 dark:text-cyan-400 mt-4 sm:mt-5 mb-1.5 sm:mb-2">
                    {children}
                  </h3>
                ),
                p: ({ children }) => (
                  <p className="text-xs sm:text-sm md:text-base leading-relaxed text-slate-600 dark:text-slate-300 mb-2.5 sm:mb-3">
                    {children}
                  </p>
                ),
                ul: ({ children }) => (
                  <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 pr-1.5 sm:pr-2 mb-3 sm:mb-4">
                    {children}
                  </ul>
                ),
                ol: ({ children }) => (
                  <ol className="list-decimal list-inside space-y-1 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-300 pr-1.5 sm:pr-2 mb-3 sm:mb-4">
                    {children}
                  </ol>
                ),
                li: ({ children }) => (
                  <li className="leading-relaxed">
                    {children}
                  </li>
                ),
                blockquote: ({ children }) => (
                  <blockquote className="p-3 sm:p-4 my-3 sm:my-4 rounded-xl sm:rounded-2xl bg-amber-500/10 border-r-4 border-amber-500 text-amber-900 dark:text-amber-200 text-xs sm:text-sm leading-relaxed">
                    {children}
                  </blockquote>
                ),
                table: ({ children }) => (
                  <div className="overflow-x-auto my-4 sm:my-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#faf6f0] dark:bg-[#101314]">
                    <table className="w-full text-right text-[11px] sm:text-xs md:text-sm text-slate-600 dark:text-slate-300">
                      {children}
                    </table>
                  </div>
                ),
                thead: ({ children }) => (
                  <thead className="bg-[#f5ede2] dark:bg-[#241e17] text-slate-900 dark:text-white font-bold border-b border-slate-200 dark:border-slate-800">
                    {children}
                  </thead>
                ),
                th: ({ children }) => (
                  <th className="p-2 sm:p-3.5 border-l border-slate-200 dark:border-slate-800 last:border-0 font-bold whitespace-nowrap">
                    {children}
                  </th>
                ),
                td: ({ children }) => (
                  <td className="p-2 sm:p-3.5 border-b border-l border-slate-200/80 dark:border-slate-800/60 last:border-0">
                    {children}
                  </td>
                ),
                hr: () => (
                  <hr className="border-slate-200 dark:border-slate-800 my-6" />
                ),
                a: ({ href, children }) =>
                  href === '#hl' ? (
                    <mark className="doctor-hl">{children}</mark>
                  ) : (
                    <a href={href} target="_blank" rel="noreferrer" className="text-cyan-600 dark:text-cyan-400 underline">{children}</a>
                  ),
                code: ({ children }) => (
                  <code
                    dir="auto"
                    className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#faf6f0] dark:bg-[#241e17] text-cyan-600 dark:text-cyan-400 font-mono text-xs font-bold border border-slate-200 dark:border-slate-800 inline-block"
                  >
                    {children}
                  </code>
                ),
              }}
            >
              {formatScientificMarkdown(markdownContent).replace(/==([^=\n][^\n]*?)==/g, (_m, t: string) => `[${t.replace(/([\[\]])/g, '\\$1')}](#hl)`)}
            </ReactMarkdown>
          </div>
        )}

        {/* Printable Footer */}
        <div className="border-t border-slate-200 dark:border-slate-800 pt-5 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 dark:text-slate-400 gap-2">
          <span>تم التلخيص والتفريغ بواسطة: Science • Faculty of Science (كلية العلوم)</span>
          <span className="font-semibold text-cyan-600 dark:text-cyan-400" dir="ltr">Developed by 3laa &amp; S7lp</span>
        </div>
      </div>
    </div>
  );
};
