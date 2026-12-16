'use client';

import { useProducts, useCategories } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import { ProductCard } from '@/components/product/product-card';
import type { Category } from '@/lib/schemas';
import {
  Package,
  AlertCircle,
  RefreshCcw,
  Loader2,
  Search,
  X,
  ArrowUpDown,
  ChevronDown,
  CornerDownRight,
  ShieldCheck,
  ArrowRight,
  Zap,
  Crown,
  Repeat,
  Boxes,
  Layers,
  Trophy,
  Headphones,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

// The category shoppers land on when they open the store.
const DEFAULT_CATEGORY_SLUG = 'lifetime-elitekits';

// Icon and short tagline for each store category, matched on its name.
function categoryMeta(category: Category): { icon: LucideIcon; tagline: string } {
  const key = `${category.slug} ${category.name}`.toLowerCase();
  if (key.includes('lifetime')) return { icon: Crown, tagline: 'Pay once, keep forever' };
  if (key.includes('subscription')) return { icon: Repeat, tagline: 'Monthly perks' };
  if (key.includes('bundle')) return { icon: Layers, tagline: 'Best value packs' };
  if (key.includes('item')) return { icon: Boxes, tagline: 'Loot & supplies' };
  if (key.includes('competition') || key.includes('£')) return { icon: Trophy, tagline: 'Win real prizes' };
  return { icon: Package, tagline: 'Browse items' };
}

const cleanText = (html: string) => html.replace(/<[^>]*>/g, '').trim();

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

  const categoryList = categories?.categories ?? [];
  const topCategories = categoryList.filter(
    (category) =>
      !category.hide &&
      (category.parent_id === undefined ||
        category.parent_id === null ||
        category.parent_id === category.id)
  );

  // Pick the starting category once categories arrive: the one in the URL
  // (?category=slug), otherwise Lifetime Elitekits, otherwise the first one.
  useEffect(() => {
    if (selectedCategory !== null || topCategories.length === 0) return;

    const urlSlug = new URLSearchParams(window.location.search).get('category');
    const initial =
      categoryList.find((c) => urlSlug && c.slug === urlSlug && !c.hide) ??
      topCategories.find((c) => c.slug === DEFAULT_CATEGORY_SLUG) ??
      topCategories[0];

    setSelectedCategory(initial.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categories]);

  const selectCategory = (category: Category) => {
    setSelectedCategory(category.id);
    setSearchQuery('');
    const url = new URL(window.location.href);
    url.searchParams.set('category', category.slug);
    window.history.replaceState(null, '', url.toString());
  };

  // Wait for a category before loading products. If categories can't be
  // loaded (or there are none), fall back to every product.
  const categoriesSettled =
    Boolean(categoriesError) || (categories !== undefined && topCategories.length === 0);
  const ready = selectedCategory !== null || categoriesSettled;

  const {
    data: products,
    isFetching,
    isPlaceholderData,
    error: productsError,
    refetch,
  } = useProducts(
    {
      page: currentPage,
      maxPage: 50,
      onlyEnabled: true,
      category: selectedCategory ?? undefined,
    },
    { enabled: ready }
  );

  const selectedCategoryData = categoryList.find(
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
    if (isFetching || isPlaceholderData || productsError || !products?.products) {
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
    isFetching,
    isPlaceholderData,
    productsError,
    products?.products,
    currentPage,
    selectedCategory,
  ]);

  // Load next page
  const handleLoadMore = useCallback(() => {
    if (!isFetching && !productsError && hasMore) {
      setCurrentPage((previous) => previous + 1);
    }
  }, [isFetching, productsError, hasMore]);

  // Infinite scroll
  useEffect(() => {
    if (allProducts.length === 0 || !hasMore || isFetching) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetching && hasMore) {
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
  }, [allProducts.length, isFetching, hasMore, handleLoadMore]);

  // Top-level category of the current selection
  const activeTopId = (() => {
    if (selectedCategory === null) return null;
    let current = categoryList.find((c) => c.id === selectedCategory);
    const seen = new Set<number>();
    while (current && current.parent_id !== undefined && current.parent_id !== null && !seen.has(current.id)) {
      seen.add(current.id);
      const parent = categoryList.find((c) => c.id === current!.parent_id);
      if (!parent || parent.id === current.id) break;
      current = parent;
    }
    return current?.id ?? selectedCategory;
  })();

  const activeTop = categoryList.find((c) => c.id === activeTopId);

  // Sub-categories of the active top-level category
  const subCategories =
    activeTopId === null
      ? []
      : categoryList.filter(
          (c) =>
            c.parent_id !== undefined &&
            c.parent_id !== null &&
            c.parent_id === activeTopId &&
            c.id !== activeTopId &&
            !c.hide
        );

  // Search + sort the loaded products
  const query = searchQuery.trim().toLowerCase();

  const filteredProducts = allProducts
    // Item Store orders are checked out from /item-store, never bought directly.
    .filter((product) => product.slug !== 'item-store-order')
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

  const showSkeleton =
    !ready || (allProducts.length === 0 && (isFetching || isPlaceholderData) && !productsError);

  const subPillClass = (active: boolean) =>
    `inline-flex h-8 shrink-0 items-center rounded-full border px-3.5 text-xs font-medium transition-colors ${
      active
        ? 'border-[var(--primary)]/50 bg-[var(--primary)]/10 text-[var(--primary)]'
        : 'border-[#1f1f25] text-[#8b8b96] hover:border-[#2c2c34] hover:text-white'
    }`;

  const headerCategory = selectedCategoryData ?? activeTop;
  const HeaderIcon = headerCategory ? categoryMeta(headerCategory).icon : Package;

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-[#f4f4f5]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#1f1f25]">
        <Image
          src="/rr1-lighthouse.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0a0c]/40 via-[#0a0a0c]/75 to-[#0a0a0c]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0c] via-[#0a0a0c]/60 to-transparent" />
        <div className="absolute -left-40 top-10 h-[360px] w-[560px] rounded-full bg-[#ff6a3d]/[0.10] blur-[120px]" />

        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 sm:pt-28 lg:px-8">
          <p className="eyebrow">RR1 Store</p>

          <div className="mt-4 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div>
              <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.95] sm:text-7xl">
                Gear up.
                <br />
                <span className="display-accent">Raid harder.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#a1a1aa] sm:text-base">
                Elite kits, supplies and bundles delivered straight to your
                character. Every purchase helps keep RR1 running.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { icon: Zap, title: 'Instant', text: 'Delivered in-game' },
                { icon: ShieldCheck, title: 'Secure', text: 'Protected checkout' },
                { icon: Headphones, title: 'Support', text: 'Help on Discord' },
              ].map(({ icon: Icon, title, text }) => (
                <div
                  key={title}
                  className="rounded-xl border border-white/[0.08] bg-black/40 px-3 py-3 backdrop-blur-md sm:px-4"
                >
                  <Icon className="h-4 w-4 text-[var(--primary)]" />
                  <p className="mt-2 text-sm font-semibold text-white">{title}</p>
                  <p className="text-[11px] leading-4 text-[#8b8b96]">{text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* CATEGORY TILES */}
          {topCategories.length > 0 && (
            <nav
              aria-label="Store categories"
              className="-mx-4 mt-12 flex gap-3 overflow-x-auto px-4 pb-1 scrollbar-hide sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5"
            >
              {topCategories.map((category) => {
                const { icon: Icon, tagline } = categoryMeta(category);
                const active = activeTopId === category.id;
                return (
                  <button
                    key={category.id}
                    onClick={() => selectCategory(category)}
                    aria-pressed={active}
                    className={`group relative flex min-w-[180px] shrink-0 items-center gap-3 overflow-hidden rounded-2xl border p-4 text-left transition-all duration-200 sm:min-w-0 ${
                      active
                        ? 'border-[var(--primary)]/70 bg-gradient-to-br from-[var(--primary)]/20 to-[#111114] shadow-[0_0_40px_-12px_var(--primary)]'
                        : 'border-[#1f1f25] bg-[#111114]/80 backdrop-blur hover:-translate-y-0.5 hover:border-[#34343d] hover:bg-[#15151a]'
                    }`}
                  >
                    <span
                      className={`relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border transition-colors ${
                        active
                          ? 'border-[var(--primary)]/40 bg-[var(--primary)] text-[#120a07]'
                          : 'border-[#26262d] bg-[#0d0d10] text-[var(--primary)] group-hover:border-[#34343d]'
                      }`}
                    >
                      {category.image ? (
                        <Image
                          src={category.image}
                          alt=""
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block truncate font-display text-sm font-extrabold uppercase ${
                          active ? 'text-white' : 'text-[#e4e4e7]'
                        }`}
                      >
                        {category.name}
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-[#8b8b96]">
                        {tagline}
                      </span>
                    </span>
                    {active && (
                      <span className="absolute inset-x-4 bottom-0 h-[2px] rounded-full bg-[var(--primary)]" />
                    )}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </section>

      {/* TOOLBAR */}
      <div className="sticky top-16 z-30 border-b border-[#1f1f25] bg-[#0a0a0c]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 md:flex-row md:items-center lg:px-8">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
            <input
              type="search"
              placeholder={
                headerCategory
                  ? `Search ${cleanText(headerCategory.name).toLowerCase()}…`
                  : 'Search kits, bundles and products…'
              }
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

          <div className="relative">
            <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              aria-label="Sort products"
              className="h-11 w-full cursor-pointer appearance-none rounded-xl border border-[#1f1f25] bg-[#111114] pl-10 pr-9 text-sm text-white outline-none transition-colors hover:border-[#2c2c34] focus:border-[var(--primary)]/60 md:w-auto"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="newest">Newest</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e78]" />
          </div>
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

        {activeTop && `${activeTop.slug} ${activeTop.name}`.toLowerCase().includes('item') && (
          <Link
            href="/item-store"
            className="group mb-8 flex flex-col gap-4 overflow-hidden rounded-2xl border border-[var(--primary)]/40 bg-gradient-to-r from-[var(--primary)]/20 via-[#15151a] to-[#111114] p-5 transition hover:border-[var(--primary)] sm:flex-row sm:items-center sm:justify-between sm:p-6"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--primary)]">New · Full Item Store</p>
              <p className="font-display mt-1 text-xl font-extrabold uppercase text-white sm:text-2xl">
                Buy any item, any amount. Claim it with /claim.
              </p>
              <p className="mt-1 text-sm text-[#a6a6b0]">
                Every item from the kit builder, bulk discounts up to 20%, delivered in game from Discord.
              </p>
            </div>
            <span className="btn btn-primary h-11 shrink-0 px-5">
              Open the Item Store <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </span>
          </Link>
        )}

        {headerCategory && (
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#1f1f25] pb-6 sm:flex-row sm:items-end">
            <div className="flex items-start gap-4">
              <span className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--primary)]/30 bg-[var(--primary)]/10 text-[var(--primary)] sm:flex">
                <HeaderIcon className="h-6 w-6" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-extrabold uppercase sm:text-4xl">
                  {headerCategory.name}
                </h2>
                {headerCategory.description && cleanText(headerCategory.description) && (
                  <p className="mt-2 max-w-2xl text-sm leading-7 text-[#8b8b96]">
                    {cleanText(headerCategory.description)}
                  </p>
                )}
              </div>
            </div>
            {!showSkeleton && !productsError && (
              <span className="chip self-start sm:self-auto">
                {filteredProducts.length}{' '}
                {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
            )}
          </div>
        )}

        {subCategories.length > 0 && activeTop && (
          <div className="-mx-4 mb-8 flex items-center gap-2 overflow-x-auto px-4 scrollbar-hide sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <CornerDownRight className="h-4 w-4 shrink-0 text-[#3a3a44]" />
            {subCategories.map((category) => (
              <button
                key={category.id}
                onClick={() =>
                  selectedCategory === category.id
                    ? selectCategory(activeTop)
                    : selectCategory(category)
                }
                aria-pressed={selectedCategory === category.id}
                className={subPillClass(selectedCategory === category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        )}

        {showSkeleton ? (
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
                ? 'Try a different search or pick another category.'
                : 'This category is empty right now. Check back after wipe.'}
            </p>
            {query && (
              <button onClick={() => setSearchQuery('')} className="btn btn-primary mt-6">
                Clear search
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
