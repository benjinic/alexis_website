'use client';

import { useRef, useState } from 'react';
import { WHATSAPP_URL } from '@/lib/shop';

// 互動 Lookbook：拖拉縫線，同一造型由 RULE 掃到 BREAK ONE。
// 跟品牌規矩：白底係規矩，品牌紫只用喺縫線把手一處。
const PAIRS = [
  {
    name: 'ADRIAN',
    rule: { src: '/images/lookbook/adrian-rule.jpg', text: '海軍藍西裝，白恤衫，領帶。' },
    brk: { src: '/images/lookbook/adrian-break.jpg', text: '解開領口，不打領帶。' },
  },
  {
    name: 'LEON',
    rule: { src: '/images/lookbook/leon-rule.jpg', text: '炭灰粗花呢西裝，白恤衫，灰領帶。' },
    brk: { src: '/images/lookbook/leon-break.jpg', text: '一件白 T 恤。' },
  },
  {
    name: 'LUCIEN',
    rule: { src: '/images/lookbook/lucien-rule.jpg', text: '朱古力啡西裝，淺藍恤衫，墨綠領帶，深色襪。' },
    brk: { src: '/images/lookbook/lucien-break.jpg', text: '一對白襪。' },
  },
];

export function InteractiveLookbook() {
  const [active, setActive] = useState(0);
  const [pos, setPos] = useState(50); // 縫線位置 0–100
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const pair = PAIRS[active];

  const update = (clientX: number) => {
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };

  const message = `你好，我想查詢 ${pair.name} 呢個造型嘅訂造。`;
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-[100svh] bg-brand-paper text-brand-ink pt-20 pb-4 md:pb-6 px-4 md:px-12 flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto grid md:grid-cols-[1fr_1.1fr] gap-5 md:gap-12 items-center">
        <div>
          <p className="font-jetbrains text-[11px] tracking-[0.3em] text-stone-500 mb-3 md:mb-6">
            02 / LOOKBOOK
          </p>
          <h1 className="font-condensed font-black text-3xl md:text-6xl tracking-tight leading-[1.05]">
            DRAG TO BREAK ONE.
          </h1>
          <p className="font-zh-serif text-lg md:text-2xl text-stone-800 mt-2 md:mt-4">
            拖拉縫線，只破一條。
          </p>
          <p className="font-zh-serif text-sm md:text-base text-stone-600 mt-3 md:mt-6 max-w-xl leading-relaxed">
            左邊守規矩，右邊破一條。拖到邊，換到邊。
          </p>

          <div className="flex gap-2 mt-4 md:mt-8" role="tablist" aria-label="選擇造型">
            {PAIRS.map((p, i) => (
              <button
                key={p.name}
                type="button"
                role="tab"
                aria-selected={i === active}
                onClick={() => {
                  setActive(i);
                  setPos(50);
                }}
                className={`min-h-11 font-condensed text-sm tracking-[0.25em] px-4 border transition-colors ${
                  i === active
                    ? 'bg-brand-ink text-white border-brand-ink'
                    : 'border-black/20 text-stone-600 hover:text-brand-ink'
                }`}
              >
                {p.name}
              </button>
            ))}
          </div>

          <p className="font-zh-serif text-sm text-stone-700 mt-4" aria-live="polite">
            {pos < 50 ? pair.rule.text : pair.brk.text}
          </p>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center min-h-11 mt-4 md:mt-6 border border-brand-ink px-6 font-condensed font-bold tracking-[0.3em] text-sm hover:bg-brand-ink hover:text-white transition-colors"
          >
            WHATSAPP 查詢 {pair.name}
          </a>
          <p className="font-zh-serif text-xs text-stone-500 mt-3">
            造型圖由 AI 生成，用作穿法示範。
          </p>
        </div>

        <div
          ref={stage}
          role="slider"
          aria-label={`${pair.name}：拖拉比較守規矩同破一條`}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(pos)}
          aria-valuetext={pos < 50 ? '守規矩' : '破一條'}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 5));
            if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 5));
          }}
          onPointerDown={(e) => {
            dragging.current = true;
            (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
            update(e.clientX);
          }}
          onPointerMove={(e) => dragging.current && update(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          className="relative select-none touch-none overflow-hidden cursor-ew-resize outline-none focus-visible:ring-2 focus-visible:ring-brand-ink"
        >
          <img
            src={pair.rule.src}
            alt={`${pair.name}：守規矩版`}
            width={864}
            height={1080}
            draggable={false}
            className="w-full h-[52svh] md:h-[68svh] object-cover object-top block"
          />
          <img
            src={pair.brk.src}
            alt={`${pair.name}：破一條規矩`}
            width={864}
            height={1080}
            draggable={false}
            className="absolute inset-0 w-full h-full object-cover object-top block"
            style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
          />
          <span className="absolute top-3 left-3 font-condensed font-bold text-xs tracking-[0.3em] bg-brand-paper/85 px-2 py-1">
            RULE
          </span>
          <span className="absolute top-3 right-3 font-condensed font-bold text-xs tracking-[0.3em] bg-brand-paper/85 px-2 py-1">
            BREAK ONE
          </span>
          <span
            aria-hidden="true"
            className="absolute top-0 bottom-0 w-px bg-brand-accent"
            style={{ left: `${pos}%` }}
          >
            <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-brand-accent text-white flex items-center justify-center font-condensed text-sm">
              ↔
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
