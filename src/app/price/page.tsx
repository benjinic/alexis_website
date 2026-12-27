import type { Metadata } from 'next';
import { PriceSection } from '@/components/home/PriceSection';

export const metadata: Metadata = {
  title: 'PRICE | ALEXIS 雅思洋服',
  description:
    '香港訂造西裝價錢：兩件套 HK$5,000 起，三件套 HK$6,200 起。製作約 3 星期，2 次試身。布料包括 VBC、Loro Piana、Reda。WhatsApp 預約量身。',
};

export default function PricePage() {
  return <PriceSection />;
}
