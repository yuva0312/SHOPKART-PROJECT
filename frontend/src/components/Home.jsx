import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QUICK_13_CATEGORIES } from './ZeptoModal';

export default function Home({
  products = [],
  search = "",
  setSearch,
  selectedCategory,
  setSelectedCategory,
  selectedBrand,
  setSelectedBrand,
  onAddToCart,
  toggleWishlist,
  wishlist = [],
  onOpenQuickModal
}) {
  const navigate = useNavigate();
  const [visibleCount, setVisibleCount] = useState(24);
  const [activeDealFilter, setActiveDealFilter] = useState("ALL"); // 'ALL', 'BOGO', 'WEEKEND', 'UNDER499'

  // Endless scrolling loader listener
  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 500) {
        setVisibleCount(prev => Math.min(prev + 24, filteredProducts.length));
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  });

  const handleCategoryClick = (categoryName) => {
    setSelectedCategory(categoryName);
    setSelectedBrand(null);
    setVisibleCount(24);
  };

  // Quick navigation categories from Image 1 & 2
  const amazonQuickShortcuts = [
    { title: "12m Express", icon: "⚡", isQuick: true, badge: "Fast" },
    { title: "BOGO Free", icon: "🎁", dealFilter: "BOGO", badge: "Offer" },
    { title: "Weekend Sale", icon: "🏷️", dealFilter: "WEEKEND", badge: "Hot" },
    { title: "Deals & %", icon: "🔥", dealFilter: "UNDER499", badge: "Save" },
    { title: "Mobiles", icon: "📱", category: "Mobiles" },
    { title: "Laptops", icon: "💻", category: "Laptops" },
    { title: "Oil & Ghee", icon: "🛢️", category: "Oil & ghee" },
    { title: "Beverages", icon: "🧃", category: "Beverages" },
    { title: "Snacks", icon: "🍪", category: "Snacks & treats" },
    { title: "Dairy", icon: "🍞", category: "Dairy & bread" },
    { title: "Fashion", icon: "👔", category: "Fashion" }
  ];

  // Filtering products based on Search, Category, Brand, and Special Deals (BOGO / Weekend)
  const filteredProducts = products.filter(p => {
    const query = (search || "").toLowerCase().trim();
    const matchesSearch = query === "" || 
      (p.title && p.title.toLowerCase().includes(query)) || 
      (p.brand && p.brand.toLowerCase().includes(query)) ||
      (p.category && p.category.toLowerCase().includes(query)) ||
      (p.tags && p.tags.some(tag => tag.toLowerCase().includes(query)));

    const matchesCategory = selectedCategory 
      ? p.category?.toLowerCase() === selectedCategory.toLowerCase() 
      : true;

    const matchesBrand = selectedBrand 
      ? p.brand === selectedBrand 
      : true;

    let matchesDeal = true;
    if (activeDealFilter === 'BOGO') {
      matchesDeal = (p.price < 500) || (p.category === 'Snacks & treats') || (p.category === 'Beverages');
    } else if (activeDealFilter === 'WEEKEND') {
      matchesDeal = (p.mrp - p.price) >= 50 || p.rating >= 4.7;
    } else if (activeDealFilter === 'UNDER499') {
      matchesDeal = p.price <= 499;
    }

    return matchesSearch && matchesCategory && matchesBrand && matchesDeal;
  });

  const categoryProducts = selectedCategory
    ? products.filter(p => p.category?.toLowerCase() === selectedCategory.toLowerCase())
    : products;

  const availableBrands = [...new Set(categoryProducts.map(p => p.brand).filter(Boolean))];

  return (
    <div className="bg-[#eaeded] min-h-screen pb-32 font-sans">
      
      {/* ── SUB-HEADER: 12-MINUTES QUICK DELIVERY STRIP (CLEAN - NO HARDCODED ADDRESS) ── */}
      <div className="bg-[#232f3e] text-white px-3 sm:px-4 py-2 border-b border-slate-700">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          
          {/* 12 MINS CLICKABLE BUTTON */}
          <button
            onClick={onOpenQuickModal}
            className="flex items-center gap-2 bg-[#007b8a] hover:bg-[#006571] text-white px-3 py-1.5 rounded-lg font-bold shadow transition cursor-pointer group"
          >
            <span className="bg-amber-400 text-slate-950 px-1.5 py-0.5 rounded text-[10px] font-black uppercase">
              12 MINS
            </span>
            <span className="text-xs">⚡ Quick Delivery Mode (13 Categories)</span>
            <span className="text-[10px] text-amber-300 group-hover:translate-x-0.5 transition">→</span>
          </button>

          {/* ZERO DELIVERY FEE / CASHBACK BENEFIT */}
          <div className="flex items-center gap-3 text-slate-300 font-medium text-[11px]">
            <span>✨ Free delivery above ₹149</span>
            <span>|</span>
            <span className="text-amber-300 font-bold">🎁 Buy 1 Get 1 Free Deals active</span>
            <span>|</span>
            <span className="text-emerald-400 font-bold">🚀 12-min dispatch</span>
          </div>
        </div>
      </div>

      {/* ── QUICK HORIZONTAL CATEGORIES & SHORTCUTS RIBBON ── */}
      <div className="bg-white border-b border-slate-200 px-3 sm:px-4 py-3 shadow-xs sticky top-[57px] z-30 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center gap-3 sm:gap-5 whitespace-nowrap scrollbar-none">
          
          {/* ALL BUTTON */}
          <button
            onClick={() => { setSelectedCategory(null); setSelectedBrand(null); setActiveDealFilter('ALL'); }}
            className={`flex flex-col items-center gap-1 min-w-[65px] p-1 rounded-lg transition cursor-pointer ${
              !selectedCategory && activeDealFilter === 'ALL' ? 'text-amber-600 font-black' : 'text-slate-700 opacity-80 hover:opacity-100'
            }`}
          >
            <div className={`w-11 h-11 rounded-full flex items-center justify-center text-lg shadow-xs ${
              !selectedCategory && activeDealFilter === 'ALL' ? 'bg-amber-400 ring-2 ring-amber-500 text-slate-950' : 'bg-slate-100'
            }`}>
              🏪
            </div>
            <span className="text-[11px] font-bold">All Items</span>
          </button>

          {/* QUICK SHORTCUTS */}
          {amazonQuickShortcuts.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (item.isQuick) onOpenQuickModal();
                else if (item.dealFilter) {
                  setActiveDealFilter(item.dealFilter);
                  setSelectedCategory(null);
                } else if (item.category) {
                  handleCategoryClick(item.category);
                }
              }}
              className="flex flex-col items-center gap-1 min-w-[70px] p-1 rounded-lg transition group text-slate-700 hover:text-slate-900 cursor-pointer"
            >
              <div className="relative w-11 h-11 rounded-full bg-slate-100 group-hover:bg-amber-100 flex items-center justify-center text-lg shadow-xs transition">
                {item.icon}
                {item.badge && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[8px] font-black px-1 rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-bold truncate max-w-[75px]">{item.title}</span>
            </button>
          ))}

          {/* 13 QUICK CATEGORIES DIRECT BUTTON */}
          <button
            onClick={onOpenQuickModal}
            className="flex items-center gap-1.5 bg-gradient-to-r from-[#007b8a] to-teal-700 text-white px-3 py-2 rounded-xl text-xs font-black shadow-sm flex-shrink-0 hover:brightness-110 ml-2 cursor-pointer"
          >
            <span>⚡ 13 Quick Categories</span>
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 mt-4 space-y-5">
        
        {/* ── IMAGE 1 & 2 STYLE WIDGETS: "KEEP SHOPPING FOR" HORIZONTAL CAROUSEL ── */}
        {!selectedCategory && !search && (
          <div className="space-y-4">
            
            {/* TOP ROW: KEEP SHOPPING CARDS (MATCHING 1ST & 2ND IMAGES) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Card 1: Keep shopping for Fashion & Accessories */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-black text-slate-900 mb-2">Keep shopping for accessories & jewelry</h3>
                  <div className="h-44 bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center p-2 mb-3">
                    <img
                      src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80"
                      alt="Jewelry"
                      className="h-full object-contain hover:scale-105 transition"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleCategoryClick("Fashion")}
                  className="text-xs text-blue-600 font-bold hover:underline text-left cursor-pointer"
                >
                  Explore more styles →
                </button>
              </div>

              {/* Card 2: Keep shopping for kids phones & toys (IMAGE 1) */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-base font-black text-slate-900">Kids' phones & toys</h3>
                    <span className="text-[10px] bg-red-100 text-red-700 font-black px-2 py-0.5 rounded">Special Deal</span>
                  </div>
                  <div className="h-44 bg-slate-50 rounded-lg overflow-hidden flex items-center justify-center p-2 mb-3">
                    <img
                      src="https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=600&q=80"
                      alt="Kids phone & toys"
                      className="h-full object-contain hover:scale-105 transition"
                    />
                  </div>
                </div>
                <button
                  onClick={() => handleCategoryClick("Mobiles")}
                  className="text-xs text-blue-600 font-bold hover:underline text-left cursor-pointer"
                >
                  View smartphones & gadgets →
                </button>
              </div>

              {/* Card 3: 12-Mins Instant Delivery Promo (IMAGE 3) */}
              <div className="bg-gradient-to-br from-teal-900 via-[#004e58] to-slate-900 text-white p-4 rounded-xl shadow-sm flex flex-col justify-between relative overflow-hidden">
                <div className="relative z-10">
                  <div className="flex items-center justify-between">
                    <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded uppercase">
                      12-Min Quick Delivery
                    </span>
                    <span className="text-xs text-teal-200">13 Categories</span>
                  </div>
                  <h3 className="text-xl font-black mt-2 leading-tight">Late Night Cravings & Quick Groceries</h3>
                  <p className="text-xs text-teal-100 mt-1">
                    Delivered at lightning speed in 12 minutes
                  </p>
                </div>
                <div className="relative z-10 mt-4 flex items-center gap-2">
                  <button
                    onClick={onOpenQuickModal}
                    className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs px-4 py-2 rounded-lg shadow transition cursor-pointer"
                  >
                    Open 12m Quick Store ⚡
                  </button>
                </div>
                <div className="absolute right-2 bottom-1 text-8xl opacity-15 select-none">
                  🚀
                </div>
              </div>

            </div>

            {/* ── IMAGE 2: RECOMMENDED DEALS FOR YOU GRID (LIMITED TIME DEALS) ── */}
            <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-black text-slate-900">Recommended deals for you</h3>
                  <p className="text-xs text-slate-500">Up to 79% off limited time deals</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setActiveDealFilter('WEEKEND')}
                    className={`text-xs px-3 py-1 rounded-full font-bold transition cursor-pointer ${activeDealFilter === 'WEEKEND' ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-700'}`}
                  >
                    Weekend Deals
                  </button>
                  <button
                    onClick={() => setActiveDealFilter('BOGO')}
                    className={`text-xs px-3 py-1 rounded-full font-bold transition cursor-pointer ${activeDealFilter === 'BOGO' ? 'bg-amber-500 text-slate-950' : 'bg-slate-100 text-slate-700'}`}
                  >
                    Buy 1 Get 1
                  </button>
                </div>
              </div>

              {/* 4-Item Deals Showcase */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {products.slice(0, 4).map((dealProd, i) => {
                  const dealDiscounts = ["79% off", "30% off", "77% off", "43% off"];
                  return (
                    <div
                      key={dealProd._id || i}
                      onClick={() => navigate(`/product/${dealProd._id || dealProd.id}`)}
                      className="border border-slate-100 rounded-lg p-3 hover:shadow-md transition cursor-pointer flex flex-col justify-between"
                    >
                      <div>
                        <div className="h-32 bg-slate-50 rounded-md flex items-center justify-center p-2 mb-2 relative overflow-hidden">
                          <img src={dealProd.image} alt={dealProd.title} className="max-h-full object-contain" />
                          <span className="absolute top-1.5 left-1.5 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                            {dealDiscounts[i % dealDiscounts.length]}
                          </span>
                        </div>
                        <span className="text-[10px] text-red-600 font-bold uppercase tracking-tight block">
                          Limited time deal
                        </span>
                        <h4 className="text-xs font-bold text-slate-800 line-clamp-1 mt-0.5">{dealProd.title}</h4>
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs font-black text-slate-900">₹{dealProd.price}</span>
                        <button
                          onClick={(e) => { e.stopPropagation(); onAddToCart(dealProd); }}
                          className="bg-amber-400 hover:bg-amber-500 text-slate-900 text-[10px] font-extrabold px-2.5 py-1 rounded shadow-xs cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}

        {/* ── ENDLESS PRODUCT SUPERSTORE FEED ── */}
        <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-sm">
          
          {/* HEADER & FILTERS */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-xl font-black text-slate-900">
                {search
                  ? `Search Results for "${search}"`
                  : selectedCategory
                  ? `${selectedCategory} Collection`
                  : activeDealFilter !== 'ALL'
                  ? `${activeDealFilter} Offers Feed`
                  : "Endless Shopping Feed (Weekend Deals & BOGO)"}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Showing {Math.min(visibleCount, filteredProducts.length)} of {filteredProducts.length} items available
              </p>
            </div>

            {/* DEAL TOGGLE BUTTONS */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveDealFilter('ALL')}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeDealFilter === 'ALL' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                All Products
              </button>
              <button
                onClick={() => setActiveDealFilter('BOGO')}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeDealFilter === 'BOGO' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                🎁 Buy 1 Get 1
              </button>
              <button
                onClick={() => setActiveDealFilter('WEEKEND')}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeDealFilter === 'WEEKEND' ? 'bg-red-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                🔥 Weekend Offers
              </button>
              <button
                onClick={() => setActiveDealFilter('UNDER499')}
                className={`text-xs px-3 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeDealFilter === 'UNDER499' ? 'bg-emerald-600 text-white shadow-sm' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
              >
                Under ₹499
              </button>
              {(selectedCategory || search || activeDealFilter !== 'ALL') && (
                <button
                  onClick={() => { setSelectedCategory(null); setSearch(''); setSelectedBrand(null); setActiveDealFilter('ALL'); }}
                  className="text-xs bg-slate-200 hover:bg-slate-300 font-bold px-3 py-1.5 rounded-lg text-slate-700 transition cursor-pointer"
                >
                  Clear ✕
                </button>
              )}
            </div>
          </div>

          {/* BRAND PILLS */}
          {selectedCategory && availableBrands.length > 0 && (
            <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-xs font-bold text-slate-500 mr-1">Brands:</span>
              <button
                onClick={() => setSelectedBrand(null)}
                className={`text-xs px-3 py-1 rounded-full font-bold transition cursor-pointer ${!selectedBrand ? 'bg-slate-900 text-amber-400' : 'bg-slate-100 text-slate-700'}`}
              >
                All Brands
              </button>
              {availableBrands.map((brand, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedBrand(brand)}
                  className={`text-xs px-3 py-1 rounded-full font-semibold transition cursor-pointer ${selectedBrand === brand ? 'bg-amber-400 text-slate-900 font-bold' : 'bg-slate-100 text-slate-700'}`}
                >
                  {brand}
                </button>
              ))}
            </div>
          )}

          {/* PRODUCT CARDS GRID */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {filteredProducts.slice(0, visibleCount).map((product, idx) => {
              const pid = product._id || product.id || idx;
              const discount = product.mrp > product.price
                ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
                : 15;
              const inWishlist = wishlist.some(w => (w._id || w.id) === pid);

              // Assign BOGO or Weekend Offer labels dynamically
              const isBogo = idx % 3 === 0;
              const isWeekendSpecial = idx % 4 === 1;

              return (
                <div
                  key={pid}
                  onClick={() => navigate(`/product/${pid}`)}
                  className="border border-slate-200 rounded-xl p-3 flex flex-col justify-between hover:shadow-xl hover:-translate-y-1 transition duration-200 bg-white group cursor-pointer relative"
                >
                  <div>
                    {/* Image Area */}
                    <div className="h-36 sm:h-40 flex items-center justify-center overflow-hidden mb-2.5 relative bg-slate-50 rounded-lg p-2">
                      <img
                        src={product.image}
                        alt={product.title}
                        className="max-h-full object-contain group-hover:scale-105 transition duration-300"
                      />

                      {/* 12 Mins badge */}
                      <span className="absolute top-2 left-2 bg-[#007b8a] text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow">
                        12 mins
                      </span>

                      {/* Wishlist Heart */}
                      {toggleWishlist && (
                        <button
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(product); }}
                          className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center text-xs shadow transition cursor-pointer ${
                            inWishlist ? 'bg-red-500 text-white' : 'bg-white/90 text-slate-400 hover:text-red-500'
                          }`}
                        >
                          ♥
                        </button>
                      )}

                      {/* Brand Pill */}
                      <span className="absolute bottom-2 left-2 bg-white/95 text-slate-800 text-[9px] font-black px-1.5 py-0.5 rounded shadow-xs border border-slate-200">
                        {product.brand || 'Shopkart'}
                      </span>
                    </div>

                    {/* Special BOGO or Weekend Offer tag */}
                    <div className="flex items-center gap-1 mb-1.5 flex-wrap">
                      {isBogo && (
                        <span className="bg-amber-100 text-amber-900 text-[9px] font-black px-1.5 py-0.5 rounded">
                          BUY 1 GET 1
                        </span>
                      )}
                      {isWeekendSpecial && (
                        <span className="bg-rose-100 text-rose-800 text-[9px] font-black px-1.5 py-0.5 rounded">
                          WEEKEND DEAL
                        </span>
                      )}
                      <span className="text-[10px] text-amber-600 font-bold">★ {product.rating || 4.7}</span>
                    </div>

                    <h3 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight mb-1">
                      {product.title}
                    </h3>
                  </div>

                  {/* Pricing & Add to Cart button */}
                  <div className="mt-2">
                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="text-sm sm:text-base font-black text-slate-900">
                        ₹{product.price?.toLocaleString('en-IN')}
                      </span>
                      {product.mrp > product.price && (
                        <span className="text-[10px] text-slate-400 line-through">
                          ₹{product.mrp?.toLocaleString('en-IN')}
                        </span>
                      )}
                      <span className="text-[10px] text-red-600 font-extrabold ml-auto">
                        {discount}% off
                      </span>
                    </div>

                    <button
                      onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
                      className="w-full bg-amber-400 hover:bg-amber-500 text-slate-950 py-2 rounded-lg text-xs font-black transition shadow-xs active:scale-95 cursor-pointer"
                    >
                      Add to Cart 🛒
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-16">
              <p className="text-5xl mb-2">🛒</p>
              <h3 className="text-base font-bold text-slate-800">No products match your filter</h3>
              <p className="text-xs text-slate-500 mt-1">Try resetting the deal filters or category selection.</p>
              <button
                onClick={() => { setSelectedCategory(null); setSearch(''); setActiveDealFilter('ALL'); }}
                className="mt-3 bg-slate-900 text-amber-400 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer"
              >
                Show All Products
              </button>
            </div>
          )}

          {/* ENDLESS SCROLL LOADER */}
          {visibleCount < filteredProducts.length && (
            <div className="text-center py-10">
              <div className="inline-block animate-spin rounded-full h-7 w-7 border-3 border-amber-500 border-t-transparent"></div>
              <p className="text-xs text-slate-600 mt-2 font-bold">Loading more endless products & offers...</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
