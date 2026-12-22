import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { elements, type ElementRecord } from '@/data/elements';

/**
 * المساعد الكيميائي: شخصية 2D تمشي بين بطاقات الجدول وتشرح كل عنصر.
 * يُوضع داخل حاوية الجدول (التي يجب أن تكون position: relative)،
 * ويجد البطاقات عبر data-testid="tile-element-N" الموجودة أصلاً في ElementTile.
 */

const TOUR = [1, 2, 6, 7, 8, 11, 17, 20, 26, 29, 47, 79, 80, 92, 118];
const byNumber = new Map<number, ElementRecord>(elements.map((e) => [e.number, e]));
const tileOf = (n: number) => document.querySelector<HTMLElement>(`[data-testid="tile-element-${n}"]`);
const visibleNumbers = () =>
  Array.from(document.querySelectorAll<HTMLElement>('[data-testid^="tile-element-"]'))
    .map((t) => Number(t.getAttribute('data-testid')?.replace('tile-element-', '')))
    .filter((n) => byNumber.has(n))
    .sort((a, b) => a - b);

const funFact = (e: ElementRecord) => e.storyAr ?? e.nameOriginAr ?? '';
const chunks = (e: ElementRecord) =>
  [
    `${e.nameAr}. رمزه ${e.symbol.split('').join(' ')}. عدده الذري ${e.number}.`,
    e.summaryAr,
    e.usesAr[0] ? `من استخداماته: ${e.usesAr[0]}` : '',
    funFact(e) ? `معلومة مميزة: ${funFact(e)}` : '',
  ].filter(Boolean);

const css = `
.pg-bob{animation:pg-bob 2.4s ease-in-out infinite}
.pg-walk .pg-bob{animation:pg-step .32s ease-in-out infinite alternate}
.pg-leg{transform-box:fill-box;transform-origin:top center}
.pg-walk .pg-l1{animation:pg-swing .32s ease-in-out infinite alternate}
.pg-walk .pg-l2{animation:pg-swing .32s ease-in-out infinite alternate-reverse}
.pg-arm{transform-box:fill-box;transform-origin:top center}
.pg-talk .pg-arm{animation:pg-point 1s ease-in-out infinite alternate}
.pg-tag{animation:pg-pop 2s ease-in-out infinite}
@keyframes pg-bob{50%{transform:translateY(-2px)}}
@keyframes pg-step{to{transform:translateY(-3px)}}
@keyframes pg-swing{from{transform:rotate(-22deg)}to{transform:rotate(22deg)}}
@keyframes pg-point{from{transform:rotate(-100deg)}to{transform:rotate(-125deg)}}
@keyframes pg-pop{50%{transform:scale(1.06)}}
@media (prefers-reduced-motion:reduce){.pg-bob,.pg-leg,.pg-arm,.pg-tag{animation:none!important}}
`;


type Who = 'm' | 'f';
const WHO_KEY = 'periodic-guide-who';
const readWho = (): Who => { try { return localStorage.getItem(WHO_KEY) === 'f' ? 'f' : 'm'; } catch { return 'm'; } };

