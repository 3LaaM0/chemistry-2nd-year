// Shared helpers for the extra tools: one Gemini call with model fallback, file reading, JSON parsing.
export type Part = { text: string } | { inlineData: { mimeType: string; data: string } };

const FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-flash-latest', 'gemini-1.5-flash'];
const MAX_FILE_BYTES = 18 * 1024 * 1024;

export class GeminiError extends Error {}

export async function geminiGenerate(opts: {
  apiKey: string;
  model?: string;
  parts: Part[];
  json?: boolean;
  system?: string;
  temperature?: number;
}): Promise<string> {
  const models = Array.from(new Set([opts.model, ...FALLBACK_MODELS].filter(Boolean) as string[]));
  let last = '';
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${opts.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: opts.parts }],
            ...(opts.system ? { systemInstruction: { parts: [{ text: opts.system }] } } : {}),
            generationConfig: {
              temperature: opts.temperature ?? 0.3,
              ...(opts.json ? { responseMimeType: 'application/json' } : {}),
            },
          }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        const text = (data.candidates?.[0]?.content?.parts || [])
          .map((p: { text?: string }) => p.text || '')
          .join('\n')
          .trim();
        if (text) return text;
        last = 'empty response';
        continue;
      }
      let msg = '';
      try { msg = (await res.json()).error?.message || ''; } catch { /* ignore */ }
      last = `(${res.status}) ${msg}`;
      if (res.status === 400 && /API key/i.test(msg)) throw new GeminiError('KEY_INVALID');
      if (res.status === 403) throw new GeminiError('KEY_FORBIDDEN');
      if (res.status === 429) { last = 'QUOTA'; continue; }
    } catch (e) {
      if (e instanceof GeminiError) throw e;
      last = e instanceof Error ? e.message : String(e);
    }
  }
  throw new GeminiError(last === 'QUOTA' ? 'QUOTA' : last || 'FAILED');
}

export function friendlyError(e: unknown, ar: boolean): string {
  const m = e instanceof Error ? e.message : String(e);
  if (m === 'KEY_INVALID') return ar ? 'مفتاح API غير صالح. افصله وأعد لصقه كاملاً.' : 'The API key is not valid. Disconnect it and paste it again.';
  if (m === 'KEY_FORBIDDEN') return ar ? 'المفتاح غير مسموح له بهذا الطلب. جرّب إنشاء مفتاح جديد.' : 'This key is not allowed to make this request. Try creating a new key.';
  if (m === 'QUOTA') return ar ? 'وصلت لحد الاستخدام المجاني. استنى شوية وجرب تاني.' : 'Free usage limit reached. Wait a bit and try again.';
  if (m === 'FILE_TOO_BIG') return ar ? 'الملف كبير (الحد 18 ميجا).' : 'File is too large (18 MB max).';
  if (m === 'FILE_TYPE') return ar ? 'نوع الملف غير مدعوم. استخدم PDF أو صورة أو txt.' : 'Unsupported file. Use PDF, image or txt.';
  if (m === 'BAD_JSON') return ar ? 'الرد جه بصيغة غير مفهومة. جرب تاني.' : 'The reply was not in a readable format. Try again.';
  return (ar ? 'حصل خطأ: ' : 'Error: ') + m.slice(0, 160);
}

function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1] || '');
    r.onerror = () => reject(new Error('read failed'));
    r.readAsDataURL(file);
  });
}

export async function fileToPart(file: File, allowImages = true): Promise<Part> {
  if (file.size > MAX_FILE_BYTES) throw new Error('FILE_TOO_BIG');
  const name = file.name.toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    return { inlineData: { mimeType: 'application/pdf', data: await toBase64(file) } };
  }
  if (allowImages && file.type.startsWith('image/')) {
    return { inlineData: { mimeType: file.type, data: await toBase64(file) } };
  }
  if (file.type.startsWith('text/') || name.endsWith('.txt') || name.endsWith('.md')) {
    return { text: await file.text() };
  }
  throw new Error('FILE_TYPE');
}

export function parseJson<T>(raw: string): T {
  let t = raw.trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  try { return JSON.parse(t) as T; } catch { /* try to find the array/object */ }
  const a = t.indexOf('['), o = t.indexOf('{');
  const start = a !== -1 && (o === -1 || a < o) ? a : o;
  const end = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}'));
  if (start !== -1 && end > start) {
    t = t.slice(start, end + 1);
    try { return JSON.parse(t) as T; } catch { /* fallthrough */ }
  }
  throw new Error('BAD_JSON');
}

export function printWithTitle(title: string) {
  const prev = document.title;
  document.title = title;
  window.print();
  setTimeout(() => { document.title = prev; }, 1500);
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok;
    } catch { return false; }
  }
}
