import type { Metadata } from 'next';
import { InteractiveLookbook } from '@/components/home/InteractiveLookbook';

export const metadata: Metadata = {
  title: 'LOOKBOOK | ALEXIS 雅思洋服',
  description: 'DRAG TO BREAK ONE. 手指拖拉，格仔外套升起。單件外套 HK$4,000 起，兩件套 HK$5,000 起，中環預約量身。',
};

export default function LookbookPage() {
  return <InteractiveLookbook />;
}
