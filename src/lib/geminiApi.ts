import { SummaryMode, ChemistrySubject } from '@/types';
import { formatScientificMarkdown } from '@/lib/scientificFormatter';

export interface ProgressCallback {
  stage: 'uploading' | 'analyzing' | 'generating';
  percent: number;
  message: string;
  currentPass?: number;
  totalPasses?: number;
  pagesGeneratedSoFar?: number;
  wordsGeneratedSoFar?: number;
  modelActive?: string;
}

const UNIVERSAL_SYSTEM_INSTRUCTION = `أنت محرك التفريغ الحرفي والتدقيق الأكاديمي والعلمي الفائق المخصص لطلاب كلية العلوم (جميع الأقسام العلمية: كيمياء، فيزياء، رياضيات، أحياء، جيولوجيا وغيرها).
مهمتك الأولى والقصوى هي: **عدم اختصار أو حذف أي شيء قاله الدكتور في المحاضرة نهائياً، مع كتابة جميع أسماء المركبات والأحماض والقواعد والأدلة والقوانين العلمية بصورتها الصحيحة الكاملة في جداول منظمة وبدون أي رموز برمجية أو غريبة!**

⚠️ **القواعد الذهبية الصارمة والملزمة (اقرأها ونفذها بدقة 100%):**
1. **ممنوع نهائياً استخدام أكواد LaTeX أو علامات الدولار (\`$\` أو \`$$\` أو \`\\text\` أو \`\\frac\` أو \`\\times\` أو \`\\rho\`):**
   - إياك أن تكتب أي علامة دولار \`$\` أو \`$$\` أو أوامر مثل \`\\text{...}\` أو \`\\frac{...}{...}\` أو \`\\times\` أو \`\\log\` لأنها تظهر كرموز مشوهة!
   - بدلاً من ذلك، اكتب جميع الصيغ الكيميائية، الأسس، الأيونات، والقوانين الرياضية **بنص واضح ومباشر باستخدام رموز Unicode القياسية النظيفة فقط**، مثل:
     - الصيغ والأحماض: \`H₂SO₄\`، \`HCl\`، \`HNO₃\`، \`H₃PO₄\`، \`CH₃COOH\`، \`H₂C₂O₄\`، \`NaOH\`، \`KOH\`، \`NH₄OH\`، \`Na₂CO₃\`، \`NaHCO₃\`، \`Na₂S₂O₃\`، \`KMnO₄\`، \`K₂Cr₂O₇\`، \`AgNO₃\`، \`BaCl₂\`، \`CaCl₂\`، \`H₂O\`، \`CO₂\`.
     - الأيونات والأسس والوحدات: \`H⁺\`، \`OH⁻\`، \`10⁻³\`، \`10⁻¹⁴\`، \`cm³\`، \`mL\`، \`25°C\`، \`ρ\`، \`Δ\`.
     - العمليات والقوانين: استخدم علامات واضحة مثل \`×\` و \`÷\` و \`=\` و \`→\` و \`⇌\`، واكتب القانون كاملاً وواضحاً، مثال:
       \`المولارية (M) = عدد المولات (n) ÷ حجم المحلول باللتر (V)\`
       \`عدد المولات (n) = كتلة المادة بالجرام (m) ÷ الكتلة المولية (M.wt)\`
       \`العيارية (N) = عدد الأوزان المكافئة (Eq) ÷ حجم المحلول باللتر (V)\`
       \`الوزن المكافئ (Eq.wt) = الكتلة المولية (M.wt) ÷ التكافؤ أو عدد ذرات الهيدروجين البدول (n)\`
       \`قانون التخفيف والمعايرة: N₁ × V₁ = N₂ × V₂\`
       \`قانون الكثافة: الكثافة (ρ) = الكتلة (m) ÷ الحجم (V)\`
       \`قوانين الأس الهيدروجيني: pH = -log[H⁺] ، pOH = -log[OH⁻] ، pH + pOH = 14 (عند 25°C)\`

2. **التصحيح والتدقيق العلمي التلقائي لأسماء المركبات والأحماض والقوانين:**
   - قد يكون صوت التسجيل غير واضح أحياناً عند نطق الدكتور لاسم مركب كيميائي أو حمض أو دليل (Indicator) أو مصطلح لاتيني؛ واجبك كخبير أكاديمي أن **تصحح وتكتب الاسم العلمي الصحيح 100% بالعربية والإنجليزية مع الصيغة الكيميائية الصحيحة الكاملة** (مثال: الفينولفثالين Phenolphthalein، الميثيل البرتقالي Methyl Orange، الميثيل الأحمر Methyl Red، الإيديتا EDTA، الإيريوكروم بلاك تي Eriochrome Black T، ثيوسلفات الصوديوم Sodium Thiosulfate Na₂S₂O₃، حمض الأوكساليك Oxalic Acid H₂C₂O₄، البوراكس Borax Na₂B₄O₇·10H₂O، إلخ).

3. **وضع المركبات والأحماض والقوانين دائماً في جداول Markdown منظمة ومرتبة:**
   - كلما ورد ذكر مركبات، أحماض، قواعد، أملاح، أدلة معايرة، أو قوانين وعلاقات رياضية، **اعرضها فوراً في جداول Markdown منظمة وواضحة** حتى تكون مترتبة وسهلة المذاكرة والحفظ.

4. **التفريغ الكامل بدون أي اختصار ("رط الدكتور كله"):**
   - ممنوع التلخيص السريع أو القفز فوق الفقرات! دوّن كل ما شرحه الدكتور بالتفصيل الممل، بما في ذلك الشرح المبسط بالعامية والفصحى، الأمثلة، المسائل المحلولة خطوة بخطوة، والتنبيهات.`;

function getSubjectContext(subject?: ChemistrySubject | string): string {
  if (!subject) {
    return 'التخصص: كلية العلوم (قسم علمي غير محدد، استنتجه من محتوى المحاضرة). قم بتدوين كافة المعادلات والقوانين والمصطلحات والشروحات بدقة علمية رفيعة.';
  }
  switch (subject) {
    case 'linear_abstract_algebra':
      return 'المقرر: جبر خطي ومجرد (Linear & Abstract Algebra). ركز بدقة فائقة على الزمر والزمر الجزئية، الحلقات والحقول، الفضاءات الاتجاهية، الأنظمة الخطية (جاوس)، التركيب والاستقلال الخطي، الأساس والبعد، والمصفوفات والإثباتات خطوة بخطوة.';
    case 'organic_chemistry':
      return 'المقرر: كيمياء عضوية (Organic Chemistry). ركز بدقة على تسمية IUPAC، التفاعلات العضوية، الميكانيزمات (Mechanisms) خطوة بخطوة، التحويلات الكيميائية، الصيغ البنائية، والتشابه الفراغي (Stereochemistry).';
    case 'dynamics':
      return 'المقرر: ديناميكا (Dynamics). ركز على قوانين الحركة، السرعة والعجلة في الإحداثيات المختلفة، قوانين نيوتن، الشغل والطاقة، كمية الحركة والتصادم، والحركة الدورانية مع خطوات الحل والوحدات.';
    case 'physics':
      return 'المقرر: فيزياء (Physics). ركز على النصوص العلمية للقوانين الفيزيائية، الصيغ الرياضية، الإثباتات والاشتقاقات التفصيلية، الوحدات القياسية، والتطبيقات والمسائل المحلولة.';
    case 'calculus':
      return 'المقرر: تفاضل وتكامل (Calculus). ركز على مجال التعريف، النهايات والاتصال، المشتقات الجزئية والكلية، قاعدة السلسلة، مفكوك تايلور، والتكاملات الثنائية والثلاثية وتغيير حدود وترتيب التكامل خطوة بخطوة.';
    default:
      return `${subject}. ركز على المصطلحات والقوانين والتعريفات والأمثلة الخاصة بهذا المقرر كما ذكرها الدكتور، وصحح الأسماء العلمية والرموز.`;
  }
}