/** رسم الشخصيتين: نفس مقاس الرسم والأسماء (pg-leg / pg-bob / pg-arm) لتعمل نفس الحركات عليهما. */
function Figure({ who }: { who: Who }) {
  if (who === 'f') return (
    <>
      <g className="pg-leg pg-l1"><rect x="20" y="70" width="8" height="26" rx="3" fill="#25363b" /><rect x="18" y="92" width="12" height="6" rx="3" fill="#111" /></g>
      <g className="pg-leg pg-l2"><rect x="32" y="70" width="8" height="26" rx="3" fill="#25363b" /><rect x="30" y="92" width="12" height="6" rx="3" fill="#111" /></g>
      <g className="pg-bob">
        <path d="M11 74L17 37Q30 29 43 37L49 74Q30 69 11 74Z" fill="#fff" stroke="#25363b" strokeWidth="1.4" />
        <path d="M30 33V71" stroke="#c9c1b1" />
        <rect x="34" y="48" width="9" height="9" rx="1" fill="#5bd4ce" stroke="#25363b" strokeWidth=".8" />
        <g className="pg-arm"><rect x="41" y="38" width="7" height="26" rx="3.5" fill="#fff" stroke="#25363b" strokeWidth="1.2" /><circle cx="44.5" cy="66" r="4" fill="#e3b896" /></g>
        <path d="M16 20Q14 3 31 4Q47 3 45 20L46 41Q38 40 37 33L23 33Q22 40 14 41Z" fill="#7a3b22" stroke="#25363b" strokeWidth=".8" />
        <circle cx="30" cy="22" r="15" fill="#e3b896" stroke="#25363b" strokeWidth="1" />
        <path d="M15 21Q13 3 31 4Q49 3 45 21Q42 12 33 11Q27 15 22 12Q17 14 15 21Z" fill="#7a3b22" />
        <circle cx="14.8" cy="27" r="1.6" fill="#8e7140" /><circle cx="45.2" cy="27" r="1.6" fill="#8e7140" />
        <circle cx="20" cy="29" r="2.2" fill="#e8908a" opacity=".45" /><circle cx="40" cy="29" r="2.2" fill="#e8908a" opacity=".45" />
        <g fill="none" stroke="#222" strokeWidth="1.6"><circle cx="24" cy="23" r="5" /><circle cx="36" cy="23" r="5" /><path d="M29 23h2" /></g>
        <path d="M19.2 20.3l-2-1.8M40.8 20.3l2-1.8" stroke="#222" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="24" cy="23" r="1.6" /><circle cx="36" cy="23" r="1.6" />
        <path d="M26 31Q30 36 34 31Q30 32.4 26 31Z" fill="#c4566a" />
      </g>
    </>);
  return (
    <>
            <g className="pg-leg pg-l1"><rect x="20" y="70" width="8" height="26" rx="3" fill="#25363b" /><rect x="18" y="92" width="12" height="6" rx="3" fill="#111" /></g>
            <g className="pg-leg pg-l2"><rect x="32" y="70" width="8" height="26" rx="3" fill="#25363b" /><rect x="30" y="92" width="12" height="6" rx="3" fill="#111" /></g>
            <g className="pg-bob">
              <path d="M12 72L15 36Q30 28 45 36L48 72Z" fill="#fff" stroke="#25363b" strokeWidth="1.4" />
              <path d="M30 34V72" stroke="#c9c1b1" />
              <rect x="34" y="48" width="9" height="9" rx="1" fill="#5bd4ce" stroke="#25363b" strokeWidth=".8" />
              <g className="pg-arm"><rect x="44" y="38" width="7" height="26" rx="3.5" fill="#fff" stroke="#25363b" strokeWidth="1.2" /><circle cx="47.5" cy="66" r="4" fill="#dcae88" /></g>
              <circle cx="30" cy="22" r="15" fill="#dcae88" stroke="#25363b" strokeWidth="1" />
              <path d="M15 20Q14 3 31 5Q47 4 45 20Q38 10 24 13Q18 14 15 20" fill="#3b2a20" />
              <g fill="none" stroke="#222" strokeWidth="1.6"><circle cx="24" cy="23" r="5" /><circle cx="36" cy="23" r="5" /><path d="M29 23h2" /></g>
              <circle cx="24" cy="23" r="1.6" /><circle cx="36" cy="23" r="1.6" />
              <path d="M25 31Q30 35 35 31" stroke="#754c42" strokeWidth="1.6" fill="none" />
            </g>
    </>
  );
}

const btn: CSSProperties = {
  border: '1px solid #315d52', background: '#f6f2e9', color: '#315d52', padding: '7px 12px',
  fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
};
const btnOn: CSSProperties = { ...btn, background: '#315d52', color: '#f5f1e7' };

