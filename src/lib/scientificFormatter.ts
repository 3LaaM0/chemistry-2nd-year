/**
 * محرك تنسيق وتصحيح المعادلات الكيميائية والقوانين العلمية والرموز اللاتينية تلقائياً
 * يحول أي رموز LaTeX مشوهة ($، $$، \text، \frac، \times، إلخ) إلى صيغ علمية وكيميائية قياسية واضحة (Unicode)
 */

const SUPERSCRIPT_MAP: Record<string, string> = {
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
  '+': '⁺',
  '-': '⁻',
  '=': '⁼',
  '(': '⁽',
  ')': '⁾',
  'n': 'ⁿ',
  'i': 'ⁱ',
};

const SUBSCRIPT_MAP: Record<string, string> = {
  '0': '₀',
  '1': '₁',
  '2': '₂',
  '3': '₃',
  '4': '₄',
  '5': '₅',
  '6': '₆',
  '7': '₇',
  '8': '₈',
  '9': '₉',
  '+': '₊',
  '-': '₋',
  '=': '₌',
  '(': '₍',
  ')': '₎',
  'a': 'ₐ',
  'e': 'ₑ',
  'o': 'ₒ',
  'x': 'ₓ',
};

function toSuperscript(str: string): string {
  return str
    .split('')
    .map((ch) => SUPERSCRIPT_MAP[ch] ?? ch)
    .join('');
}

function toSubscript(str: string): string {
  return str
    .split('')
    .map((ch) => SUBSCRIPT_MAP[ch] ?? ch)
    .join('');
}

/**
 * ينظف ويحول جميع رموز LaTeX والمعادلات الكيميائية والرياضية إلى نص علمي سليم 100% بدون أي رموز غريبة
 */
