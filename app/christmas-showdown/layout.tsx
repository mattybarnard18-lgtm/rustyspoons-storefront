import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Christmas Showdown',
  description: 'The RR1 Christmas Showdown: a £500 pot shared between the top 5 qualifying supporters. See the leaderboard and rules.',
  path: '/christmas-showdown',
});

export default function ChristmasShowdownLayout({ children }: { children: React.ReactNode }) {
  return children;
}