/**
 * Format minutes into MM:SS or HH:MM:SS label
 */
function formatMinLabel(min: number): string {
  const m = Math.max(0, Math.round(min));
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(m)}:00`;
}

/**
 * Build explicit 5-minute interval list for a given time range [startMin, endMin]
 */
function buildFiveMinuteIntervals(startMin: number, endMin: number): string[] {
  const intervals: string[] = [];
  const step = 5;
  let current = startMin;
  while (current < endMin) {
    const next = Math.min(current + step, endMin);
    intervals.push(`[${formatMinLabel(current)} - ${formatMinLabel(next)}]`);
    current = next;
  }
  return intervals;
}

/**
 * Detect exact audio/video duration in browser before uploading
 */
export async function getMediaDurationSeconds(file: File): Promise<number | null> {
  if (typeof window === 'undefined') return null;
  const isAudioOrVideo =
    file.type.startsWith('audio/') ||
    file.type.startsWith('video/') ||
    /\.(mp3|m4a|wav|aac|ogg|flac|mp4|mkv|webm|mov)$/i.test(file.name);

  if (!isAudioOrVideo) return null;

  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const media = document.createElement(file.type.startsWith('video/') ? 'video' : 'audio');
    media.preload = 'metadata';

    const cleanup = () => {
      media.removeAttribute('src');
      media.load();
      URL.revokeObjectURL(url);
    };

    const timer = setTimeout(() => {
      cleanup();
      resolve(null);
    }, 5000);

    media.onloadedmetadata = () => {
      clearTimeout(timer);
      const dur = media.duration;
      cleanup();
      if (dur && isFinite(dur) && dur > 0) {
        resolve(Math.round(dur));
      } else {
        resolve(null);
      }
    };

    media.onerror = () => {
      clearTimeout(timer);
      cleanup();
      resolve(null);
    };

    media.src = url;
  });
}

/**
 * Build prompt for non-comprehensive single-pass modes (exam_focus, definitions, quick_capsule)
 */
function getSingleModePrompt(mode: SummaryMode, subject?: ChemistrySubject | string, extraNotes?: string): string {
  const subjectText = getSubjectContext(subject);
  let modeSpecific = '';

  switch (mode) {
    case 'exam_focus':
      modeSpecific = `[نظام التفريغ المطلوب: تركيز الامتحانات والنقاط الهامة - تفصيل كامل]
ركز بأقصى درجة على كل ما حذر منه الدكتور وتلميحات الامتحانات والنقاط المحورية في المحاضرة بالكامل من أول دقيقة لآخر دقيقة:
1. 🔥 **تنبيهات الدكتور المؤكدة لمواضع أسئلة الميدتيرم والفاينال**: اذكر كل جزئية قال عنها الدكتور "مهمة" أو "موضع سؤال" أو كررها، مع شرحها بالتفصيل الكامل.
2. 📊 **المقارنات والفروق الجوهرية والرسومات/التراكيب الهامة**: ضعها في جداول مفصلة.
3. ❓ **بنك أسئلة امتحانات شامل وموسع (30 سؤالاً متنوعاً: MCQ، مقالي، علل، قارن، عرّف)** مع الإجابات النموذجية التفصيلية الكاملة لكل سؤال.`;
      break;

    case 'definitions':
      modeSpecific = `[نظام التفريغ المطلوب: حصر شامل لكافة التعريفات والمصطلحات والتقسيمات والمقارنات]
قم بمسح المحاضرة من الدقيقة الأولى للدقيقة الأخيرة واستخرج كل مصطلح وتعريف وتقسيم دون ترك أي كلمة:
1. 🏷️ **المسرد الشامل للمصطلحات والتعريفات العلمية واللاتينية**: جدول ضخم يضم (المصطلح بالإنجليزية/اللاتينية | النطق والترجمة بالعربية | الشرح الأكاديمي والتعريف الكامل كما قاله الدكتور).
2. 📊 **جداول المقارنات والفروق التفصيلية**: كافة المقارنات بين الأنواع أو الأنسجة أو التراكيب أو القوانين.
3. 🌿 **التصنيفات والتقسيمات الهرمية والمعادلات/القوانين**: مشروحة بالكامل وبالتفصيل.`;
      break;

    case 'quick_capsule':
      modeSpecific = `[نظام التفريغ المطلوب: كبسولة المراجعة السريعة الشاملة]
لخص المحاضرة بالكامل في نقاط مكثفة ومنظمة جداً تغطي جميع محاور المحاضرة للمراجعة المركزة:
1. ⚡ **ملخص المحاور الأساسية للمحاضرة بالترتيب** (تغطية شاملة ومركزة لكل محور).
2. 🧠 **خريطة المفاهيم وأهم القوانين/التعريفات التي لا يخلو منها امتحان**.
3. ✅ **أهم 15 سؤال مراجعة سريعة بالإجابات**.`;
      break;

    default:
      modeSpecific = '';
  }

  const notesText = extraNotes?.trim()
    ? `\n\n[ملاحظات إضافية خاصة من الطالب]:\n${extraNotes.trim()}`
    : '';

  return `${subjectText ? `[سياق المادة]:\n${subjectText}\n\n` : ''}${modeSpecific}${notesText}\n\nابدأ الآن في صياغة الوثيقة بأعلى درجات التفصيل والتنسيق الأكاديمي.`;
}

/**
 * Build prompts for the Multi-Stage Exhaustive Transcription Engine (Comprehensive Mode, length follows the lecture)
 */
interface TranscriptionPassPlan {
  passIndex: number;
  totalPasses: number;
  titleAr: string;
  prompt: string;
}

function buildComprehensiveMultiPassPlan(
  durationSeconds: number | null,
  isAudioOrVideo: boolean,
  subject?: ChemistrySubject | string,
  extraNotes?: string
): TranscriptionPassPlan[] {
  const subjectText = getSubjectContext(subject);
  const notesText = extraNotes?.trim()
    ? `\n[ملاحظات إضافية خاصة من الطالب للتركيز عليها]: ${extraNotes.trim()}\n`
    : '';

  const plans: TranscriptionPassPlan[] = [];

  if (isAudioOrVideo && durationSeconds && durationSeconds > 20 * 60) {
    const totalMinutes = Math.ceil(durationSeconds / 60);

    // Determine how many chronological segments to split the lecture into (each ~25-35 mins)
    let numAudioSegments = 2;
    if (totalMinutes > 105) {
      numAudioSegments = 4; // e.g., 120 mins -> 4 segments of 30 mins + 1 glossary pass = 5 passes
    } else if (totalMinutes > 55) {
      numAudioSegments = 3; // e.g., 90 mins -> 3 segments of 30 mins + 1 glossary pass = 4 passes
    } else {
      numAudioSegments = 2; // e.g., 45 mins -> 2 segments + 1 glossary pass = 3 passes
    }

    // Round segment boundaries to clean 5-minute multiples
    const rawSegmentLen = totalMinutes / numAudioSegments;
    const segmentLen = Math.max(15, Math.round(rawSegmentLen / 5) * 5);

    const boundaries: Array<{ start: number; end: number }> = [];
    let cur = 0;
    for (let i = 0; i < numAudioSegments; i++) {
      const next = i === numAudioSegments - 1 ? totalMinutes : Math.min(totalMinutes, cur + segmentLen);
      if (next > cur) {
        boundaries.push({ start: cur, end: next });
        cur = next;
      }
    }

    const totalPasses = boundaries.length + 1; // +1 for the final Appendices pass

    boundaries.forEach((seg, idx) => {
      const passNum = idx + 1;
      const intervals = buildFiveMinuteIntervals(seg.start, seg.end);
      const intervalsListText = intervals
        .map((intv, i) => `   ${i + 1}. الفترة الزمنية ${intv}`)
        .join('\n');

      const isFirst = idx === 0;

      const prompt = `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة ${passNum} من ${totalPasses}: التفريغ التفصيلي الكامل للدقائق من ${formatMinLabel(seg.start)} إلى ${formatMinLabel(seg.end)}]

