import React, { useState, useEffect, useRef } from 'react';
import { Search, Heart, ShoppingBag, User, ShieldCheck, Accessibility, Sparkles, X, Globe } from 'lucide-react';
import { Product, FRONTEND_CURRENCIES } from '../types';
import AdminLoginModal from './AdminLoginModal';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cartCount: number;
  wishlistCount: number;
  openCart: () => void;
  openWishlist: () => void;
  products: Product[];
  onSelectProduct: (p: Product) => void;
  currentUser: { name: string; role: 'user' | 'admin' } | null;
  setCurrentUser: (user: { name: string; role: 'user' | 'admin' } | null) => void;
  highContrast: boolean;
  setHighContrast: (v: boolean) => void;
  selectedCurrency: string;
  setSelectedCurrency: (c: string) => void;
  formatPrice: (p: number) => string;
}

export default function Navbar({
  activeTab,
  setActiveTab,
  cartCount,
  wishlistCount,
  openCart,
  openWishlist,
  products,
  onSelectProduct,
  currentUser,
  setCurrentUser,
  highContrast,
  setHighContrast,
  selectedCurrency,
  setSelectedCurrency,
  formatPrice,
}: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSearchOverlay, setShowSearchOverlay] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  // Close suggestions on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchOverlay(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Update suggestions based on search query
  useEffect(() => {
    if (searchQuery.trim().length > 1) {
      const filtered = products.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSuggestions(filtered.slice(0, 5));
      setShowSearchOverlay(true);
    } else {
      setSuggestions([]);
      setShowSearchOverlay(false);
    }
  }, [searchQuery, products]);

  const handleSuggestionClick = (product: Product) => {
    onSelectProduct(product);
    setSearchQuery('');
    setShowSearchOverlay(false);
  };

  const handleLoginSuccess = () => {
    setCurrentUser({ name: 'Admin Sovereign', role: 'admin' });
    setActiveTab('admin');
  };

  const handleUserButtonClick = () => {
    if (!currentUser) {
      setCurrentUser({ name: 'Jaisal Ashplani', role: 'user' });
      setActiveTab('dashboard');
    } else {
      setActiveTab(currentUser.role === 'admin' ? 'admin' : 'dashboard');
    }
  };

  return (
    <nav className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
      highContrast 
        ? 'bg-black text-white border-white' 
        : 'bg-white/90 backdrop-blur-md text-brand-primary border-gray-100'
    }`} id="main-navigation-bar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            onClick={() => setActiveTab('home')} 
            className="flex-shrink-0 flex items-center gap-2 cursor-pointer group"
            id="nav-brand-logo"
          >
            <div className={`p-1.5 rounded-lg transition-transform group-hover:scale-105 ${
              highContrast ? 'bg-white text-black' : 'bg-brand-primary text-brand-accent'
            }`}>
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div className="flex flex-col">
              <span className={`font-display text-lg sm:text-xl font-bold tracking-widest uppercase transition-colors ${
                highContrast ? 'text-white' : 'text-brand-primary'
              }`}>
                The Bag <span className={highContrast ? 'text-white underline' : 'text-brand-accent'}>Addict</span>
              </span>
              <span className="text-[9px] tracking-[0.3em] uppercase opacity-60 font-medium">Luxury Carrywear</span>
            </div>
          </div>

          {/* Core Navigation Links */}
          <div className="hidden md:flex space-x-4 lg:space-x-8 xl:space-x-10 font-display text-[13px] font-medium uppercase tracking-widest text-[#111111]">
            <button
              onClick={() => setActiveTab('shop')}
              className={`pb-1 transition-all ${
                activeTab === 'shop'
                  ? (highContrast ? 'underline underline-offset-8 decoration-white text-white font-bold' : 'underline underline-offset-8 decoration-brand-accent text-brand-accent font-bold')
                  : 'hover:text-brand-accent opacity-85 transition-colors'
              }`}
              id="link-shop"
            >
              Shop
            </button>
            <button
              onClick={() => setActiveTab('blog')}
              className={`pb-1 transition-all ${
                activeTab === 'blog'
                  ? (highContrast ? 'underline underline-offset-8 decoration-white text-white font-bold' : 'underline underline-offset-8 decoration-brand-accent text-brand-accent font-bold')
                  : 'hover:text-brand-accent opacity-85 transition-colors'
              }`}
              id="link-blogs"
            >
              Editorial
            </button>
            <button
              onClick={() => setActiveTab('about')}
              className={`pb-1 transition-all ${
                activeTab === 'about'
                  ? (highContrast ? 'underline underline-offset-8 decoration-white text-white font-bold' : 'underline underline-offset-8 decoration-brand-accent text-brand-accent font-bold')
                  : 'hover:text-brand-accent opacity-85 transition-colors'
              }`}
              id="link-about"
            >
              About
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`pb-1 transition-all ${
                activeTab === 'contact'
                  ? (highContrast ? 'underline underline-offset-8 decoration-white text-white font-bold' : 'underline underline-offset-8 decoration-brand-accent text-brand-accent font-bold')
                  : 'hover:text-brand-accent opacity-85 transition-colors'
              }`}
              id="link-contact"
            >
              Contact
            </button>
            
            {currentUser?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`pb-1 border-b-2 transition-all text-xs flex items-center gap-1 font-semibold ${
                  activeTab === 'admin'
                    ? (highContrast ? 'border-white' : 'border-rose-500 text-rose-500')
                    : 'text-rose-600 border-transparent hover:opacity-80'
                }`}
                id="link-admin"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Workspace Admin
              </button>
            )}
          </div>

          {/* Interactive Actions Header */}
          <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
            
            {/* Search Box - Hidden on mobile/tablets to avoid layout squishing */}
            <div ref={searchRef} className="relative hidden lg:block w-48 xl:w-64" id="nav-search-container">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className={`w-4 h-4 ${highContrast ? 'text-white' : 'text-gray-400'}`} />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search premium bags..."
                className={`w-full pl-9 pr-4 py-1.5 text-xs rounded-full border focus:outline-none transition-all ${
                  highContrast
                    ? 'bg-black text-white border-white focus:ring-1 focus:ring-white'
                    : 'bg-brand-secondary border-gray-200 text-brand-primary focus:border-brand-accent focus:bg-white focus:ring-1 focus:ring-brand-accent'
                }`}
                id="search-input-box"
              />
              
              {/* Auto suggestions dropdown */}
              {showSearchOverlay && suggestions.length > 0 && (
                <div className={`absolute right-0 mt-2 w-72 sm:w-80 rounded-lg shadow-xl border overflow-hidden z-50 ${
                  highContrast ? 'bg-black text-white border-white' : 'bg-white text-brand-primary border-gray-100'
                }`}>
                  <div className="p-2 border-b text-[10px] font-bold tracking-wider uppercase opacity-60">Suggestions</div>
                  <div className="divide-y divide-gray-100">
                    {suggestions.map(p => (
                      <button
                        key={p.id}
                        onClick={() => handleSuggestionClick(p)}
                        className={`w-full flex items-center gap-3 p-3 text-left transition-colors text-xs hover:bg-opacity-10 ${
                          highContrast ? 'hover:bg-white' : 'hover:bg-brand-accent/5'
                        }`}
                      >
                        <img 
                          src={p.images[0]} 
                          alt={p.name} 
                          className="w-10 h-10 object-cover rounded bg-gray-100"
                          referrerPolicy="no-referrer"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate text-xs">{p.name}</p>
                          <p className="text-[10px] opacity-75">{p.category}</p>
                        </div>
                        <div className="font-semibold text-xs">
                          {formatPrice(p.discountPrice || p.price)}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Elegant Currency Selector Dropdown */}
            <div className="relative flex items-center" id="navbar-currency-selector">
              <Globe className={`w-3.5 h-3.5 absolute left-2.5 pointer-events-none ${highContrast ? 'text-white' : 'text-gray-400'}`} />
              <select
                value={selectedCurrency}
                onChange={(e) => setSelectedCurrency(e.target.value)}
                className={`pl-7 pr-8 py-1.5 text-[11px] font-bold tracking-wider rounded-full border appearance-none cursor-pointer focus:outline-none transition-all uppercase ${
                  highContrast
                    ? 'bg-black text-white border-white focus:ring-1 focus:ring-white'
                    : 'bg-white border-gray-200 text-brand-primary hover:border-brand-primary focus:border-brand-accent focus:ring-1 focus:ring-brand-accent'
                }`}
              >
                {Object.keys(FRONTEND_CURRENCIES).map((code) => (
                  <option key={code} value={code}>
                    {FRONTEND_CURRENCIES[code].symbol} {code}
                  </option>
                ))}
              </select>
              <span className={`absolute right-3.5 pointer-events-none text-[8px] transition-colors ${highContrast ? 'text-white' : 'text-gray-400'}`}>▼</span>
            </div>

            {/* High Contrast Toggle */}
            <button
              onClick={() => setHighContrast(!highContrast)}
              className={`p-2 rounded-full transition-all border ${
                highContrast
                  ? 'border-white text-white bg-black hover:bg-neutral-800'
                  : 'border-gray-200 text-gray-600 hover:border-brand-primary hover:text-brand-primary bg-white'
              }`}
              title="Toggle Contrast Accessibility"
              id="accessibility-contrast-toggle"
            >
              <Accessibility className="w-4 h-4" />
            </button>

            {/* Wishlist */}
            <button
              onClick={openWishlist}
              className={`p-2 rounded-full relative transition-all border ${
                highContrast
                  ? 'border-white text-white hover:bg-neutral-900 bg-black'
                  : 'border-gray-200 text-gray-600 hover:border-brand-primary hover:text-brand-primary bg-white'
              }`}
              id="wishlist-trigger-btn"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold font-mono">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Bag / Cart */}
            <button
              onClick={openCart}
              className={`p-2 rounded-full relative transition-all border ${
                highContrast
                  ? 'border-white text-white hover:bg-neutral-900 bg-black'
                  : 'border-gray-200 text-gray-600 hover:border-brand-primary hover:text-brand-primary bg-white'
              }`}
              id="cart-trigger-btn"
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className={`absolute -top-1.5 -right-1.5 rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold font-mono ${
                  highContrast ? 'bg-white text-black' : 'bg-brand-accent text-brand-primary'
                }`}>
                  {cartCount}
                </span>
              )}
            </button>

            {/* Quick Authentication / Profile Simulation */}
            <div className="relative group">
              <button
                onClick={handleUserButtonClick}
                className={`flex items-center gap-1.5 pl-2 pr-3 py-1.5 rounded-full border text-xs font-medium transition-all ${
                  currentUser
                    ? (highContrast ? 'border-white bg-white text-black' : 'border-brand-accent bg-brand-accent/5 text-brand-primary')
                    : 'border-gray-200 text-gray-600 bg-white hover:border-brand-primary hover:text-brand-primary'
                }`}
                id="user-auth-indicator-btn"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">
                  {currentUser ? (currentUser.role === 'admin' ? 'Admin Mode' : 'My Account') : 'Login'}
                </span>
              </button>
              
              {/* Elegant Profile Dropdown on Hover */}
              <div className={`absolute right-0 mt-2 hidden group-hover:block w-48 p-2 rounded-lg shadow-xl border font-sans z-50 transition-all ${
                highContrast ? 'bg-black text-white border-white' : 'bg-neutral-900 text-white border-neutral-800'
              }`}>
                <div className="p-1 border-b border-neutral-800 text-[10px] font-bold uppercase tracking-wider opacity-60 text-center mb-1">
                  Sovereign Portal
                </div>
                {currentUser ? (
                  <div className="space-y-1">
                    <button
                      onClick={() => {
                        setActiveTab(currentUser.role === 'admin' ? 'admin' : 'dashboard');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded text-[11px] hover:bg-neutral-850 text-brand-accent font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <User className="w-3 h-3" />
                      {currentUser.role === 'admin' ? 'Admin Workspace' : 'My Account Profile'}
                    </button>
                    {currentUser.role === 'user' && (
                      <button
                        onClick={() => setIsLoginModalOpen(true)}
                        className="w-full text-left px-2.5 py-1.5 rounded text-[11px] hover:bg-neutral-850 text-gray-300 flex items-center gap-1.5 transition-colors"
                      >
                        <ShieldCheck className="w-3 h-3" />
                        Admin Gate Access
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setCurrentUser(null);
                        setActiveTab('home');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded text-[11px] hover:bg-red-950/40 text-red-400 flex items-center gap-1.5 transition-colors"
                    >
                      <span>Logout Account</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setCurrentUser({ name: 'Jaisal Ashplani', role: 'user' });
                      setActiveTab('dashboard');
                    }}
                    className="w-full text-center px-2.5 py-1.5 rounded text-[11px] bg-brand-accent text-brand-primary font-bold hover:bg-white hover:text-black transition-colors"
                  >
                    Quick Login
                  </button>
                )}
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile Menu (Responsive tabs) perfectly fitted inside the screen viewport */}
      <div className={`md:hidden flex items-center justify-between w-full py-3 px-2 border-t font-display text-[9.5px] xs:text-[11px] font-medium uppercase tracking-tight ${
        highContrast ? 'bg-black border-white' : 'bg-white border-gray-100'
      }`} id="mobile-menu-tabs">
        <button 
          onClick={() => setActiveTab('shop')} 
          className={`flex-1 flex flex-col items-center text-center ${activeTab === 'shop' ? 'text-brand-accent font-bold' : 'opacity-70'}`}
        >
          <span>Catalog</span>
        </button>
        <button 
          onClick={() => setActiveTab('blog')} 
          className={`flex-1 flex flex-col items-center text-center ${activeTab === 'blog' ? 'text-brand-accent font-bold' : 'opacity-70'}`}
        >
          <span>Editorial</span>
        </button>
        <button 
          onClick={() => setActiveTab('about')} 
          className={`flex-1 flex flex-col items-center text-center ${activeTab === 'about' ? 'text-brand-accent font-bold' : 'opacity-70'}`}
        >
          <span>About</span>
        </button>
        <button 
          onClick={() => setActiveTab('contact')} 
          className={`flex-1 flex flex-col items-center text-center ${activeTab === 'contact' ? 'text-brand-accent font-bold' : 'opacity-70'}`}
        >
          <span>Contact</span>
        </button>
        {currentUser && (
          <button 
            onClick={() => setActiveTab(currentUser.role === 'admin' ? 'admin' : 'dashboard')} 
            className={`flex-1 flex flex-col items-center text-center text-rose-500 font-semibold`}
          >
            <span>{currentUser.role === 'admin' ? 'Admin' : 'Profile'}</span>
          </button>
        )}
      </div>

      {/* Admin Login Modal Gate */}
      <AdminLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={handleLoginSuccess}
        highContrast={highContrast}
      />
    </nav>
  );
}
