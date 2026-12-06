
'use client';

import { useProducts, useCategories } from '@/hooks/use-api';
import { useCart } from '@/hooks/use-cart';
import { ProductCard } from '@/components/product/product-card';
import {
  Package,
  Filter,
  AlertCircle,
  RefreshCcw,
  Loader2,
  Search,
  ChevronRight,
} from 'lucide-react';
import Image from 'next/image';
import { useState, useEffect, useRef, useCallback } from 'react';
import type { Category } from '@/lib/schemas';

export default function ShopPage() {
  const cart = useCart();

  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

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

  const selectedCategoryData = categories?.categories.find(
    (category) => category.id === selectedCategory
  );

  const categoriesByParent = categories?.categories.reduce((acc, category) => {
    const parentId = category.parent_id ?? 0;

    if (!acc[parentId]) {
      acc[parentId] = [];
    }

    acc[parentId].push(category);

    return acc;
  }, {} as Record<number, typeof categories.categories>);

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

  // Category button
  const renderCategoryButton = (category: Category) => {
    const isSelected = selectedCategory === category.id;

    return (
      <button
        key={category.id}
        onClick={() => setSelectedCategory(category.id)}
        aria-pressed={isSelected}
        className={`group flex shrink-0 items-center gap-2.5 rounded-xl border px-4 py-3 transition-all duration-200 ${
          isSelected
            ? 'border-primary bg-primary/15 text-primary shadow-[0_0_18px_rgba(214,154,69,0.12)]'
            : 'border-white/10 bg-[#191919] text-gray-300 hover:border-primary/60 hover:bg-[#24211d] hover:text-white'