⚠️ **تعليمات حاسمة وملزمة (اقرأها بعناية فائقة):**
أنت الآن تقوم بتفريغ **القسم رقم (${passNum}) فقط** من المحاضرة، والممتد زمنياً من الدقيقة **${formatMinLabel(seg.start)}** وحتى الدقيقة **${formatMinLabel(seg.end)}** (من إجمالي ${totalMinutes} دقيقة).
الهدف هو إخراج **ملزمة تفريغ كاملة** (طولها يتبع حجم شرح الدكتور بلا أي سقف) تشمل **كل كلمة وكل فكرة وكل تفصيلة وكل مثال ("رط الدكتور كله")** قاله الدكتور في هذه الفترة الزمنية بدون أي اختصار إطلاقاً!

${isFirst ? `ابدأ أولاً بـ:
# عنوان المحاضرة الشامل (استنتجه بدقة من كلام الدكتور)
ثم اكتب **خريطة المحاور الرئيسية للمحاضرة** في نقاط سريعة، ثم ابدأ فوراً في التفريغ الزمني المفصل أدناه:\n` : `استكمل مباشرةً من حيث توقف القسم السابق (عند الدقيقة ${formatMinLabel(seg.start)}) دون مقدمات مكررة:\n`}

### 📋 الفترات الزمنية المطلوب تفريغها بالكامل في هذه المرحلة (فترة تلو الأخرى بالترتيب):
${intervalsListText}

🔴 **طريقة الكتابة الإلزامية لكل فترة من الفترات الخمسية أعلاه:**
يجب عليك كتابة قسم مستقل ومفصل لكل فترة 5 دقائق كالتالي:

## ⏱️ الفترة الزمنية [MM:SS - MM:SS]: (اكتب هنا عنوان الموضوع الذي يشرحه الدكتور في هذه الدقائق)

### 1. 🎙️ التفريغ الكامل لكلام الدكتور وشرحه (كل ما قاله، بلا حذف):
- اكتب **كل ما قاله الدكتور وشرحه في هذه الفترة**، جملةً بجملة وفكرةً بفكرة، بما فيها استطراداته وأمثلته وتشبيهاته وتوضيحاته بالعامية، وأي جملة كررها أو أكد عليها.
- **الطول يتبع كلام الدكتور:** لا يوجد حد أدنى ولا حد أقصى لعدد الكلمات أو الصفحات. إذا شرح كثيراً فاكتب كثيراً، وإذا قال القليل فاكتب القليل. المهم ألا يضيع أي شرح قاله، وألا تضيف شيئاً لم يقله.
- **ممنوع التلخيص أو الاختصار أو دمج الأفكار** على حساب كلام الدكتور.

