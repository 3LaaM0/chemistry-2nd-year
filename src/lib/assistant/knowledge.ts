// معلومات الموقع اللي «المساعد الرسمي لعلوم» بيرد منها.
// المصدر: سجل الأدوات (src/lib/tools.ts)، وقوائم المواد الرسمية (src/lib/curriculum.ts)،
// وصفحة الموقع نفسها. مفيش هنا أي بيانات شخصية ولا أي مفتاح.

import { TOOLS } from '@/lib/tools';
import { DEPARTMENTS, YEAR_LABELS } from '@/lib/curriculum';

export const SITE_FACTS = `اسم الموقع: «علوم» (Science) — منصة ملخصات المحاضرات وأدوات المذاكرة لطلاب كلية العلوم، جامعة الأزهر (فرع أسيوط).
الموقع عربي (RTL) وفيه زرار تحويل للإنجليزي، ووضع نهاري/ليلي، وتقدر تثبته كتطبيق على الموبايل من زرار «ثبّت التطبيق».
الصفحة الرئيسية فيها «أدوات كلية العلوم» (الأدوات اللي بتشتغل بالذكاء الاصطناعي) و«أدوات مساعدة» (تحويلات PDF و PowerPoint وصور، بتشتغل كلها على جهازك من غير إنترنت ومن غير مفتاح).
الأدوات اللي محتاجة مفتاح Gemini بتطلب من الطالب يحط مفتاحه من Google AI Studio مرة واحدة، والمفتاح بيتخزن في متصفح جهازه بس.
خصوصية: كل الملفات بتتعالج على جهاز الطالب، والموقع مش بيرفع الملفات على سيرفر. السجل (المحاضرات والملخصات) محفوظ في متصفح الطالب.
ملاحظة مهمة: الموقع مش فيه مكتبة ملفات محاضرات جاهزة. كل ملخص بيتولد من الملف اللي الطالب نفسه يرفعه، فمفيش «مواد الموقع» اللي أقدر أذاكر منها.
الأدوات اللي فيها مشكلة شائعة: لو الأداة رفضت المفتاح، الطالب يرجع من إعدادات الأداة ويحط المفتاح تاني؛ ولو الملف كبير، يستخدم نسخة أصغر.`;

function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u065F\u0670]/g, '');
}

const YEAR_WORDS: { re: RegExp; year: number }[] = [
  { re: /(اولي|اول)/, year: 1 },
  { re: /(تانيه|تاني|ثانيه|ثاني)/, year: 2 },
  { re: /(تالته|تالت|ثالثه|ثالث)/, year: 3 },
  { re: /(رابعه|رابع)/, year: 4 },
];

const SITE_HINTS = [
  'الموقع', 'موقع', 'الاداه', 'اداه', 'ازاي', 'إزاي', 'طريقه', 'طريقة', 'خطوات', 'خطوه',
  'مفتاح', 'api', 'gemini', 'جيماي', 'تفريغ', 'محاضره', 'محاضرة', 'ملخص', 'امتحان', 'اسئله',
  'أسئلة', 'قاموس', 'بطاقات', 'سكاشن', 'عملي', 'جدول', 'مذاكره', 'مذاكرة', 'pdf', 'powerpoint',
  'بوربوينت', 'تحميل', 'تثبيت', 'لغه', 'لغة', 'وضع', 'ليلي', 'نهاري', 'سجل', 'مشكله', 'مشكلة',
  'مش شغال', 'مش بيشتغل', 'خطا', 'خطأ', 'error', 'شرح الموقع',
];

/** هل السؤال عن الموقع نفسه ولا سؤال دراسة؟ (تقدير بسيط بالكلمات، مش تصنيف ذكي) */
export function looksLikeSiteQuestion(question: string): boolean {
  const q = norm(question);
  return SITE_HINTS.some((h) => q.includes(norm(h)));
}

function toolLines(): string {
  return TOOLS.map(
    (t) => `- ${t.ar}: ${t.descAr} (${t.needsKey ? 'محتاجة مفتاح Gemini' : 'من غير مفتاح'})`
  ).join('\n');
}

function departmentBlock(id: string, year?: number): string {
  const d = DEPARTMENTS.find((x) => x.id === id);
  if (!d) return '';
  const parts: string[] = [`قسم ${d.ar} (${d.en}):`];
  const years = year ? [year] : Object.keys(d.years).map(Number);
  for (const y of years) {
    const tracks = d.years[y];
    if (!tracks || !tracks.length) continue;
    const label = YEAR_LABELS[y]?.ar || `الفرقة ${y}`;
    for (const tr of tracks) {
      const courses = tr.courses.map((c) => c.n).join('، ');
      parts.push(`- ${label} — ${tr.ar}: ${courses}`);
    }
  }
  return parts.join('\n');
}

/**
 * بيجهّز المعلومات اللي بتتبعت للنموذج مع السؤال.
 * ثابت: حقائق الموقع + قائمة الأدوات.
 * حسب السؤال: مواد القسم/الفرقة اللي السؤال بيتكلم عنها، لو موجودة.
 */
export function buildSiteContext(question: string, maxChars = 6000): string {
  const q = norm(question);
  const chunks: string[] = [SITE_FACTS, '', 'الأدوات الموجودة في الموقع:', toolLines(), ''];

  const dept = DEPARTMENTS.find((d) => q.includes(norm(d.ar)) || q.includes(norm(d.en)));
  let year: number | undefined;
  const yearMention = /(فرقه|سنه|سنة|year)/.test(q);
  if (yearMention) {
    for (const y of YEAR_WORDS) {
      if (y.re.test(q)) {
        year = y.year;
        break;
      }
    }
  }

  if (dept) {
    chunks.push(departmentBlock(dept.id, year));
  } else if (year) {
    chunks.push(`الفرقة ${year} في الأقسام: ${DEPARTMENTS.map((d) => d.ar).join('، ')}.`);
  }

  const out = chunks.join('\n').trim();
  return out.length > maxChars ? out.slice(0, maxChars) : out;
}
