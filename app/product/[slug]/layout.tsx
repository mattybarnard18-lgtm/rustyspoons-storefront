import type { Metadata } from 'next';
import { fetchFromTip4Serv } from '@/lib/api-client';
import { pageMetadata } from '@/lib/seo';

type ProductMeta = {
  name?: string;
  small_description?: string;
  image?: string;
  price?: number;
};

async function getProductMeta(slug: string): Promise<ProductMeta | null> {
  try {
    const response = await fetchFromTip4Serv(
      `/store/product/${encodeURIComponent(slug)}?details=false`,
      { next: { revalidate: 300 } }
    );
    if (!response.ok) return null;
    return (await response.json()) as ProductMeta;
  } catch {
    return null;
  }
}

function plainText(value: string) {
  return value.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductMeta(slug);
  const path = `/product/${encodeURIComponent(slug)}`;

  if (!product?.name) {
    return pageMetadata({
      title: 'Store item',
      description: 'Kits, ranks and bundles for RR1 RustySpoons Remastered on Rust Console Edition.',
      path,
    });
  }

  const price =
    typeof product.price === 'number'
      ? ` ${new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(product.price)}.`
      : '';
  const summary = product.small_description ? plainText(product.small_description) : '';
  const description = (
    summary || `Get ${product.name} for RR1 RustySpoons Remastered on Rust Console Edition.`
  ).slice(0, 180) + price;

  return pageMetadata({
    title: product.name,
    description,
    path,
    image: product.image ? { url: product.image, alt: product.name } : undefined,
  });
}

export default function ProductLayout({ children }: { children: React.ReactNode }) {
  return children;
}