export function formatScientificMarkdown(input: string): string {
  if (!input) return '';

  let text = input;

  // 1. فك أوامر \text{...} و text{...} و \mathrm{...} و \textbf{...} (حتى لو متداخلة)
  for (let i = 0; i < 4; i++) {
    text = text.replace(
      /(?:\\|\b)(?:text|textbf|textit|textrm|mathrm|mathbf|mathit|mathsf|operatorname)\s*\{([^{}]*)\}/g,
      '$1'
    );
  }

  // 2. تحويل الدرجات المئوية والرموز الخاصة قبل معالجة الأسس
  text = text
    .replace(/\^\s*\{\s*\\circ\s*\}/g, '°')
    .replace(/\^\s*\\circ/g, '°')
    .replace(/\\circ/g, '°');

  // 3. تحويل الأسس ^{...} و ^x إلى Unicode Superscript
  text = text.replace(/\^\s*\{([0-9+\-=()ni\s]+)\}/g, (_, inner: string) =>
    toSuperscript(inner.replace(/\s+/g, ''))
  );
  text = text.replace(/\^([0-9+\-])/g, (_, ch: string) => toSuperscript(ch));

  // 4. تحويل الأدلة السفلية _{...} و _x إلى Unicode Subscript
  text = text.replace(/_\s*\{([0-9+\-=()aeox\s]+)\}/g, (_, inner: string) =>
    toSubscript(inner.replace(/\s+/g, ''))
  );
  text = text.replace(/([A-Za-z)\]])_([0-9]+)/g, (_, prefix: string, digits: string) =>
    `${prefix}${toSubscript(digits)}`
  );

  // 5. تحويل الكسور \frac{A}{B} و \dfrac{A}{B} و \tfrac{A}{B} (حتى لو متداخلة)
  for (let i = 0; i < 3; i++) {
    text = text.replace(
      /\\(?:d|t)?frac\s*\{([^{}]+)\}\s*\{([^{}]+)\}/g,
      (_, num: string, den: string) => {
        const cleanNum = num.trim();
        const cleanDen = den.trim();
        // إذا كان البسط أو المقام يحتوي على مسافات أو نص عربي، نضعه بين أقواس مربعة أنيقة لضمان عدم انعكاس الترتيب في العربية
        const formattedNum = /[\s\u0600-\u06FF]/.test(cleanNum) ? `[${cleanNum}]` : cleanNum;
        const formattedDen = /[\s\u0600-\u06FF]/.test(cleanDen) ? `[${cleanDen}]` : cleanDen;
        return `${formattedNum} ÷ ${formattedDen}`;
      }
    );
  }

  // 6. تحويل الجذور \sqrt{...}
  text = text.replace(/\\sqrt\s*\{([^{}]+)\}/g, '√($1)');

  // 7. تحويل الرموز الرياضية والكيميائية واليونانية في LaTeX إلى Unicode
  const latexReplacements: Array<[RegExp, string]> = [
    [/\\times\b/g, ' × '],
    [/\\div\b/g, ' ÷ '],
    [/\\cdot\b/g, ' · '],
    [/\\pm\b/g, '±'],
    [/\\mp\b/g, '∓'],
    [/\\(?:rightleftharpoons|leftrightharpoons|leftrightarrow|iff)\b/g, ' ⇌ '],
    [/\\(?:rightarrow|longrightarrow|to|implies)\b/g, ' → '],
    [/\\(?:leftarrow|longleftarrow)\b/g, ' ← '],
    [/\\uparrow\b/g, '↑'],
    [/\\downarrow\b/g, '↓'],
    [/\\(?:approx|thickapprox)\b/g, ' ≈ '],
    [/\\(?:neq|ne)\b/g, ' ≠ '],
    [/\\(?:leq|le)\b/g, ' ≤ '],
    [/\\(?:geq|ge)\b/g, ' ≥ '],
    [/\\equiv\b/g, ' ≡ '],
    [/\\propto\b/g, ' ∝ '],
    [/\\infty\b/g, '∞'],
    [/\\partial\b/g, '∂'],
    [/\\Delta\b/g, 'Δ'],
    [/\\delta\b/g, 'δ'],
    [/\\alpha\b/g, 'α'],
    [/\\beta\b/g, 'β'],
    [/\\gamma\b/g, 'γ'],
    [/\\Gamma\b/g, 'Γ'],
    [/\\theta\b/g, 'θ'],
    [/\\Theta\b/g, 'Θ'],
    [/\\lambda\b/g, 'λ'],
    [/\\Lambda\b/g, 'Λ'],
    [/\\mu\b/g, 'μ'],
    [/\\nu\b/g, 'ν'],
    [/\\pi\b/g, 'π'],
    [/\\Pi\b/g, 'Π'],
    [/\\rho\b/g, 'ρ'],
    [/\\sigma\b/g, 'σ'],
    [/\\Sigma\b/g, 'Σ'],
    [/\\tau\b/g, 'τ'],
    [/\\phi\b/g, 'φ'],
    [/\\Phi\b/g, 'Φ'],
    [/\\omega\b/g, 'ω'],
    [/\\Omega\b/g, 'Ω'],
    [/\\(log|ln|sin|cos|tan|cot|sec|csc|lim|max|min|sup|inf)\b/g, '$1'],
    [/\\left\s*([(\[{|])/g, '$1'],
    [/\\right\s*([)\]}|])/g, '$1'],
    [/\\(?:quad|qquad|,|;|:|!)\b/g, ' '],
  ];

  for (const [pattern, replacement] of latexReplacements) {
    text = text.replace(pattern, replacement);
  }

  // 8. إزالة علامات الدولار المهربة \$ أو $$...$$ أو $...$ مع الحفاظ على المحتوى نظيفاً
  text = text.replace(/\\\$/g, '');
  // معالجة المعادلات المحاطة بـ $$ ... $$
  text = text.replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, eq: string) => {
    const cleaned = eq.trim();
    return cleaned ? ` **${cleaned}** ` : '';
  });
  // معالجة المعادلات السطرية المحاطة بـ $ ... $
  text = text.replace(/\$([^$\n]+)\$/g, (_, eq: string) => {
    const cleaned = eq.trim();
    return cleaned ? `${cleaned}` : '';
  });
  // إزالة أي علامات $ متبقية منفردة
  text = text.replace(/\$\$/g, '').replace(/\$(?=[A-Za-z0-9\\(\[\u0600-\u06FF])/g, '').replace(/(?<=[A-Za-z0-9)\]\u0600-\u06FF°⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻₀₁₂₃₄₅₆₇₈₉])\$/g, '');

  // 9. تنظيف أي أقواس متعرجة متبقية من بقايا LaTeX مثل {n (Valence)}
  text = text.replace(/\\([{}])/g, '$1');

  // 10. تنظيف المسافات المتكررة داخل السطر الواحد (مع الحفاظ على فواصل الأسطر والجداول)
  text = text
    .split('\n')
    .map((line) => {
      if (line.trim().startsWith('|')) return line; // لا نغير تنسيق مسافات الجداول
      return line.replace(/[ \t]{2,}/g, ' ');
    })
    .join('\n');

  return text;
}
