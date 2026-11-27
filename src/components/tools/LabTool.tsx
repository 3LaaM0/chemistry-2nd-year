'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Language } from '@/lib/i18n';
import { geminiGenerate, fileToPart, friendlyError, printWithTitle } from '@/lib/toolsAi';
import { FileOrText, PdfButton, CopyButton, Busy, ErrorBox, ToolTitle, cardCls, inputCls, btnPrimary } from './common';

interface Props { apiKey: string; model: string; lang: Language }

const DEPTS = [
  { id: 'biology', ar: 'بيولوجي', en: 'Biology', hint: 'شريحة ميكروسكوب أو قطاع نباتي أو حيواني أو كائن حي' },
  { id: 'chemistry', ar: 'كيمياء', en: 'Chemistry', hint: 'تجربة كيميائية أو كاشف أو ترسيب أو تغير لون' },
  { id: 'geology', ar: 'جيولوجيا', en: 'Geology', hint: 'عينة صخر أو معدن أو حفرية أو قطاع رقيق' },
  { id: 'math', ar: 'رياضيات', en: 'Mathematics', hint: 'مسألة أو رسم بياني أو شكل هندسي أو معادلة مكتوبة بخط اليد' },
  { id: 'physics', ar: 'فيزياء', en: 'Physics', hint: 'تجربة أو جهاز قياس أو دائرة' },
];

export const LabTool: React.FC<Props> = ({ apiKey, model, lang }) => {
  const ar = lang === 'ar';
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [dept, setDept] = useState('biology');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [out, setOut] = useState('');

  const onFile = (f: File | null) => {
    setFile(f);
    setPreview((p) => { if (p) URL.revokeObjectURL(p); return f ? URL.createObjectURL(f) : ''; });
  };

  const run = async () => {
    setErr('');
    if (!file) { setErr(ar ? 'ارفع صورة العينة أولاً.' : 'Upload a sample image first.'); return; }
    setBusy(true); setOut('');
    try {
      const d = DEPTS.find((x) => x.id === dept)!;
      const part = await fileToPart(file, true);
      if (!('inlineData' in part) || !part.inlineData.mimeType.startsWith('image/')) throw new Error('FILE_TYPE');
      const text = await geminiGenerate({
        apiKey, model, temperature: 0.2,
        parts: [part, { text: `أنت معيد في كلية العلوم قسم ${d.ar}. الصورة لعينة عملية (${d.hint}).${note.trim() ? ` ملاحظة الطالب: ${note.trim()}` : ''}
اكتب بالعربية (والمصطلحات بالإنجليزية بين قوسين) بصيغة Markdown بالترتيب التالي:
## التعرف على العينة
اسم العينة أو أقرب تعريف، ودرجة ثقتك (عالية/متوسطة/منخفضة) مع السبب في سطر.
## التصنيف العلمي (Classification)
اذكر التصنيف الكامل إن كان ينطبق (مثل Kingdom > Phylum > Class > Order > Family > Genus > Species للكائنات، أو المجموعة/الصنف للمعادن والصخور). لو لا ينطبق اكتب "لا ينطبق".
## التعليق العملي (Lab Comments)
نقاط مرقمة مختصرة وجاهزة للكتابة في كراسة العملي: الوصف المرئي، التراكيب أو الخواص المميزة، الأهمية أو الوظيفة، وما يميزها عن العينات المشابهة.
## أسماء الأجزاء (Labels)
جدول Markdown من عمودين: الجزء الظاهر في الصورة (بالإنجليزية) واسمه ووظيفته بالعربية. اكتب فقط الأجزاء التي تظهر فعلاً.
## أسئلة شفوية متوقعة
3 أسئلة قصيرة يسألها المعيد في السكشن على هذه العينة، كل سؤال بإجابته المختصرة.
## تنبيه
اذكر في سطر واحد ما قد يغيّر التعرف (جودة الصورة، التكبير، الحاجة لاختبار إضافي).
لا تؤلف تفاصيل لا تظهر في الصورة. لو الصورة غير واضحة قل ذلك صراحة.` }],
      });
      setOut(text);
    } catch (e) { setErr(friendlyError(e, ar)); } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'مساعد السكاشن والعملي' : 'Section & Lab Assistant'} sub={ar ? 'صوّر العينة واختار القسم، وخد التعرف والتصنيف وتعليق العملي.' : 'Photograph the sample, pick the department, and get identification, classification and lab comments.'} />
      <div className={cardCls + ' no-print'}>
        <FileOrText ar={ar} text="" onText={() => {}} withText={false} file={file} onFile={onFile} accept="image/*" label={ar ? 'صورة العينة (شريحة، قطاع، معدن، صخر، تجربة)' : 'Sample image (slide, section, mineral, rock, experiment)'} />
        {preview && /* eslint-disable-next-line @next/next/no-img-element */ <img src={preview} alt="sample" className="max-h-64 rounded-xl border border-slate-300 dark:border-slate-700 mx-auto" />}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'القسم' : 'Department'}</label>
            <select className={inputCls} value={dept} onChange={(e) => setDept(e.target.value)}>
              {DEPTS.map((d) => <option key={d.id} value={d.id}>{ar ? d.ar : d.en}</option>)}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'ملاحظة (اختياري)' : 'Note (optional)'}</label>
            <input className={inputCls} value={note} onChange={(e) => setNote(e.target.value)} placeholder={ar ? 'مثلاً: تكبير 40x' : 'e.g. 40x magnification'} />
          </div>
        </div>
        <button type="button" className={btnPrimary + ' w-full'} onClick={run} disabled={busy}>{ar ? 'حلّل العينة' : 'Analyze sample'}</button>
        {busy && <Busy ar={ar} />}
        {err && <ErrorBox msg={err} />}
      </div>
      {out && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex justify-end gap-2"><CopyButton ar={ar} getText={() => out} /><PdfButton ar={ar} onClick={() => printWithTitle(ar ? 'تحليل عينة - كلية العلوم' : 'Sample analysis')} /></div>
            <div className="prose prose-sm dark:prose-invert max-w-none text-slate-900 dark:text-slate-100 leading-relaxed" data-testid="lab-output"><ReactMarkdown remarkPlugins={[remarkGfm]}>{out}</ReactMarkdown></div>
            <p className="text-[11px] font-bold text-amber-700 dark:text-amber-300">{ar ? 'التعرف بالذكاء الاصطناعي قد يخطئ. راجع النتيجة مع المعيد أو المرجع قبل ما تكتبها.' : 'AI identification can be wrong. Check it with your instructor or textbook before writing it down.'}</p>
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'تحليل العينة' : 'Sample analysis'}</h1>
            {preview && /* eslint-disable-next-line @next/next/no-img-element */ <img src={preview} alt="sample" style={{ maxHeight: '8cm' }} />}
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{out}</ReactMarkdown>
          </div>
        </>
      )}
    </div>
  );
};
