// Tip4Serv products the site checks out with behind the scenes. They live in
// their own Tip4Serv category and are kept out of the shop's product lists.

export const ITEM_STORE_PRODUCT_SLUG = "item-store-order";
export const CUSTOM_KIT_PRODUCT_SLUG = "custom-kit";
export const PRIZE_SPINS_PRODUCT_SLUG = "prize-spins";
export const CHECKOUT_CATEGORY_SLUG = "website-checkout";

const HIDDEN_SLUGS = new Set([ITEM_STORE_PRODUCT_SLUG, CUSTOM_KIT_PRODUCT_SLUG, PRIZE_SPINS_PRODUCT_SLUG]);

type CategoryLike = { id?: unknown; slug?: unknown };
type ProductLike = { slug?: unknown; category?: unknown };

export function isCheckoutCategory(category: CategoryLike | null | undefined): boolean {
  return !!category && category.slug === CHECKOUT_CATEGORY_SLUG;
}

export function isCheckoutProduct(product: ProductLike): boolean {
  if (typeof product.slug === "string" && HIDDEN_SLUGS.has(product.slug)) return true;
  const category = product.category;
  return !!category && typeof category === "object" && isCheckoutCategory(category as CategoryLike);
}

/**
 * Whether the cart's custom field values should be sent to Tip4Serv for this
 * product. Checkout-only products keep their values in the cart only (they're
 * matched to the saved order on the site), and Tip4Serv rejects fields a
 * product doesn't define.
 */
export function sendsCustomFields(product: { slug?: unknown; custom_fields?: unknown }): boolean {
  if (typeof product.slug === "string" && HIDDEN_SLUGS.has(product.slug)) return false;
  return !Array.isArray(product.custom_fields) || product.custom_fields.length > 0;
}
