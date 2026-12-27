'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { WHATSAPP_URL } from '@/lib/shop';
import { CHECKED_FRAMES } from './checkedFrames';

// 格仔外套相片序列測試（MD 2026-12-27 批准入 PR #17，取代舊 v1 RULE/BREAK 版面）
// 手指拖拉 scrub 逐格：停手停格、倒拖倒退、放手 snap 升起／落下。
// 標籤只出單件外套及兩件套；WhatsApp 只預填草稿，唔自動送出。

const ITEMS = [
  { id: 'jacket', label: '單件外套', price: 'HK$4,000 起' },
  { id: 'suit', label: '兩件套西裝', price: 'HK$5,000 起' },
] as const;

type ItemId = (typeof ITEMS)[number]['id'];

export function InteractiveLookbook() {
  const [progress, setProgress] = useState(0); // 0 貼身 → 1 完全升起
  const [selected, setSelected] = useState<ItemId[]>([]);
  const dragRef = useRef<{ startY: number; startProgress: number } | null>(null);
  const rafRef = useRef<number | null>(null);

  const frameIndex = Math.min(
    CHECKED_FRAMES.length - 1,
    Math.round(progress * (CHECKED_FRAMES.length - 1)),
  );
  const lifted = progress > 0.55;

  useEffect(() => {
    CHECKED_FRAMES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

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
        <p className="font-zh-serif mt-2 text-base md:text-lg">手指向上拖，格仔外套升起。停手停格，倒拖倒退。</p>

        <div className="mt-5 grid gap-5 md:grid-cols-[minmax(0,420px)_1fr] items-start">
          <div
            role="slider"
            aria-label="拖拉令格仔外套升起"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            tabIndex={0}
            onKeyDown={(e) => {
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
            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap bg-brand-paper/85 px-3 py-1 font-jetbrains text-[11px] tracking-[0.3em]">
              {lifted ? 'RELEASED' : 'DRAG UP ↑'}
            </span>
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
                    aria-pressed={active}
                    className="flex min-h-[56px] w-full items-center justify-between gap-4 py-3 text-left"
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
              查詢清單：{selected.length ? ITEMS.filter((i) => selected.includes(i.id)).map((i) => i.label).join('、') : '未揀，撳上面標籤加入'}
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
