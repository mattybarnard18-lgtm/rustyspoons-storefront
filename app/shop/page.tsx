
'use client';

import { useProducts, useCategories } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import { ProductCard } from '@/components/product/product-card';
import {
  Package,
  AlertCircle,
  RefreshCcw,
  Loader2,
  Search,
  X,
  ArrowUpDown,
  ChevronDown,
  LayoutGrid,
  CornerDownRight,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useRef, useCallback } from 'react';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export default function ShopPage() {
  const cart = useCart();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const observerTarget = useRef<HTMLDivElement>(null);

  const processedDataRef = useRef<{
    page: number;
    category: number | null;
    ids: string;
  }>({ page: 0, category: null, ids: '' });

  useEffect(() => {
    cart.clearIfExpired();
  }, []);

  const { data: categories, error: categoriesError } = useCategories();

  const {
    data: products,
    isLoading,
    error: productsError,
    refetch,
  } = useProducts({
    page: currentPage,
    maxPage: 50,
    onlyEnabled: true,
    category: selectedCategory ?? undefined,
  });

  const categoriesByParent = categories?.categories.reduce((acc, category) => {
    const parentId = category.parent_id ?? 0;

    if (!acc[parentId]) {
      acc[parentId] = [];
    }

    acc[parentId].push(category);

    return acc;
  }, {} as Record<number, typeof categories.categories>);

  const selectedCategoryData = categories?.categories.find(
    (category) => category.id === selectedCategory
  );

  // Reset products when category changes
  useEffect(() => {
    setCurrentPage(1);
    setAllProducts([]);
    setHasMore(true);

    processedDataRef.current = {
      page: 0,
      category: selectedCategory,
      ids: '',
    };
  }, [selectedCategory]);

  // Append products as pages load
  useEffect(() => {
    if (isLoading || productsError || !products?.products) {
      return;
    }

    if (products.products.length === 0) {
      setHasMore(false);
      return;
    }

    const dataIds = products.products.map((product) => product.id).join(',');

    const dataSignature = {
      page: currentPage,
      category: selectedCategory,
      ids: dataIds,
    };

    if (
      processedDataRef.current.page === dataSignature.page &&
      processedDataRef.current.category === dataSignature.category &&
      processedDataRef.current.ids === dataSignature.ids
    ) {
      return;
    }

    processedDataRef.current = dataSignature;

    setAllProducts((previous) => {
      if (currentPage === 1) {
        return products.products;
      }

      const existingIds = new Set(previous.map((product) => product.id));

      const newProducts = products.products.filter(
        (product) => !existingIds.has(product.id)
      );

      if (newProducts.length === 0) {
        return previous;
      }

      return [...previous, ...newProducts];
    });

    setHasMore(products.products.length === 50);
  }, [
    isLoading,
    productsError,
    products?.products,
    currentPage,
    selectedCategory,
  ]);

  // Load next page
  const handleLoadMore = useCallback(() => {
    if (!isLoading && !productsError && hasMore) {
      setCurrentPage((previous) => previous + 1);
    }
  }, [isLoading, productsError, hasMore]);

  // Infinite scroll
  useEffect(() => {
    if (allProducts.length === 0 || !hasMore || isLoading) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isLoading && hasMore) {
          handleLoadMore();
        }
      },
      {
        threshold: 0.1,
        rootMargin: '200px',
      }
    );

    const currentTarget = observerTarget.current;

    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [allProducts.length, isLoading, hasMore, handleLoadMore]);

  // Category navigation: top-level pills plus a row of sub-categories
  const categoryList = categories?.categories ?? [];
  const topCategories = (categoriesByParent?.[0] ?? []).filter(
    (category) => !category.hide
  );

  const activeTopId = (() => {
    if (selectedCategory === null) return null;
    let current = categoryList.find((c) => c.id === selectedCategory);
    const seen = new Set<number>();
    while (current && current.parent_id !== undefined && !seen.has(current.id)) {
      seen.add(current.id);
      const parent = categoryList.find((c) => c.id === current!.parent_id);
      if (!parent) break;
      current = parent;
    }
    return current?.id ?? selectedCategory;
  })();

  const activeTop = categoryList.find((c) => c.id === activeTopId);

  // Children of the selected category, or its siblings when it has none.
  // Only explicit parent links count (a top-level category can have id 0).
  const childrenOf = (id: number) =>
    categoryList.filter(
      (c) => c.parent_id !== undefined && c.parent_id === id && c.id !== id && !c.hide
    );

  const subCategories = (() => {
    if (activeTopId === null || !selectedCategoryData) {
      return [];
    }
    const own = childrenOf(selectedCategoryData.id);
    if (own.length) {
      return selectedCategoryData.id === activeTopId
        ? own
        : [selectedCategoryData, ...own];
    }
    const parentId = selectedCategoryData.parent_id;
    if (parentId !== undefined && parentId !== selectedCategoryData.id) {
      return childrenOf(parentId);
    }
    return [];
  })();

  // Search + sort the loaded products
  const query = searchQuery.trim().toLowerCase();

  const filteredProducts = allProducts
    .filter(
      (product) =>
        !query ||
        product.name.toLowerCase().includes(query) ||
        (product.small_description &&
          product.small_description.toLowerCase().includes(query)) ||
        (product.description &&
          product.description.toLowerCase().includes(query))
    )
    .map((product, index) => ({ product, index }))
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-asc':
          return a.product.price - b.product.price;
        case 'price-desc':
          return b.product.price - a.product.price;
        case 'newest':
          return (b.product.created_date ?? 0) - (a.product.created_date ?? 0);
        default:
          return (
            Number(Boolean(b.product.featured)) -
              Number(Boolean(a.product.featured)) || a.index - b.index
          );
      }
    })
    .map(({ product }) => product);

  const pillClass = (active: boolean) =>
    `inline-flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-medium transition-colors ${
      active
        ? 'border-[var(--primary)] bg-[var(--primary)] text-[#120a07]'
        : 'border-[#1f1f25] bg-[#111114] text-[#a1a1aa] hover:border-[#2c2c34] hover:text-white'
    }`;

  const subPillClass = (active: boolean) =>
    `inline-flex h-8 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
      active
        ? 'border-[var(--primary)]/50 bg-[var(--primary)]/10 text-[var(--primary)]'
        : 'border-[#1f1f25] text-[#8b8b96] hover:border-[#2c2c34] hover:text-white'
    }`;

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f4f4f5]">
      {/* HEADER */}
      <section className="relative overflow-hidden border-b border-[#1f1f25]">
        <div className="grid-fade absolute inset-0" />
        <div className="absolute left-1/2 top-0 h-[320px] w-[800px] -translate-x-1/2 rounded-full bg-[#ff6a3d]/[0.06] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-20 sm:px-6 sm:pt-24 lg:px-8">
          <p className="eyebrow">RR1 Store</p>

          <div className="mt-4 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-4xl font-extrabold uppercase sm:text-6xl">
                The <span className="display-accent">store.</span>
              </h1>
              <p className="mt-4 max-w-lg text-sm leading-7 text-[#8b8b96]">
                Kits, supplies and server packages, delivered straight to your
                character. Every purchase helps keep RR1 running.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="chip">
                <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary)]" />
                Secure checkout
              </span>
              <span className="chip">
                <Zap className="h-3.5 w-3.5 text-[var(--primary)]" />
                Instant delivery
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* TOOLBAR */}
      <div className="sticky top-16 z-30 border-b border-[#1f1f25] bg-[#0a0a0c]/85 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
              <input
                type="search"
                placeholder="Search kits, bundles and products…"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products"
                className="h-11 w-full rounded-xl border border-[#1f1f25] bg-[#111114] pl-10 pr-10 text-sm text-white outline-none transition-colors placeholder:text-[#6e6e78] focus:border-[var(--primary)]/60"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-[#6e6e78] hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value as SortOption)}
                  aria-label="Sort products"
                  className="h-11 cursor-pointer appearance-none rounded-xl border border-[#1f1f25] bg-[#111114] pl-10 pr-9 text-sm text-white outline-none transition-colors hover:border-[#2c2c34] focus:border-[var(--primary)]/60"
                >
                  <option value="featured">Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="newest">Newest</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
              </div>

              {!isLoading && !productsError && (
                <span className="hidden whitespace-nowrap text-xs text-[#6e6e78] sm:inline">
                  {filteredProducts.length}{' '}
                  {filteredProducts.length === 1 ? 'item' : 'items'}
                </span>
              )}
            </div>
          </div>

          {/* Categories */}
          {topCategories.length > 0 && (
            <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <button
                onClick={() => setSelectedCategory(null)}
                aria-pressed={selectedCategory === null}
                className={pillClass(selectedCategory === null)}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                All
              </button>

              {topCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={activeTopId === category.id}
                  className={pillClass(activeTopId === category.id)}
                >
                  {category.image && (
                    <span className="relative h-4 w-4 overflow-hidden rounded-sm">
                      <Image
                        src={category.image}
                        alt=""
                        fill
                        sizes="16px"
                        className="object-cover"
                      />
                    </span>
                  )}
                  {category.name}
                </button>
              ))}
            </div>
          )}

          {subCategories.length > 0 && activeTopId !== null && (
            <div className="-mx-4 mt-3 flex items-center gap-2 overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              <CornerDownRight className="h-4 w-4 shrink-0 text-[#3a3a44]" />
              <button
                onClick={() => setSelectedCategory(activeTopId)}
                aria-pressed={selectedCategory === activeTopId}
                className={subPillClass(selectedCategory === activeTopId)}
              >
                All {activeTop?.name}
              </button>
              {subCategories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  aria-pressed={selectedCategory === category.id}
                  className={subPillClass(selectedCategory === category.id)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* RESULTS */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {categoriesError && (
          <div className="mb-6 flex items-center gap-2 rounded-xl border border-[#ff3b3b]/20 bg-[#ff3b3b]/[0.06] px-4 py-3 text-sm text-[#ff8a8a]">
            <AlertCircle className="h-4 w-4 shrink-0" />
            Couldn&apos;t load categories, so all products are shown.
          </div>
        )}

        {selectedCategoryData && (
          <div className="mb-8">
            <h2 className="font-display text-2xl font-extrabold uppercase sm:text-3xl">
              {selectedCategoryData.name}
            </h2>
            {selectedCategoryData.description && (
              <p className="mt-2 max-w-2xl text-sm leading-7 text-[#8b8b96]">
                {selectedCategoryData.description.replace(/<[^>]*>/g, '').trim()}
              </p>
            )}
          </div>
        )}

        {isLoading && allProducts.length === 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="panel h-96 animate-pulse" />
            ))}
          </div>
        ) : productsError ? (
          <div className="panel mx-auto max-w-md px-6 py-14 text-center">
            <AlertCircle className="mx-auto h-8 w-8 text-[#ff8a8a]" />
            <p className="mt-4 font-semibold text-white">
              Couldn&apos;t load products
            </p>
            <p className="mt-1 text-sm text-[#8b8b96]">
              The store didn&apos;t respond. Give it another go.
            </p>
            <button onClick={() => refetch()} className="btn btn-glass mt-6">
              <RefreshCcw className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {hasMore && (
              <div ref={observerTarget} className="flex justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-[var(--primary)]" />
              </div>
            )}
          </>
        ) : (
          <div className="panel mx-auto max-w-md px-6 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#1f1f25] bg-[#0d0d10]">
              <Package className="h-6 w-6 text-[#3a3a44]" />
            </div>
            <p className="mt-5 font-semibold text-white">
              {query ? `Nothing matches “${searchQuery.trim()}”` : 'Nothing here yet'}
            </p>
            <p className="mt-1 text-sm text-[#8b8b96]">
              {query
                ? 'Try a different search or browse every category.'
                : 'This category is empty right now. Check back after wipe.'}
            </p>
            <button onClick={resetFilters} className="btn btn-primary mt-6">
              Show all products
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
