// Registry of tools shown on the home screen. To add a tool later, add one entry here
// (and render it in src/app/page.tsx).
export interface ToolDef {
  id: string;
  section: 'main' | 'utility';
  icon: string;
  ar: string;
  en: string;
  descAr: string;
  descEn: string;
  needsKey: boolean;
}

export const TOOLS: ToolDef[] = [
  { id: 'lecture', section: 'main', icon: 'audio', ar: 'أداة تفريغ المحاضرات', en: 'Lecture Transcription Tool', descAr: 'حوّل تسجيل أو ملف المحاضرة إلى ملخص ومذكرة منظمة بالذكاء الاصطناعي.', descEn: 'Turn a lecture recording or file into organized AI study notes.', needsKey: true },
  { id: 'quiz', section: 'main', icon: 'quiz', ar: 'مُولّد الأسئلة والامتحانات', en: 'Question & Exam Generator', descAr: 'اختيار من متعدد، صح/خطأ، مصطلح علمي، علل، أو امتحان كامل مع تصحيح فوري.', descEn: 'MCQ, true/false, terms, explain-why, or a full exam with instant grading.', needsKey: true },
  { id: 'glossary', section: 'main', icon: 'book', ar: 'قاموس المصطلحات العلمية', en: 'Scientific Terms Glossary', descAr: 'جدول بالمصطلح الإنجليزي ونطقه بالعربي ومعناه وتعريفه المختصر.', descEn: 'A table of terms with Arabic pronunciation, meaning and a short definition.', needsKey: true },
  { id: 'lab', section: 'main', icon: 'microscope', ar: 'مساعد السكاشن والعملي', en: 'Section & Lab Assistant', descAr: 'صوّر العينة وخد التعرف والتصنيف العلمي وتعليق كراسة العملي.', descEn: 'Photograph a sample for identification, classification and lab comments.', needsKey: true },
  { id: 'flashcards', section: 'main', icon: 'cards', ar: 'البطاقات الذكية', en: 'Smart Flashcards', descAr: 'بطاقات مراجعة تنقلب مع تعليم الصعب لإعادة مراجعته.', descEn: 'Flip cards with hard-card marking for re-review.', needsKey: true },
  { id: 'planner', section: 'main', icon: 'calendar', ar: 'مُخطط جدول المذاكرة', en: 'Study Schedule Planner', descAr: 'جدول يومي واقعي لحد الامتحانات مع تشيك للمتابعة. بدون مفتاح.', descEn: 'A realistic daily plan up to your exams with checkboxes. No key needed.', needsKey: false },
  { id: 'bilingual', section: 'main', icon: 'book', ar: 'ملخص ثنائي اللغة + جدول مراجعة', en: 'Bilingual Summary + Review Schedule', descAr: 'ملخص عربي وإنجليزي جنب بعض وجدول مراجعة متباعدة جاهز للطباعة.', descEn: 'Arabic and English summary side by side plus a printable spaced review schedule.', needsKey: true },
  { id: 'pdf2ppt', section: 'utility', icon: 'ppt', ar: 'PDF إلى PowerPoint', en: 'PDF to PowerPoint', descAr: 'كل صفحة تبقى شريحة بنفس الوضوح.', descEn: 'Each page becomes a slide.', needsKey: false },
  { id: 'img2pdf', section: 'utility', icon: 'pdf', ar: 'صور إلى PDF', en: 'Images to PDF', descAr: 'اجمع صور كتير في ملف PDF واحد.', descEn: 'Combine images into one PDF.', needsKey: false },
  { id: 'img2ppt', section: 'utility', icon: 'ppt', ar: 'صور إلى PowerPoint', en: 'Images to PowerPoint', descAr: 'كل صورة تبقى شريحة.', descEn: 'Each image becomes a slide.', needsKey: false },
  { id: 'pdfmerge', section: 'utility', icon: 'pdf', ar: 'دمج ملفات PDF', en: 'Merge PDFs', descAr: 'ادمج أكتر من ملف في ملف واحد بعد الترتيب.', descEn: 'Merge several PDFs into one after ordering.', needsKey: false },
  { id: 'pdfsplit', section: 'utility', icon: 'pdf', ar: 'تقسيم ملف PDF', en: 'Split PDF', descAr: 'استخرج صفحات محددة أو قسّم الملف لأجزاء.', descEn: 'Extract a page range or split into parts.', needsKey: false },
  { id: 'pdf2img', section: 'utility', icon: 'pdf', ar: 'PDF إلى صور', en: 'PDF to images', descAr: 'حوّل صفحات الـ PDF لصور JPG أو PNG.', descEn: 'Turn PDF pages into JPG or PNG.', needsKey: false },
  { id: 'compress', section: 'utility', icon: 'pdf', ar: 'ضغط الصور و PDF', en: 'Compress images and PDF', descAr: 'صغّر الحجم وشوف قبل وبعد.', descEn: 'Shrink files and see before and after.', needsKey: false },
];
