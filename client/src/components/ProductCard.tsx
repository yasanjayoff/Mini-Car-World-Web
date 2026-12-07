import { Heart, ShoppingCart } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ProductCardItem } from '@/types/ui';
import { cn } from '@/utils/cn';
import { calculateDiscountedPrice, formatLkr } from '@/utils/format';
import { Badge } from './Badge';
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
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-charcoal/10 bg-surfaceWhite shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-cardHover">
      <div className="relative aspect-[4/3] overflow-hidden bg-lightGrey">
        <Link to={detailPath} className="block h-full w-full">
          <img
            src={product.imageUrl}
            alt={product.imageAlt ?? product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <Badge variant="dark">{product.scale}</Badge>
          {discount > 0 && <Badge variant="pink">-{discount}%</Badge>}
        </div>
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
              'absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border bg-surfaceWhite/95 shadow-sm transition-colors',
              isWishlisted
                ? 'border-neonPinkStrong text-neonPinkText'
                : 'border-charcoal/10 text-charcoal/70 hover:text-neonPinkText',
            )}
          >
            <Heart className={cn('h-4 w-4', isWishlisted && 'fill-current')} />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-semibold uppercase tracking-wider text-neonPinkText">
            {product.brandName}
          </span>
          <Badge variant={inStock ? 'success' : 'danger'}>
            {inStock
              ? product.stock <= 3
                ? `Only ${product.stock} left`
                : 'In Stock'
              : 'Out of Stock'}
          </Badge>
        </div>

        <Link
          to={detailPath}
          className="mt-1.5 line-clamp-2 font-display text-base font-semibold text-charcoal transition-colors hover:text-neonPinkText"
        >
          {product.name}
        </Link>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-display text-lg font-bold text-charcoal">
            {formatLkr(finalPrice)}
          </span>
          {discount > 0 && (
            <span className="text-xs text-charcoal/50 line-through">
              {formatLkr(product.price)}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center gap-2 pt-4">
          <Link
            to={detailPath}
            className="inline-flex h-9 flex-1 items-center justify-center rounded-lg border border-charcoal/20 px-3 text-xs font-semibold text-charcoal transition-colors hover:border-neonPinkText hover:bg-lightPink/60"
          >
            View Details
          </Link>
          <Button
            size="sm"
            variant="primary"
            disabled={!inStock}
            onClick={() => onAddToCart?.(product)}
            leftIcon={<ShoppingCart className="h-3.5 w-3.5" />}
            aria-label={`Add ${product.name} to cart`}
          >
            Add
          </Button>
        </div>
      </div>
    </article>
  );
}
