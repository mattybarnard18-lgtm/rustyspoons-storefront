import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Top Supporters',
  description: 'The players who keep RR1 RustySpoons Remastered running, ranked on the supporters leaderboard.',
  path: '/top-supporters',
});

export default function TopSupportersLayout({ children }: { children: React.ReactNode }) {
  return children;
}