export default function PeriodicGuide() {
  const guideRef = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(1);
  const [open, setOpen] = useState(false);
  const [walking, setWalking] = useState(false);
  const [talking, setTalking] = useState(false);
  const [touring, setTouring] = useState(false);
  const [voice, setVoice] = useState(true);
  const [noArabicVoice, setNoArabicVoice] = useState(false);
  const [shown, setShown] = useState(true);
  const [who, setWho] = useState<Who>(readWho);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  const [box, setBox] = useState({ left: 0, top: 0, w: 48, flip: false });

  const run = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const touringRef = useRef(false);
  const voiceRef = useRef(true);
  const curRef = useRef(1);
  const boxRef = useRef(box);
  boxRef.current = box;
  voiceRef.current = voice;

  const place = useCallback((n: number): boolean => {
    const tile = tileOf(n);
    const el = guideRef.current;
    const host = el?.parentElement;
    if (!tile || !el || !host) { setShown(false); return false; }
    setShown(true);
    const t = tile.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const hostTop = host.getBoundingClientRect().top;
    const w = Math.min(64, Math.max(40, t.width * 1.15));
    const targetLeft = t.left + t.width / 2 - w / 2;
    const targetTop = Math.max(hostTop + 2, t.bottom - w * 1.65);
    const b = boxRef.current;
    setBox({
      left: b.left + (targetLeft - r.left),
      top: b.top + (targetTop - r.top),
      w,
      flip: targetLeft < r.left ? true : targetLeft > r.left ? false : b.flip,
    });
    return true;
  }, []);

  const stopSpeech = () => { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); };

  const speak = (parts: string[], id: number, onDone: () => void) => {
    if (!voiceRef.current || !('speechSynthesis' in window)) { timer.current = window.setTimeout(onDone, 6500); return; }
    const synth = window.speechSynthesis;
    synth.cancel();
    const v = synth.getVoices().find((x) => x.lang.toLowerCase().startsWith('ar'));
    setNoArabicVoice(!v && synth.getVoices().length > 0);
    parts.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = v?.lang ?? 'ar-SA';
      if (v) u.voice = v;
      u.rate = 0.95;
      const last = i === parts.length - 1;
      u.onend = () => { if (last && id === run.current) onDone(); };
      u.onerror = () => { if (last && id === run.current) onDone(); };
      synth.speak(u);
    });
  };

  const nextInTour = () => {
    const list = TOUR.filter((n) => tileOf(n));
    const next = list.find((n) => n > curRef.current);
    if (touringRef.current && next) go(next);
    else { touringRef.current = false; setTouring(false); }
  };

  const explain = (n: number, id: number) => {
    const e = byNumber.get(n);
    if (!e) return;
    setTalking(true);
    speak(chunks(e), id, () => {
      if (id !== run.current) return;
      setTalking(false);
      if (touringRef.current) timer.current = window.setTimeout(nextInTour, 900);
    });
  };

  const go = (n: number, withExplain = true) => {
    window.clearTimeout(timer.current);
    stopSpeech();
    const id = ++run.current;
    const tile = tileOf(n);
    if (!tile) return;
    curRef.current = n;
    setCur(n);
    setOpen(true);
    setTalking(false);
    tile.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    setWalking(true);
    place(n);
    timer.current = window.setTimeout(() => {
      if (id !== run.current) return;
      setWalking(false);
      if (withExplain) explain(n, id);
    }, 1500);
  };

  const step = (dir: 1 | -1) => {
    touringRef.current = false; setTouring(false);
    const list = visibleNumbers();
    if (!list.length) return;
    const i = list.findIndex((n) => n >= curRef.current);
    const idx = dir === 1 ? (list[i] === curRef.current ? i + 1 : i) : i <= 0 ? list.length - 1 : i - 1;
    go(list[(idx + list.length) % list.length]);
  };

  const close = () => {
    run.current++;
    window.clearTimeout(timer.current);
    stopSpeech();
    touringRef.current = false;
    setTouring(false); setOpen(false); setTalking(false); setWalking(false);
  };

  const toggleTour = () => {
    if (touringRef.current) { touringRef.current = false; setTouring(false); stopSpeech(); run.current++; setTalking(false); return; }
    touringRef.current = true; setTouring(true);
    const first = TOUR.find((n) => tileOf(n));
    if (first) go(first);
  };

  const toggleVoice = () => {
    const v = !voice; setVoice(v); voiceRef.current = v;
    if (!v) stopSpeech(); else if (open) go(curRef.current);
  };

  const onGuideClick = () => { if (!walking) go(curRef.current); };

  // الموضع الأول + إعادة الضبط عند تغيّر حجم الشاشة أو ترشيح الجدول
  useEffect(() => {
    const host = guideRef.current?.parentElement;
    if (!host) return;
    let raf = 0;
    const re = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { if (!walking) place(curRef.current); }); };
    re();
    const mo = new MutationObserver(re);
    mo.observe(host, { childList: true, subtree: true });
    window.addEventListener('resize', re);
    return () => { cancelAnimationFrame(raf); mo.disconnect(); window.removeEventListener('resize', re); };
  }, [place, walking]);

  useEffect(() => () => { window.clearTimeout(timer.current); stopSpeech(); }, []);

  // مكان زر التبديل الظاهر دائماً بجانب الجدول (يُعرَّف في home.tsx)
  useEffect(() => { setSlot(document.getElementById('guide-switch-slot')); }, []);
  const chooseWho = (w: Who) => { setWho(w); try { localStorage.setItem(WHO_KEY, w); } catch { /* تجاهل */ } };

  const e = byNumber.get(cur)!;
  const state = `${walking ? 'pg-walk' : ''} ${talking ? 'pg-talk' : ''}`;

  const switcher = (
    <div role="group" aria-label="اختيار الشخصية المرشدة" data-testid="guide-switch" dir="rtl" style={{ display: 'inline-flex' }}>
      {([['m', 'العالِم'], ['f', 'العالِمة']] as [Who, string][]).map(([k, label]) => (
        <button key={k} type="button" aria-pressed={who === k} onClick={() => chooseWho(k)} data-testid={`guide-switch-${k}`}
          style={{ ...(who === k ? btnOn : btn), minHeight: 40, padding: '8px 14px', fontSize: 13, fontWeight: 700 }}>{label}</button>
      ))}
    </div>
  );

  const card = open && (
    <div role="dialog" aria-live="polite" aria-label="شرح المساعد الكيميائي" dir="rtl" data-testid="guide-card"
      style={{
        position: 'fixed', zIndex: 60, left: 12, right: 12, bottom: 'max(12px, env(safe-area-inset-bottom))',
        maxWidth: 580, margin: '0 auto', maxHeight: '46vh', overflowY: 'auto', background: '#f7f4ec',
        border: '1px solid #cec7b8', borderTop: '3px solid #315d52', padding: '12px 14px', color: '#25363b',
        boxShadow: '0 10px 30px rgba(37,54,59,.25)', fontSize: 13, lineHeight: 1.9,
      }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 20 }}>{e.nameAr}</strong>
        <span dir="ltr" style={{ color: '#8e7140', fontWeight: 700 }}>{e.symbol}</span>
        <span style={{ color: '#687273', fontSize: 12 }}>العدد الذري {e.number}</span>
      </div>
      <p style={{ margin: '4px 0' }}>{e.summaryAr}</p>
      {e.usesAr[0] && <p style={{ margin: '4px 0' }}><b>من استخداماته: </b>{e.usesAr[0]}</p>}
      {funFact(e) && <p style={{ margin: '4px 0' }}><b>معلومة مميزة: </b>{funFact(e)}</p>}
      {voice && noArabicVoice && <p style={{ margin: '4px 0', color: '#8e7140', fontSize: 12 }}>لا يوجد صوت عربي مثبّت على هذا الجهاز، فقد يُقرأ الكلام بصوت آخر.</p>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
        <button type="button" style={btn} onClick={() => step(-1)}>السابق</button>
        <button type="button" style={btn} onClick={() => step(1)}>التالي</button>
        <button type="button" style={touring ? btnOn : btn} onClick={toggleTour}>{touring ? 'إيقاف الجولة' : 'ابدأ الجولة'}</button>
        <button type="button" style={voice ? btnOn : btn} onClick={toggleVoice} aria-pressed={voice}>{voice ? 'الصوت: يعمل' : 'الصوت: متوقف'}</button>
        <button type="button" style={btn} onClick={close}>إغلاق</button>
      </div>
    </div>
  );

  return (
    <>
      <style>{css}</style>
      <div ref={guideRef} className={state} data-testid="periodic-guide"
        style={{ position: 'absolute', left: box.left, top: box.top, width: box.w, zIndex: 20, pointerEvents: 'none',
          display: shown ? 'block' : 'none', transition: walking ? 'left 1.4s ease-in-out, top 1.4s ease-in-out' : 'none' }}>
        {!open && (
          <div className="pg-tag" dir="rtl" style={{ position: 'absolute', bottom: '100%', right: 0, whiteSpace: 'nowrap', background: '#315d52',
            color: '#f5f1e7', fontSize: 10, padding: '2px 7px', marginBottom: 2 }}>اضغط عليّ</div>
        )}
        <button type="button" onClick={onGuideClick} aria-label="المساعد الكيميائي: اضغط ليشرح عن العنصر"
          style={{ pointerEvents: 'auto', display: 'block', width: '100%', padding: 0, border: 0, background: 'transparent', cursor: 'pointer',
            transform: box.flip ? 'scaleX(-1)' : 'none', transition: 'transform .25s' }}>
          <svg viewBox="0 0 60 100" width="100%" style={{ display: 'block', filter: 'drop-shadow(0 3px 3px rgba(37,54,59,.35))' }} aria-hidden="true">
            <Figure who={who} />
          </svg>
        </button>
      </div>
      {slot && createPortal(switcher, slot)}
      {card && createPortal(card, document.body)}
    </>
  );
}
