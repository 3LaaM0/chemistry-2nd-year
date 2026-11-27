'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { getSavedApiKey, saveApiKey, clearApiKey } from '@/lib/storage';
import { buildSiteContext, looksLikeSiteQuestion } from '@/lib/assistant/knowledge';
import {
  buildGeminiPayload,
  DEFAULT_MODEL,
  GEMINI_ENDPOINT,
  type ChatTurn,
} from '@/lib/assistant/prompt';

type Msg = ChatTurn & { id: string; scope?: 'site' | 'study' };
type Phase = 'idle' | 'need_key' | 'limit' | 'error';

const HISTORY_KEY = 'science_assistant_history';
const MODEL = DEFAULT_MODEL;
const MAX_KEPT = 40;

const CHIPS = ['إزاي أطلع ملخص محاضرة؟', 'الموقع فيه إيه؟', 'مواد الفرقة التانية كيمياء', 'إيه الفرق بين SN1 و SN2؟'];

function loadHistory(): Msg[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(-MAX_KEPT) : [];
  } catch {
    return [];
  }
}

function saveHistory(msgs: Msg[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(msgs.slice(-MAX_KEPT)));
  } catch {
    /* التخزين ممكن يكون مقفول في وضع التصفح الخاص */
  }
}

const uid = () => Math.random().toString(36).slice(2, 10);

