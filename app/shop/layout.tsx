import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Shop',
  description: 'Browse RR1 kits, ranks, lifetime bundles and server packages for Rust Console Edition on PlayStation and Xbox.',
  path: '/shop',
});

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return children;
}
