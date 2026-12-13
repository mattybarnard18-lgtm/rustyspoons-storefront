'use client';

import { useProducts } from '@/hooks/use-api';
import { ProductCard } from '@/components/product/product-card';

export function ProductsGrid() {
  const { data: products, isLoading } = useProducts({ maxPage: 12, onlyEnabled: true });

  const allProducts = products?.products || [];

  // Featured products first, then everything else.
  const ordered = [
    ...allProducts.filter((p) => p.featured),
    ...allProducts.filter((p) => !p.featured),
  ].slice(0, 8);

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="panel h-96 animate-pulse" />
        ))}
      </div>
    );
  }

  if (ordered.length === 0) {
    return (
      <div className="panel py-14 text-center text-sm text-[#8b8b96]">
        No products available at the moment.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {ordered.map((product, index) => (
        <div key={product.id} className={index >= 4 ? 'hidden sm:block' : undefined}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
