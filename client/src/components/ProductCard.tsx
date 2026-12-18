import { Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProductCardItem } from '@/types/ui';
import { cn } from '@/utils/cn';
import { calculateDiscountedPrice, formatLkr } from '@/utils/format';
import { Button } from './Button';

export interface ProductCardProps {
  product: ProductCardItem;
  isWishlisted?: boolean;
  onAddToCart?: (product: ProductCardItem) => void;
  onToggleWishlist?: (product: ProductCardItem) => void;
}

/**
 * Miniature die-cast product card used across homepage, shop, and related grids.
 */
export function ProductCard({
  product,
  isWishlisted = false,
  onAddToCart,
  onToggleWishlist,
}: ProductCardProps) {
  const discount = product.discountPercent ?? 0;
  const finalPrice = calculateDiscountedPrice(product.price, discount);
  const inStock = product.stock > 0;
  const detailPath = `/shop/product/${product.slug}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-charcoal/25 hover:shadow-cardHover">
      <div className="relative aspect-[4/3] overflow-hidden bg-lightGrey">
        <Link to={detailPath} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
          />
        </Link>
        {onToggleWishlist && (
          <button
            type="button"
            onClick={() => onToggleWishlist(product)}
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={cn(
              'absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-surfaceWhite/95 backdrop-blur-sm transition-colors duration-150',
              isWishlisted
                ? 'border-neonPinkStrong text-neonPinkText'
                : 'border-charcoal/10 text-charcoal/70 hover:text-neonPinkText',
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-sm">
          <span className="font-medium text-mutedInk tabular-nums">
            {product.brandName} · {product.scale}
          </span>
          <span
            className={cn(
              'text-sm font-medium tabular-nums',
              inStock
                ? product.stock <= 3
                  ? 'text-amber-700 dark:text-amber-400'
                  : 'text-emerald-700 dark:text-emerald-400'
                : 'text-red-700 dark:text-red-400',
            )}
          >
            {inStock ? (product.stock <= 3 ? `Only ${product.stock} left` : 'In stock') : 'Out of stock'}
          </span>
        </div>

        <Link
          to={detailPath}
          className="mt-1.5 line-clamp-2 font-display text-base font-semibold leading-snug text-charcoal transition-colors duration-150 hover:text-neonPinkText"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex items-baseline gap-2.5 tabular-nums">
          <span className="font-display text-base font-bold text-charcoal">
            {formatLkr(finalPrice)}
          </span>
          {discount > 0 && (
            <>
              <span className="text-sm text-mutedInk line-through">{formatLkr(product.price)}</span>
              <span className="text-sm font-semibold text-neonPinkText">-{discount}%</span>
            </>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link
            to={detailPath}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-xl border border-charcoal/15 px-3 text-sm font-medium text-charcoal transition-colors duration-150 hover:border-charcoal/35 hover:bg-lightGrey"
          >
            Details
          </Link>
          <Button
            size="sm"
            variant="primary"
            disabled={!inStock}
            onClick={() => onAddToCart?.(product)}
            leftIcon={<ShoppingCart className="h-4 w-4" />}
            aria-label={`Add ${product.name} to cart`}
            className="h-10 px-4"
          >
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}
