import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Custom Kit Builder',
  description: 'Build your own RR1 kit for Rust Console Edition: pick your items, choose your claim cooldown and pay monthly or once.',
  path: '/custom',
});

export default function CustomKitLayout({ children }: { children: React.ReactNode }) {
  return children;
}
