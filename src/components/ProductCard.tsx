import React from 'react';
import { Star, Heart, Eye, ShoppingCart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  key?: string | number;
  product: Product;
  onSelect: (p: Product) => void;
  onToggleWishlist: (p: Product) => void;
  isWishlisted: boolean;
  onAddToCart: (p: Product, color: string, size: string) => void;
  highContrast: boolean;
  formatPrice: (p: number) => string;
}

export default function ProductCard({
  product,
  onSelect,
  onToggleWishlist,
  isWishlisted,
  onAddToCart,
  highContrast,
  formatPrice,
}: ProductCardProps) {
  const hasDiscount = !!product.discountPrice;
  const originalPrice = product.price;
  const displayPrice = product.discountPrice || product.price;
  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - (product.discountPrice || 0)) / originalPrice) * 100)
    : 0;

  // Handle click on heart without navigating to detail
  const handleWishlistClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product);
  };

  const handleQuickAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Default to the first color and size
    const color = product.colors[0] || 'Default';
    const size = product.sizes[0] || 'Standard';
    onAddToCart(product, color, size);
  };

  return (
    <div
      onClick={() => onSelect(product)}
      className={`group cursor-pointer flex flex-col justify-between h-full rounded-none overflow-hidden transition-all duration-500 relative ${
        highContrast
          ? 'border-2 border-white bg-black text-white hover:bg-neutral-900'
          : 'border border-gray-200 bg-white hover:border-brand-accent hover:shadow-2xl hover:shadow-neutral-200/50'
      }`}
      id={`product-card-${product.id}`}
    >
      
      {/* Product Image Stage */}
      <div className="relative aspect-square w-full overflow-hidden bg-brand-secondary flex items-center justify-center">
        
        {/* Discount Badge */}
        {hasDiscount && (
          <span className={`absolute top-3 left-3 z-20 text-[10px] font-bold font-mono tracking-wider px-2.5 py-1 rounded-full ${
            highContrast ? 'bg-white text-black border border-black' : 'bg-brand-accent text-brand-primary'
          }`}>
            -{discountPercent}% OFF
          </span>
        )}

        {/* New Badge */}
        {product.isNew && !hasDiscount && (
          <span className="absolute top-3 left-3 z-20 text-[10px] font-bold font-mono tracking-wider px-2.5 py-1 rounded-full bg-brand-primary text-white">
            NEW ARRIVAL
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={handleWishlistClick}
          className={`absolute top-3 right-3 z-20 p-2 rounded-full border transition-all hover:scale-110 active:scale-95 ${
            isWishlisted
              ? 'bg-rose-600 text-white border-rose-600'
              : (highContrast 
                  ? 'bg-black text-white border-white hover:bg-white hover:text-black' 
                  : 'bg-white text-gray-500 border-gray-150 hover:text-rose-600 hover:border-rose-100 shadow-sm')
          }`}
          title={isWishlisted ? 'Remove from Wishlist' : 'Add to Wishlist'}
        >
          <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        {/* Hover action overlay */}
        <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity z-10 flex items-center justify-center gap-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onSelect(product);
            }}
            className={`p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 hover:scale-105 ${
              highContrast ? 'bg-white text-black' : 'bg-white text-brand-primary hover:bg-brand-accent hover:text-brand-primary'
            }`}
            title="Quick View Details"
          >
            <Eye className="w-4.5 h-4.5" />
          </button>
          
          {product.stock > 0 && (
            <button
              onClick={handleQuickAddClick}
              className={`p-3 rounded-full shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 delay-75 hover:scale-105 ${
                highContrast ? 'bg-white text-black' : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
              }`}
              title="Add to Cart Instantly"
            >
              <ShoppingCart className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        {/* Image tag */}
        <img
          src={product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover object-center group-hover:scale-[1.03] transition-transform duration-500"
          referrerPolicy="no-referrer"
        />

        {/* Low Stock Indicator */}
        {product.stock <= 5 && product.stock > 0 && (
          <div className="absolute bottom-2 left-2 z-10 bg-amber-500 text-brand-primary font-mono text-[9px] font-bold tracking-wider px-2 py-0.5 rounded uppercase">
            ONLY {product.stock} LEFT
          </div>
        )}

        {/* Out of stock indicator */}
        {product.stock === 0 && (
          <div className="absolute inset-0 z-20 bg-black/65 backdrop-blur-[2px] flex items-center justify-center text-white font-display text-xs font-bold tracking-widest uppercase">
            OUT OF STOCK
          </div>
        )}
      </div>

      {/* Info Content Section */}
      <div className="p-4 flex flex-col justify-between flex-1">
        <div>
          {/* Category */}
          <span className="text-[9px] font-mono font-semibold uppercase tracking-wider opacity-60 block mb-1">
            {product.category}
          </span>
          
          {/* Name */}
          <h3 className="font-display font-bold text-sm tracking-tight line-clamp-1 group-hover:text-brand-accent transition-colors">
            {product.name}
          </h3>
          
          {/* Reviews Rating summary */}
          <div className="flex items-center gap-1.5 mt-1.5 mb-3">
            <div className="flex text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3 h-3 ${
                    i < Math.floor(product.rating) ? 'fill-current' : 'opacity-35'
                  }`}
                />
              ))}
            </div>
            <span className="text-[10px] font-bold tracking-wider font-mono opacity-85">
              {product.rating}
            </span>
            <span className="text-[10px] opacity-50 font-sans">
              ({product.reviewsCount})
            </span>
          </div>
        </div>

        {/* Pricing line & quick add */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-dashed border-gray-100">
          <div className="flex items-baseline gap-1.5">
            {hasDiscount && (
              <span className="text-xs line-through opacity-40 font-mono">
                {formatPrice(originalPrice)}
              </span>
            )}
            <span className={`text-base font-bold font-mono tracking-tight ${
              hasDiscount && !highContrast ? 'text-brand-accent' : ''
            }`}>
              {formatPrice(displayPrice)}
            </span>
          </div>

          <span className="text-[10px] font-mono uppercase tracking-wider opacity-70">
            {product.stock > 0 ? 'In Stock' : 'Unavailable'}
          </span>
        </div>

      </div>

    </div>
  );
}
