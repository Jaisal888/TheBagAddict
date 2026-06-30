import React, { useState } from 'react';
import { X, Trash2, Tag, ShoppingBag, Plus, Minus, ArrowRight, Check } from 'lucide-react';
import { CartItem, Coupon, FRONTEND_CURRENCIES } from '../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQty: (index: number, newQty: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: (discountAmount: number, shippingFee: number, couponCode: string) => void;
  coupons: Coupon[];
  highContrast: boolean;
  selectedCurrency: string;
  formatPrice: (p: number) => string;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQty,
  onRemoveItem,
  onCheckout,
  coupons,
  highContrast,
  selectedCurrency,
  formatPrice,
}: CartDrawerProps) {
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  if (!isOpen) return null;

  // Calculate Subtotal
  const subtotal = cartItems.reduce((acc, item) => {
    const price = item.product.discountPrice || item.product.price;
    return acc + price * item.quantity;
  }, 0);

  // Free shipping threshold: ₹12000 (INR)
  const freeShippingThreshold = 12000;
  const progressToFreeShipping = Math.min((subtotal / freeShippingThreshold) * 100, 100);
  const amountNeededForFreeShipping = Math.max(freeShippingThreshold - subtotal, 0);

  // Calculate Shipping fee
  let shippingFee = subtotal > 0 && subtotal < freeShippingThreshold ? 1250 : 0;
  if (appliedCoupon?.code === 'FREESHIP') {
    shippingFee = 0;
  }

  // Calculate Discount
  let discountAmount = 0;
  if (appliedCoupon) {
    if (appliedCoupon.type === 'percentage') {
      discountAmount = (subtotal * appliedCoupon.value) / 100;
    } else if (appliedCoupon.type === 'flat') {
      discountAmount = appliedCoupon.value;
    }
  }

  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  // Apply Coupon Logic
  const handleApplyCoupon = (code: string) => {
    setCouponError('');
    setCouponSuccess('');
    const coupon = coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase());

    if (!coupon) {
      setCouponError('Invalid coupon code');
      setAppliedCoupon(null);
      return;
    }
    if (!coupon.isActive) {
      setCouponError('This coupon has expired');
      setAppliedCoupon(null);
      return;
    }
    if (coupon.minSpend && subtotal < coupon.minSpend) {
      setCouponError(`Min spend for this coupon is ${formatPrice(coupon.minSpend)}`);
      setAppliedCoupon(null);
      return;
    }

    setAppliedCoupon(coupon);
    setCouponSuccess(`Coupon "${coupon.code}" applied successfully!`);
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess('');
    setCouponInput('');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" id="shopping-cart-drawer">
      
      {/* Backdrop */}
      <div 
        onClick={onClose}
        className="fixed inset-0 bg-neutral-900/65 backdrop-blur-[2px] transition-opacity" 
      />

      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className={`w-screen max-w-md flex flex-col h-full shadow-2xl transition-all duration-300 overflow-hidden ${
          highContrast ? 'bg-black border-l border-white text-white' : 'bg-white text-brand-primary'
        }`}>
          
          {/* Header */}
          <div className="p-6 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-brand-accent" />
              <h2 className="text-base font-bold uppercase tracking-wider font-display">
                Your Shopping Bag ({cartItems.length})
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100 transition-colors text-gray-400 hover:text-brand-primary"
              id="close-cart-btn"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Cart Contents */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* Free Shipping Alert & Progress bar */}
            {subtotal > 0 && (
              <div className={`p-4 rounded-none border ${
                highContrast ? 'border-white' : 'border-gray-150 bg-brand-secondary/40'
              }`}>
                {amountNeededForFreeShipping > 0 ? (
                  <p className="text-xs mb-2 font-medium">
                    You are <span className="font-bold text-brand-accent">{formatPrice(amountNeededForFreeShipping)}</span> away from <span className="font-bold">FREE SHIPPING</span>!
                  </p>
                ) : (
                  <p className="text-xs mb-2 font-bold text-emerald-600 flex items-center gap-1.5">
                    <Check className="w-4 h-4" /> Unlocked Free Shipping!
                  </p>
                )}
                <div className="w-full bg-gray-250 h-2 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${progressToFreeShipping}%` }}
                    className={`h-full transition-all duration-500 ${
                      highContrast ? 'bg-white' : 'bg-brand-accent'
                    }`}
                  />
                </div>
              </div>
            )}

            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center" id="empty-cart-state">
                <div className="p-4 bg-gray-50 rounded-full mb-4">
                  <ShoppingBag className="w-10 h-10 text-gray-300" />
                </div>
                <h3 className="text-sm font-bold uppercase tracking-wider mb-1 font-display">Bag is Vacant</h3>
                <p className="text-xs opacity-60 max-w-[240px] leading-relaxed">
                  You haven’t added any masterpieces to your carry collection yet.
                </p>
                <button
                  onClick={onClose}
                  className={`mt-6 text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-full border ${
                    highContrast ? 'border-white hover:bg-neutral-900 text-white' : 'border-brand-primary hover:bg-brand-primary hover:text-white'
                  }`}
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              // Items List
              <div className="divide-y divide-gray-150" id="cart-items-list">
                {cartItems.map((item, index) => {
                  const displayPrice = item.product.discountPrice || item.product.price;
                  return (
                    <div key={index} className="py-4 flex gap-4 first:pt-0 last:pb-0">
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-xl bg-gray-50 border flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold truncate tracking-tight">{item.product.name}</h4>
                        
                        <div className="flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] opacity-65 mt-1 font-medium uppercase">
                          <span>Col: {item.selectedColor}</span>
                          <span>•</span>
                          <span>Sz: {item.selectedSize}</span>
                        </div>

                        {/* Qty adjustments */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border rounded-full p-0.5 scale-90 origin-left">
                            <button
                              onClick={() => onUpdateQty(index, item.quantity - 1)}
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-xs font-bold font-mono">{item.quantity}</span>
                            <button
                              onClick={() => onUpdateQty(index, item.quantity + 1)}
                              className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="font-mono text-xs font-bold">
                            {formatPrice(displayPrice * item.quantity)}
                          </span>
                        </div>
                      </div>

                      {/* Remove item button */}
                      <button
                        onClick={() => onRemoveItem(index)}
                        className="text-gray-400 hover:text-rose-600 transition-colors self-start p-1"
                        title="Remove from Cart"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Coupons panel */}
            {cartItems.length > 0 && (
              <div className="pt-4 border-t border-dashed border-gray-150">
                <span className="text-[10px] font-bold uppercase tracking-widest block mb-2 opacity-80">
                  Exclusive Promo Coupons
                </span>
                
                {/* Coupon Input */}
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="ENTER PROMO CODE"
                      disabled={!!appliedCoupon}
                      className={`w-full pl-8 pr-3 py-2 text-xs rounded border uppercase font-mono tracking-wider focus:outline-none ${
                        highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                      }`}
                    />
                  </div>
                  {appliedCoupon ? (
                    <button
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2 bg-neutral-900 text-white rounded text-xs font-bold"
                    >
                      Clear
                    </button>
                  ) : (
                    <button
                      onClick={() => handleApplyCoupon(couponInput)}
                      className={`px-4 py-2 text-xs uppercase tracking-widest font-bold rounded ${
                        highContrast
                          ? 'bg-white text-black'
                          : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
                      }`}
                    >
                      Apply
                    </button>
                  )}
                </div>

                {couponError && <p className="text-[10px] text-rose-600 font-medium mb-3">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] text-emerald-600 font-semibold mb-3">{couponSuccess}</p>}

                {/* Auto Coupons List */}
                <div className="space-y-1.5" id="cart-auto-coupons">
                  {coupons.map(coupon => (
                    <div
                      key={coupon.code}
                      onClick={() => !appliedCoupon && handleApplyCoupon(coupon.code)}
                      className={`p-2 rounded-lg border text-left cursor-pointer transition-colors text-xs flex justify-between items-center ${
                        appliedCoupon?.code === coupon.code
                          ? 'border-emerald-500 bg-emerald-50/20'
                          : (appliedCoupon 
                              ? 'opacity-40 pointer-events-none' 
                              : 'border-gray-100 bg-brand-secondary/40 hover:border-gray-300')
                      }`}
                    >
                      <div>
                        <span className="font-bold font-mono tracking-wider text-brand-accent block text-[11px]">{coupon.code}</span>
                        <span className="text-[10px] opacity-75">{coupon.description}</span>
                      </div>
                      {!appliedCoupon && (
                        <span className="text-[9px] font-semibold text-brand-primary underline opacity-80 uppercase tracking-widest font-mono">Apply</span>
                      )}
                      {appliedCoupon?.code === coupon.code && (
                        <Check className="w-4 h-4 text-emerald-600" />
                      )}
                    </div>
                  ))}
                </div>

              </div>
            )}

          </div>

          {/* Footer: Breakdown & Checkout */}
          {cartItems.length > 0 && (
            <div className={`p-6 border-t space-y-4 ${
              highContrast ? 'bg-black border-white' : 'bg-brand-secondary/60'
            }`}>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="opacity-75">Subtotal</span>
                  <span className="font-mono font-medium">{formatPrice(subtotal)}</span>
                </div>
                
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Applied Coupon Discount</span>
                    <span className="font-mono">-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="opacity-75">Estimated Shipping</span>
                  <span className="font-mono font-medium">
                    {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between text-base font-extrabold border-t border-dashed pt-3 mt-1 font-display">
                  <span>Grand Total</span>
                  <span className={`font-mono text-lg ${
                    highContrast ? 'text-white' : 'text-brand-accent'
                  }`}>
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onCheckout(discountAmount, shippingFee, appliedCoupon?.code || '')}
                className={`w-full flex items-center justify-center gap-2 font-display text-xs uppercase tracking-widest font-bold py-4 px-6 rounded-none transition-all duration-300 ${
                  highContrast
                    ? 'bg-white text-black hover:bg-neutral-200'
                    : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary shadow-2xl hover:scale-[1.01]'
                }`}
                id="cart-checkout-btn"
              >
                Proceed to Secure Checkout <ArrowRight className="w-4 h-4" />
              </button>

              <p className="text-[10px] text-center opacity-50 font-sans">
                Payment processed securely via credit cards, UPI, Stripe, and PayPal.
              </p>

            </div>
          )}

        </div>
      </div>

    </div>
  );
}
