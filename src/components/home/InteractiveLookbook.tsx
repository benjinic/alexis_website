'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { WHATSAPP_URL } from '@/lib/shop';
import { CHECKED_FRAMES } from './checkedFrames';
import { CHECKED_WALK_FRAMES } from './checkedWalkFrames';

// 格仔外套互動 Lookbook（規格 v2.2，MD 2026-12-28 接受行出 v2 入正式站流程）
// 揀款 → AI 男模特由右邊入場行到中間停頓 → 向前行近定格（自動約 3 秒）
// → 手指拖拉 scrub 升起外套（停手停格、倒拖倒退、放手 snap）
// → 價格標籤 → 查詢清單 → WhatsApp 草稿（唔自動送出）。
// 已知限制：行出 09→10 放大跳幅略大（MD 接受 v2 時已記錄）。

const ITEMS = [
  { id: 'jacket', label: '單件外套', price: 'HK$4,000 起' },
  { id: 'suit', label: '兩件套西裝', price: 'HK$5,000 起' },
] as const;

type ItemId = (typeof ITEMS)[number]['id'];
type Phase = 'choose' | 'walk' | 'ready';

// 行出每格出現時間（ms）：01–04 由右入場，05 中間停頓約 540ms，06–11 向前行近定格。
const WALK_TIMES = [0, 400, 800, 1200, 1600, 2400, 2800, 3200, 3600, 3950, 4300];
const WALK_END = 4600;
const LIFT_AT = 0.72; // 外套升到呢個位先出價格標籤