🖍️ **تمييز النقاط المهمة (إلزامي):** أي جملة أو معلومة أو تعريف أو رقم قال عنه الدكتور (بأي صيغة) إنه "مهم" أو "ركزوا" أو "موضع سؤال" أو "بيجي في الامتحان" أو "حافظوه" أو كرره للتأكيد، لازم تحطه بين علامتين \`==\` هكذا: \`==النص المهم هنا==\` (داخل التفريغ وداخل الجداول كمان). علّم **فقط** ما أكد عليه الدكتور فعلاً، ولا تعلّم غيره.

### 2. 📊 جداول الحفظ لهذا القسم:
- ضع تحت كل قسم **جدولاً واحداً على الأقل** (أو أكثر لو المحتوى يستحق) يساعد الطالب على حفظ ما ورد في هذا القسم بالذات، بالشكل الأنسب للمحتوى: (مصطلح ← معناه) أو (مقارنة بين شيئين) أو (خطوات/مراحل) أو (تصنيف/أنواع) أو (قانون ← رموزه ووحدته). كل ما في الجدول يجب أن يكون مما ورد في القسم فقط، بدون إضافة من عندك.
- **إلزامي عند وجود مركبات أو أحماض أو قواعد أو كواشف/أدلة**: جدول بـ \`| الاسم بالعربية | الاسم بالإنجليزية | الصيغة الكيميائية | النوع والخواص كما شرحها الدكتور |\`.
- **إلزامي عند وجود قوانين أو علاقات رياضية أو تحويلات وحدات**: جدول بـ \`| اسم القانون | القانون بالكلمات | الصيغة بالرموز (مثل M = n ÷ V) | دلالة الرموز والوحدات |\` بدون أي LaTeX أو \`$\`.

---
⚠️ **تنبيه نهائي لهذه المرحلة:**
- **ممنوع نهائياً** كتابة \`$\` أو \`$$\` أو \`\\text\` أو \`\\frac\` أو \`\\times\`! اكتب الصيغ والقوانين برموز واضحة (\`H₂SO₄\`, \`HCl\`, \`NaOH\`, \`H⁺\`, \`OH⁻\`, \`10⁻³\`, \`×\`, \`÷\`, \`25°C\`).
- غطِّ جميع الفترات من ${formatMinLabel(seg.start)} إلى ${formatMinLabel(seg.end)} بالكامل وبنفس المستوى من التفصيل والغزارة.
- **لا تنتقل لما بعد الدقيقة ${formatMinLabel(seg.end)}** في هذه المرحلة، و**لا تكتب المسرد النهائي أو بنك الأسئلة الآن** (سيتم كتابتهما في المرحلة الأخيرة). صبّ تركيزك 100% على تفريغ كلام الدكتور كاملاً من ${formatMinLabel(seg.start)} إلى ${formatMinLabel(seg.end)}!`;

      plans.push({
        passIndex: passNum,
        totalPasses,
        titleAr: `تفريغ القسم ${passNum} (الدقائق ${formatMinLabel(seg.start)} - ${formatMinLabel(seg.end)})`,
        prompt,
      });
    });

    // Final Pass: Exhaustive Glossary + Compounds Table + Laws Table + Comparisons + Exam Warnings + Question Bank
    const finalPassNum = totalPasses;
    const finalPrompt = `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة الأخيرة (${finalPassNum} من ${totalPasses}): الصفحات الأخيرة الشاملة (جداول التعريفات + المركبات والأحماض + القوانين الكاملة + المقارنات + تنبيهات الامتحانات + بنك الأسئلة)]

لقد قمنا في المراحل السابقة بتفريغ شرح المحاضرة كاملاً من الدقيقة 00:00 إلى ${formatMinLabel(totalMinutes)}.
الآن، المطلوب منك كتابة **الصفحات الأخيرة الختامية للوثيقة** بشكل شامل ومفصل جداً يغطي المحاضرة من أولها لآخرها (بالطول الذي يحتاجه محتوى المحاضرة، بدون أي عدد صفحات محدد)، مع **منع استخدام رموز LaTeX مثل \`$\` أو \`\\text\` أو \`\\frac\` نهائياً**:

---

# 📚 الملاحق النهائية الشاملة للمحاضرة (التعريفات • المركبات والقوانين • المقارنات • تنبيهات الامتحان • بنك الأسئلة)

## 🏷️ أولاً: المسرد الشامل لكافة التعريفات والمصطلحات والتقسيمات العلمية واللاتينية
- قم بعمل جدول شامل ومفصل يضم **جميع** المصطلحات والتعريفات والأسماء العلمية/اللاتينية التي ذُكرت طوال المحاضرة من أول دقيقة لآخر دقيقة بدون استثناء:
| المصطلح العلمي / اللاتيني (Term) | الترجمة والنطق بالعربية | التعريف العلمي الكامل والشرح كما قاله الدكتور في المحاضرة |
| :--- | :--- | :--- |
(اكتب جميع المصطلحات والتعريفات بالتفصيل الكامل — لا تترك أي مصطلح ذكره الدكتور).

## 🧪 ثانياً: الجدول الشامل للمركبات الكيميائية، الأحماض، القواعد، الأملاح، والأدلة (بأسمائها وصيغها الصحيحة)
- إذا تضمنت المحاضرة أي مركبات كيميائية أو أحماض أو قواعد أو كواشف/أدلة أو جزيئات حيوية، اجمعها كلها هنا في جدول مرجعي منظم وباسمها العلمي الصحيح 100%:
| الاسم العلمي بالعربية | الاسم العلمي بالإنجليزية | الصيغة الكيميائية الصحيحة (بدون $) | النوع والخواص والأهمية في المحاضرة |
| :--- | :--- | :--- | :--- |

## 📐 ثالثاً: الجدول الشامل لجميع القوانين، المعادلات، العلاقات الرياضية، ووحدات القياس (مرتبة وكاملة)
- اجمع كل قانون أو معادلة أو علاقة رياضية أو تحويل وحدات ذُكر في المحاضرة في هذا الجدول المرتب، واكتب القانون كاملاً بالكلمات وبالرموز الواضحة (استخدم \`×\` و \`÷\` و \`=\` بدون \`\\frac\` أو \`$\`):
| اسم القانون / العلاقة | القانون الكامل بالكلمات (عربي) | الصيغة الرياضية الكاملة بالرموز الواضحة | دلالة الرموز ووحدات القياس وملاحظات المسائل |
| :--- | :--- | :--- | :--- |

## 📊 رابعاً: جداول المقارنات والفروق العلمية الشاملة
- أنشئ جداول مقارنة تفصيلية لكل الأشياء التي قارن بينها الدكتور في المحاضرة (مثل: مقارنات بين الأنسجة، الكائنات، الطفيليات، التفاعلات، الأحماض القوية والضعيفة، الأدلة، أو الأنواع المختلفة).

## ⚠️ خامساً: تنبيهات الامتحانات والنقاط الهامة والحرجة (Exam Alerts)
- احصر كل نقطة قال عنها الدكتور في التسجيل: "مهمة"، "بتيجي في الامتحان"، "ركزوا عليها"، "موضع سؤال في الميدتيرم أو الفاينال"، أو كررها للتأكيد، واشرح كل نقطة منها بالتفصيل مع توضيح الخدع أو الفروق الدقيقة التي قد يقع فيها الطالب. اكتب نص كل نقطة بين علامتي \`==\` ليظهر مظللاً.

## ❓ سادساً: بنك الأسئلة الشامل للمحاضرة مع الإجابات النموذجية الكاملة
قم بإعداد بنك أسئلة امتحانات شامل وموسع يغطي كل ركن في المحاضرة مع الإجابة النموذجية المفصلة لكل سؤال:
1. **أسئلة الاختيار من متعدد (MCQ)**: (15 سؤالاً متدرج الصعوبة مع الاختيارات والإجابة الصحيحة والتعليل).
2. **أسئلة مقالية ومسائل وتطبيقات (Essay & Problems)**: (6 أسئلة مقالية/مسائل شاملة مع الحل النموذجي الكامل خطوة بخطوة).
3. **أسئلة علل / فسر علمياً (Give Reasons)**: (6 أسئلة علل من صميم شرح الدكتور مع الإجابة النموذجية).
4. **أسئلة قارن وعرّف وما الفرق بين**: (5 أسئلة مع إجاباتها النموذجية).`;

    plans.push({
      passIndex: finalPassNum,
      totalPasses,
      titleAr: 'إعداد المسرد الشامل للتعريفات والمقارنات وتنبيهات الامتحانات وبنك الأسئلة',
      prompt: finalPrompt,
    });

    return plans;
  }

  // Fallback for Audio/Video where browser metadata didn't give exact seconds, OR large Documents/PDFs:
  // Use 4-Pass Percentage-Based Chronological Segmentation (3 lecture parts + 1 final glossary/exam pass)
  const totalPasses = isAudioOrVideo ? 4 : 3;

  if (isAudioOrVideo) {
    // Pass 1: First Third (0% -> 35%)
    plans.push({
      passIndex: 1,
      totalPasses: 4,
      titleAr: 'تفريغ القسم الأول من المحاضرة (الثلث الأول بالتفصيل الممل)',
      prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة 1 من 4: التفريغ التفصيلي الكامل للثلث الأول من تسجيل المحاضرة]

⚠️ **تعليمات صارمة وملزمة:**
أنت الآن تقوم بتفريغ **الثلث الأول فقط (من بداية التسجيل 00:00 وحتى نهاية الثلث الأول من وقت المحاضرة)**.
المطلوب كتابة تفريغ كامل وحرفي (طوله يتبع شرح الدكتور بلا سقف) يشمل **كل ما قاله الدكتور ("رط الدكتور كله")** بدون أي اختصار:
1. ابدأ بـ \`# عنوان المحاضرة الشامل\` وخريطة المحاور الرئيسية.
2. قسّم الثلث الأول من المحاضرة إلى **فترات زمنية كل 5 دقائق** (\`[00:00 - 05:00]\`, \`[05:00 - 10:00]\`, \`[10:00 - 15:00]\`... إلخ).
3. في كل فترة 5 دقائق، اكتب قسمين مفصلين:
   - **🎙️ التفريغ الكامل والشامل لكلام وشرح الدكتور**: كل ما قاله الدكتور، استطراداته، شرحه بالعامية والفصحى، الأمثلة، التشبيهات، والتأكيدات في هذه الدقائق الخمس.
   - **📊 جداول الحفظ لهذه الفترة (جدول واحد على الأقل، مما قاله الدكتور فقط)**: ضع أي مركبات أو أحماض أو قواعد أو كواشف في جدول باسمها الصحيح وصيغتها الكيميائية السليمة، وضع أي قوانين أو علاقات رياضية في جدول مرتب يكتب القانون كاملاً بالكلمات وبالرموز الواضحة (ممنوع استخدام رموز LaTeX مثل \`$\` أو \`\\text\` أو \`\\frac\`).
4. لا تنتقل للثلث الأوسط ولا تكتب المسرد النهائي أو الأسئلة الآن.
5. علّم بـ \`==النص==\` كل ما قال عنه الدكتور "مهم" أو "ركزوا" أو "موضع سؤال" أو "بيجي في الامتحان" أو كرره للتأكيد (في التفريغ وفي الجداول)، ولا تعلّم غيره.`,
    });

    // Pass 2: Middle Third (35% -> 70%)
    plans.push({
      passIndex: 2,
      totalPasses: 4,
      titleAr: 'تفريغ القسم الثاني من المحاضرة (الثلث الأوسط بالتفصيل الممل)',
      prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة 2 من 4: التفريغ التفصيلي الكامل للثلث الأوسط من تسجيل المحاضرة]

⚠️ **تعليمات صارمة وملزمة:**
استكمل الآن تفريغ **الثلث الأوسط من تسجيل المحاضرة (من نهاية الثلث الأول وحتى نهاية الثلث الثاني من وقت المحاضرة)**.
1. قسّم هذا الجزء أيضاً إلى **فترات زمنية متتالية كل 5 دقائق** بالتوقيت الفعلي في التسجيل.
2. في كل فترة 5 دقائق، اكتب بالتفصيل الممل:
   - **🎙️ التفريغ الكامل والشامل لكلام وشرح الدكتور**: كل جملة، كل فكرة، كل شرح، وكل مثال أو تعليق قاله الدكتور ("رط الدكتور كله") دون حذف أو قفز فوق أي دقيقة.
   - **📊 جداول الحفظ لهذه الفترة (جدول واحد على الأقل، مما قاله الدكتور فقط)**: ضع كافة المركبات والأحماض والقوانين في جداول منظمة وباسمها العلمي الصحيح بدون أي علامات \`$\` أو \`\\text\` أو \`\\frac\`.
3. لا تكتب الخاتمة أو المسرد النهائي الآن.
4. علّم بـ \`==النص==\` كل ما قال عنه الدكتور "مهم" أو "ركزوا" أو "موضع سؤال" أو "بيجي في الامتحان" أو كرره للتأكيد (في التفريغ وفي الجداول)، ولا تعلّم غيره.`,
    });

    // Pass 3: Final Third (70% -> 100%)
    plans.push({
      passIndex: 3,
      totalPasses: 4,
      titleAr: 'تفريغ القسم الثالث والأخير من شرح المحاضرة (حتى آخر دقيقة)',
      prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة 3 من 4: التفريغ التفصيلي الكامل للثلث الأخير من المحاضرة حتى نهايتها]

⚠️ **تعليمات صارمة وملزمة:**
استكمل الآن تفريغ **الثلث الأخير من تسجيل المحاضرة وحتى آخر ثانية في التسجيل**.
1. قسّم هذا الجزء إلى **فترات زمنية متتالية كل 5 دقائق** حتى نهاية التسجيل.
2. في كل فترة 5 دقائق، اكتب بالتفصيل الكامل:
   - **🎙️ التفريغ الكامل والشامل لكلام وشرح الدكتور**: كل ما قاله الدكتور في هذا الجزء الأخير، الأمثلة، الملاحظات، وأي كلام ختامي أو نصائح للامتحان.
   - **📊 جداول الحفظ لهذه الفترة (جدول واحد على الأقل، مما قاله الدكتور فقط)**: ضع كافة المركبات والأحماض والقوانين في جداول منظمة وباسمها العلمي الصحيح بدون أي علامات \`$\` أو \`\\text\` أو \`\\frac\`.`,
    });
  } else {
    // Document / PDF: 2 Detailed Content Passes + 1 Final Glossary/Exam Pass
    plans.push({
      passIndex: 1,
      totalPasses: 3,
      titleAr: 'تفريغ وشرح النصف الأول من الملف بالتفصيل الكامل',
      prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة 1 من 3: الشرح والتفريغ المستفيض للنصف الأول من المحاضرة/الملف]
قم بتفريغ وشرح النصف الأول من هذا الملف بالتفصيل الممل والكامل دون ترك أي سطر أو معلومة أو مصطلح، مع وضع جميع المركبات والأحماض والقوانين في جداول منظمة وباسمها الصحيح وبدون أي رموز LaTeX (\`$\` أو \`\\text\` أو \`\\frac\`).`,
    });

    plans.push({
      passIndex: 2,
      totalPasses: 3,
      titleAr: 'تفريغ وشرح النصف الثاني من الملف بالتفصيل الكامل',
      prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة 2 من 3: الشرح والتفريغ المستفيض للنصف الثاني من المحاضرة/الملف]
استكمل تفريغ وشرح النصف الثاني والأخير من هذا الملف بالتفصيل الممل والكامل دون ترك أي فقرة أو معلومة أو معادلة، مع وضع جميع المركبات والأحماض والقوانين في جداول منظمة وباسمها الصحيح وبدون أي رموز LaTeX (\`$\` أو \`\\text\` أو \`\\frac\`).`,
    });
  }

  // Final Pass: Glossary, Compounds, Laws, Comparisons, Exam Alerts, Question Bank
  plans.push({
    passIndex: totalPasses,
    totalPasses,
    titleAr: 'إعداد المسرد الشامل وجداول المركبات والقوانين والمقارنات وبنك الأسئلة',
    prompt: `${subjectText ? `[سياق المادة]:\n${subjectText}\n` : ''}${notesText}
[مهمة التفريغ الشامل المتكامل - المرحلة الأخيرة (${totalPasses} من ${totalPasses}): الصفحات الأخيرة الشاملة]

الآن، اكتب **الصفحات الأخيرة الختامية للوثيقة** بحيث تغطي المحاضرة بالكامل من أولها لآخرها بالتفصيل الشديد (مع منع استخدام رموز LaTeX مثل \`$\` أو \`\\text\` أو \`\\frac\` نهائياً):

# 📚 الملاحق النهائية الشاملة للمحاضرة (التعريفات • المركبات والقوانين • المقارنات • تنبيهات الامتحان • بنك الأسئلة)

## 🏷️ أولاً: المسرد الشامل لكافة التعريفات والمصطلحات والتقسيمات العلمية واللاتينية
- جدول شامل يجمع كافة المصطلحات والتعريفات والأسماء العلمية/اللاتينية التي ذُكرت في المحاضرة كلها (المصطلح بالإنجليزية/اللاتينية | المعنى بالعربية | التعريف والشرح العلمي الكامل كما قاله الدكتور).

## 🧪 ثانياً: الجدول الشامل للمركبات الكيميائية، الأحماض، القواعد، الأملاح، والأدلة (بأسمائها وصيغها الصحيحة)
- جدول شامل يضم كل مركب أو حمض أو قاعدة أو دليل ذُكر في المحاضرة: (الاسم العلمي بالعربية | الاسم بالإنجليزية | الصيغة الكيميائية الصحيحة | النوع والخواص والأهمية).

## 📐 ثالثاً: الجدول الشامل لجميع القوانين، المعادلات، العلاقات الرياضية، ووحدات القياس (مرتبة وكاملة)
- جدول شامل يضم كل قانون أو علاقة رياضية في المحاضرة: (اسم القانون | القانون الكامل بالكلمات | الصيغة الرياضية الكاملة بالرموز الواضحة بدون $ | دلالة الرموز ووحدات القياس).

## 📊 رابعاً: جداول المقارنات والفروق العلمية الشاملة
- جداول مقارنة تفصيلية لكل المفاهيم والتراكيب والأنواع التي تمت المقارنة بينها في المحاضرة.

## ⚠️ خامساً: تنبيهات الامتحانات والنقاط المحورية (Exam Alerts)
- كل نقطة قال عنها الدكتور "مهمة"، "ركزوا هنا"، "موضع سؤال في الميدتيرم أو الفاينال"، مع شرحها بالتفصيل، واكتب نص كل نقطة بين علامتي \`==\` ليظهر مظللاً.

## ❓ سادساً: بنك الأسئلة الشامل مع الإجابات النموذجية الكاملة
- 15 سؤال اختيار من متعدد (MCQ) مع الإجابة الصحيحة والتعليل.
- 6 أسئلة مقالية ومسائل شاملة مع الإجابات النموذجية الكاملة.
- 6 أسئلة علل / فسر علمياً مع الإجابات النموذجية.
- 5 أسئلة قارن وعرّف مع الإجابات النموذجية.`,
  });

  return plans;
}

