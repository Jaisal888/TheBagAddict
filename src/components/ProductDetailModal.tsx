import React, { useState, useEffect } from 'react';
import { Star, Heart, X, Minus, Plus, ShoppingBag, ShieldCheck, Truck, RefreshCw, MessageSquare } from 'lucide-react';
import { Product, Review } from '../types';

interface ProductDetailModalProps {
  product: Product;
  onClose: () => void;
  onAddToCart: (p: Product, color: string, size: string, qty: number) => void;
  onToggleWishlist: (p: Product) => void;
  isWishlisted: boolean;
  relatedProducts: Product[];
  onSelectProduct: (p: Product) => void;
  onBuyNow: (p: Product, color: string, size: string, qty: number) => void;
  highContrast: boolean;
  formatPrice: (p: number) => string;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  relatedProducts,
  onSelectProduct,
  onBuyNow,
  highContrast,
  formatPrice,
}: ProductDetailModalProps) {
  const [activeImage, setActiveImage] = useState(product.images[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0] || '');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '');
  const [quantity, setQuantity] = useState(1);
  const [zoomStyle, setZoomStyle] = useState<React.CSSProperties>({});
  
  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [localReviews, setLocalReviews] = useState<Review[]>(product.reviews || []);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccessMessage, setReviewSuccessMessage] = useState('');

  useEffect(() => {
    setActiveImage(product.images[0]);
    setSelectedColor(product.colors[0] || '');
    setSelectedSize(product.sizes[0] || '');
    setQuantity(1);
    setLocalReviews(product.reviews || []);
    setReviewSuccessMessage('');
  }, [product]);

  // Image Zoom on mouse hover
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transformOrigin: `${x}% ${y}%`,
      transform: 'scale(1.8)'
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transformOrigin: 'center',
      transform: 'scale(1)'
    });
  };

  // Handle Review submission to server
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const response = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          author: reviewName,
          rating: reviewRating,
          comment: reviewComment
        })
      });

      if (response.ok) {
        const updatedProduct: Product = await response.json();
        setLocalReviews(updatedProduct.reviews);
        setReviewSuccessMessage('Thank you! Your verified review has been published.');
        setReviewName('');
        setReviewComment('');
        setReviewRating(5);
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto" id={`product-detail-modal-${product.id}`}>
      
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-neutral-900/85 backdrop-blur-sm transition-opacity" 
      />

      <div className="flex min-h-full items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className={`relative w-full max-w-5xl rounded-none shadow-2xl overflow-hidden transition-all duration-300 z-10 ${
          highContrast ? 'bg-black text-white border-2 border-white' : 'bg-white text-brand-primary'
        }`}>
          
          {/* Close button */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 z-30 p-2 rounded-none border transition-transform hover:scale-105 active:scale-95 ${
              highContrast ? 'border-white text-white hover:bg-neutral-950 bg-black' : 'border-gray-150 text-gray-400 hover:text-brand-primary bg-white shadow-sm'
            }`}
            id="close-modal-btn"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-10">
            
            {/* Left: Images Column */}
            <div className="flex flex-col gap-4">
              
              {/* Main zoomable image frame */}
              <div 
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="aspect-square w-full rounded-none overflow-hidden bg-brand-secondary border border-gray-150/60 relative cursor-zoom-in group"
                id="modal-magnifying-glass-container"
              >
                <img
                  src={activeImage}
                  alt={product.name}
                  style={zoomStyle}
                  className="w-full h-full object-cover object-center transition-transform duration-100"
                  referrerPolicy="no-referrer"
                />
                
                {/* Visual helper badge */}
                <span className="absolute bottom-3 right-3 bg-black/60 backdrop-blur-sm text-white text-[9px] tracking-wider px-2 py-1 rounded font-mono uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                  Hover to zoom
                </span>
              </div>

              {/* Thumbnails Gallery */}
              <div className="flex gap-2.5 overflow-x-auto pb-1" id="modal-thumbnails-gallery">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`relative w-16 h-16 rounded-none overflow-hidden bg-brand-secondary flex-shrink-0 border-2 transition-all ${
                      activeImage === img
                        ? (highContrast ? 'border-white' : 'border-brand-accent')
                        : 'border-transparent hover:border-gray-200'
                    }`}
                  >
                    <img src={img} alt={`Thumbnail ${i+1}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
                
                {/* Fallback extra images for robust looking gallery */}
                {product.images.length === 1 && (
                  <>
                    <button
                      onClick={() => setActiveImage(product.images[0] + '?auto=format&fit=crop&q=85&w=600')}
                      className={`relative w-16 h-16 rounded-none overflow-hidden bg-brand-secondary flex-shrink-0 border-2 transition-all ${
                        activeImage === product.images[0] + '?auto=format&fit=crop&q=85&w=600' ? 'border-brand-accent' : 'border-transparent'
                      }`}
                    >
                      <img src={product.images[0]} alt="Thumbnail 2" className="w-full h-full object-cover opacity-80 contrast-125" referrerPolicy="no-referrer" />
                    </button>
                    <button
                      onClick={() => setActiveImage(product.images[0] + '?auto=format&fit=crop&q=70&w=600')}
                      className={`relative w-16 h-16 rounded-none overflow-hidden bg-brand-secondary flex-shrink-0 border-2 transition-all ${
                        activeImage === product.images[0] + '?auto=format&fit=crop&q=70&w=600' ? 'border-brand-accent' : 'border-transparent'
                      }`}
                    >
                      <img src={product.images[0]} alt="Thumbnail 3" className="w-full h-full object-cover opacity-60 brightness-95" referrerPolicy="no-referrer" />
                    </button>
                  </>
                )}
              </div>

              {/* Value prop blocks */}
              <div className="grid grid-cols-3 gap-3 mt-4" id="modal-value-props">
                <div className={`p-3 rounded-xl border flex flex-col items-center text-center ${
                  highContrast ? 'border-white' : 'border-gray-100 bg-brand-secondary/40'
                }`}>
                  <Truck className="w-4 h-4 text-brand-accent mb-1.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Free Shipping</span>
                  <span className="text-[9px] opacity-70">Nationwide delivery</span>
                </div>
                <div className={`p-3 rounded-xl border flex flex-col items-center text-center ${
                  highContrast ? 'border-white' : 'border-gray-100 bg-brand-secondary/40'
                }`}>
                  <RefreshCw className="w-4 h-4 text-brand-accent mb-1.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Easy Returns</span>
                  <span className="text-[9px] opacity-70">30-day trial period</span>
                </div>
                <div className={`p-3 rounded-xl border flex flex-col items-center text-center ${
                  highContrast ? 'border-white' : 'border-gray-100 bg-brand-secondary/40'
                }`}>
                  <ShieldCheck className="w-4 h-4 text-brand-accent mb-1.5" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">Secure Checkout</span>
                  <span className="text-[9px] opacity-70">SSL & Stripe protocols</span>
                </div>
              </div>

            </div>

            {/* Right: Info Column */}
            <div className="flex flex-col gap-6 overflow-y-auto max-h-[580px] pr-2">
              
              {/* Category, SKU & Title */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${
                    highContrast ? 'text-white' : 'text-brand-accent'
                  }`}>
                    {product.category}
                  </span>
                  <span className="text-[9px] font-mono opacity-55">
                    SKU: {product.sku}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display uppercase">
                  {product.name}
                </h1>
                
                {/* Star rating summary */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating) ? 'fill-current' : 'opacity-30'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold font-mono tracking-wider">{product.rating} / 5.0</span>
                  <span className="text-xs opacity-60">({localReviews.length} verified reviews)</span>
                </div>
              </div>

              {/* Price Line */}
              <div className="flex items-baseline gap-3 p-4 rounded-xl border border-dashed border-gray-150">
                <span className="text-xs uppercase font-bold tracking-wider opacity-60">Offer Price:</span>
                {product.discountPrice ? (
                  <>
                    <span className={`text-2xl font-extrabold font-mono tracking-tight ${
                      highContrast ? 'text-white' : 'text-brand-accent'
                    }`}>
                      {formatPrice(product.discountPrice)}
                    </span>
                    <span className="text-sm line-through opacity-45 font-mono">
                      {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="text-2xl font-extrabold font-mono tracking-tight">
                    {formatPrice(product.price)}
                  </span>
                )}
                
                <span className="ml-auto text-xs font-mono font-semibold">
                  Status: {product.stock > 0 ? (
                    <span className="text-emerald-600">In Stock ({product.stock} left)</span>
                  ) : (
                    <span className="text-rose-600">Out of Stock</span>
                  )}
                </span>
              </div>

              {/* Description */}
              <p className="text-sm leading-relaxed opacity-85 font-sans font-light">
                {product.description}
              </p>

              {/* Interactive Swatches: Colors */}
              {product.colors.length > 0 && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest block mb-2.5">
                    Select Color: <span className="opacity-60">{selectedColor}</span>
                  </span>
                  <div className="flex flex-wrap gap-2" id="color-swatches">
                    {product.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                          selectedColor === color
                            ? (highContrast ? 'bg-white text-black border-white font-bold' : 'border-brand-primary bg-brand-primary text-white')
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Interactive Swatches: Sizes */}
              {product.sizes.length > 0 && (
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest block mb-2.5">
                    Select Size: <span className="opacity-60">{selectedSize}</span>
                  </span>
                  <div className="flex flex-wrap gap-2" id="size-swatches">
                    {product.sizes.map(size => (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(size)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          selectedSize === size
                            ? (highContrast ? 'bg-white text-black border-white font-bold' : 'border-brand-primary bg-brand-primary text-white')
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector & CTAs */}
              {product.stock > 0 && (
                <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center py-4 border-y border-dashed border-gray-150">
                  <div className="flex items-center self-start sm:self-auto border rounded-full p-1" id="modal-qty-selector">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-10 text-center text-sm font-bold font-mono">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    onClick={() => onAddToCart(product, selectedColor, selectedSize, quantity)}
                    className={`flex-1 flex items-center justify-center gap-2 font-display text-xs uppercase tracking-widest font-bold py-4 px-6 rounded-none transition-all duration-300 ${
                      highContrast
                        ? 'border-2 border-white text-white hover:bg-neutral-900 bg-black'
                        : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary shadow-2xl hover:scale-[1.01]'
                    }`}
                    id="add-to-cart-modal-btn"
                  >
                    <ShoppingBag className="w-4 h-4" /> Add to Cart
                  </button>

                  <button
                    onClick={() => onBuyNow(product, selectedColor, selectedSize, quantity)}
                    className={`flex-1 font-display text-xs uppercase tracking-widest font-bold py-4 px-6 rounded-none transition-all duration-300 ${
                      highContrast
                        ? 'bg-white text-black hover:bg-neutral-200'
                        : 'bg-brand-accent text-brand-primary hover:bg-brand-accent-dark shadow-2xl hover:scale-[1.01]'
                    }`}
                    id="buy-now-modal-btn"
                  >
                    Buy It Now
                  </button>
                </div>
              )}

              {/* Wishlist toggle block */}
              <button
                onClick={() => onToggleWishlist(product)}
                className={`flex items-center justify-center gap-2 p-3 text-xs uppercase tracking-widest font-bold border rounded-xl transition-all ${
                  isWishlisted
                    ? 'bg-rose-50 border-rose-100 text-rose-600'
                    : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:text-brand-primary'
                }`}
                id="modal-wishlist-toggle"
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
                {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
              </button>

              {/* Expandable Specifications Sheet */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-widest mb-3 border-b pb-1.5 border-gray-150">
                  Architectural Specifications
                </h3>
                <div className={`rounded-xl border overflow-hidden divide-y ${
                  highContrast ? 'border-white divide-white' : 'border-gray-100 divide-gray-100'
                }`} id="modal-specs-table">
                  {Object.entries(product.specs).map(([key, value]) => (
                    <div key={key} className="grid grid-cols-3 p-3 text-xs leading-relaxed">
                      <span className="font-semibold opacity-70 col-span-1">{key}</span>
                      <span className="col-span-2 opacity-95">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews Section with Form */}
              <div className="pt-4 border-t border-dashed border-gray-150">
                <div className="flex items-center gap-2 mb-4">
                  <MessageSquare className="w-4 h-4 text-brand-accent" />
                  <h3 className="text-xs font-bold uppercase tracking-widest">
                    Customer Chronicles ({localReviews.length})
                  </h3>
                </div>

                {/* Submit New Review Form */}
                <form onSubmit={handleReviewSubmit} className={`p-4 rounded-xl border mb-6 ${
                  highContrast ? 'border-white bg-neutral-950' : 'border-gray-100 bg-brand-secondary/40'
                }`} id="modal-review-form">
                  <span className="text-[10px] font-bold uppercase tracking-wider block mb-3 opacity-80">
                    Write Your Chronicle
                  </span>

                  {reviewSuccessMessage && (
                    <div className="p-2.5 mb-3 rounded bg-emerald-50 text-emerald-800 text-xs font-medium">
                      {reviewSuccessMessage}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-[10px] font-semibold opacity-60 block mb-1">Your Name</label>
                      <input
                        type="text"
                        required
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        placeholder="e.g. Liam S."
                        className={`w-full p-2 text-xs rounded border focus:outline-none ${
                          highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold opacity-60 block mb-1">Rating</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className={`w-full p-2 text-xs rounded border focus:outline-none ${
                          highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                        }`}
                      >
                        <option value={5}>5 Stars (Exceptional)</option>
                        <option value={4}>4 Stars (Very Good)</option>
                        <option value={3}>3 Stars (Average)</option>
                        <option value={2}>2 Stars (Poor)</option>
                        <option value={1}>1 Star (Unacceptable)</option>
                      </select>
                    </div>
                  </div>

                  <div className="mb-3">
                    <label className="text-[10px] font-semibold opacity-60 block mb-1">Your Experience</label>
                    <textarea
                      required
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Share details on materials, weight, size accuracy..."
                      rows={3}
                      className={`w-full p-2 text-xs rounded border focus:outline-none ${
                        highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                      }`}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className={`w-full text-[10px] uppercase tracking-wider font-bold py-2 px-4 rounded transition-colors ${
                      highContrast
                        ? 'bg-white text-black hover:bg-gray-200'
                        : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
                    }`}
                  >
                    {isSubmittingReview ? 'Publishing...' : 'Publish Chronicle'}
                  </button>
                </form>

                {/* Reviews List */}
                <div className="space-y-4" id="modal-reviews-list">
                  {localReviews.length === 0 ? (
                    <p className="text-xs italic opacity-60">No chronicled reviews yet. Be the first to write one!</p>
                  ) : (
                    localReviews.map(rev => (
                      <div key={rev.id} className="border-b pb-3 border-gray-100 last:border-b-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-xs">{rev.author}</span>
                            <span className="text-[9px] font-bold font-mono tracking-wider text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                              VERIFIED CHRONICLE
                            </span>
                          </div>
                          <span className="text-[10px] opacity-45">{rev.date}</span>
                        </div>
                        <div className="flex text-amber-400 mb-1.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${i < rev.rating ? 'fill-current' : 'opacity-20'}`}
                            />
                          ))}
                        </div>
                        <p className="text-xs opacity-80 leading-relaxed font-light">{rev.comment}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Related Products Carousel */}
              {relatedProducts.length > 0 && (
                <div className="pt-6 border-t border-dashed border-gray-150">
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-4">
                    Recommended Pairings
                  </h3>
                  <div className="grid grid-cols-2 gap-4" id="modal-related-products">
                    {relatedProducts.slice(0, 2).map(p => (
                      <div
                        key={p.id}
                        onClick={() => {
                          onSelectProduct(p);
                          setActiveImage(p.images[0]);
                        }}
                        className={`flex gap-3 p-2 rounded-xl cursor-pointer transition-colors border ${
                          highContrast 
                            ? 'border-white bg-black hover:bg-neutral-900' 
                            : 'border-gray-100 hover:bg-brand-secondary/40 bg-white'
                        }`}
                      >
                        <img 
                          src={p.images[0]} 
                          alt={p.name} 
                          className="w-16 h-16 object-cover rounded-lg bg-gray-50 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                        <div className="min-w-0 flex flex-col justify-center">
                          <h4 className="text-xs font-bold truncate tracking-tight">{p.name}</h4>
                          <span className="text-[10px] opacity-50 uppercase tracking-wider mt-0.5">{p.category}</span>
                          <span className="text-xs font-semibold font-mono text-brand-accent mt-1">
                            {formatPrice(p.discountPrice || p.price)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
