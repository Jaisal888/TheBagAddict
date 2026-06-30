import React, { useState } from 'react';
import { ShieldAlert, BarChart3, PackagePlus, Percent, CheckSquare, RefreshCw, AlertTriangle, Trash2, Edit, Plus, X, Star } from 'lucide-react';
import { Product, Order, Coupon } from '../types';

const CURRENCY_PRESETS: Record<string, { rate: number; symbol: string; name: string }> = {
  EUR: { rate: 0.92, symbol: '€', name: 'Euro (EUR)' },
  GBP: { rate: 0.79, symbol: '£', name: 'British Pound (GBP)' },
  JPY: { rate: 158.5, symbol: '¥', name: 'Japanese Yen (JPY)' },
  CAD: { rate: 1.37, symbol: 'C$', name: 'Canadian Dollar (CAD)' },
  AUD: { rate: 1.51, symbol: 'A$', name: 'Australian Dollar (AUD)' },
  INR: { rate: 83.5, symbol: '₹', name: 'Indian Rupee (INR)' },
  AED: { rate: 3.67, symbol: 'د.إ', name: 'UAE Dirham (AED)' }
};


interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  onAddProduct: (p: any) => void;
  onUpdateProduct: (id: string, p: any) => void;
  onDeleteProduct: (id: string) => void;
  onAddCoupon: (c: Coupon) => void;
  onUpdateOrderStatus: (id: string, status: any) => void;
  highContrast: boolean;
}

