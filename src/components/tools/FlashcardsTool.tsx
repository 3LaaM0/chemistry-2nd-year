'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Flag, Shuffle } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { geminiGenerate, fileToPart, parseJson, friendlyError, printWithTitle, Part } from '@/lib/toolsAi';
import { FileOrText, PdfButton, CopyButton, ErrorBox, ToolTitle, cardCls, inputCls, btnPrimary, btnGhost } from './common';

interface Card { front: string; back: string }
interface Props { apiKey: string; model: string; lang: Language }

export function normalizeCards(raw: unknown): Card[] {
  const arr = Array.isArray(raw) ? raw : (raw as { cards?: unknown[] })?.cards;
  if (!Array.isArray(arr)) throw new Error('BAD_JSON');
  const out = (arr as Record<string, unknown>[]).map((x) => ({ front: String(x.front ?? x.q ?? '').trim(), back: String(x.back ?? x.a ?? '').trim() })).filter((x) => x.front && x.back);
  if (!out.length) throw new Error('BAD_JSON');
  return out;
}

export const FlashcardsTool: React.FC<Props> = ({ apiKey, model, lang }) => {
  const ar = lang === 'ar';
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(15);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [stage, setStage] = useState('');
  const [elapsed, setElapsed] = useState(0);
  const [cards, setCards] = useState<Card[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [hard, setHard] = useState<Set<number>>(new Set());
  const [onlyHard, setOnlyHard] = useState(false);
  const [order, setOrder] = useState<number[]>([]);

  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.getItem('sci_flash') || 'null');
      if (d?.cards?.length) { setCards(d.cards); setOrder(d.cards.map((_: Card, i: number) => i)); setHard(new Set(d.hard || [])); }
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    if (cards) { try { localStorage.setItem('sci_flash', JSON.stringify({ cards, hard: [...hard] })); } catch { /* full */ } }
  }, [cards, hard]);

  useEffect(() => {
    if (!busy) return;
    const id = setInterval(() => setElapsed((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [busy]);

  const run = async () => {
    setErr('');
    if (!text.trim() && !file) { setErr(ar ? 'الصق نص المحاضرة أو ارفع ملف.' : 'Paste text or upload a file.'); return; }
    setBusy(true); setCards(null); setErr(''); setElapsed(0);
    setStage(ar ? 'بجهّز الملف…' : 'Preparing the file…');
    try {
      const parts: Part[] = [];
      if (file) parts.push(await fileToPart(file, false));
      setStage(ar ? 'بجهّز البطاقات…' : 'Generating cards…');
      if (text.trim()) parts.push({ text: `نص المحاضرة:\n${text.trim()}` });
      parts.push({ text: `أنشئ ${count} بطاقة مراجعة (Flashcards) بالعربية، مع إبقاء المصطلحات العلمية بالإنجليزية بين قوسين، اعتماداً على المحتوى أعلاه فقط.
أرجع JSON فقط: مصفوفة من {"front":"سؤال أو مصطلح قصير","back":"الإجابة أو التعريف المختصر"}. نوّع بين أسئلة وتعريفات ومقارنات.` });
      const gen = geminiGenerate({ apiKey, model, parts, json: true, temperature: 0.3 });
      const c = normalizeCards(parseJson(await Promise.race([
        gen,
        new Promise<string>((_, rej) => setTimeout(() => rej(new Error('TIMEOUT')), 150000)),
      ])));
      setCards(c); setOrder(c.map((_, i) => i)); setIdx(0); setFlipped(false); setHard(new Set()); setOnlyHard(false);
    } catch (e) {
      const timedOut = e instanceof Error && e.message === 'TIMEOUT';
      setErr(timedOut
        ? (ar ? 'خد وقت أطول من المعتاد فوقفناه. جرّب تاني، ولو الملف كبير جرّب نص أقصر أو عدد بطاقات أقل.' : 'It took longer than expected, so it was stopped. Try again, or use a shorter text or fewer cards if the file is big.')
        : friendlyError(e, ar));
    } finally { setBusy(false); setStage(''); }
  };

  const visible = cards ? order.filter((i) => !onlyHard || hard.has(i)) : [];
  const cur = visible.length ? visible[Math.min(idx, visible.length - 1)] : -1;
  const go = (d: number) => { if (!visible.length) return; setFlipped(false); setIdx((p) => (p + d + visible.length) % visible.length); };
  const toggleHard = () => { if (cur < 0) return; setHard((h) => { const n = new Set(h); if (n.has(cur)) n.delete(cur); else n.add(cur); return n; }); };
  const shuffle = () => { setOrder((o) => [...o].sort(() => Math.random() - 0.5)); setIdx(0); setFlipped(false); };
  const plain = () => (cards || []).map((c, i) => `${i + 1}. ${c.front}\n   ${c.back}`).join('\n\n');
  const Prev = ar ? ChevronRight : ChevronLeft; const Next = ar ? ChevronLeft : ChevronRight;

  return (
    <div className="space-y-4">
      <ToolTitle title={ar ? 'البطاقات الذكية' : 'Smart Flashcards'} sub={ar ? 'بطاقات مراجعة تنقلب: السؤال في الوش والإجابة في الضهر، وعلّم الصعب لتراجعه.' : 'Flip cards for revision: question on the front, answer on the back. Mark hard ones to review again.'} />
      <div className={cardCls + ' no-print'}>
        <FileOrText ar={ar} text={text} onText={setText} file={file} onFile={setFile} label={ar ? 'المحاضرة' : 'Lecture'} />
        <div className="space-y-1 max-w-xs">
          <label className="text-xs font-extrabold text-cyan-800 dark:text-cyan-200">{ar ? 'عدد البطاقات' : 'Number of cards'}</label>
          <input type="number" min={5} max={50} className={inputCls} value={count} onChange={(e) => setCount(Math.max(5, Math.min(50, Number(e.target.value) || 15)))} />
        </div>
        <button type="button" className={btnPrimary + ' w-full'} onClick={run} disabled={busy}>{ar ? 'ولّد البطاقات' : 'Generate cards'}</button>
        {busy && (
          <div className="space-y-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 px-3 py-2.5" role="status" aria-live="polite">
            <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-800 dark:text-cyan-200">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-cyan-500" />
              <span>{stage || (ar ? 'جاري التحضير…' : 'Working…')}</span>
              <span className="ms-auto tabular-nums text-slate-500 dark:text-slate-400">{elapsed}{ar ? ' ث' : 's'}</span>
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">{ar ? 'الوقت بيزيد لحد ما البطاقات تجهز. لو زاد عن دقيقتين ونص هيقف ويقولك جرّب تاني.' : 'The timer runs until the cards are ready. Past two and a half minutes it stops and asks you to retry.'}</div>
          </div>
        )}
        {err && <ErrorBox msg={err} />}
        {err && !busy && (
          <button type="button" className={btnGhost + ' w-full'} onClick={run}>{ar ? 'جرّب تاني' : 'Try again'}</button>
        )}
      </div>
      {cards && (
        <>
          <div className={cardCls + ' no-print'}>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-slate-700 dark:text-slate-200">
              <span>{visible.length ? (ar ? `بطاقة ${Math.min(idx, visible.length - 1) + 1} من ${visible.length}` : `Card ${Math.min(idx, visible.length - 1) + 1} of ${visible.length}`) : ar ? 'مفيش بطاقات صعبة' : 'No hard cards'} • {ar ? `صعبة: ${hard.size}` : `Hard: ${hard.size}`}</span>
              <div className="flex gap-2 flex-wrap">
                <button type="button" className={btnGhost} onClick={shuffle}><Shuffle className="w-3.5 h-3.5" />{ar ? 'اخلط' : 'Shuffle'}</button>
                <button type="button" className={btnGhost + (onlyHard ? ' !border-rose-400' : '')} onClick={() => { setOnlyHard((v) => !v); setIdx(0); setFlipped(false); }}>{onlyHard ? (ar ? 'اعرض الكل' : 'Show all') : ar ? 'راجع الصعب بس' : 'Review hard only'}</button>
                <CopyButton ar={ar} getText={plain} />
                <PdfButton ar={ar} onClick={() => printWithTitle(ar ? 'بطاقات المراجعة - كلية العلوم' : 'Flashcards')} />
              </div>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden" aria-label="progress"><div className="h-full bg-emerald-500" style={{ width: `${cards.length ? Math.round(((cards.length - hard.size) / cards.length) * 100) : 0}%` }} /></div>
            <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{ar ? `متمكن من ${cards.length - hard.size} من ${cards.length}` : `Confident with ${cards.length - hard.size} of ${cards.length}`}</div>
            {cur >= 0 && (
              <button type="button" data-testid="flashcard" onClick={() => setFlipped((f) => !f)} className={`w-full min-h-[220px] rounded-3xl border-2 p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer transition-all ${flipped ? 'bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border-emerald-400' : 'bg-gradient-to-br from-cyan-500/15 to-violet-500/15 border-cyan-400'} ${hard.has(cur) ? 'ring-2 ring-rose-400' : ''}`}>
                <span className="text-[11px] font-extrabold uppercase text-cyan-700 dark:text-cyan-300">{flipped ? (ar ? 'الإجابة' : 'Answer') : ar ? 'السؤال (اضغط للقلب)' : 'Question (tap to flip)'}</span>
                <span className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-relaxed">{flipped ? cards[cur].back : cards[cur].front}</span>
              </button>
            )}
            <div className="flex items-center justify-between gap-2">
              <button type="button" className={btnGhost} onClick={() => go(-1)}><Prev className="w-4 h-4" />{ar ? 'السابق' : 'Previous'}</button>
              <button type="button" className={btnGhost + (cur >= 0 && hard.has(cur) ? ' !bg-rose-500/20 !border-rose-400' : '')} onClick={toggleHard}><Flag className="w-3.5 h-3.5" />{cur >= 0 && hard.has(cur) ? (ar ? 'شيل علامة صعب' : 'Unmark hard') : ar ? 'علّم كصعبة' : 'Mark as hard'}</button>
              <button type="button" className={btnGhost} onClick={() => go(1)}>{ar ? 'التالي' : 'Next'}<Next className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="print-only printable-document" dir={ar ? 'rtl' : 'ltr'}>
            <h1>{ar ? 'بطاقات المراجعة' : 'Flashcards'}</h1>
            <table><thead><tr><th>#</th><th>{ar ? 'السؤال' : 'Front'}</th><th>{ar ? 'الإجابة' : 'Back'}</th></tr></thead>
              <tbody>{cards.map((c, i) => <tr key={i}><td>{i + 1}</td><td>{c.front}</td><td>{c.back}</td></tr>)}</tbody></table>
          </div>
        </>
      )}
    </div>
  );
};
