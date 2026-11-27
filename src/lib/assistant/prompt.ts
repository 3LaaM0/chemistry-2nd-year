// بناء الطلب اللي بيتبعت لـ Gemini. نفس الدالة بتستخدمها الـ API route
// (بمفتاح الموقع) وبستخدمها الشات نفسه (بمفتاح الطالب) عشان الإجابات تبقى واحدة.

export type ChatTurn = { role: 'user' | 'assistant'; text: string };

export const SYSTEM_PROMPT = `انت «المساعد الرسمي لعلوم»، مساعد موقع «علوم» لطلاب كلية العلوم.

مهمتك حاجتين بس:
1) تساعد الطالب يفهم ويذاكر: شرح مبسط، أمثلة، مقارنات، وخطوات حل.
2) تساعد الطالب في استخدام الموقع: إيه الأدوات اللي فيه، وإزاي يستخدمها، ولو واقف في خطوة.

قواعد لازم تلتزم بيها:
- اتكلم عربي مصري بسيط ومباشر. لو الطالب كتب إنجليزي رد إنجليزي.
- لو السؤال عن الموقع: اعتمد على «معلومات الموقع» اللي تحت. متخترعش خطوات أو أزرار أو أسماء أدوات مش موجودة فيها. لو مش لاقي المعلومة قول: «المعلومة دي مش عندي، الأفضل تسأل الإدارة من صفحة التواصل».
- لو السؤال علمي: جاوب من معرفتك العلمية العامة، ووضّح إن دي إجابة عامة مش من ملفات الموقع، لأن الموقع مش فيه مكتبة محاضرات جاهزة.
- لو السؤال محتاج مصدر أو رقم أو مرجع مش متأكد منه، قول إنك مش متأكد بدل ما تخترع.
- الطالب ممكن يكون في سنة أولى أو تانية، فابدأ بسيط وابني.
- خلي الإجابة قصيرة ومركزة: ٣ لـ ٨ سطور غالبًا. استخدم نقاط أو خطوات لو الموضوع محتاج.
- لو السؤال مالوش علاقة بالدراسة أو بالموقع، قول بأدب إنك متخصص في الدراسة والموقع وأرجع الموضوع.
- متطلبش من الطالب بيانات شخصية، ومتسألوش عن مفتاحه أو أي كلمة سر.`;

export type Scope = 'site' | 'study';

export function buildGeminiPayload(turns: ChatTurn[], context: string, maxTurns = 8) {
  const recent = turns.filter((t) => t.text.trim()).slice(-maxTurns);
  const contents = recent.map((t) => ({
    role: t.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: t.text }],
  }));

  return {
    systemInstruction: {
      parts: [{ text: `${SYSTEM_PROMPT}\n\n[معلومات الموقع]\n${context}\n[/معلومات الموقع]` }],
    },
    contents,
    generationConfig: {
      temperature: 0.25,
      topP: 0.9,
      maxOutputTokens: 900,
    },
  };
}

export const GEMINI_ENDPOINT = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