/**
 * Fetch the exact list of available models supported by this specific user's API key
 */
export async function getLiveAvailableModels(apiKey: string): Promise<string[]> {
  const versions = ['v1beta', 'v1'];
  for (const ver of versions) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/${ver}/models?key=${apiKey}`);
      if (res.ok) {
        const data = await res.json();
        const models = (data.models || [])
          .filter((m: { supportedGenerationMethods?: string[] }) =>
            m.supportedGenerationMethods?.includes('generateContent')
          )
          .map((m: { name: string }) => m.name.replace(/^models\//, ''));

        if (models.length > 0) {
          console.log(`[Gemini API] Verified active models for this key (${ver}):`, models);
          return models;
        }
      }
    } catch (e) {
      console.warn(`[Gemini API] Failed to list models in ${ver}:`, e);
    }
  }
  return [];
}

/**
 * Build a strictly prioritized list of high-capacity models (65,536 token output models first!)
 * Excludes lite, tts, image, embedding, and experimental low-limit models.
 */
function buildPrioritizedModelList(liveModels: string[]): string[] {
  const isExcluded = (m: string) => {
    const lower = m.toLowerCase();
    return (
      lower.includes('lite') ||
      lower.includes('tts') ||
      lower.includes('image') ||
      lower.includes('vision') ||
      lower.includes('embedding') ||
      lower.includes('aqa') ||
      lower.includes('robotics') ||
      lower.includes('computer-use') ||
      lower.includes('live') ||
      lower.includes('thinking-exp') ||
      lower.includes('learnlm') ||
      lower.includes('gemma')
    );
  };

  const validLive = liveModels.filter((m) => !isExcluded(m));

  // Preferred exact high-capacity models in priority order:
  // 1. Gemini 2.5 Flash (65,536 max output tokens + high RPM/TPM + deep audio comprehension)
  // 2. Gemini 2.5 Pro (65,536 max output tokens + deepest reasoning)
  // 3. Gemini 3 Flash / Pro (if available on key)
  // 4. Gemini 2.0 Flash
  // 5. Latest aliases as fallback
  const priorityOrder = [
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.5-flash-preview-05-20',
    'gemini-2.5-flash-preview-04-17',
    'gemini-2.5-pro-preview-06-05',
    'gemini-2.5-pro-preview-05-06',
    'gemini-3-flash-preview',
    'gemini-3.1-pro-preview',
    'gemini-2.0-flash',
    'gemini-2.0-flash-001',
    'gemini-flash-latest',
    'gemini-pro-latest',
    'gemini-1.5-pro-latest',
    'gemini-1.5-flash-latest',
  ];

  const candidates: string[] = [];

  // 1. Add models from priorityOrder that exist in validLive
  for (const pref of priorityOrder) {
    if (validLive.includes(pref) && !candidates.includes(pref)) {
      candidates.push(pref);
    }
  }

  // 2. Add any other 2.5 or 3.x models from validLive
  for (const m of validLive) {
    if ((m.includes('2.5') || m.includes('3.')) && !candidates.includes(m)) {
      candidates.push(m);
    }
  }

  // 3. Add any other remaining valid live models
  for (const m of validLive) {
    if (!candidates.includes(m)) {
      candidates.push(m);
    }
  }

  // 4. Ensure standard fallbacks are present even if ListModels failed
  for (const fallback of priorityOrder) {
    if (!candidates.includes(fallback)) {
      candidates.push(fallback);
    }
  }

  return candidates;
}

/**
 * Determine optimal maxOutputTokens for a given model name
 */
function getMaxOutputTokensForModel(model: string): number {
  if (
    model.includes('2.5') ||
    model.includes('3.') ||
    model === 'gemini-flash-latest' ||
    model === 'gemini-pro-latest'
  ) {
    return 65536;
  }
  return 8192;
}

/**
 * Format friendly model name for UI display
 */
function getFriendlyModelName(model: string): string {
  if (model.includes('2.5-pro')) return 'Gemini 2.5 Pro (فائق العمق - 65K)';
  if (model.includes('2.5-flash')) return 'Gemini 2.5 Flash (فائق السعة - 65K)';
  if (model.includes('3.1-pro') || model.includes('3-pro')) return 'Gemini 3 Pro (65K)';
  if (model.includes('3-flash')) return 'Gemini 3 Flash (65K)';
  if (model.includes('2.0-flash')) return 'Gemini 2.0 Flash';
  if (model === 'gemini-pro-latest') return 'Gemini Pro (فائق السعة)';
  if (model === 'gemini-flash-latest') return 'Gemini Flash (فائق السعة)';
  return model;
}

/**
 * Upload large media file (Audio/Video/PDF) to Google Gemini File API
 */
async function uploadToGeminiFilesAPI(
  file: File,
  apiKey: string,
  onProgress?: (progress: ProgressCallback) => void
): Promise<{ fileUri: string; mimeType: string }> {
  const mimeType = file.type || 'audio/mp3';
  const size = file.size;

  onProgress?.({
    stage: 'uploading',
    percent: 10,
    message: `جاري بدء اتصال الرفع المباشر مع Google Gemini (${(size / (1024 * 1024)).toFixed(1)} MB)...`,
  });

  // Step 1: Initialize Resumable Upload
  const initRes = await fetch(
    `https://generativelanguage.googleapis.com/upload/v1beta/files?key=${apiKey}`,
    {
      method: 'POST',
      headers: {
        'X-Goog-Upload-Protocol': 'resumable',
        'X-Goog-Upload-Command': 'start',
        'X-Goog-Upload-Header-Content-Length': size.toString(),
        'X-Goog-Upload-Header-Content-Type': mimeType,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        file: {
          display_name: file.name,
        },
      }),
    }
  );

  if (!initRes.ok) {
    const errText = await initRes.text();
    throw new Error(`فشل بدء رفع الملف إلى Gemini (${initRes.status}): ${errText}`);
  }

  const uploadUrl = initRes.headers.get('x-goog-upload-url');
  if (!uploadUrl) {
    throw new Error('لم يتم استلام رابط رفع الملف من خوادم Google');
  }

  onProgress?.({
    stage: 'uploading',
    percent: 25,
    message: 'جاري نقل بيانات المحاضرة إلى مساحة التحليل الذكية...',
  });

  // Step 2: Upload File Binary
  const arrayBuffer = await file.arrayBuffer();
  const uploadRes = await fetch(uploadUrl, {
    method: 'POST',
    headers: {
      'Content-Length': size.toString(),
      'X-Goog-Upload-Offset': '0',
      'X-Goog-Upload-Command': 'upload, finalize',
    },
    body: arrayBuffer,
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`فشل استكمال رفع الملف (${uploadRes.status}): ${errText}`);
  }

  const uploadData = await uploadRes.json();
  const fileInfo = uploadData.file;
  const fileName = fileInfo.name;
  let fileUri = fileInfo.uri;
  let state = fileInfo.state;

  onProgress?.({
    stage: 'analyzing',
    percent: 38,
    message: 'تم استلام الملف بنجاح، جاري فهرسة الصوت وتجهيز المحرك...',
  });

  // Step 3: Wait for file processing if needed
  let attempts = 0;
  while (state === 'PROCESSING' && attempts < 60) {
    await new Promise((r) => setTimeout(r, 2000));
    attempts++;
    const checkRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/${fileName}?key=${apiKey}`
    );
    if (checkRes.ok) {
      const checkData = await checkRes.json();
      state = checkData.state;
      fileUri = checkData.uri || fileUri;
    }
    onProgress?.({
      stage: 'analyzing',
      percent: Math.min(48, 38 + Math.floor(attempts / 3)),
      message: `جاري تجهيز التسجيل الصوتي الكامل للتحليل العميق (${attempts * 2} ثانية)...`,
    });
  }

  if (state === 'FAILED') {
    throw new Error('تعذر على محرك Google معالجة هذا الملف، تأكد من سلامة صيغة الملف.');
  }

  return { fileUri, mimeType: fileInfo.mimeType || mimeType };
}

/**
 * Intelligent Multi-Model & Multi-Version Calling System with Rate-Limit Recovery & 65K Output Support
 */
async function callGeminiGeneratePass(
  apiKey: string,
  candidates: string[],
  fileUri: string,
  mimeType: string,
  promptText: string,
  progressMeta?: {
    percent: number;
    passTitle: string;
    currentPass?: number;
    totalPasses?: number;
    pagesGeneratedSoFar?: number;
    wordsGeneratedSoFar?: number;
  },
  onProgress?: (progress: ProgressCallback) => void
): Promise<{ text: string; modelUsed: string }> {
  const apiVersions = ['v1beta', 'v1'];
  let lastErrorMsg = '';

  // Up to 3 retry rounds if rate-limited (429 TPM cooldown on huge 2-hour audio files)
  for (let round = 0; round < 3; round++) {
    if (round > 0) {
      // Cooldown wait for 1-minute token quota reset
      for (let waitSec = 20; waitSec > 0; waitSec--) {
        onProgress?.({
          stage: 'generating',
          percent: progressMeta?.percent || 75,
          message: `⏳ تم حفظ الأجزاء السابقة — انتظار ${waitSec} ثانية لتجديد حصة التوكنز المجانية واستكمال (${progressMeta?.passTitle || 'التفريغ'})...`,
          currentPass: progressMeta?.currentPass,
          totalPasses: progressMeta?.totalPasses,
          pagesGeneratedSoFar: progressMeta?.pagesGeneratedSoFar,
          wordsGeneratedSoFar: progressMeta?.wordsGeneratedSoFar,
        });
        await new Promise((r) => setTimeout(r, 1000));
      }
    }

    for (const model of candidates) {
      const friendlyModel = getFriendlyModelName(model);
      const tokenLimitsToTry = getMaxOutputTokensForModel(model) === 65536 ? [65536, 8192] : [8192];

      for (const ver of apiVersions) {
        for (const maxTokens of tokenLimitsToTry) {
          try {
            onProgress?.({
              stage: 'generating',
              percent: progressMeta?.percent || 80,
              message: `${progressMeta?.passTitle ? `${progressMeta.passTitle} — ` : ''}جاري الكتابة عبر ${friendlyModel}...`,
              currentPass: progressMeta?.currentPass,
              totalPasses: progressMeta?.totalPasses,
              pagesGeneratedSoFar: progressMeta?.pagesGeneratedSoFar,
              wordsGeneratedSoFar: progressMeta?.wordsGeneratedSoFar,
              modelActive: friendlyModel,
            });

            const payload = {
              contents: [
                {
                  role: 'user',
                  parts: [
                    {
                      fileData: {
                        fileUri: fileUri,
                        mimeType: mimeType,
                      },
                    },
                    {
                      text: promptText,
                    },
                  ],
                },
              ],
              systemInstruction: {
                parts: [
                  {
                    text: UNIVERSAL_SYSTEM_INSTRUCTION,
                  },
                ],
              },
              generationConfig: {
                temperature: 0.25,
                maxOutputTokens: maxTokens,
              },
            };

            const endpoint = `https://generativelanguage.googleapis.com/${ver}/models/${model}:generateContent?key=${apiKey}`;
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
            });

            if (response.ok) {
              const result = await response.json();
              const parts = result.candidates?.[0]?.content?.parts || [];
              const textOutput = parts
                .map((p: { text?: string }) => p.text || '')
                .join('\n')
                .trim();

              if (textOutput) {
                const cleanedOutput = formatScientificMarkdown(textOutput);
                console.log(
                  `[Gemini API] Successfully generated & sanitized (${cleanedOutput.length} chars) using ${ver}/models/${model} (maxTokens=${maxTokens})`
                );
                return { text: cleanedOutput, modelUsed: friendlyModel };
              }
            } else {
              const errorBody = await response.text();
              let parsed = errorBody;
              try {
                const j = JSON.parse(errorBody);
                parsed = j.error?.message || errorBody;
              } catch {
                // ignore
              }
              lastErrorMsg = `(${response.status}): ${parsed}`;
              console.warn(`[Gemini API] Model ${model} (${ver}, maxTokens=${maxTokens}) returned: ${lastErrorMsg}`);

              // If 400 Invalid Argument due to maxOutputTokens=65536, try 8192 on same model
              if (response.status === 400 && maxTokens === 65536) {
                continue;
              }
              // For 404 or 429 or other errors, break inner token loop to try next version/model
              break;
            }
          } catch (networkErr) {
            lastErrorMsg = networkErr instanceof Error ? networkErr.message : String(networkErr);
            console.warn(`[Gemini API] Network error calling ${model} on ${ver}:`, networkErr);
            break;
          }
        }
      }
    }
  }

  throw new Error(`تعذر الاتصال بالنموذج. رسالة مزود الخدمة: ${lastErrorMsg}`);
}

