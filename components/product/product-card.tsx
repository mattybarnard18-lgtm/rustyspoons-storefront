'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Zap, Check, ArrowRight, Package } from 'lucide-react';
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

const formatGBP = (price: number) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
  }).format(price);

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
      const hasCustomFields =
        'custom_fields' in detailedProduct &&
        detailedProduct.custom_fields &&
        detailedProduct.custom_fields.length > 0;
      const isSubscriptionWithChoice =
        detailedProduct.subscription && detailedProduct.onetime_sub === true;
      const isDonation =
        'donation' in detailedProduct && detailedProduct.donation === true;
      const hasServerChoice =
        'server_choice' in detailedProduct && detailedProduct.server_choice === true;

      setNeedsCustomFields(
        Boolean(hasCustomFields || isSubscriptionWithChoice || isDonation || hasServerChoice)
      );
    }
  }, [detailedProduct]);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();

    if (isOutOfStock) return;

    if (needsCustomFields && detailedProduct) {
      setShowModal(true);
      return;
    }

    const subscriptionType = product.subscription ? 'recurring' : undefined;
    const currentInCart =
      cart.items.find((item) => item.product.id === product.id)?.quantity || 0;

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
    <div
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-[#111114] transition-all duration-300 ${
        isOutOfStock
          ? 'cursor-not-allowed border-[#1f1f25] opacity-60 grayscale'
          : 'border-[#1f1f25] hover:-translate-y-0.5 hover:border-[#34343d] hover:bg-[#141418]'
      }`}
    >
      {/* Product labels */}
      <div className="absolute right-3 top-3 z-10 flex max-w-[75%] flex-col items-end gap-2">
        {product.subscription &&
          product.recurring_discount === false &&
          product.old_price &&
          product.old_price > product.price &&
          product.period_num &&
          product.duration_periodicity && (
            <span className="chip bg-black/60 backdrop-blur">
              {product.period_num} {product.duration_periodicity}
              {product.period_num > 1 ? 's' : ''} at {formatGBP(product.old_price)}
            </span>
          )}

        {product.featured && !hideFeaturedBadge && (
          <span className="chip border-transparent bg-[var(--primary)] font-semibold text-[#120a07]">
            Featured
          </span>
        )}

        {product.percent_off && product.percent_off > 0 && product.price > 0 && (
          <span className="chip border-[#3ddc84]/25 bg-[#3ddc84]/10 text-[#3ddc84]">
            Save {product.percent_off}%
          </span>
        )}

        {typeof product.stock === 'number' && (
          <span
            className={`chip backdrop-blur ${
              product.stock === 0
                ? 'border-[#ff3b3b]/30 bg-[#ff3b3b]/10 text-[#ff8a8a]'
                : 'bg-black/60'
            }`}
          >
            {product.stock === 0 ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        )}
      </div>

      {/* Image area */}
      <div className="relative h-56 w-full overflow-hidden border-b border-[#1f1f25] bg-[#0d0d10] sm:h-60">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className={`object-contain p-4 transition-transform duration-500 ${
              isOutOfStock ? '' : 'group-hover:scale-[1.06]'
            }`}
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-[#1f1f25] bg-black/30">
              <Package className="h-10 w-10 text-[#3a3a44]" />
            </div>
          </div>
        )}
      </div>

      {/* Product information */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="min-h-[3.25rem]">
          <h3
            className={`line-clamp-2 text-base font-semibold leading-snug text-white transition-colors ${
              isOutOfStock ? '' : 'group-hover:text-[var(--primary)]'
            }`}
          >
            {product.name}
          </h3>
        </div>

        <div className="min-h-[2.5rem] text-sm leading-relaxed text-[#8b8b96]">
          {product.small_description ? (
            <p className="line-clamp-2">
              {stripHtml(product.small_description)}
            </p>
          ) : (
            <span className="invisible">Product description</span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#1f1f25] pt-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <span className="font-display text-2xl font-extrabold text-white">
                {product.price > 0 ? formatGBP(product.price) : 'Free'}
              </span>

              {product.subscription &&
              product.recurring_discount === false &&
              product.old_price &&
              product.old_price > product.price ? (
                <>
                  <span className="text-xs text-gray-500">then</span>
                  <span className="text-sm text-gray-400">
                    {formatGBP(product.old_price)}
                  </span>
                  {product.period_num && product.duration_periodicity && (
                    <span className="text-xs text-gray-500">
                      / {product.period_num > 1 ? `${product.period_num} ` : ''}
                      {product.duration_periodicity}
                      {product.period_num > 1 ? 's' : ''}
                    </span>
                  )}
                </>
              ) : (
                <>
                  {product.subscription &&
                    product.period_num &&
                    product.duration_periodicity && (
                      <span className="text-xs text-gray-400">
                        / {product.period_num > 1 ? `${product.period_num} ` : ''}
                        {product.duration_periodicity}
                        {product.period_num > 1 ? 's' : ''}
                      </span>
                    )}
                  {product.old_price &&
                    product.old_price > 0 &&
                    product.old_price > product.price && (
                      <span className="text-sm text-gray-500 line-through">
                        {formatGBP(product.old_price)}
                      </span>
                    )}
                </>
              )}
            </div>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#6e6e78]">
              {product.subscription ? 'Subscription' : 'One-time purchase'}
            </p>
          </div>

          <motion.button
            onClick={handleAddToCart}
            whileHover={isOutOfStock ? undefined : { scale: 1.04 }}
            whileTap={{ scale: 0.94 }}
            animate={added ? { scale: [1, 1.12, 1] } : {}}
            transition={{ duration: 0.25 }}
            className={`flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
              isOutOfStock
                ? 'cursor-not-allowed bg-white/[0.04] text-[#6e6e78]'
                : added
                  ? 'bg-[#3ddc84] text-[#06140c]'
                  : 'bg-[var(--primary)] text-[#120a07] hover:bg-[var(--primary-hover)]'
            }`}
            aria-label={
              product.subscription && !needsCustomFields
                ? 'Subscribe'
                : 'Add to cart'
            }
            disabled={isOutOfStock}
          >
            {added ? (
              <>
                <Check className="h-4 w-4" />
                <span>Added</span>
              </>
            ) : product.subscription && !needsCustomFields ? (
              <>
                <ArrowRight className="h-4 w-4" />
                <span>Subscribe</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Add</span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="h-full"
    >
      {isOutOfStock ? (
        CardContent
      ) : (
        <Link href={`/product/${product.slug}`} className="block h-full">
          {CardContent}
        </Link>
      )}

      {needsCustomFields && detailedProduct && (
        <CustomFieldsModal
          product={detailedProduct}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
        />
      )}
    </motion.div>
  );
}
