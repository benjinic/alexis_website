'use client';

import { useState } from 'react';
import { WHATSAPP_URL } from '@/lib/shop';

// 跟 NoirSections 相同語言：白底係規矩，品牌紫只破一條（選中價格）。
const ITEMS = [
  { name: '兩件套西裝', en: 'TWO-PIECE SUIT', price: 5000 },
  { name: '三件套西裝', en: 'THREE-PIECE SUIT', price: 6200 },
  { name: '單件外套', en: 'JACKET', price: 4000 },
  { name: '西褲', en: 'TROUSERS', price: 1750 },
  { name: 'Gurkha Trousers', en: 'GURKHA', price: 1750 },
  { name: '恤衫', en: 'SHIRT', price: 550 },
  { name: 'Camp Collar Shirt', en: 'CAMP COLLAR', price: 580 },
];

const fmt = (n: number) => `HK$${n.toLocaleString('en-HK')}`;

export function PriceSection() {
  const [active, setActive] = useState(0);
  const item = ITEMS[active];
  const message = `你好，我想查詢訂造${item.name}（${fmt(item.price)} 起）。\n場合：\n需要日期：\n預算：`;
  const whatsappHref = `${WHATSAPP_URL}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-[100svh] bg-brand-paper text-brand-ink pt-20 pb-4 md:pb-6 px-4 md:px-12 flex flex-col justify-center">
      <div className="w-full max-w-6xl mx-auto">
        <p className="font-jetbrains text-[11px] tracking-[0.3em] text-stone-500 mb-3 md:mb-6">
          04 / PRICE
        </p>
        <h1 className="font-condensed font-black text-3xl md:text-6xl tracking-tight leading-[1.05]">
          PRICE, CLEARLY.
        </h1>
        <p className="font-zh-serif text-lg md:text-2xl text-stone-800 mt-2 md:mt-4">
          訂造價錢，寫明起點。
        </p>
        <p className="font-zh-serif text-sm md:text-base text-stone-600 mt-3 md:mt-6 max-w-xl leading-relaxed">
          布料、剪裁同細節，量身時逐項確認。最終價格視乎布料同款式。
        </p>

        <div className="mt-6 md:mt-10 border-t border-brand-line">
          {ITEMS.map((row, i) => (
            <button
              key={row.en}
              type="button"
              onClick={() => setActive(i)}
              aria-pressed={i === active}
              className={`w-full grid grid-cols-[1fr_auto] gap-4 items-center text-left py-3 md:py-4 border-b border-brand-line transition-colors ${
                i === active ? 'shadow-[inset_3px_0_#682872] pl-3' : 'pl-0'
              }`}
            >
              <span className="font-zh-serif text-base md:text-lg">
                {row.name}
                <span className="block font-condensed text-[11px] tracking-[0.25em] text-stone-500 mt-1">
                  {row.en}
                </span>
              </span>
              <span
                className={`font-condensed font-bold text-lg md:text-2xl tracking-wide ${
                  i === active ? 'text-brand-accent' : 'text-brand-ink'
                }`}
              >
                {fmt(row.price)}{' '}
                <small className="font-zh-serif font-normal text-xs text-stone-500">起</small>
              </span>
            </button>
          ))}
        </div>

        <dl className="grid grid-cols-3 gap-4 mt-6 md:mt-8 font-zh-serif">
          {[
            ['PRODUCTION', '約 3 星期'],
            ['FITTINGS', '2 次試身'],
            ['RUSH ORDER', '可查詢'],
          ].map(([label, value]) => (
            <div key={label} className="border-t border-brand-line pt-3">
              <dt className="font-jetbrains text-[10px] tracking-[0.25em] text-stone-500">
                {label}
              </dt>
              <dd className="mt-1 text-sm md:text-base">{value}</dd>
            </div>
          ))}
        </dl>

        <p className="font-zh-serif text-sm text-stone-600 mt-5">
          布料&nbsp;&nbsp;
          <span className="text-brand-ink">VBC · Loro Piana · Reda</span>
        </p>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center min-h-11 mt-5 md:mt-8 border border-brand-ink px-6 font-condensed font-bold tracking-[0.3em] text-sm hover:bg-brand-ink hover:text-white transition-colors"
        >
          WHATSAPP 預約
        </a>

        <p className="font-jetbrains text-[10px] tracking-[0.2em] text-stone-500 mt-5">
          KNOW THE RULES. BREAK ONE.
        </p>
      </div>
    </div>
  );
}