export function InteractiveLookbook() {
  const [phase, setPhase] = useState<Phase>('choose');
  const [walkIndex, setWalkIndex] = useState(0);
  const [progress, setProgress] = useState(0); // 0 貼身 → 1 完全升起
  const [selected, setSelected] = useState<ItemId[]>([]);
  const dragRef = useRef<{ startY: number; startProgress: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const walkTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const frameIndex = Math.min(
    CHECKED_FRAMES.length - 1,
    Math.round(progress * (CHECKED_FRAMES.length - 1)),
  );
  const lifted = phase === 'ready' && progress >= LIFT_AT;

  useEffect(() => {
    [...CHECKED_FRAMES, ...CHECKED_WALK_FRAMES].forEach((src) => {
      const img = new Image();
      img.src = src;
    });
    return () => walkTimersRef.current.forEach(clearTimeout);
  }, []);

  const playWalk = useCallback(() => {
    walkTimersRef.current.forEach(clearTimeout);
    walkTimersRef.current = [];
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    dragRef.current = null;
    setProgress(0);
    // 減少動態偏好：唔自動行出，直接去定格
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setWalkIndex(CHECKED_WALK_FRAMES.length - 1);
      setPhase('ready');
      return;
    }
    setPhase('walk');
    setWalkIndex(0);
    WALK_TIMES.forEach((t, i) => {
      if (i === 0) return;
      walkTimersRef.current.push(setTimeout(() => setWalkIndex(i), t));
    });
    walkTimersRef.current.push(setTimeout(() => setPhase('ready'), WALK_END));
  }, []);

  // MD 2026-12-28：入頁自動行出，唔使撳揀款掣（單一造型）。
  // 等行出格全部 decode 晒再停 600ms 先播，避免頁面未顯示就播完。
  const autoPlayedRef = useRef(false);
  useEffect(() => {
    if (autoPlayedRef.current) return;
    autoPlayedRef.current = true;
    let cancelled = false;
    Promise.all(
      CHECKED_WALK_FRAMES.map((src) => {
        const img = new Image();
        img.src = src;
        return img.decode().catch(() => undefined);
      }),
    ).then(() => {
      if (!cancelled) setTimeout(playWalk, 1000);
    });
    return () => {
      cancelled = true;
    };
  }, [playWalk]);

  const snap = useCallback((from: number) => {
    const target = from >= 0.5 ? 1 : 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 320);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(from + (target - from) * eased);
      if (t < 1) rafRef.current = requestAnimationFrame(tick);
    };
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phase !== 'ready') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    dragRef.current = { startY: e.clientY, startProgress: progress };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const delta = (drag.startY - e.clientY) / 320; // 向上拖 = 升起
    setProgress(Math.max(0, Math.min(1, drag.startProgress + delta)));
  };

  const endDrag = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    snap(progress);
  };

  const toggle = (id: ItemId) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const enquiryText = [
    '你好，我想了解格仔外套造型，打算喺＿＿場合穿。',
    ...ITEMS.filter((i) => selected.includes(i.id)).map((i) => `・${i.label}（${i.price}）`),
    '想問可以點配，同預約量身時段。',
  ].join('\n');
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(enquiryText)}`;

  return (
    <section className="min-h-[100svh] bg-brand-paper text-brand-ink pt-20 pb-4 md:pb-6 px-4 md:px-12 flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto">
        <p className="font-jetbrains text-[11px] tracking-[0.3em] text-stone-500">02 / LOOKBOOK</p>
        <h1 className="font-condensed font-black uppercase leading-none text-4xl md:text-6xl mt-3">
          Drag to <span className="text-brand-accent">break one.</span>
        </h1>
        <p className="font-zh-serif mt-2 text-base md:text-lg">
          {phase === 'choose'
            ? '揀一款，睇模特著住行出嚟。'
            : phase === 'walk'
              ? '模特由右邊行到中間，再向前行近……'
              : lifted
                ? '外套已升起，撳標籤加入查詢。'
                : '手指向上拖，格仔外套升起。停手停格，倒拖倒退。'}
        </p>

        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,420px)_1fr] items-start">
          <div
            role="slider"
            aria-label="拖拉令格仔外套升起"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            tabIndex={0}
            onKeyDown={(e) => {
              if (phase !== 'ready') return;
              if (e.key === 'ArrowUp' || e.key === 'ArrowRight') snap(1);
              if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') snap(0);
            }}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative mx-auto w-full max-w-[420px] touch-none select-none overflow-hidden bg-brand-mist outline-none focus-visible:ring-2 focus-visible:ring-brand-ink"
            style={{ aspectRatio: '720 / 934' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={CHECKED_FRAMES[frameIndex]}
              alt="格仔外套造型，拖拉令外套升起露出恤衫"
              draggable={false}
              className="absolute inset-0 h-full w-full object-cover"
            />
            {phase !== 'choose' &&
              CHECKED_WALK_FRAMES.map((src, i) => (
                // 11 格預先疊好逐格顯示，唔好換 src（iOS 換圖畫唔切會跳格）
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={i}
                  src={src}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="absolute inset-0 h-full w-full object-cover"
                  style={{
                    objectPosition: '50% 26%',
                    opacity:
                      i === walkIndex
                        ? phase === 'walk'
                          ? 1
                          : Math.max(0, 1 - progress / 0.1)
                        : 0,
                  }}
                />
              ))}
            <span className="absolute left-3 top-3 bg-brand-paper/85 px-2 py-1 font-jetbrains text-[10px] tracking-[0.25em]">
              AI 生成造型圖
            </span>
            {phase === 'choose' && (
              <button
                type="button"
                onClick={playWalk}
                className="absolute inset-x-4 bottom-4 flex min-h-[56px] items-center justify-between gap-3 border border-brand-ink bg-brand-paper/90 px-4 py-3 text-left"
              >
                <span>
                  <span className="block font-jetbrains text-[10px] tracking-[0.3em] text-stone-500">LOOK 01</span>
                  <span className="font-zh-serif text-lg">格仔外套 · HK$4,000 起</span>
                </span>
                <span className="font-condensed font-bold tracking-wide">睇模特著住行出 →</span>
              </button>
            )}
            {phase === 'ready' && (
              <>
                <button
                  type="button"
                  onClick={playWalk}
                  className="absolute right-3 top-3 bg-brand-paper/85 px-2 py-1 font-jetbrains text-[10px] tracking-[0.25em]"
                >
                  ↻ 重播行出
                </button>
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-brand-paper/85 px-3 py-1 font-jetbrains text-[11px] tracking-[0.3em]">
                  {lifted ? 'RELEASED' : 'DRAG UP ↑'}
                </span>
              </>
            )}
          </div>

          <div>
            <div className="divide-y divide-brand-line border-y border-brand-line">
              {ITEMS.map((item) => {
                const active = selected.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggle(item.id)}
                    disabled={!lifted}
                    aria-pressed={active}
                    className={`flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left transition-opacity ${lifted ? 'opacity-100' : 'opacity-40'}`}
                  >
                    <span className="font-zh-serif text-lg">{item.label}</span>
                    <span className="font-condensed text-xl font-bold tracking-wide">
                      {item.price}
                      <span className="ml-3 font-jetbrains text-[11px] tracking-[0.3em] text-stone-500">
                        {active ? '已加入 ✓' : '加入查詢 +'}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-4 font-zh-serif text-sm text-stone-600">
              查詢清單：{selected.length ? ITEMS.filter((i) => selected.includes(i.id)).map((i) => i.label).join('、') : lifted ? '未揀，撳上面標籤加入' : '揀款行出、升起外套後，撳價格標籤加入'}
            </p>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="mt-4 inline-flex min-h-[44px] items-center border border-brand-ink px-6 font-condensed font-bold tracking-[0.3em] transition-colors hover:bg-brand-ink hover:text-brand-paper"
            >
              WHATSAPP 查詢
            </a>

            <p className="mt-4 text-xs text-stone-500">
              造型圖由 AI 生成，用作穿法示範；實際布料、格紋同剪裁以到店量身為準。約 3 星期製作，2 次試身，中環預約量身。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
