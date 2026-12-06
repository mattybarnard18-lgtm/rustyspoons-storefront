'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Zap, Check, ArrowRight } from 'lucide-react';
import type { ProductGeneral } from '@/lib/schemas';
import { useCart } from '@/hooks/use-cart';
import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useProduct } from '@/hooks/use-api';
import { CustomFieldsModal } from './custom-fields-modal';
import { useRouter } from 'next/navigation';

type ProductCardProps = {
  product: ProductGeneral;
  hideFeaturedBadge?: boolean;
};

// Keep every product-card price consistently in British pounds.
const formatGBP = (amount: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(amount);

export function ProductCard({ product, hideFeaturedBadge = false }: ProductCardProps) {
  const cart = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [needsCustomFields, setNeedsCustomFields] = useState(false);
  const { data: detailedProduct } = useProduct(product.slug);

  const isOutOfStock = typeof product.stock === 'number' && product.stock === 0;

  useEffect(() => {
    if (detailedProduct) {
      const hasCustomFields = 'custom_fields' in detailedProduct && detailedProduct.custom_fields && detailedProduct.custom_fields.length > 0;
      const isSubscriptionWithChoice = detailedProduct.subscription && detailedProduct.onetime_sub === true;
      const isDonation = 'donation' in detailedProduct && detailedProduct.donation === true;
      const hasServerChoice = 'server_choice' in detailedProduct && detailedProduct.server_choice === true;
      setNeedsCustomFields(hasCustomFields || isSubscriptionWithChoice || isDonation || hasServerChoice);
    }
  }, [detailedProduct]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();

    if (typeof product.stock === 'number' && product.stock === 0) return;

    if (needsCustomFields && detailedProduct) {
      setShowModal(true);
      return;
    }

    const subscriptionType = product.subscription ? 'recurring' : undefined;
    const currentInCart = cart.items.find((item) => item.product.id === product.id)?.quantity || 0;
    if (typeof product.stock === 'number' && currentInCart + 1 > product.stock) {
      setAdded(false);
      return;
    }
    cart.addItem(product, 1, {}, subscriptionType);

    if (product.subscription && !needsCustomFields) {
      router.push('/cart');
      return;
    }

    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const stripHtml = (html: string) => html.replace(/<[^>]*>/g, '').trim();

  const CardContent = (
    <div className={`group relative h-full rounded-xl bg-card border border-border transition-all duration-300 overflow-hidden ${
      isOutOfStock
        ? 'opacity-60 grayscale cursor-not-allowed'
        : 'hover:border-primary'
    }`}>
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-2 items-end">
        {product.subscription && product.recurring_discount === false && product.old_price && product.old_price > product.price && product.period_num && product.duration_periodicity && (
          <span className="px-3 py-1.5 text-xs font-semibold rounded-full border border-primary/70 text-primary bg-background/60">
            {product.period_num} {product.duration_periodicity}{product.period_num > 1 ? 's' : ''} at {formatGBP(product.old_price)}
          </span>
        )}
        {product.featured && !hideFeaturedBadge && (
          <span className="px-3 py-1.5 text-xs font-semibold rounded-full border border-primary/70 text-primary bg-background/60">
            Featured
          </span>
        )}
        {product.percent_off && product.percent_off > 0 && product.price > 0 && (
          <span className="px-3 py-1.5 text-xs font-semibold rounded-full border border-primary/70 text-primary bg-background/60">
            -{product.percent_off}%
          </span>
        )}