/**
 * Helper to count words and estimated A4 pages from Markdown
 */
function calculateStats(markdown: string): { words: number; pages: number } {
  const trimmed = markdown.trim();
  if (!trimmed) return { words: 0, pages: 0 };
  const words = trimmed.split(/\s+/).length;
  // ~400 Arabic words per formatted A4 study page (with headers, spacing, tables, bullets)
  const pages = Math.max(1, Math.ceil(words / 400));
  return { words, pages };
}

/**
 * Generate comprehensive lecture summary using Google Gemini API
 * Uses Multi-Stage Chronological Transcription for 'comprehensive' mode; length follows the lecture.
 */
export async function generateLectureSummary(
  file: File,
  apiKey: string,
  mode: SummaryMode,
  subject?: ChemistrySubject | string,
  extraNotes?: string,
  onProgress?: (progress: ProgressCallback) => void
): Promise<string> {
  if (!apiKey || apiKey.trim().length < 10) {
    throw new Error('مفتاح API غير صالح. يرجى إدخال مفتاح صالح.');
  }

  // 1. Detect exact audio/video duration in browser (takes <100ms)
  const isAudioOrVideo =
    file.type.startsWith('audio/') ||
    file.type.startsWith('video/') ||
    /\.(mp3|m4a|wav|aac|ogg|flac|mp4|mkv|webm|mov)$/i.test(file.name);

  const durationSeconds = await getMediaDurationSeconds(file);
  if (durationSeconds) {
    console.log(`[Media Analyzer] Exact lecture duration detected: ${Math.ceil(durationSeconds / 60)} minutes (${durationSeconds}s)`);
  }

  // 2. Discover live available models and build strict high-capacity priority list
  const liveModels = await getLiveAvailableModels(apiKey);
  const candidates = buildPrioritizedModelList(liveModels);
  console.log('[Gemini API] Prioritized high-capacity models:', candidates);

  // 3. Upload media or document file once to Google File API
  const { fileUri, mimeType } = await uploadToGeminiFilesAPI(file, apiKey, onProgress);

  // 4. Execute Multi-Stage Exhaustive Pipeline for 'comprehensive' mode
  if (mode === 'comprehensive') {
    const passPlans = buildComprehensiveMultiPassPlan(durationSeconds, isAudioOrVideo, subject, extraNotes);
    const completedSections: string[] = [];
    let currentWords = 0;
    let currentPages = 0;

    for (let i = 0; i < passPlans.length; i++) {
      const plan = passPlans[i];
      const basePercent = 50 + Math.round((i / passPlans.length) * 46);

      const { text } = await callGeminiGeneratePass(
        apiKey,
        candidates,
        fileUri,
        mimeType,
        plan.prompt,
        {
          percent: basePercent,
          passTitle: `المرحلة ${plan.passIndex}/${plan.totalPasses}: ${plan.titleAr}`,
          currentPass: plan.passIndex,
          totalPasses: plan.totalPasses,
          pagesGeneratedSoFar: currentPages,
          wordsGeneratedSoFar: currentWords,
        },
        onProgress
      );

      completedSections.push(text);
      const combinedSoFar = completedSections.join('\n\n---\n\n');
      const stats = calculateStats(combinedSoFar);
      currentWords = stats.words;
      currentPages = stats.pages;

      onProgress?.({
        stage: 'generating',
        percent: 50 + Math.round(((i + 1) / passPlans.length) * 48),
        message: `✅ اكتملت المرحلة ${plan.passIndex}/${plan.totalPasses} (تم كتابة ~${currentPages} صفحة / ${currentWords.toLocaleString()} كلمة حتى الآن)...`,
        currentPass: plan.passIndex,
        totalPasses: plan.totalPasses,
        pagesGeneratedSoFar: currentPages,
        wordsGeneratedSoFar: currentWords,
      });
    }

    const finalDocument = completedSections.join('\n\n---\n\n');
    const finalStats = calculateStats(finalDocument);

    onProgress?.({
      stage: 'generating',
      percent: 100,
      message: `🎉 اكتمل التفريغ الشامل بالكامل: ${finalStats.pages} صفحة (${finalStats.words.toLocaleString()} كلمة)!`,
      currentPass: passPlans.length,
      totalPasses: passPlans.length,
      pagesGeneratedSoFar: finalStats.pages,
      wordsGeneratedSoFar: finalStats.words,
    });

    return finalDocument;
  }

  // 5. Single-pass high-capacity execution for specialized modes (exam_focus, definitions, quick_capsule)
  const prompt = getSingleModePrompt(mode, subject, extraNotes);
  const { text: textOutput } = await callGeminiGeneratePass(
    apiKey,
    candidates,
    fileUri,
    mimeType,
    prompt,
    {
      percent: 85,
      passTitle: 'جاري التحليل وصياغة الوثيقة الكاملة',
      currentPass: 1,
      totalPasses: 1,
    },
    onProgress
  );

  const stats = calculateStats(textOutput);
  onProgress?.({
    stage: 'generating',
    percent: 100,
    message: `تم توليد وثيقة المذاكرة بنجاح (~${stats.pages} صفحات)!`,
    pagesGeneratedSoFar: stats.pages,
    wordsGeneratedSoFar: stats.words,
  });

  return textOutput;
}

