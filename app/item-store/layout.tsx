import type { Metadata } from 'next';
import { pageMetadata } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Item Store',
  description:
    'Buy any RR1 item in any amount for Rust Console Edition: weapons, boom, resources and deployables. Bulk discounts up to 20%, claimed in game with /claim on Discord.',
  path: '/item-store',
});

export default function ItemStoreLayout({ children }: { children: React.ReactNode }) {
  return children;
}
