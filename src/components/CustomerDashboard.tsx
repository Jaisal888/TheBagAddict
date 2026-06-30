import React from 'react';
import { Package, MapPin, Heart, Clock, Truck, ChevronRight, ShoppingCart, UserCheck, Trash2 } from 'lucide-react';
import { Order, Product, CartItem } from '../types';

interface CustomerDashboardProps {
  orders: Order[];
  wishlist: Product[];
  onRemoveWishlist: (p: Product) => void;
  onMoveToCart: (p: Product) => void;
  currentUser: { name: string; email: string } | null;
  highContrast: boolean;
  formatPrice: (p: number) => string;
}

export default function CustomerDashboard({
  orders,
  wishlist,
  onRemoveWishlist,
  onMoveToCart,
  currentUser,
  highContrast,
  formatPrice,
}: CustomerDashboardProps) {
  const customerEmail = currentUser?.email || 'jaisalashplani8888@gmail.com';
  const customerName = currentUser?.name || 'Jaisal Ashplani';

  // Filter orders matching current user
  const userOrders = orders.filter(
    o => o.email.toLowerCase() === customerEmail.toLowerCase()
  );

  return (
    <div className={`py-12 transition-all ${
      highContrast ? 'bg-black text-white' : 'bg-white text-brand-primary'
    }`} id="customer-profile-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row items-center gap-4 p-6 rounded-2xl border mb-10 justify-between">
          <div className="flex items-center gap-4">
            <div className={`p-4 rounded-full ${
              highContrast ? 'bg-white text-black' : 'bg-brand-primary text-brand-accent'
            }`}>
              <UserCheck className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-widest block uppercase opacity-60">Verified Member</span>
              <h1 className="text-xl sm:text-2xl font-bold font-display uppercase tracking-tight">{customerName}</h1>
              <p className="text-xs opacity-75">{customerEmail} • Platinum Tier</p>
            </div>
          </div>
          <div className="text-right flex gap-3">
            <div className="p-3 bg-neutral-900/5 dark:bg-white/5 rounded-xl border border-dashed border-gray-150 text-center">
              <span className="text-lg font-bold font-mono text-brand-accent block">{userOrders.length}</span>
              <span className="text-[9px] uppercase tracking-wider opacity-60">Total Orders</span>
            </div>
            <div className="p-3 bg-neutral-900/5 dark:bg-white/5 rounded-xl border border-dashed border-gray-150 text-center">
              <span className="text-lg font-bold font-mono text-brand-accent block">{wishlist.length}</span>
              <span className="text-[9px] uppercase tracking-wider opacity-60">Saved Items</span>
            </div>
          </div>
        </div>

        {/* Multi layout grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Columns (2 cols wide): Orders History */}
          <div className="lg:col-span-2 space-y-8">
            <div className="border-b pb-2 flex items-center justify-between">
              <h2 className="text-base font-bold uppercase tracking-wider font-display flex items-center gap-2">
                <Package className="w-4.5 h-4.5 text-brand-accent" /> Active Chronicles & Orders
              </h2>
              <span className="text-xs font-mono opacity-60">Real-time GPS Tracking active</span>
            </div>

            {userOrders.length === 0 ? (
              <div className="p-12 border rounded-2xl text-center flex flex-col items-center">
                <Clock className="w-8 h-8 text-gray-300 mb-3" />
                <h3 className="text-xs font-bold uppercase tracking-wider font-display mb-1">No Orders Logged</h3>
                <p className="text-xs opacity-65 max-w-sm">
                  You haven't purchased any masterpiece backpacks yet. Your orders will appear here for tracking once confirmed.
                </p>
              </div>
            ) : (
              <div className="space-y-6" id="dashboard-orders-list">
                {userOrders.map(order => (
                  <div
                    key={order.id}
                    className={`p-5 sm:p-6 rounded-2xl border transition-all ${
                      highContrast ? 'border-white' : 'border-gray-150 bg-white hover:shadow-lg'
                    }`}
                  >
                    {/* Header info */}
                    <div className="flex flex-col sm:flex-row justify-between border-b pb-4 gap-3">
                      <div>
                        <p className="text-xs font-mono font-bold text-brand-accent">
                          ID: #{order.id}
                        </p>
                        <p className="text-[10px] opacity-60 font-medium">
                          Placed: {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </p>
                      </div>
                      <div className="sm:text-right">
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {order.status}
                        </span>
                        <p className="text-xs font-mono font-bold mt-1.5">{formatPrice(order.finalTotal)}</p>
                      </div>
                    </div>

                    {/* Shipping carrier tracker timeline */}
                    {order.status !== 'Cancelled' && (
                      <div className="py-6 border-b border-dashed" id={`tracker-timeline-${order.id}`}>
                        <div className="flex items-center justify-between text-[10px] font-mono font-bold tracking-widest uppercase opacity-85 mb-3">
                          <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Carrier Status</span>
                          <span>Trk: {order.trackingNumber}</span>
                        </div>
                        
                        {/* Timeline Graphic */}
                        <div className="relative pt-3 pb-2">
                          <div className="absolute top-[21px] left-0 right-0 h-1 bg-gray-250 rounded z-0" />
                          
                          {/* Active filled tracking bar */}
                          <div
                            style={{
                              width: order.status === 'Delivered' ? '100%' :
                                     order.status === 'Shipped' ? '66%' :
                                     order.status === 'Processing' ? '33%' : '5%'
                            }}
                            className="absolute top-[21px] left-0 h-1 bg-brand-accent rounded z-0 transition-all duration-700"
                          />

                          <div className="relative z-10 flex justify-between">
                            {[
                              { label: 'Logged', statusVal: 'Pending' },
                              { label: 'Securing', statusVal: 'Processing' },
                              { label: 'In Transit', statusVal: 'Shipped' },
                              { label: 'Delivered', statusVal: 'Delivered' }
                            ].map((step, idx) => {
                              const stepsInOrder = ['Pending', 'Processing', 'Shipped', 'Delivered'];
                              const isCompleted = stepsInOrder.indexOf(order.status) >= idx;
                              return (
                                <div key={step.label} className="flex flex-col items-center">
                                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all ${
                                    isCompleted
                                      ? 'bg-brand-accent border-brand-primary scale-110'
                                      : 'bg-white border-gray-300'
                                  }`} />
                                  <span className="text-[9px] font-bold uppercase tracking-wider mt-2">{step.label}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] opacity-75 mt-4">
                          <span>Est. Delivery: {new Date(order.estimatedDelivery).toLocaleDateString()}</span>
                          <span>Partner: DHL Premium Express</span>
                        </div>
                      </div>
                    )}

                    {/* Ordered Items summary list */}
                    <div className="pt-4 space-y-3">
                      {order.items.map((item, i) => (
                        <div key={i} className="flex items-center justify-between gap-3 text-xs">
                          <div className="flex items-center gap-3">
                            <img
                              src={item.image}
                              alt={item.productName}
                              className="w-10 h-10 object-cover rounded bg-brand-secondary border"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <p className="font-bold tracking-tight">{item.productName}</p>
                              <p className="text-[10px] opacity-60 uppercase font-mono">
                                Col: {item.selectedColor} • Size: {item.selectedSize}
                              </p>
                            </div>
                          </div>
                          <span className="font-mono opacity-80">
                            {item.quantity} x {formatPrice(item.price)}
                          </span>
                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Right Column (1 col wide): Wishlist & Preferences */}
          <div className="space-y-8">
            
            {/* Wishlist management panel */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h2 className="text-base font-bold uppercase tracking-wider font-display flex items-center gap-2">
                  <Heart className="w-4.5 h-4.5 text-brand-accent" /> Saved Vault ({wishlist.length})
                </h2>
              </div>

              {wishlist.length === 0 ? (
                <div className="p-8 border rounded-2xl text-center flex flex-col items-center justify-center">
                  <Heart className="w-6 h-6 text-gray-300 mb-2" />
                  <p className="text-[11px] opacity-65 leading-relaxed">
                    Your personal vault is currently empty. Star items in our shop to save them for quick purchases.
                  </p>
                </div>
              ) : (
                <div className="space-y-4" id="dashboard-wishlist-items">
                  {wishlist.map(p => (
                    <div
                      key={p.id}
                      className="flex gap-3 p-3 rounded-xl border bg-white text-brand-primary justify-between items-center"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="w-12 h-12 object-cover rounded-lg bg-gray-50 flex-shrink-0"
                        referrerPolicy="no-referrer"
                      />
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold truncate leading-tight">{p.name}</h4>
                        <span className="font-mono text-[11px] font-bold text-brand-accent block mt-0.5">{formatPrice(p.price)}</span>
                      </div>
                      
                      <div className="flex gap-1.5 flex-shrink-0">
                        <button
                          onClick={() => onMoveToCart(p)}
                          className="p-1.5 rounded-full bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary transition-colors"
                          title="Move Item to Cart"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => onRemoveWishlist(p)}
                          className="p-1.5 rounded-full bg-gray-50 text-gray-400 hover:text-rose-600 transition-colors"
                          title="Remove from vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Account address book details */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h2 className="text-base font-bold uppercase tracking-wider font-display flex items-center gap-2">
                  <MapPin className="w-4.5 h-4.5 text-brand-accent" /> Destination Book
                </h2>
              </div>
              <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-2 ${
                highContrast ? 'border-white' : 'border-gray-150 bg-brand-secondary/40'
              }`} id="dashboard-address-book">
                <p className="font-semibold">{customerName}</p>
                <p className="opacity-80">100 Premium High Street, Fashion District</p>
                <p className="opacity-80">New York, NY 10001</p>
                <p className="opacity-80">Phone: +1 (555) 019-2834</p>
                <p className="text-[9px] font-mono uppercase tracking-widest text-brand-accent pt-1.5 block">
                  DEFAULT BILLING & SHIPPING DESTINATION
                </p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