export default function AssistantChat() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [ownKey, setOwnKey] = useState<string | null>(null);
  const [keyDraft, setKeyDraft] = useState('');
  const [showHint, setShowHint] = useState(true);

  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs(loadHistory());
    setOwnKey(getSavedApiKey());
    const seen = localStorage.getItem('science_assistant_seen');
    if (seen) setShowHint(false);
  }, []);

  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [msgs, busy, phase, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const t = setTimeout(() => inputRef.current?.focus(), 260);
    return () => {
      window.removeEventListener('keydown', onKey);
      clearTimeout(t);
    };
  }, [open]);

  const openPanel = () => {
    setOpen(true);
    setShowHint(false);
    try {
      localStorage.setItem('science_assistant_seen', '1');
    } catch {
      /* ignore */
    }
  };

  const ask = useCallback(
    async (question: string, history: Msg[], key: string | null) => {
      const q = question.trim();
      if (!q) return;
      setBusy(true);
      setPhase('idle');

      const turns: ChatTurn[] = [...history, { role: 'user', text: q }].map((m) => ({
        role: m.role,
        text: m.text,
      }));
      const scope = looksLikeSiteQuestion(q) ? 'site' : 'study';

      try {
        let answer = '';

        if (key) {
          // مفتاح الطالب: الطلب بيروح من المتصفح لـ Google مباشرة، زي باقي أدوات الموقع.
          const res = await fetch(`${GEMINI_ENDPOINT(MODEL)}?key=${encodeURIComponent(key)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(buildGeminiPayload(turns, buildSiteContext(q))),
          });
          if (res.status === 429) {
            setPhase('limit');
            return;
          }
          if (res.status === 400 || res.status === 403) {
            setPhase('need_key');
            return;
          }
          if (!res.ok) {
            setPhase('error');
            return;
          }
          const data = await res.json();
          answer = (data?.candidates?.[0]?.content?.parts || [])
            .map((p: { text?: string }) => p.text || '')
            .join('\n')
            .trim();
        } else {
          const res = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: turns }),
          });
          const data = await res.json().catch(() => ({}));
          if (data.status === 'no_key') {
            setPhase('need_key');
            return;
          }
          if (data.status === 'limit') {
            setPhase('limit');
            return;
          }
          if (data.status !== 'ok' || !data.answer) {
            setPhase('error');
            return;
          }
          answer = data.answer;
        }

        if (!answer) {
          setPhase('error');
          return;
        }

        setMsgs((prev) => {
          const next = [...prev, { id: uid(), role: 'assistant' as const, text: answer, scope }];
          saveHistory(next);
          return next;
        });
      } catch {
        setPhase('error');
      } finally {
        setBusy(false);
      }
    },
    []
  );

  const send = () => {
    const q = input.trim();
    if (!q || busy) return;
    const withUser: Msg[] = [...msgs, { id: uid(), role: 'user', text: q }];
    setMsgs(withUser);
    saveHistory(withUser);
    setInput('');
    void ask(q, msgs, ownKey);
  };

  const useOwnKey = () => {
    const k = keyDraft.trim();
    if (k.length < 10) return;
    saveApiKey(k);
    setOwnKey(k);
    setKeyDraft('');
    setPhase('idle');
    const lastUser = [...msgs].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      const history = msgs.slice(0, msgs.lastIndexOf(lastUser));
      void ask(lastUser.text, history, k);
    }
  };

  const forgetKey = () => {
    clearApiKey();
    setOwnKey(null);
    setPhase('idle');
  };

  const clearChat = () => {
    setMsgs([]);
    saveHistory([]);
    setPhase('idle');
  };

  return (
    <>
      {/* الزرار العايم */}
      <div className="fixed bottom-4 end-4 z-[60] flex items-center gap-2 print:hidden sm:bottom-20" dir="rtl">
        {showHint && !open && (
          <span className="hidden sm:inline-block rounded-full border border-white/10 bg-[#0f1416] px-3 py-1.5 text-xs font-semibold text-slate-200 shadow-lg">
            المساعد الرسمي لعلوم
          </span>
        )}
        <button
          type="button"
          onClick={() => (open ? setOpen(false) : openPanel())}
          aria-label="المساعد الرسمي لعلوم"
          aria-expanded={open}
          data-testid="assistant-fab"
          className="grid h-14 w-14 place-items-center rounded-full border border-teal-900 bg-teal-700 text-teal-50 shadow-[0_10px_24px_rgba(0,0,0,.45)] transition hover:-translate-y-0.5 hover:bg-teal-600 active:translate-y-0"
        >
          {open ? (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z" />
              <path d="M8.5 9.5h7M8.5 13h4" />
            </svg>
          )}
        </button>
      </div>

      {/* اللوحة */}
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="false"
        aria-label="المساعد الرسمي لعلوم"
        dir="rtl"
        className={[
          'fixed z-[60] flex flex-col overflow-hidden border border-white/10 bg-[#0f1416] shadow-[0_24px_60px_rgba(0,0,0,.55)] print:hidden',
          'inset-x-0 bottom-0 h-[86vh] rounded-t-2xl',
          'sm:inset-x-auto sm:end-4 sm:bottom-[9.5rem] sm:h-[540px] sm:max-h-[calc(100vh-11rem)] sm:w-[382px] sm:rounded-2xl',
          'origin-bottom transition-[transform,opacity] duration-200 ease-out',
          open
            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none translate-y-3 scale-[.97] opacity-0',
        ].join(' ')}
        style={{ transitionTimingFunction: 'cubic-bezier(.2,.8,.2,1)' }}
      >
        {/* الهيدر */}
        <div className="flex items-center gap-2.5 border-b border-white/10 bg-[#111a1c] px-4 py-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl border border-teal-900 bg-teal-700 text-sm font-extrabold text-teal-50">
            ع
          </div>
          <div className="min-w-0">
            <div className="text-sm font-extrabold leading-tight text-slate-100">المساعد الرسمي لعلوم</div>
            <div className="mt-0.5 truncate text-[11px] text-slate-400">
              {ownKey ? 'شغّال بمفتاحك الخاص' : 'أسئلة الدراسة والموقع'}
            </div>
          </div>
          <div className="ms-auto flex items-center gap-1">
            {msgs.length > 0 && (
              <button
                type="button"
                onClick={clearChat}
                className="rounded-lg px-2 py-1 text-[11px] text-slate-400 hover:bg-white/5 hover:text-slate-200"
              >
                مسح
              </button>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="إغلاق"
              className="rounded-lg px-2 py-1 text-xl leading-none text-slate-400 hover:bg-white/5 hover:text-slate-200"
            >
              ×
            </button>
          </div>
        </div>

        {/* الرسايل */}
        <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto px-3.5 py-4">
          {msgs.length === 0 && (
            <div className="me-auto max-w-[86%] rounded-2xl rounded-ss-md border border-white/10 bg-white/[.04] px-3 py-2.5 text-[13px] leading-7 text-slate-200">
              أهلاً! أنا المساعد الرسمي لعلوم. اسألني في أي حاجة في الدراسة، أو في أي حاجة في الموقع مش واضحة.
            </div>
          )}

          {msgs.map((m) => (
            <div
              key={m.id}
              className={
                m.role === 'user'
                  ? 'ms-auto max-w-[86%] whitespace-pre-line rounded-2xl rounded-se-md border border-teal-900 bg-[#0f3b36] px-3 py-2.5 text-[13px] leading-7 text-cyan-50'
                  : 'me-auto max-w-[86%] whitespace-pre-line rounded-2xl rounded-ss-md border border-white/10 bg-white/[.04] px-3 py-2.5 text-[13px] leading-7 text-slate-200'
              }
            >
              {m.text}
              {m.role === 'assistant' && m.scope && (
                <span className="mt-2 block border-t border-dashed border-white/10 pt-1.5 text-[10.5px] text-teal-300">
                  {m.scope === 'site' ? 'المصدر: معلومات الموقع' : 'إجابة علمية عامة · مش من ملفات الموقع'}
                </span>
              )}
            </div>
          ))}

          {busy && (
            <div className="me-auto flex items-center gap-1.5 rounded-2xl rounded-ss-md border border-white/10 bg-white/[.04] px-3 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal-400" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal-400 [animation-delay:120ms]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-teal-400 [animation-delay:240ms]" />
            </div>
          )}

          {/* كارت المفتاح / الحد */}
          {(phase === 'need_key' || phase === 'limit') && (
            <div className="rounded-2xl border border-amber-700/60 bg-[#1b1607] p-3">
              <div className="text-[12.5px] font-bold text-amber-400">
                {phase === 'limit' ? 'الحد اليومي للمفتاح المشترك خلص' : 'المساعد محتاج مفتاح Gemini'}
              </div>
              <p className="mt-1 text-[11.5px] leading-6 text-stone-300">
                {phase === 'limit'
                  ? 'تقدر تكمّل حالاً بمفتاحك الخاص. المحادثة كلها محفوظة وهتفضل زي ما هي.'
                  : 'شغّل المساعد بمفتاحك الخاص في دقيقة، وكل حاجة هتشتغل عادي.'}
              </p>
              <ol className="mt-2 list-decimal space-y-0.5 ps-4 text-[11.5px] leading-6 text-stone-300">
                <li>
                  افتح{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-teal-300 underline decoration-teal-300/40"
                  >
                    aistudio.google.com/apikey
                  </a>{' '}
                  وسجّل بحساب جوجل.
                </li>
                <li>اضغط «Create API key» وانسخ المفتاح.</li>
                <li>الصقه هنا وشغّل المساعد تاني.</li>
              </ol>
              <div className="mt-2 flex gap-1.5">
                <input
                  type="password"
                  value={keyDraft}
                  onChange={(e) => setKeyDraft(e.target.value)}
                  placeholder="الصق المفتاح هنا"
                  aria-label="مفتاح Gemini"
                  className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#0b1112] px-2.5 py-2 text-[11.5px] text-slate-200 outline-none focus:border-teal-700"
                />
                <button
                  type="button"
                  onClick={useOwnKey}
                  className="rounded-xl border border-teal-900 bg-teal-700 px-3 py-2 text-[11.5px] font-bold text-teal-50 hover:bg-teal-600"
                >
                  تشغيل
                </button>
              </div>
              <p className="mt-1.5 text-[10px] leading-5 text-slate-500">
                المفتاح بيتخزن على جهازك بس، ومش بيتبعت لسيرفر الموقع.
              </p>
            </div>
          )}

          {phase === 'error' && (
            <div className="rounded-xl border border-red-900/60 bg-red-950/40 px-3 py-2 text-[11.5px] leading-6 text-red-200">
              حصلت مشكلة في الاتصال. جرّب تاني بعد شوية.
            </div>
          )}
        </div>

        {/* الاقتراحات */}
        {msgs.length === 0 && !busy && (
          <div className="flex flex-wrap gap-1.5 px-3.5 pb-2">
            {CHIPS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setInput('');
                  const withUser: Msg[] = [...msgs, { id: uid(), role: 'user', text: c }];
                  setMsgs(withUser);
                  saveHistory(withUser);
                  void ask(c, msgs, ownKey);
                }}
                className="rounded-full border border-white/10 bg-white/[.03] px-2.5 py-1.5 text-[11.5px] text-slate-300 hover:border-teal-700 hover:text-slate-100"
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {/* الإدخال */}
        <div className="border-t border-white/10 bg-[#111a1c] px-3 py-2.5">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              rows={1}
              placeholder="اكتب سؤالك..."
              aria-label="سؤالك"
              className="h-10 min-w-0 flex-1 resize-none rounded-xl border border-white/15 bg-[#0b1112] px-2.5 py-2 text-[12.5px] text-slate-200 outline-none focus:border-teal-700"
            />
            <button
              type="button"
              onClick={send}
              disabled={busy || !input.trim()}
              aria-label="إرسال"
              className="grid h-10 w-10 place-items-center rounded-xl border border-teal-900 bg-teal-700 text-teal-50 transition hover:bg-teal-600 disabled:opacity-40"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 3 10.5 13.5M21 3l-6.5 18-4-8-8-4z" />
              </svg>
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-center gap-2 text-[10px] text-slate-500">
            <span>بيجاوب من معلومات الموقع ومن معرفته العلمية · Gemini</span>
            {ownKey && (
              <button type="button" onClick={forgetKey} className="text-slate-400 underline hover:text-slate-200">
                امسح مفتاحي
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
