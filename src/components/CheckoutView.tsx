import React, { useState } from 'react';
import { CreditCard, ShieldCheck, ShoppingBag, ArrowLeft, CheckCircle, Truck, Sparkles, AlertCircle } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CheckoutViewProps {
  cartItems: CartItem[];
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  couponCode: string;
  onBack: () => void;
  onOrderSuccess: (order: Order) => void;
  highContrast: boolean;
  formatPrice: (p: number) => string;
}

export default function CheckoutView({
  cartItems,
  subtotal,
  discountAmount,
  shippingFee,
  couponCode,
  onBack,
  onOrderSuccess,
  highContrast,
  formatPrice,
}: CheckoutViewProps) {
  // Shipping form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  
  // Payment state
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!firstName || !lastName || !email || !phone || !address || !city || !zipCode) {
      setFormError('Please complete all shipping address fields.');
      return;
    }

    if (paymentMethod === 'Credit Card') {
      if (cardNumber.length < 16 || !cardName || !cardExpiry || cardCvv.length < 3) {
        setFormError('Please complete all credit card payment fields.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const orderData = {
        customerName: `${firstName} ${lastName}`,
        email,
        phone,
        address,
        city,
        zipCode,
        items: cartItems.map(item => ({
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: item.product.discountPrice || item.product.price,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
          image: item.product.images[0]
        })),
        totalAmount: subtotal,
        discountAmount,
        shippingFee,
        finalTotal,
        paymentMethod: paymentMethod === 'Credit Card' ? 'Stripe Credit Card' : paymentMethod,
      };

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderData),
      });

      if (response.ok) {
        const newlyCreatedOrder: Order = await response.json();
        onOrderSuccess(newlyCreatedOrder);
      } else {
        setFormError('Failed to record order. Please try again.');
      }
    } catch (err) {
      console.error('Error placing order:', err);
      setFormError('Connection issue. Failed to connect to server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`py-12 transition-all ${
      highContrast ? 'bg-black text-white' : 'bg-white'
    }`} id="checkout-view-stage">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header navigation bar back trigger */}
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest mb-8 opacity-75 hover:opacity-100"
          id="back-to-shop-btn"
        >
          <ArrowLeft className="w-4.5 h-4.5" /> Back to Catalog
        </button>

        <div className="flex flex-col md:flex-row gap-10">
          
          {/* Left Panel: Forms & Selections */}
          <form onSubmit={handlePlaceOrder} className="flex-1 space-y-8" id="checkout-form">
            
            {/* Section 1: Shipping Address */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${
                  highContrast ? 'text-white' : 'text-brand-accent'
                }`}>
                  Chronicle 01
                </span>
                <h2 className="text-lg font-bold font-display uppercase tracking-wider">
                  Shipping Destination
                </h2>
              </div>

              {formError && (
                <div className="p-3.5 rounded bg-rose-50 text-rose-800 text-xs font-medium flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 text-rose-600 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="John"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Doe"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Email Coordinates</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="john@example.com"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (555) 019-2834"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Apartment, Suite, Unit, Street address"
                  className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                    highContrast 
                      ? 'bg-black text-white border-white focus:ring-white' 
                      : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Zip Code</label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="10001"
                    className={`w-full p-3 text-xs rounded-xl border focus:outline-none focus:ring-1 ${
                      highContrast 
                        ? 'bg-black text-white border-white focus:ring-white' 
                        : 'bg-brand-secondary/40 border-gray-200 text-brand-primary focus:ring-brand-accent'
                    }`}
                  />
                </div>
              </div>

            </div>

            {/* Section 2: Payment Integration */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <span className={`text-[10px] font-mono font-bold tracking-widest uppercase ${
                  highContrast ? 'text-white' : 'text-brand-accent'
                }`}>
                  Chronicle 02
                </span>
                <h2 className="text-lg font-bold font-display uppercase tracking-wider">
                  Secure Gateway Integration
                </h2>
              </div>

              {/* Payment Methods Pill Toggles */}
              <div className="grid grid-cols-3 gap-2.5" id="payment-gateways-list">
                {['Credit Card', 'Razorpay UPI', 'PayPal'].map(method => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`p-3 rounded-xl border text-xs font-semibold uppercase tracking-wider flex flex-col items-center gap-1.5 transition-all ${
                      paymentMethod === method
                        ? (highContrast ? 'bg-white text-black border-white' : 'border-brand-primary bg-brand-primary text-white')
                        : 'border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                    <span className="text-[10px]">{method}</span>
                  </button>
                ))}
              </div>

              {/* Sub-form based on selection */}
              {paymentMethod === 'Credit Card' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 rounded-2xl border border-gray-150">
                  
                  {/* Real-time Luxury Gold Card Template Visual Emulator */}
                  <div className={`p-6 rounded-2xl flex flex-col justify-between aspect-[1.58/1] shadow-xl overflow-hidden relative ${
                    highContrast
                      ? 'bg-black text-white border-2 border-white'
                      : 'bg-gradient-to-br from-[#111111] via-[#1a1a1a] to-[#2c2c2c] text-white border border-[#444]'
                  }`} id="luxury-card-emulator">
                    
                    {/* Metallic Chips & Gold accents */}
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-8 rounded-md bg-gradient-to-br from-amber-200 to-amber-500 opacity-80" />
                      <span className="font-display font-bold italic tracking-widest text-brand-accent uppercase text-xs">
                        THE BAG ADDICT
                      </span>
                    </div>

                    <div className="my-4">
                      {/* Formatted card number */}
                      <p className="font-mono text-base tracking-[0.2em] text-gray-100">
                        {cardNumber.padEnd(16, '•').replace(/(.{4})/g, '$1 ')}
                      </p>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="min-w-0">
                        <span className="text-[7px] text-gray-400 block uppercase tracking-wider">Card Holder</span>
                        <p className="font-display text-xs tracking-wider uppercase truncate max-w-[150px]">
                          {cardName || 'YOUR FULL NAME'}
                        </p>
                      </div>
                      <div className="flex gap-4">
                        <div>
                          <span className="text-[7px] text-gray-400 block uppercase tracking-wider">Expires</span>
                          <p className="font-mono text-xs tracking-wider">
                            {cardExpiry || 'MM/YY'}
                          </p>
                        </div>
                        <div>
                          <span className="text-[7px] text-gray-400 block uppercase tracking-wider">CVV</span>
                          <p className="font-mono text-xs tracking-wider">
                            {cardCvv || '•••'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Royal Gold holographic stripe background */}
                    <div className="absolute right-0 bottom-0 top-0 w-16 opacity-10 bg-gradient-to-l from-brand-accent to-transparent rotate-12" />
                  </div>

                  {/* Input form fields */}
                  <div className="space-y-3.5">
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider block mb-1">Card Holder Name</label>
                      <input
                        type="text"
                        value={cardName}
                        onChange={(e) => setCardName(e.target.value.toUpperCase())}
                        placeholder="CARDHOLDER NAME"
                        className={`w-full p-2.5 text-xs rounded border focus:outline-none uppercase ${
                          highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold uppercase tracking-wider block mb-1">Card Number</label>
                      <input
                        type="text"
                        maxLength={16}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                        placeholder="•••• •••• •••• ••••"
                        className={`w-full p-2.5 text-xs rounded border focus:outline-none font-mono ${
                          highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                        }`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider block mb-1">Expiry Date</label>
                        <input
                          type="text"
                          maxLength={5}
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className={`w-full p-2.5 text-xs rounded border focus:outline-none font-mono ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                          }`}
                        />
                      </div>
                      <div>
                        <label className="text-[9px] font-bold uppercase tracking-wider block mb-1">CVV Security Code</label>
                        <input
                          type="password"
                          maxLength={4}
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                          placeholder="•••"
                          className={`w-full p-2.5 text-xs rounded border focus:outline-none font-mono ${
                            highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                          }`}
                        />
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {paymentMethod === 'Razorpay UPI' && (
                <div className="p-6 rounded-2xl border border-gray-150 flex flex-col items-center text-center space-y-4" id="upi-qrcode-container">
                  <div className={`p-3 rounded-xl border-2 ${highContrast ? 'border-white bg-white' : 'border-gray-200'}`}>
                    {/* SVG representation of standard dynamic payment QR code */}
                    <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="100" height="100" rx="6" fill="#FFF"/>
                      <path d="M10 10H30V30H10V10ZM15 15V25H25V15H15Z" fill="#111"/>
                      <path d="M70 10H90V30H70V10ZM75 15V25H85V15H75Z" fill="#111"/>
                      <path d="M10 70H30V90H10V70ZM15 75V85H25V75H15Z" fill="#111"/>
                      <rect x="20" y="45" width="10" height="10" fill="#D4AF37"/>
                      <rect x="45" y="20" width="10" height="10" fill="#D4AF37"/>
                      <rect x="45" y="45" width="10" height="10" fill="#111"/>
                      <rect x="45" y="70" width="10" height="20" fill="#111"/>
                      <rect x="70" y="45" width="20" height="10" fill="#111"/>
                      <rect x="70" y="70" width="20" height="20" fill="#111"/>
                      <rect x="35" y="35" width="10" height="10" fill="#111"/>
                      <rect x="55" y="55" width="10" height="10" fill="#111"/>
                    </svg>
                  </div>
                  <div className="max-w-sm">
                    <span className="text-[10px] font-mono font-bold tracking-widest text-brand-accent block mb-1">
                      SCAN AND PAY
                    </span>
                    <p className="text-xs opacity-75 font-sans">
                      Open any UPI app (Google Pay, PhonePe, Paytm) to scan and pay <span className="font-bold">{formatPrice(finalTotal)}</span> immediately.
                    </p>
                  </div>
                </div>
              )}

              {paymentMethod === 'PayPal' && (
                <div className="p-6 rounded-2xl border border-gray-150 flex flex-col items-center justify-center min-h-[160px] text-center bg-blue-50/10">
                  <span className="font-display font-extrabold italic text-sky-600 text-lg mb-1.5">PayPal</span>
                  <p className="text-xs opacity-70 max-w-xs leading-relaxed">
                    Once you click "Authorize Order", you will be securely redirected to PayPal to complete your authorization.
                  </p>
                </div>
              )}

            </div>

            {/* Placing Trigger */}
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full flex items-center justify-center gap-2 font-display text-xs uppercase tracking-widest font-semibold py-4 px-6 rounded-full transition-all duration-300 ${
                highContrast
                  ? 'bg-white text-black hover:bg-neutral-200'
                  : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary shadow-lg hover:scale-[1.01]'
              }`}
              id="submit-order-btn"
            >
              <ShieldCheck className="w-5 h-5" />
              {isSubmitting ? 'Securing Connection...' : `Authorize Order of ${formatPrice(finalTotal)}`}
            </button>

          </form>

          {/* Right Panel: Shopping Summary Box */}
          <div className="w-full md:w-80 lg:w-96 flex-shrink-0" id="checkout-summary-sidebar">
            <div className={`p-6 rounded-2xl border shadow-sm sticky top-24 ${
              highContrast ? 'border-white bg-black' : 'border-gray-150 bg-brand-secondary/40'
            }`}>
              
              <h3 className="text-xs font-bold uppercase tracking-widest mb-4 border-b pb-2">
                Order Compendium ({cartItems.length})
              </h3>

              {/* Items display */}
              <div className="divide-y divide-gray-100 max-h-[220px] overflow-y-auto pr-2 mb-6">
                {cartItems.map((item, i) => (
                  <div key={i} className="py-3 flex gap-3 first:pt-0">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded bg-white border flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-center">
                      <h4 className="text-xs font-bold truncate leading-snug">{item.product.name}</h4>
                      <p className="text-[10px] opacity-60 uppercase mt-0.5 font-mono">
                        QTY: {item.quantity} • {item.selectedColor}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold self-center">
                      {formatPrice((item.product.discountPrice || item.product.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Cost breakdown */}
              <div className="space-y-2.5 text-xs border-t pt-4 border-dashed">
                <div className="flex justify-between">
                  <span className="opacity-70">Cart Subtotal</span>
                  <span className="font-mono">{formatPrice(subtotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Applied Code ({couponCode})</span>
                    <span className="font-mono">-{formatPrice(discountAmount)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="opacity-70">Nationwide Shipping</span>
                  <span className="font-mono">
                    {shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between text-base font-extrabold border-t pt-3.5 mt-2 font-display">
                  <span>Grand Total</span>
                  <span className={`font-mono text-base ${
                    highContrast ? 'text-white' : 'text-brand-accent'
                  }`}>
                    {formatPrice(finalTotal)}
                  </span>
                </div>
              </div>

              {/* Trusted metrics badge */}
              <div className="mt-6 p-3 bg-neutral-900/5 dark:bg-white/5 rounded-xl flex gap-2 items-center">
                <ShieldCheck className="w-5 h-5 text-brand-accent flex-shrink-0" />
                <span className="text-[9px] uppercase tracking-wider font-bold opacity-75 leading-relaxed">
                  AUTHENTIC PRODUCTS GUARANTEED • SECURE 256-BIT ENCRYPTION
                </span>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
