import { NextResponse } from 'next/server';
import { buildSiteContext, looksLikeSiteQuestion } from '@/lib/assistant/knowledge';
import { buildGeminiPayload, DEFAULT_MODEL, GEMINI_ENDPOINT, type ChatTurn } from '@/lib/assistant/prompt';

// أول route سيرفر في الموقع. المفتاح المشترك بيتقرأ من متغير البيئة GEMINI_API_KEY
// ومش بيتبعت للمتصفح ولا بيتكتب في الكود.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MODEL = process.env.GEMINI_CHAT_MODEL || DEFAULT_MODEL;

// حدود بسيطة في الذاكرة لكل instance. مش دقيقة عبر كل الـ instances،
// لكنها كافية تمنع الاستهلاك السريع من شخص واحد.
const PER_HOUR = 20;
const PER_DAY = 80;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const buckets = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const times = (buckets.get(ip) || []).filter((t) => now - t < DAY);
  const lastHour = times.filter((t) => now - t < HOUR).length;
  times.push(now);
  buckets.set(ip, times);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.some((t) => now - t < DAY)) buckets.delete(k);
    }
  }
  return lastHour > PER_HOUR || times.length > PER_DAY;
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store' },
  });
}

export async function POST(req: Request) {
  let body: { messages?: ChatTurn[] };
  try {
    body = await req.json();
  } catch {
    return json({ status: 'error', message: 'bad_json' }, 400);
  }

  const messages = Array.isArray(body?.messages) ? body.messages : [];
  const clean: ChatTurn[] = messages
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string')
    .map((m) => ({ role: m.role, text: m.text.slice(0, 4000) }));

  const last = clean[clean.length - 1];
  if (!last || last.role !== 'user' || !last.text.trim()) {
    return json({ status: 'error', message: 'empty' }, 400);
  }
  if (last.text.length > 1000) {
    return json({ status: 'error', message: 'too_long' }, 400);
  }

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    'unknown';
  if (rateLimited(ip)) {
    return json({ status: 'limit', scope: looksLikeSiteQuestion(last.text) ? 'site' : 'study' });
  }

  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    // مفيش مفتاح مشترك متظبط: الشات بيعرض للطالب إنه يكمّل بمفتاحه هو.
    return json({ status: 'no_key', scope: looksLikeSiteQuestion(last.text) ? 'site' : 'study' });
  }

  const scope = looksLikeSiteQuestion(last.text) ? 'site' : 'study';
  const context = buildSiteContext(last.text);
  const payload = buildGeminiPayload(clean, context);

  try {
    const res = await fetch(`${GEMINI_ENDPOINT(MODEL)}?key=${encodeURIComponent(key)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(30_000),
    });

    if (res.status === 429) {
      return json({ status: 'limit', scope });
    }
    if (!res.ok) {
      const detail = await res.text();
      console.error('[assistant] gemini error', res.status, detail.slice(0, 300));
      return json({ status: 'error', message: 'upstream', scope }, 502);
    }

    const data = await res.json();
    const answer: string = (data?.candidates?.[0]?.content?.parts || [])
      .map((p: { text?: string }) => p.text || '')
      .join('\n')
      .trim();

    if (!answer) {
      return json({ status: 'error', message: 'empty_answer', scope }, 502);
    }

    return json({ status: 'ok', answer, scope, model: MODEL });
  } catch (err) {
    console.error('[assistant] request failed', err);
    return json({ status: 'error', message: 'network', scope }, 502);
  }
}