export default function AdminDashboard({
  products,
  orders,
  coupons,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onAddCoupon,
  onUpdateOrderStatus,
  highContrast,
}: AdminDashboardProps) {
  const [activeAdminTab, setActiveAdminTab] = useState('analytics');
  
  // Product Form modal states
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Form Fields State
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('School Backpacks');
  const [prodPrice, setProdPrice] = useState(99);
  const [prodDiscountPrice, setProdDiscountPrice] = useState<number | undefined>(undefined);
  const [prodStock, setProdStock] = useState(20);
  const [prodSku, setProdSku] = useState('');
  const [prodDescription, setProdDescription] = useState('');
  const [prodImage, setProdImage] = useState('https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600');
  const [prodColors, setProdColors] = useState('Slate, Onyx');
  const [prodSizes, setProdSizes] = useState('Standard (18L)');
  const [prodMaterial, setProdMaterial] = useState('Premium structured polyester weave');
  const [prodDimensions, setProdDimensions] = useState('17" H x 12" W x 5.5" D');

  // Coupon Form State
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'flat'>('percentage');
  const [couponValue, setCouponValue] = useState(15);
  const [couponMinSpend, setCouponMinSpend] = useState(80);
  const [couponDescription, setCouponDescription] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Currency Converter State
  const [calcBaseValue, setCalcBaseValue] = useState<number>(345);
  const [selectedCurrency, setSelectedCurrency] = useState<string>('EUR');
  const [customRate, setCustomRate] = useState<number>(0.92);
  const [markupPercent, setMarkupPercent] = useState<number>(12); // Default 12% import tax and local VAT markup
  const [bulkMultiplier, setBulkMultiplier] = useState<number>(1.05); // bulk markup multiplier
  const [bulkSuccessMessage, setBulkSuccessMessage] = useState<string>('');
  const [currencySearchQuery, setCurrencySearchQuery] = useState<string>('');


  // Calculate stats from live Orders list
  const totalRevenue = orders.reduce((acc, o) => o.status !== 'Cancelled' ? acc + o.finalTotal : acc, 0);
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
  const processedOrdersCount = orders.filter(o => o.status === 'Processing').length;
  const shippedOrdersCount = orders.filter(o => o.status === 'Shipped').length;
  const deliveredOrdersCount = orders.filter(o => o.status === 'Delivered').length;

  const openAddModal = () => {
    setEditingProduct(null);
    setProdName('');
    setProdCategory('School Backpacks');
    setProdPrice(99);
    setProdDiscountPrice(undefined);
    setProdStock(20);
    setProdSku(`TBA-NEW-${Math.floor(100 + Math.random() * 900)}`);
    setProdDescription('');
    setProdImage('https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&q=80&w=600');
    setProdColors('Charcoal Grey, Onyx Black');
    setProdSizes('Standard (18L)');
    setProdMaterial('Ballistic structured canvas');
    setProdDimensions('17" H x 12" W x 5.5" D');
    setShowProductModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPrice(product.price);
    setProdDiscountPrice(product.discountPrice);
    setProdStock(product.stock);
    setProdSku(product.sku);
    setProdDescription(product.description);
    setProdImage(product.images[0]);
    setProdColors(product.colors.join(', '));
    setProdSizes(product.sizes.join(', '));
    setProdMaterial(product.specs['Material'] || '');
    setProdDimensions(product.specs['Dimensions'] || '');
    setShowProductModal(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const productPayload = {
      name: prodName,
      category: prodCategory,
      price: Number(prodPrice),
      discountPrice: prodDiscountPrice ? Number(prodDiscountPrice) : undefined,
      stock: Number(prodStock),
      sku: prodSku,
      description: prodDescription,
      images: [prodImage],
      colors: prodColors.split(',').map(s => s.trim()).filter(Boolean),
      sizes: prodSizes.split(',').map(s => s.trim()).filter(Boolean),
      specs: {
        'Material': prodMaterial,
        'Dimensions': prodDimensions,
        'Warranty': '2-Year Workspace Warranty'
      }
    };

    if (editingProduct) {
      onUpdateProduct(editingProduct.id, productPayload);
    } else {
      onAddProduct(productPayload);
    }
    setShowProductModal(false);
  };

  const handleCouponSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    const newCoupon: Coupon = {
      code: couponCode.toUpperCase().trim(),
      type: couponType,
      value: Number(couponValue),
      minSpend: Number(couponMinSpend),
      isActive: true,
      description: couponDescription || `${couponValue}${couponType === 'percentage' ? '%' : '$'} discount on your purchase`
    };

    onAddCoupon(newCoupon);
    setCouponSuccess(`Coupon code "${newCoupon.code}" created successfully!`);
    setCouponCode('');
    setCouponDescription('');
  };

  return (
    <div className={`py-12 transition-all ${
      highContrast ? 'bg-black text-white' : 'bg-white text-brand-primary'
    }`} id="admin-workspace-dashboard">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title Header */}
        <div className="flex flex-col md:flex-row justify-between md:items-end border-b pb-6 mb-10 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="p-1 rounded bg-rose-600 text-white text-[10px] uppercase font-bold tracking-widest flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Workspace admin
              </span>
              <span className="text-xs opacity-60">Control Center v1.0</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display uppercase">
              The Bag Addict Headquarters
            </h1>
          </div>

          {/* Sub menu controls */}
          <div className="flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wider font-display">
            {[
              { id: 'analytics', label: 'Analytics', icon: BarChart3 },
              { id: 'inventory', label: 'Inventory', icon: PackagePlus },
              { id: 'orders', label: 'Orders', icon: CheckSquare },
              { id: 'coupons', label: 'Coupons', icon: Percent },
              { id: 'currency', label: 'Currency', icon: RefreshCw }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveAdminTab(tab.id)}
                className={`px-4 py-2 rounded-none border flex items-center gap-1.5 transition-all uppercase tracking-wider ${
                  activeAdminTab === tab.id
                    ? (highContrast ? 'bg-white text-black border-white font-bold' : 'border-[#D4AF37] bg-brand-primary text-white font-bold shadow-md')
                    : 'border-gray-200 hover:border-gray-400 bg-white text-brand-primary'
                }`}
              >
                <tab.icon className="w-4 h-4 text-[#D4AF37]" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* ANALYTICS VIEW */}
        {activeAdminTab === 'analytics' && (
          <div className="space-y-10 animate-fade-in" id="admin-analytics-view">
            
            {/* Cards Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div className="p-5 rounded-2xl border relative overflow-hidden bg-white text-brand-primary">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Gross Revenue</span>
                <p className="text-2xl font-bold font-mono tracking-tight text-brand-accent">${totalRevenue}</p>
                <span className="text-[9px] text-emerald-600 font-bold block mt-2">▲ 14% vs last week</span>
                <div className="absolute right-3 top-3 opacity-10 bg-brand-accent p-2 rounded-full"><BarChart3 className="w-6 h-6 text-brand-accent" /></div>
              </div>

              <div className="p-5 rounded-2xl border relative overflow-hidden bg-white text-brand-primary">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Total Sales</span>
                <p className="text-2xl font-bold font-mono tracking-tight">{orders.length} orders</p>
                <span className="text-[9px] text-emerald-600 font-bold block mt-2">▲ 8% processing rate</span>
                <div className="absolute right-3 top-3 opacity-10 bg-brand-primary p-2 rounded-full"><CheckSquare className="w-6 h-6 text-brand-primary" /></div>
              </div>

              <div className="p-5 rounded-2xl border relative overflow-hidden bg-white text-brand-primary">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Low-Stock items</span>
                <p className="text-2xl font-bold font-mono tracking-tight text-rose-600">
                  {products.filter(p => p.stock <= 5).length} items
                </p>
                <span className="text-[9px] text-rose-600 font-bold block mt-2">⚠️ Replenish required</span>
                <div className="absolute right-3 top-3 opacity-10 bg-rose-500 p-2 rounded-full"><AlertTriangle className="w-6 h-6 text-rose-500" /></div>
              </div>

              <div className="p-5 rounded-2xl border relative overflow-hidden bg-white text-brand-primary">
                <span className="text-[10px] font-bold uppercase tracking-widest opacity-60 block mb-1">Site Visitors</span>
                <p className="text-2xl font-bold font-mono tracking-tight">2,482 users</p>
                <span className="text-[9px] text-emerald-600 font-bold block mt-2">Conversion rate: 3.4%</span>
                <div className="absolute right-3 top-3 opacity-10 bg-blue-500 p-2 rounded-full"><BarChart3 className="w-6 h-6 text-blue-500" /></div>
              </div>

            </div>

            {/* Custom interactive dashboard graphic charts using CSS columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div className="p-6 rounded-2xl border bg-white text-brand-primary">
                <h3 className="text-xs font-bold uppercase tracking-widest mb-6 border-b pb-2 flex justify-between">
                  <span>Sales Volume by Category</span>
                  <span className="opacity-50">Live feed</span>
                </h3>
                
                {/* Visual custom bar list */}
                <div className="space-y-4" id="category-sales-bars">
                  {[
                    { cat: 'Leather Backpacks', amount: 4800, percent: 85 },
                    { cat: 'Travel Backpacks', amount: 3100, percent: 55 },
                    { cat: 'Waterproof Bags', amount: 2400, percent: 42 },
                    { cat: 'School Backpacks', amount: 1500, percent: 28 },
                    { cat: 'Everyday Backpacks', amount: 850, percent: 15 }
                  ].map(stat => (
                    <div key={stat.cat} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span>{stat.cat}</span>
                        <span className="font-mono">${stat.amount}</span>
                      </div>
                      <div className="w-full bg-gray-150 h-3 rounded-full overflow-hidden relative">
                        <div
                          style={{ width: `${stat.percent}%` }}
                          className="h-full bg-gradient-to-r from-brand-accent/70 to-brand-accent transition-all duration-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl border bg-white text-brand-primary flex flex-col justify-between">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest mb-6 border-b pb-2">
                    Order Status Breakdown
                  </h3>
                  
                  {/* Visual Pie-style grid list */}
                  <div className="grid grid-cols-2 gap-4" id="order-status-breakdown">
                    <div className="p-3 bg-brand-secondary/40 rounded-xl border flex flex-col">
                      <span className="text-[10px] font-bold text-amber-600 uppercase">Pending</span>
                      <span className="text-lg font-bold font-mono mt-1">{pendingOrdersCount}</span>
                      <span className="text-[9px] opacity-60">Needs packaging</span>
                    </div>
                    <div className="p-3 bg-brand-secondary/40 rounded-xl border flex flex-col">
                      <span className="text-[10px] font-bold text-blue-600 uppercase">Processing</span>
                      <span className="text-lg font-bold font-mono mt-1">{processedOrdersCount}</span>
                      <span className="text-[9px] opacity-60">Awaiting shipment</span>
                    </div>
                    <div className="p-3 bg-brand-secondary/40 rounded-xl border flex flex-col">
                      <span className="text-[10px] font-bold text-violet-600 uppercase">Shipped</span>
                      <span className="text-lg font-bold font-mono mt-1">{shippedOrdersCount}</span>
                      <span className="text-[9px] opacity-60">In carrier transit</span>
                    </div>
                    <div className="p-3 bg-brand-secondary/40 rounded-xl border flex flex-col">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Delivered</span>
                      <span className="text-lg font-bold font-mono mt-1">{deliveredOrdersCount}</span>
                      <span className="text-[9px] opacity-60">Successfully delivered</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-900 text-xs mt-6 leading-relaxed">
                  <span className="font-bold">Provisional Summary:</span> Stock efficiency is high at 92%. A high percentage of user traffic correlates with Leather and Waterproof bag searches. Recommend reinforcing active stock count on Low-Stock items.
                </div>
              </div>

            </div>

          </div>
        )}

        {/* INVENTORY VIEW */}
        {activeAdminTab === 'inventory' && (
          <div className="space-y-6 animate-fade-in" id="admin-inventory-view">
            
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-bold uppercase tracking-widest">Active Stock Directory ({products.length} items)</h3>
              <button
                onClick={openAddModal}
                className={`flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest px-4 py-2.5 rounded-xl border transition-all ${
                  highContrast
                    ? 'bg-white text-black border-white'
                    : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
                }`}
                id="add-new-product-btn"
              >
                <Plus className="w-4.5 h-4.5" /> Add Masterpiece
              </button>
            </div>

            {/* Inventory table */}
            <div className="border rounded-2xl overflow-hidden bg-white text-brand-primary" id="inventory-directory-table">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs divide-y">
                  
                  <thead className="bg-brand-secondary/50 uppercase tracking-widest text-[9px] font-bold">
                    <tr>
                      <th className="p-4">Backpack Details</th>
                      <th className="p-4">SKU Code</th>
                      <th className="p-4">Category</th>
                      <th className="p-4 text-right">Price</th>
                      <th className="p-4 text-center">Stock Count</th>
                      <th className="p-4 text-right">Rating</th>
                      <th className="p-4 text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 font-sans">
                    {products.map(p => (
                      <tr key={p.id} className="hover:bg-brand-secondary/10 transition-colors">
                        
                        {/* Image + Name */}
                        <td className="p-4 flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-10 h-10 object-cover rounded bg-gray-50 border flex-shrink-0"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0">
                            <p className="font-bold truncate max-w-[180px]">{p.name}</p>
                            <span className="text-[10px] opacity-60">ID: {p.id}</span>
                          </div>
                        </td>

                        {/* SKU */}
                        <td className="p-4 font-mono font-medium opacity-80">{p.sku}</td>

                        {/* Category */}
                        <td className="p-4 font-medium opacity-80">{p.category}</td>

                        {/* Price */}
                        <td className="p-4 text-right font-mono font-bold">
                          {p.discountPrice ? (
                            <div>
                              <p className="text-brand-accent">${p.discountPrice}</p>
                              <span className="text-[10px] line-through opacity-45 font-light">${p.price}</span>
                            </div>
                          ) : (
                            <p>${p.price}</p>
                          )}
                        </td>

                        {/* Stock */}
                        <td className="p-4 text-center font-mono">
                          <span className={`inline-block px-2.5 py-1 rounded font-bold uppercase text-[9px] ${
                            p.stock === 0 ? 'bg-rose-100 text-rose-800' :
                            p.stock <= 5 ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-800'
                          }`}>
                            {p.stock} units {p.stock <= 5 && p.stock > 0 && '⚠️'}
                          </span>
                        </td>

                        {/* Rating */}
                        <td className="p-4 text-right font-mono font-semibold">
                          <div className="flex items-center justify-end gap-1 text-[11px]">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 flex-shrink-0" />
                            <span>{p.rating} ({p.reviewsCount})</span>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="p-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => openEditModal(p)}
                              className="p-1.5 rounded-lg border hover:bg-gray-50 transition-colors text-gray-500 hover:text-brand-primary"
                              title="Edit product parameters"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onDeleteProduct(p.id)}
                              className="p-1.5 rounded-lg border hover:bg-rose-50 transition-colors text-gray-400 hover:text-rose-600"
                              title="Delete product permanent"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>
            </div>

          </div>
        )}

        {/* ORDERS VIEW */}
        {activeAdminTab === 'orders' && (
          <div className="space-y-6 animate-fade-in" id="admin-orders-view">
            <h3 className="text-xs font-bold uppercase tracking-widest">Customer Order Logs ({orders.length} orders)</h3>
            
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="p-5 rounded-2xl border bg-white text-brand-primary flex flex-col md:flex-row justify-between gap-6">
                  
                  {/* Left: details */}
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-brand-accent">ORD #{order.id}</span>
                      <span className="text-[10px] opacity-50">• {new Date(order.createdAt).toLocaleDateString()}</span>
                      <span className="text-[10px] font-mono tracking-wider opacity-70 bg-gray-100 px-2 py-0.5 rounded uppercase">
                        {order.paymentMethod}
                      </span>
                    </div>

                    <div className="text-xs leading-relaxed space-y-1">
                      <p><span className="font-semibold opacity-70">Customer:</span> {order.customerName} ({order.email})</p>
                      <p><span className="font-semibold opacity-70">Destination:</span> {order.address}, {order.city} {order.zipCode}</p>
                      <p className="font-mono text-[10px] opacity-75">Tracking ID: {order.trackingNumber}</p>
                    </div>

                    {/* Ordered items summary */}
                    <div className="pt-2 flex flex-wrap gap-1.5">
                      {order.items.map((it, i) => (
                        <span key={i} className="text-[10px] font-semibold bg-brand-secondary px-2.5 py-1 rounded">
                          {it.productName} ({it.quantity}x - {it.selectedColor})
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex flex-col justify-between items-start md:items-end gap-3 flex-shrink-0">
                    <div className="text-right">
                      <span className="text-[10px] font-bold block uppercase opacity-50 mb-1">Final Amount</span>
                      <p className="text-base font-bold font-mono">${order.finalTotal}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <label className="text-[10px] font-bold uppercase tracking-wider opacity-60">Status Action:</label>
                      <select
                        value={order.status}
                        onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                        className="p-1.5 rounded-lg border text-xs font-semibold focus:outline-none bg-white text-brand-primary"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

        {/* COUPONS VIEW */}
        {activeAdminTab === 'coupons' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in" id="admin-coupons-view">
            
            {/* Create Coupon Form */}
            <form onSubmit={handleCouponSubmit} className="p-6 rounded-2xl border bg-white text-brand-primary space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest border-b pb-2">Generate Promo Coupon</h3>

              {couponSuccess && (
                <div className="p-2.5 rounded bg-emerald-50 text-emerald-800 text-xs font-medium">
                  {couponSuccess}
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Coupon Code</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. MONSOON25"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className={`w-full p-2.5 text-xs rounded border uppercase font-mono tracking-wider focus:outline-none ${
                    highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary'
                  }`}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Discount Type</label>
                  <select
                    value={couponType}
                    onChange={(e) => setCouponType(e.target.value as any)}
                    className="w-full p-2.5 text-xs rounded border focus:outline-none bg-white"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="flat">Flat Cash ($)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Value</label>
                  <input
                    type="number"
                    required
                    value={couponValue}
                    onChange={(e) => setCouponValue(Number(e.target.value))}
                    className="w-full p-2.5 text-xs rounded border focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Min Spend Requirement ($)</label>
                <input
                  type="number"
                  value={couponMinSpend}
                  onChange={(e) => setCouponMinSpend(Number(e.target.value))}
                  className="w-full p-2.5 text-xs rounded border focus:outline-none font-mono"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Description / Title</label>
                <input
                  type="text"
                  placeholder="e.g. 25% off on monsoon releases"
                  value={couponDescription}
                  onChange={(e) => setCouponDescription(e.target.value)}
                  className="w-full p-2.5 text-xs rounded border focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className={`w-full text-xs font-bold uppercase tracking-widest py-3 px-4 rounded-full transition-colors ${
                  highContrast
                    ? 'bg-white text-black'
                    : 'bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary'
                }`}
              >
                Create Promo Code
              </button>
            </form>

            {/* List of active Coupons */}
            <div className="md:col-span-2 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-widest border-b pb-2">Active Promo Directory</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" id="coupons-directory-grid">
                {coupons.map(cop => (
                  <div key={cop.code} className="p-4 rounded-xl border bg-white text-brand-primary flex flex-col justify-between h-36">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-mono font-extrabold text-brand-accent text-sm tracking-wider">{cop.code}</span>
                        <span className="text-[9px] font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">
                          ACTIVE
                        </span>
                      </div>
                      <p className="text-xs font-semibold leading-relaxed">{cop.description}</p>
                    </div>

                    <div className="text-[10px] opacity-60 font-mono flex justify-between items-center border-t pt-2 border-dashed">
                      <span>Min Spend: ${cop.minSpend || 0}</span>
                      <span>Type: {cop.type === 'percentage' ? `${cop.value}% Off` : `$${cop.value} Off`}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* CURRENCY CONVERTER VIEW */}
        {activeAdminTab === 'currency' && (
          <div className="space-y-10 animate-fade-in" id="admin-currency-view">
            
            {/* Header banner */}
            <div className="relative p-6 border bg-neutral-950 text-white overflow-hidden rounded-none">
              <div className="absolute inset-0 z-0 pointer-events-none bg-[radial-gradient(circle_at_70%_50%,rgba(212,175,55,0.12),transparent_60%)]"></div>
              <div className="absolute inset-0 z-0 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9IndoaXRlIiBmaWxsLW9wYWNpdHk9IjAuMDMiLz48L3N2Zz4=')] opacity-30"></div>
              
              <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.3em] font-bold text-[#D4AF37] block mb-1">Global Retail Operations</span>
                  <h2 className="text-lg font-bold font-display uppercase tracking-wider">Multi-Currency Index & Price Adjuster</h2>
                  <p className="text-xs text-gray-400 font-sans mt-1 max-w-xl">
                    Configure official exchange indexes, run simulations, estimate international retail duties, and execute bulk pricing updates to synchronize international store margins.
                  </p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-white/5 font-mono text-[10px] text-gray-300">
                  <RefreshCw className="w-3.5 h-3.5 text-[#D4AF37] animate-spin-slow" />
                  <span>PRESETS: 7 ISO CURRENCIES LOADED</span>
                </div>
              </div>
            </div>

            {/* Main Interactive Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* Left Column: Estimator & Custom Rate Setup */}
              <div className="p-6 border bg-white text-brand-primary rounded-none flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4 border-b pb-2">
                    <span className="w-1.5 h-3 bg-[#D4AF37]"></span>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                      A. Interactive Conversion Estimator
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
                    
                    {/* Base USD price input */}
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">Base Price (USD $)</label>
                      <input
                        type="number"
                        min="1"
                        value={calcBaseValue}
                        onChange={(e) => setCalcBaseValue(Math.max(1, Number(e.target.value)))}
                        className="w-full p-2.5 rounded-none border border-gray-200 focus:border-[#D4AF37] focus:outline-none font-mono"
                      />
                    </div>

                    {/* Target Currency Select */}
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">Target Currency ISO</label>
                      <select
                        value={selectedCurrency}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedCurrency(val);
                          setCustomRate(CURRENCY_PRESETS[val]?.rate || 1);
                        }}
                        className="w-full p-2.5 rounded-none border border-gray-200 focus:border-[#D4AF37] focus:outline-none bg-white font-semibold"
                      >
                        {Object.keys(CURRENCY_PRESETS).map(code => (
                          <option key={code} value={code}>
                            {CURRENCY_PRESETS[code].name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Custom conversion rate modifier */}
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">Exchange Rate (1 USD = )</label>
                      <input
                        type="number"
                        step="0.0001"
                        min="0.0001"
                        value={customRate}
                        onChange={(e) => setCustomRate(Math.max(0.0001, Number(e.target.value)))}
                        className="w-full p-2.5 rounded-none border border-gray-200 focus:border-[#D4AF37] focus:outline-none font-mono text-xs"
                      />
                      <span className="text-[9px] text-gray-400 mt-1 block">
                        Preset default rate: <strong className="font-mono">{CURRENCY_PRESETS[selectedCurrency]?.rate}</strong>
                      </span>
                    </div>

                    {/* Price duty / VAT markup markup */}
                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider block text-gray-500">Custom Margin / Duty VAT</label>
                        <span className="font-mono text-[10px] font-bold text-[#D4AF37]">{markupPercent}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="50"
                        value={markupPercent}
                        onChange={(e) => setMarkupPercent(Number(e.target.value))}
                        className="w-full h-1.5 bg-gray-150 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                      <span className="text-[9px] text-gray-400 mt-1 block">
                        Adjusts for international shipping tariffs & retail taxes
                      </span>
                    </div>

                  </div>
                </div>

                {/* Live output preview card */}
                <div className="p-5 border border-dashed border-gray-200 bg-neutral-50 rounded-none relative overflow-hidden">
                  <div className="absolute right-4 top-4 font-mono text-[9px] uppercase tracking-wider text-gray-300">
                    Live calculation
                  </div>
                  
                  <div className="space-y-3">
                    <div className="text-[10px] uppercase font-bold text-gray-400">Converted Retailing Result</div>
                    
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold tracking-tight font-mono text-neutral-950">
                        {CURRENCY_PRESETS[selectedCurrency]?.symbol} 
                        {((calcBaseValue * customRate) * (1 + markupPercent / 100)).toFixed(2)}
                      </span>
                      <span className="text-xs font-bold text-[#D4AF37] uppercase font-mono tracking-wider">
                        {selectedCurrency}
                      </span>
                    </div>

                    {/* Breakdown recipe */}
                    <div className="text-[10px] font-mono text-gray-400 space-y-1.5 border-t border-gray-200 pt-3">
                      <div className="flex justify-between">
                        <span>Base conversion (Raw):</span>
                        <span>{CURRENCY_PRESETS[selectedCurrency]?.symbol}{(calcBaseValue * customRate).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Margin markup surcharge (+{markupPercent}%):</span>
                        <span>+{CURRENCY_PRESETS[selectedCurrency]?.symbol}{(calcBaseValue * customRate * (markupPercent / 100)).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-neutral-800 font-bold border-t border-dotted border-gray-200 pt-1.5">
                        <span>Calculated Selling Price:</span>
                        <span>{CURRENCY_PRESETS[selectedCurrency]?.symbol}{((calcBaseValue * customRate) * (1 + markupPercent / 100)).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

              {/* Right Column: Global Multiplier pricing updater */}
              <div className="p-6 border bg-white text-brand-primary rounded-none flex flex-col justify-between space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4 border-b pb-2">
                    <span className="w-1.5 h-3 bg-[#D4AF37]"></span>
                    <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                      B. Global USD Base Price Adjuster (Multiplier)
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed mb-4">
                    Instantly scale the base prices of all products currently listed in your catalog. For example, applying a multiplier of <strong className="font-mono text-neutral-800">1.05</strong> increases all prices by 5% to combat shipping/import inflation.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-wider block mb-1.5 text-gray-500">Bulk Price Multiplier</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.5"
                        max="2.0"
                        value={bulkMultiplier}
                        onChange={(e) => setBulkMultiplier(Number(e.target.value))}
                        className="w-full p-2.5 rounded-none border border-gray-200 focus:border-[#D4AF37] focus:outline-none font-mono text-sm font-bold"
                      />
                    </div>
                    
                    <div className="text-[10px] text-gray-400 font-mono space-y-1">
                      <div>• multiplier &lt; 1.00 : Global Discount</div>
                      <div>• multiplier &gt; 1.00 : Margin Appreciation</div>
                      <div>• Limit range: 0.50x to 2.00x</div>
                    </div>
                  </div>
                </div>

                {/* Bulk action submit section */}
                <div className="space-y-4">
                  
                  {/* Real-time catalog preview summary */}
                  <div className="p-3 bg-neutral-50 border border-gray-200 text-[10px] font-mono text-gray-500">
                    <span className="font-bold uppercase text-neutral-800 block mb-1">Catalog Simulation Preview:</span>
                    <div>• Active Catalog Items: <span className="font-bold text-neutral-800">{products.length}</span></div>
                    <div>• Original average price: <span className="font-bold text-neutral-800">${(products.reduce((acc, p) => acc + p.price, 0) / (products.length || 1)).toFixed(2)} USD</span></div>
                    <div>• Simulated average price: <span className="font-bold text-neutral-800">${((products.reduce((acc, p) => acc + p.price, 0) / (products.length || 1)) * bulkMultiplier).toFixed(2)} USD</span></div>
                  </div>

                  {bulkSuccessMessage && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold text-center uppercase tracking-wide">
                      {bulkSuccessMessage}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (bulkMultiplier <= 0) return;
                      try {
                        setBulkSuccessMessage('Sourcing inventory... Applying modifications to live database...');
                        
                        // Execute loop updating products in memory/state
                        products.forEach((p) => {
                          const updatedPrice = Math.round(p.price * bulkMultiplier * 100) / 100;
                          const updatedDiscountPrice = p.discountPrice 
                            ? Math.round(p.discountPrice * bulkMultiplier * 100) / 100 
                            : undefined;
                          
                          onUpdateProduct(p.id, {
                            ...p,
                            price: updatedPrice,
                            discountPrice: updatedDiscountPrice
                          });
                        });

                        setBulkSuccessMessage(`Masterpiece pricing scaled! Successfully updated ${products.length} products by ${bulkMultiplier}x globally.`);
                        setTimeout(() => setBulkSuccessMessage(''), 8500);
                      } catch (err) {
                        setBulkSuccessMessage('Failed to commit price alterations.');
                      }
                    }}
                    className={`w-full py-4 text-xs font-bold uppercase tracking-widest rounded-none transition-all duration-300 ${
                      highContrast
                        ? 'bg-white text-black hover:bg-neutral-200'
                        : 'bg-[#111111] text-white hover:bg-[#D4AF37] hover:text-black shadow-2xl'
                    }`}
                  >
                    Execute Bulk Base Price Update
                  </button>
                </div>

              </div>

            </div>

            {/* Section C: Master Tabular Directory */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-3 bg-[#D4AF37]"></span>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-brand-primary">
                    C. Master Currency Directory Directory ({products.length} items)
                  </h3>
                </div>

                {/* Compact Search */}
                <input
                  type="text"
                  placeholder="Filter by backpack details or SKU..."
                  value={currencySearchQuery}
                  onChange={(e) => setCurrencySearchQuery(e.target.value)}
                  className="p-2 border border-gray-200 text-xs rounded-none focus:outline-none focus:border-[#D4AF37] w-full sm:w-64 font-sans"
                />
              </div>

              {/* Responsive Master Price Table */}
              <div className="border border-gray-200 bg-white overflow-hidden rounded-none shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs divide-y divide-gray-100 font-sans">
                    <thead className="bg-neutral-50 uppercase tracking-wider text-[9px] font-extrabold text-gray-500 border-b">
                      <tr>
                        <th className="p-4">Backpack Design & SKU</th>
                        <th className="p-4">Category</th>
                        <th className="p-4 text-right">USD Base</th>
                        <th className="p-4 text-right bg-amber-50/50 text-[#D4AF37]">Exchange Rate</th>
                        <th className="p-4 text-right bg-[#D4AF37]/5 font-bold text-neutral-900">Converted Raw ({selectedCurrency})</th>
                        <th className="p-4 text-right bg-[#D4AF37]/10 font-bold text-neutral-900">With VAT/Duty ({selectedCurrency})</th>
                        <th className="p-4 text-center">Status Index</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-sans">
                      {products
                        .filter(p => {
                          const query = currencySearchQuery.toLowerCase();
                          return p.name.toLowerCase().includes(query) || p.sku.toLowerCase().includes(query) || p.category.toLowerCase().includes(query);
                        })
                        .map(p => {
                          const convertedRaw = p.price * customRate;
                          const convertedWithMarkup = convertedRaw * (1 + markupPercent / 100);
                          const symbol = CURRENCY_PRESETS[selectedCurrency]?.symbol || '$';

                          return (
                            <tr key={p.id} className="hover:bg-neutral-50 transition-colors">
                              <td className="p-4 flex items-center gap-3">
                                <img
                                  src={p.images[0]}
                                  alt={p.name}
                                  className="w-10 h-10 object-cover rounded-none border border-gray-200 flex-shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="min-w-0">
                                  <div className="font-bold text-neutral-800 text-xs truncate max-w-[200px]">{p.name}</div>
                                  <div className="text-[9px] font-mono text-gray-400 uppercase tracking-widest">{p.sku}</div>
                                </div>
                              </td>

                              <td className="p-4 text-gray-500 uppercase tracking-wider text-[10px]">{p.category}</td>
                              
                              <td className="p-4 text-right font-mono font-semibold text-neutral-800">
                                ${p.price.toFixed(2)}
                              </td>

                              <td className="p-4 text-right font-mono text-gray-500 bg-amber-50/20">
                                {customRate.toFixed(4)}
                              </td>

                              <td className="p-4 text-right font-mono font-bold text-neutral-900 bg-[#D4AF37]/5">
                                {symbol}{convertedRaw.toFixed(2)}
                              </td>

                              <td className="p-4 text-right font-mono font-extrabold text-[#D4AF37] bg-[#D4AF37]/10">
                                {symbol}{convertedWithMarkup.toFixed(2)}
                              </td>

                              <td className="p-4 text-center">
                                <span className="inline-flex items-center justify-center px-2 py-0.5 text-[8px] font-mono font-bold tracking-widest bg-emerald-100 text-emerald-800">
                                  CONVERTED
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* COMPACT PRODUCT FORMS SLIDE-UP MODAL (Add & Edit) */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto" id="admin-product-editor-modal">
          <div onClick={() => setShowProductModal(false)} className="fixed inset-0 bg-black/60 backdrop-blur-[2px]" />
          
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-white text-brand-primary rounded-2xl p-6 sm:p-8 shadow-2xl overflow-hidden z-10">
              
              <button
                onClick={() => setShowProductModal(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-base font-bold font-display uppercase tracking-wider border-b pb-3 mb-5">
                {editingProduct ? 'Modify Backpack Specifications' : 'Draft New Carrypiece'}
              </h2>

              <form onSubmit={handleProductSubmit} className="space-y-4 text-xs font-sans">
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Product Name</label>
                    <input
                      type="text"
                      required
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      placeholder="e.g. Sovereign Leather Pack"
                      className="w-full p-2.5 rounded border focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Category Classification</label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="w-full p-2.5 rounded border focus:outline-none bg-white"
                    >
                      <option value="School Backpacks">School Backpacks</option>
                      <option value="Travel Backpacks">Travel Backpacks</option>
                      <option value="Laptop Bags">Laptop Bags</option>
                      <option value="College Bags">College Bags</option>
                      <option value="Office Backpacks">Office Backpacks</option>
                      <option value="Leather Backpacks">Leather Backpacks</option>
                      <option value="Casual Backpacks">Casual Backpacks</option>
                      <option value="Waterproof Bags">Waterproof Bags</option>
                      <option value="Hiking Backpacks">Hiking Backpacks</option>
                      <option value="Everyday Backpacks">Everyday Backpacks</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Price ($)</label>
                    <input
                      type="number"
                      required
                      value={prodPrice}
                      onChange={(e) => setProdPrice(Number(e.target.value))}
                      className="w-full p-2.5 rounded border focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Discount Price ($)</label>
                    <input
                      type="number"
                      value={prodDiscountPrice || ''}
                      onChange={(e) => setProdDiscountPrice(e.target.value ? Number(e.target.value) : undefined)}
                      placeholder="Optional"
                      className="w-full p-2.5 rounded border focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Active Stock Count</label>
                    <input
                      type="number"
                      required
                      value={prodStock}
                      onChange={(e) => setProdStock(Number(e.target.value))}
                      className="w-full p-2.5 rounded border focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">SKU Unique Code</label>
                    <input
                      type="text"
                      required
                      value={prodSku}
                      onChange={(e) => setProdSku(e.target.value)}
                      className="w-full p-2.5 rounded border focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Main Image URL</label>
                    <input
                      type="text"
                      required
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      className="w-full p-2.5 rounded border focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Brief Description</label>
                  <textarea
                    required
                    value={prodDescription}
                    onChange={(e) => setProdDescription(e.target.value)}
                    rows={2.5}
                    placeholder="Describe aesthetics, weight limits, straps..."
                    className="w-full p-2.5 rounded border focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 border-t pt-3 border-dashed">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Available Swatch Colors (separated by comma)</label>
                    <input
                      type="text"
                      value={prodColors}
                      onChange={(e) => setProdColors(e.target.value)}
                      placeholder="Cognac Brown, Obsidian Black"
                      className="w-full p-2.5 rounded border focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Available Swatch Sizes (separated by comma)</label>
                    <input
                      type="text"
                      value={prodSizes}
                      onChange={(e) => setProdSizes(e.target.value)}
                      placeholder="Standard (18L), Grande (24L)"
                      className="w-full p-2.5 rounded border focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Material Composition</label>
                    <input
                      type="text"
                      value={prodMaterial}
                      onChange={(e) => setProdMaterial(e.target.value)}
                      placeholder="Full-grain cowhide leather"
                      className="w-full p-2.5 rounded border focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-wider block mb-1">Physical Dimensions</label>
                    <input
                      type="text"
                      value={prodDimensions}
                      onChange={(e) => setProdDimensions(e.target.value)}
                      placeholder='18.5" H x 12" W x 6" D'
                      className="w-full p-2.5 rounded border focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full font-display text-xs uppercase tracking-widest font-bold py-3.5 px-4 rounded-full bg-brand-primary text-white hover:bg-brand-accent hover:text-brand-primary transition-colors mt-2"
                >
                  {editingProduct ? 'Commit Technical Changes' : 'Publish Product to Catalog'}
                </button>

              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
