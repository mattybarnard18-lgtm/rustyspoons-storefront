import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Prize Spins',
  description: 'Spin for kits, weapons and resources on RR1 every wipe. Odds are shown before you buy.',
  path: '/prize-spins',
});

export default function PrizeSpinsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
