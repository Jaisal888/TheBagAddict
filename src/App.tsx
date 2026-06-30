import React, { useState, useEffect } from 'react';
import { Sparkles, ShoppingBag, Eye, Heart, ArrowRight, ShieldCheck, Accessibility, HelpCircle } from 'lucide-react';
import { Product, Order, Coupon, BlogPost, CartItem, FRONTEND_CURRENCIES } from './types';

// Importing sub-components
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import FeaturedCategories from './components/FeaturedCategories';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutView from './components/CheckoutView';
import CustomerDashboard from './components/CustomerDashboard';
import AdminDashboard from './components/AdminDashboard';
import BlogSection from './components/BlogSection';
import AiAssistantChat from './components/AiAssistantChat';

export default function App() {
  // Main Navigation state
  const [activePage, setActivePage] = useState<'home' | 'shop' | 'blog' | 'dashboard' | 'admin'>('home');
  const [isCheckoutPage, setIsCheckoutPage] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // In-Memory Database States loaded from Server
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);

  // User & Accessibility States
  const [currentUser, setCurrentUser] = useState<{ name: string; role: 'user' | 'admin' } | null>({
    name: 'Jaisal Ashplani',
    role: 'user' // default to customer so that Admin role requires authentication
  });
  const [highContrast, setHighContrast] = useState(false);

  // Currency Selector state & Formatting helper
  const [selectedCurrency, setSelectedCurrency] = useState<string>(() => {
    return localStorage.getItem('tba-selected-currency') || 'INR';
  });

  const handleSetSelectedCurrency = (currency: string) => {
    setSelectedCurrency(currency);
    localStorage.setItem('tba-selected-currency', currency);
  };

  const formatPrice = (priceInINR: number): string => {
    const preset = FRONTEND_CURRENCIES[selectedCurrency] || FRONTEND_CURRENCIES.INR;
    const converted = priceInINR * preset.rate;
    
    // Formatting options based on currency
    if (selectedCurrency === 'INR') {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
      }).format(converted);
    } else {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: selectedCurrency,
        maximumFractionDigits: 0
      }).format(converted);
    }
  };
  
  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Catalog Filtering/Sorting states
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 30000]);
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc' | 'rating' | 'newest'>('default');

  // Checkout calculation summary values
  const [checkoutCosts, setCheckoutCosts] = useState({
    subtotal: 0,
    discountAmount: 0,
    shippingFee: 0,
    couponCode: ''
  });

  // Fetch initial data from backend API
  const fetchData = async () => {
    try {
      const [pRes, oRes, cRes, bRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/orders'),
        fetch('/api/coupons'),
        fetch('/api/blogs')
      ]);

      if (pRes.ok) setProducts(await pRes.json());
      if (oRes.ok) setOrders(await oRes.json());
      if (cRes.ok) setCoupons(await cRes.json());
      if (bRes.ok) setBlogs(await bRes.json());
    } catch (err) {
      console.error('Failed to load DB state:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync Cart and Wishlist with localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('tba-cart');
    const savedWish = localStorage.getItem('tba-wishlist');
    if (savedCart) setCartItems(JSON.parse(savedCart));
    if (savedWish) setWishlist(JSON.parse(savedWish));
  }, []);

  const saveCartToStorage = (items: CartItem[]) => {
    setCartItems(items);
    localStorage.setItem('tba-cart', JSON.stringify(items));
  };

  const saveWishToStorage = (items: Product[]) => {
    setWishlist(items);
    localStorage.setItem('tba-wishlist', JSON.stringify(items));
  };

  // --------------------------------------------------------
  // CART ACTIONS
  // --------------------------------------------------------
  const handleAddToCart = (product: Product, color: string, size: string, qty: number = 1) => {
    const existingIndex = cartItems.findIndex(
      item => item.product.id === product.id && 
              item.selectedColor === color && 
              item.selectedSize === size
    );

    let updatedCart = [...cartItems];
    if (existingIndex !== -1) {
      updatedCart[existingIndex].quantity += qty;
    } else {
      updatedCart.push({
        product,
        quantity: qty,
        selectedColor: color,
        selectedSize: size
      });
    }

    saveCartToStorage(updatedCart);
    setIsCartOpen(true);
  };

  const handleUpdateCartQty = (index: number, newQty: number) => {
    let updatedCart = [...cartItems];
    if (newQty <= 0) {
      updatedCart.splice(index, 1);
    } else {
      // Ensure quantity doesn't exceed available stock
      const stockLimit = updatedCart[index].product.stock;
      updatedCart[index].quantity = Math.min(stockLimit, newQty);
    }
    saveCartToStorage(updatedCart);
  };

  const handleRemoveCartItem = (index: number) => {
    let updatedCart = [...cartItems];
    updatedCart.splice(index, 1);
    saveCartToStorage(updatedCart);
  };

  const handleToggleWishlist = (product: Product) => {
    const exists = wishlist.some(item => item.id === product.id);
    let updatedWishlist = [...wishlist];
    if (exists) {
      updatedWishlist = updatedWishlist.filter(item => item.id !== product.id);
    } else {
      updatedWishlist.push(product);
    }
    saveWishToStorage(updatedWishlist);
  };

  const handleMoveWishlistToCart = (product: Product) => {
    // Add default color and size
    handleAddToCart(product, product.colors[0] || 'Default', product.sizes[0] || 'Standard', 1);
    // Remove from wishlist
    saveWishToStorage(wishlist.filter(item => item.id !== product.id));
  };

  // --------------------------------------------------------
  // CHECKOUT FLOW
  // --------------------------------------------------------
  const handleCheckoutInitiate = (discountAmount: number, shippingFee: number, couponCode: string) => {
    const subtotal = cartItems.reduce((acc, item) => {
      const price = item.product.discountPrice || item.product.price;
      return acc + price * item.quantity;
    }, 0);

    setCheckoutCosts({
      subtotal,
      discountAmount,
      shippingFee,
      couponCode
    });

    setIsCartOpen(false);
    setIsCheckoutPage(true);
  };

  const handleOrderSuccess = (newlyPlacedOrder: Order) => {
    // Clear cart
    saveCartToStorage([]);
    // Update local orders list state
    setOrders(prev => [newlyPlacedOrder, ...prev]);
    // Refresh products state from server to get updated stock balances
    fetchData();
    // Redirect to customer tracking dashboard view
    setIsCheckoutPage(false);
    setActivePage('dashboard');
  };

  // --------------------------------------------------------
  // ADMIN HANDLERS (Proxy through express endpoints)
  // --------------------------------------------------------
  const handleAdminAddProduct = async (productPayload: any) => {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productPayload)
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminUpdateProduct = async (id: string, productPayload: any) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productPayload)
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminDeleteProduct = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminAddCoupon = async (couponPayload: Coupon) => {
    try {
      const res = await fetch('/api/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(couponPayload)
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminUpdateOrderStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // --------------------------------------------------------
  // CATALOG FILTER LOGIC
  // --------------------------------------------------------
  const getFilteredProducts = () => {
    return products
      .filter(p => {
        // Search query
        const matchQuery = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           p.sku.toLowerCase().includes(searchQuery.toLowerCase());
        
        // Category tabs
        const matchCategory = activeCategory === 'All' || p.category === activeCategory;
        
        // Price limits
        const displayPrice = p.discountPrice || p.price;
        const matchPrice = displayPrice >= priceRange[0] && displayPrice <= priceRange[1];

        return matchQuery && matchCategory && matchPrice;
      })
      .sort((a, b) => {
        const aPrice = a.discountPrice || a.price;
        const bPrice = b.discountPrice || b.price;

        if (sortBy === 'price-asc') return aPrice - bPrice;
        if (sortBy === 'price-desc') return bPrice - aPrice;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (sortBy === 'newest') return a.isNew ? -1 : 1;
        return 0; // Default
      });
  };

  const filteredCatalogItems = getFilteredProducts();

  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors duration-300 ${
      highContrast ? 'bg-black text-white selection:bg-white selection:text-black' : 'bg-[#FAFAFA] text-brand-primary selection:bg-brand-accent selection:text-brand-primary'
    }`}>
      
      {/* Global Navbar */}
      <Navbar
        activeTab={isCheckoutPage ? 'shop' : activePage}
        setActiveTab={(page) => {
          setIsCheckoutPage(false);
          setActivePage(page as any);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={cartItems.reduce((acc, item) => acc + item.quantity, 0)}
        wishlistCount={wishlist.length}
        openCart={() => setIsCartOpen(true)}
        openWishlist={() => {
          setActivePage('dashboard');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        products={products}
        onSelectProduct={(p) => setSelectedProduct(p)}
        currentUser={currentUser}
        setCurrentUser={(user) => {
          setCurrentUser(user);
        }}
        highContrast={highContrast}
        setHighContrast={(v) => setHighContrast(v)}
        selectedCurrency={selectedCurrency}
        setSelectedCurrency={handleSetSelectedCurrency}
        formatPrice={formatPrice}
      />

      {/* Primary Routing Container */}
      <main className="flex-grow">
        {isCheckoutPage ? (
          <CheckoutView
            cartItems={cartItems}
            subtotal={checkoutCosts.subtotal}
            discountAmount={checkoutCosts.discountAmount}
            shippingFee={checkoutCosts.shippingFee}
            couponCode={checkoutCosts.couponCode}
            onBack={() => setIsCheckoutPage(false)}
            onOrderSuccess={handleOrderSuccess}
            highContrast={highContrast}
            formatPrice={formatPrice}
          />
        ) : (
          <>
            {/* VIEW: HOME */}
            {activePage === 'home' && (
              <div className="space-y-16 animate-fade-in">
                {/* Full-Screen Hero Slider Carousel */}
                <HeroBanner 
                  onShopNow={() => setActivePage('shop')} 
                  highContrast={highContrast}
                />

                {/* Categories Bento grid lookbook */}
                <FeaturedCategories
                  onSelectCategory={(cat) => {
                    setActiveCategory(cat);
                    setActivePage('shop');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  highContrast={highContrast}
                />

                {/* Trending products showcase row */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 border-b pb-4">
                    <div>
                      <span className={`text-xs font-semibold tracking-[0.2em] uppercase block mb-1 ${
                        highContrast ? 'text-white' : 'text-brand-accent'
                      }`}>
                        Trending releases
                      </span>
                      <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight font-display uppercase">
                        Most Wanted Carrypieces
                      </h2>
                    </div>
                    <button
                      onClick={() => {
                        setActiveCategory('All');
                        setActivePage('shop');
                      }}
                      className="text-xs uppercase tracking-widest font-bold flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity mt-4 sm:mt-0"
                    >
                      Browse full catalog <ArrowRight className="w-4 h-4 text-brand-accent" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="trending-releases-grid">
                    {products.slice(0, 4).map(p => (
                      <ProductCard
                        key={p.id}
                        product={p}
                        onSelect={(product) => setSelectedProduct(product)}
                        onToggleWishlist={handleToggleWishlist}
                        isWishlisted={wishlist.some(item => item.id === p.id)}
                        onAddToCart={(prod, col, sz) => handleAddToCart(prod, col, sz, 1)}
                        highContrast={highContrast}
                        formatPrice={formatPrice}
                      />
                    ))}
                  </div>
                </section>

                {/* Custom interactive lookbook section detailing ballistic nylon or leather */}
                <section className={`py-16 ${highContrast ? 'bg-neutral-950 border-y border-white' : 'bg-[#111] text-white'}`} id="home-interactive-lookbook">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                    <div className="space-y-6">
                      <span className="text-[10px] font-mono tracking-widest font-bold text-brand-accent uppercase block">
                        Our Architectural Materials
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display uppercase leading-tight">
                        Built for transit. Engineered for luxury.
                      </h2>
                      <p className="text-sm leading-relaxed opacity-75 font-sans font-light">
                        Every backpack we release starts as a technical schematic. We pair double-stitched 1680D ballistic nylon with full-grain Italian saffiano leather to deliver a structural silhouette that distributes heavy loads safely while maintaining crisp executive outlines.
                      </p>
                      
                      <div className="grid grid-cols-2 gap-4 text-left">
                        <div className="border-l-2 border-brand-accent pl-4">
                          <span className="text-lg font-bold font-mono tracking-tight block">1680D</span>
                          <span className="text-[10px] uppercase opacity-60">Ballistic Waterproof Weave</span>
                        </div>
                        <div className="border-l-2 border-brand-accent pl-4">
                          <span className="text-lg font-bold font-mono tracking-tight block">100%</span>
                          <span className="text-[10px] uppercase opacity-60">Full-Grain Cowhide Leather</span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setActiveCategory('All');
                          setActivePage('shop');
                        }}
                        className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest px-6 py-3.5 rounded-full transition-transform hover:scale-[1.01] ${
                          highContrast ? 'bg-white text-black' : 'bg-brand-accent text-brand-primary hover:bg-brand-accent-dark'
                        }`}
                      >
                        Discover our Craft <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="relative aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl border border-[#444]">
                      <img 
                        src="/src/assets/images/urban_tech_backpack_1782796428762.jpg" 
                        alt="Technical backpack breakdown" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                </section>

              </div>
            )}

            {/* VIEW: CATALOG (SHOP) */}
            {activePage === 'shop' && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in" id="catalog-explorer">
                
                {/* Search & Header */}
                <div className="border-b pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold font-display uppercase tracking-tight">The Master Catalog</h1>
                    <p className="text-xs opacity-65">Showing {filteredCatalogItems.length} meticulously engineered backpacks</p>
                  </div>

                  {/* Quick Category Swiper */}
                  <div className="flex flex-wrap gap-1.5 font-display text-[10px] font-bold uppercase tracking-wider">
                    {['All', 'Leather Backpacks', 'Waterproof Bags', 'Hiking Backpacks', 'School Backpacks', 'Everyday Backpacks', 'Travel Backpacks'].map(cat => (
                      <button
                        key={cat}
                        onClick={() => setActiveCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg border transition-all ${
                          activeCategory === cat
                            ? (highContrast ? 'bg-white text-black border-white' : 'border-brand-primary bg-brand-primary text-white')
                            : 'border-gray-200 hover:border-gray-400 bg-white text-brand-primary'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col lg:flex-row gap-8">
                  
                  {/* Left Filters column */}
                  <div className="w-full lg:w-60 flex-shrink-0 space-y-6" id="catalog-filters-panel">
                    
                    {/* Sort Selector */}
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest block mb-2.5 opacity-70">Sort Catalog</span>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as any)}
                        className={`w-full p-2.5 text-xs rounded-xl border font-semibold bg-white focus:outline-none ${
                          highContrast ? 'border-white text-black' : 'border-gray-200 text-brand-primary'
                        }`}
                      >
                        <option value="default">Release Default</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                        <option value="rating">Top Customer Rated</option>
                        <option value="newest">Newly Unleashed</option>
                      </select>
                    </div>

                    {/* Price range filter */}
                    <div className="border-t pt-4 border-dashed border-gray-150">
                      <span className="text-[10px] font-bold uppercase tracking-widest block mb-3 opacity-70">Budget Filter</span>
                      <div className="space-y-4">
                        <div className="flex justify-between text-xs font-mono font-bold">
                          <span>{formatPrice(priceRange[0])}</span>
                          <span>{formatPrice(priceRange[1])}</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="30000"
                          step="500"
                          value={priceRange[1]}
                          onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                          className="w-full accent-brand-accent h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                        <span className="text-[9px] opacity-60 block leading-normal">
                          Move slider to adjust maximum budget coordinates.
                        </span>
                      </div>
                    </div>

                    {/* Available Coupons list sidebar widget */}
                    <div className="border-t pt-4 border-dashed border-gray-150 p-4 rounded-2xl bg-neutral-900/5 dark:bg-white/5">
                      <span className="text-[10px] font-bold uppercase tracking-widest block mb-2 opacity-70">Active Promo Codes</span>
                      <div className="space-y-2">
                        {coupons.map(cop => (
                          <div key={cop.code} className="text-xs leading-normal border border-dashed border-gray-200 p-2 rounded-lg bg-white text-brand-primary">
                            <span className="font-mono font-bold text-brand-accent block text-[10px]">{cop.code}</span>
                            <p className="text-[9px] opacity-75">{cop.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>

                  {/* Right Products grid */}
                  <div className="flex-grow">
                    {filteredCatalogItems.length === 0 ? (
                      <div className="p-16 border rounded-3xl text-center max-w-lg mx-auto" id="no-products-found">
                        <ShoppingBag className="w-10 h-10 text-gray-300 mx-auto mb-4 animate-bounce" />
                        <h3 className="text-sm font-bold uppercase tracking-wider font-display mb-1">No Carrypieces Match</h3>
                        <p className="text-xs opacity-60 leading-relaxed">
                          We couldn't find any backpacks matching your exact category, search terms, or budget coordinates. Try resetting your active query or price slider.
                        </p>
                        <button
                          onClick={() => {
                            setActiveCategory('All');
                            setSearchQuery('');
                            setPriceRange([0, 400]);
                          }}
                          className="mt-6 text-xs font-bold uppercase tracking-widest px-6 py-2.5 bg-brand-primary text-white rounded-full hover:bg-brand-accent hover:text-brand-primary transition-colors"
                        >
                          Reset Filters
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" id="catalog-products-grid">
                        {filteredCatalogItems.map(p => (
                          <ProductCard
                            key={p.id}
                            product={p}
                            onSelect={(product) => setSelectedProduct(product)}
                            onToggleWishlist={handleToggleWishlist}
                            isWishlisted={wishlist.some(item => item.id === p.id)}
                            onAddToCart={(prod, col, sz) => handleAddToCart(prod, col, sz, 1)}
                            highContrast={highContrast}
                            formatPrice={formatPrice}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                </div>

              </div>
            )}

            {/* VIEW: BLOG */}
            {activePage === 'blog' && (
              <BlogSection 
                blogs={blogs} 
                onSelectCategory={(cat) => {
                  setActiveCategory(cat);
                  setActivePage('shop');
                }}
                highContrast={highContrast}
              />
            )}

            {/* VIEW: CUSTOMER DASHBOARD */}
            {activePage === 'dashboard' && (
              <CustomerDashboard
                orders={orders}
                wishlist={wishlist}
                onRemoveWishlist={handleToggleWishlist}
                onMoveToCart={handleMoveWishlistToCart}
                currentUser={currentUser}
                highContrast={highContrast}
                formatPrice={formatPrice}
              />
            )}

            {/* VIEW: HEADQUARTERS ADMIN WORKSPACE */}
            {activePage === 'admin' && (
              currentUser?.role === 'admin' ? (
                <AdminDashboard
                  products={products}
                  orders={orders}
                  coupons={coupons}
                  onAddProduct={handleAdminAddProduct}
                  onUpdateProduct={handleAdminUpdateProduct}
                  onDeleteProduct={handleAdminDeleteProduct}
                  onAddCoupon={handleAdminAddCoupon}
                  onUpdateOrderStatus={handleAdminUpdateOrderStatus}
                  highContrast={highContrast}
                />
              ) : (
                <div className="max-w-md mx-auto my-16 p-8 border text-center font-sans space-y-6 bg-white shadow-xl rounded-none">
                  <div className="w-12 h-12 rounded-none border border-red-200 text-red-600 bg-red-50 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-6 h-6 text-red-500" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-widest text-brand-primary">Access Forbidden</h2>
                    <p className="text-xs text-gray-500 mt-2 leading-relaxed">
                      You must be authenticated as an authorized administrator to access the headquarters workspace. Please click the Profile/User icon in the Navigation Bar to login.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setActivePage('home');
                    }}
                    className="w-full py-3 text-xs font-bold uppercase tracking-widest bg-[#111111] text-white hover:bg-[#D4AF37] hover:text-black transition-colors rounded-none"
                  >
                    Return to Boutique Shop
                  </button>
                </div>
              )
            )}
          </>
        )}
      </main>

      {/* Global Footer */}
      <footer className={`py-12 border-t font-sans transition-all ${
        highContrast ? 'bg-black border-white text-white' : 'bg-brand-secondary/40 border-gray-100 text-brand-primary'
      }`} id="global-boutique-footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          <div className="space-y-4">
            <span className="font-display font-extrabold tracking-widest text-base">THE BAG ADDICT</span>
            <p className="text-xs leading-relaxed opacity-70 font-light">
              Architectural carrypieces, waterproof shields, and full-grain travel gear curated for high-performing commutes, students, and digital nomads nationwide.
            </p>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest block mb-4 opacity-80">Catalog Navigation</span>
            <ul className="space-y-2 text-xs">
              {['Leather Backpacks', 'Waterproof Bags', 'Hiking Backpacks', 'School Backpacks', 'Everyday Backpacks'].map(cat => (
                <li key={cat}>
                  <button
                    onClick={() => {
                      setActiveCategory(cat);
                      setActivePage('shop');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="opacity-70 hover:opacity-100 hover:text-brand-accent transition-colors"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest block mb-4 opacity-80">Chronicle Press</span>
            <ul className="space-y-2 text-xs">
              <li>
                <button onClick={() => { setActivePage('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="opacity-70 hover:opacity-100 hover:text-brand-accent transition-colors text-left">
                  Selecting Your Daily Commuter Guide
                </button>
              </li>
              <li>
                <button onClick={() => { setActivePage('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="opacity-70 hover:opacity-100 hover:text-brand-accent transition-colors text-left">
                  How to Care for Vegetable-Tanned Leather
                </button>
              </li>
              <li>
                <button onClick={() => { setActivePage('blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} className="opacity-70 hover:opacity-100 hover:text-brand-accent transition-colors text-left">
                  TSA Guidelines & Luggage Suitcase Hacks
                </button>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest block mb-4 opacity-80">Secured Protocols</span>
            <p className="text-xs opacity-70 leading-relaxed mb-3 font-light">
              All transactions are encrypted with 256-bit SSL protocols. Shipping processed within 24 hours of authorization.
            </p>
            <div className="flex gap-2 text-[9px] font-mono font-bold tracking-wider text-brand-accent uppercase">
              <span>STRIPE</span>
              <span>•</span>
              <span>PAYPAL</span>
              <span>•</span>
              <span>RAZORPAY</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-dashed border-gray-200 text-center text-[11px] opacity-50 font-light">
          &copy; {new Date().getFullYear()} The Bag Addict Luxury Boutique. Developed for high-conversions. All rights reserved.
        </div>
      </footer>

      {/* Reusable Core Modal: Product Details with Magnification Lens & Review Form */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlist.some(item => item.id === selectedProduct.id)}
          relatedProducts={products.filter(p => p.category === selectedProduct.category && p.id !== selectedProduct.id)}
          onSelectProduct={(p) => setSelectedProduct(p)}
          onBuyNow={(prod, col, sz, qty) => {
            // Add to cart
            handleAddToCart(prod, col, sz, qty);
            // Launch checkout
            handleCheckoutInitiate(0, 0, '');
            setSelectedProduct(null);
          }}
          highContrast={highContrast}
          formatPrice={formatPrice}
        />
      )}

      {/* Slide-out Drawer: Shopping Cart with automatic coupon triggers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleCheckoutInitiate}
        coupons={coupons}
        highContrast={highContrast}
        selectedCurrency={selectedCurrency}
        formatPrice={formatPrice}
      />

      {/* Floating Shopping Assistant AI Chat Bot (Gemini Flash Model) */}
      <AiAssistantChat highContrast={highContrast} />

    </div>
  );
}
