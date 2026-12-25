import type { Metadata } from 'next';
import { InteractiveLookbook } from '@/components/home/InteractiveLookbook';

export const metadata: Metadata = {
  title: 'LOOKBOOK | ALEXIS 雅思洋服',
  description: 'DRAG TO BREAK ONE. 拖拉縫線，只破一條。同一套西裝，不止一種男人。',
};

export default function LookbookPage() {
  return <InteractiveLookbook />;
}