/**
 * المساعد الذكي المدمج داخل الموقع (AI In-App Refiner & Smart Editor)
 * يتيح للطالب من الموبايل أو المتصفح تعديل وتطوير وتصحيح الوثيقة أو تنظيم الجداول والقوانين بضغطة زر
 */
export async function refineLectureWithAI(
  currentMarkdown: string,
  userInstruction: string,
  apiKey: string,
  onStatus?: (msg: string) => void
): Promise<string> {
  if (!apiKey || apiKey.trim().length < 10) {
    throw new Error('مفتاح API غير متوفر.');
  }

  onStatus?.('جاري الاتصال بمحرك Gemini 2.5 الفائق لتنفيذ طلبك وتدقيق الوثيقة...');
  const liveModels = await getLiveAvailableModels(apiKey);
  const candidates = buildPrioritizedModelList(liveModels);
  const apiVersions = ['v1beta', 'v1'];

  const prompt = `أنت المساعد الأكاديمي الذكي المدمج داخل منصة ملخصات كلية العلوم.
أمامك الآن وثيقة محاضرة تم تفريغها، والمطلوب منك تنفيذ التعديل أو التطوير التالي الذي طلبه الطالب بدقة 100%:

🎯 **طلب الطالب:**
"${userInstruction}"

⚠️ **قواعد صارمة وملزمة أثناء التعديل:**
0. **حافظ على علامات التمييز \`==النص==\` كما هي** (هي النقاط التي أكد عليها الدكتور وتظهر مظللة)، وضع داخلها أي نقطة جديدة يثبت أنها مهمة.
1. **حافظ على كامل محتوى وشرح المحاضرة** ولا تحذف أو تختصر أي فقرة أو شرح قاله الدكتور إلا إذا طلب الطالب ذلك صراحةً.
2. **ممنوع نهائياً استخدام رموز LaTeX المشوهة** مثل \`$\` أو \`$$\` أو \`\\text{...}\` أو \`\\frac{...}{...}\` أو \`\\times\` أو \`\\rho\`. اكتب جميع الصيغ الكيميائية (\`H₂SO₄\`, \`HCl\`, \`NaOH\`, \`H⁺\`, \`OH⁻\`, \`10⁻³\`) والقوانين الرياضية (\`×\`, \`÷\`, \`=\`, \`→\`, \`⇌\`) برموز واضحة ونظيفة.
3. **ضع جميع المركبات الكيميائية، الأحماض، القواعد، الأدلة (Indicators)، والقوانين الرياضية في جداول Markdown منظمة ومرتبة** وبأسمائها العلمية الصحيحة بالعربية والإنجليزية.
4. أرجع الوثيقة الكاملة المحدثة بصيغة Markdown مباشرة دون مقدمات خارجية.

---
📄 **النص الحالي للوثيقة:**
${currentMarkdown}`;

  let lastErr = '';
  for (const model of candidates) {
    const friendly = getFriendlyModelName(model);
    const tokenLimits = getMaxOutputTokensForModel(model) === 65536 ? [65536, 8192] : [8192];

    for (const ver of apiVersions) {
      for (const maxTokens of tokenLimits) {
        try {
          onStatus?.(`جاري معالجة وتنسيق الوثيقة عبر ${friendly}...`);
          const res = await fetch(
            `https://generativelanguage.googleapis.com/${ver}/models/${model}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                contents: [{ role: 'user', parts: [{ text: prompt }] }],
                systemInstruction: { parts: [{ text: UNIVERSAL_SYSTEM_INSTRUCTION }] },
                generationConfig: {
                  temperature: 0.2,
                  maxOutputTokens: maxTokens,
                },
              }),
            }
          );

          if (res.ok) {
            const data = await res.json();
            const parts = data.candidates?.[0]?.content?.parts || [];
            const out = parts
              .map((p: { text?: string }) => p.text || '')
              .join('\n')
              .trim();
            if (out) {
              return formatScientificMarkdown(out);
            }
          } else {
            const errTxt = await res.text();
            lastErr = `(${res.status}) ${errTxt}`;
            if (res.status === 400 && maxTokens === 65536) continue;
            break;
          }
        } catch (e) {
          lastErr = e instanceof Error ? e.message : String(e);
          break;
        }
      }
    }
  }

  throw new Error(`تعذر تنفيذ التعديل الذكي: ${lastErr}`);
}
