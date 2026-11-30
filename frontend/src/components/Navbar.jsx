import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Navbar({
  user,
  setUser,
  cartCount,
  wishlistCount,
  ordersCount,
  products = [],
  search,
  setSearch,
  onOpenCartDrawer,
  onOpenQuickModal
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const isSelectingRef = useRef(false);
  const searchRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isSelectingRef.current) {
      isSelectingRef.current = false;
      return;
    }

    if (!search || search.trim() === '') {
      setSuggestions([]);
      setShowDropdown(false);
    } else {
      const keyword = search.toLowerCase().trim();

      const predictiveTemplates = [
        `${keyword} in Electronics`,
        `${keyword} buy 1 get 1 free`,
        `${keyword} deals`,
        `${keyword} 12 mins delivery`,
        `${keyword} under ₹499`
      ];

      const dbMatches = products
        .flatMap(p => [p.title, p.brand, p.category, ...(p.tags || [])])
        .filter(item => item && item.toLowerCase().includes(keyword));

      const combined = [...predictiveTemplates, ...dbMatches];
      const uniqueSuggestions = [...new Set(combined)].slice(0, 8);

      setSuggestions(uniqueSuggestions);
      setShowDropdown(true);
    }
  }, [search, products]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    setShowDropdown(false);
    navigate('/');
  };

  const handleSelectSuggestion = (suggestionText) => {
    isSelectingRef.current = true;
    setSearch(suggestionText);
    setShowDropdown(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 bg-[#131921] text-white select-none shadow-md">
      {/* TOP ROW: LOGO, 12 MINS PILL, SEARCH BAR, ACCOUNT & CART */}
      <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 md:gap-4">
        
        {/* BRAND LOGO */}
        <div className="flex items-center space-x-3 flex-shrink-0">
          <Link to="/" className="flex items-center space-x-1 focus:outline-none">
            <span className="text-xl md:text-2xl font-black tracking-tight text-white flex items-center">
              SHOP<span className="text-amber-400">KART</span>
            </span>
            <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded tracking-wider uppercase hidden sm:inline">
              now
            </span>
          </Link>
        </div>

        {/* 12 MINS QUICK DELIVERY BUTTON (CLEAN - NO HARDCODED ADDRESS) */}
        <button
          onClick={onOpenQuickModal}
          className="flex items-center gap-2 bg-[#002f34]/80 hover:bg-[#002f34] border border-emerald-400/30 text-left px-2.5 py-1.5 rounded-lg transition group cursor-pointer flex-shrink-0"
          title="Click to view 12-mins 13 categories quick delivery store"
        >
          {/* 12 mins badge */}
          <div className="bg-[#007b8a] text-white px-2 py-1 rounded-md text-center flex-shrink-0 shadow">
            <div className="text-[11px] font-black leading-none">12</div>
            <div className="text-[8px] font-bold uppercase tracking-tighter opacity-90">mins</div>
          </div>

          <div>
            <div className="text-[10px] font-extrabold text-amber-300 flex items-center gap-1">
              <span>⚡ Fast Delivery</span>
              <span className="text-[9px] text-gray-300 group-hover:text-white">▼</span>
            </div>
            <div className="text-xs text-slate-100 font-bold leading-tight">
              Instant 13 Categories
            </div>
          </div>
        </button>

        {/* AMAZON-STYLE SEARCH BAR */}
        <div ref={searchRef} className="flex-1 max-w-xl relative hidden md:block">
          <form onSubmit={handleSearchSubmit} className="flex items-center w-full">
            <input
              type="text"
              placeholder='Search for "Coffee", electronics, deals...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => {
                if (search && search.trim() !== '') setShowDropdown(true);
              }}
              className="w-full bg-white text-slate-900 px-4 py-2 rounded-l-md text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-400"
            />
            {search && (
              <button
                type="button"
                onClick={() => { setSearch(''); setShowDropdown(false); }}
                className="absolute right-14 text-gray-400 hover:text-gray-600 text-sm font-bold px-1"
              >
                ✕
              </button>
            )}
            <button
              type="submit"
              className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-4 py-2 rounded-r-md text-sm font-bold flex items-center justify-center transition"
            >
              <span>🔍</span>
            </button>
          </form>

          {showDropdown && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 bg-white text-black shadow-2xl rounded-b-lg border border-gray-200 mt-1 z-50 overflow-hidden">
              {suggestions.map((item, index) => (
                <div
                  key={index}
                  onClick={() => handleSelectSuggestion(item)}
                  className="px-4 py-2 hover:bg-amber-50 cursor-pointer text-xs flex items-center space-x-2 border-b border-gray-100 last:border-none"
                >
                  <span className="text-gray-400">🔍</span>
                  <span className="font-medium text-gray-800">{item}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* QUICK SHORTCUTS & CART */}
        <div className="flex items-center space-x-3 sm:space-x-5 text-sm font-medium flex-shrink-0">
          {/* Quick launcher pill */}
          <button
            onClick={onOpenQuickModal}
            className="hidden lg:flex items-center gap-1.5 bg-gradient-to-r from-emerald-700 to-teal-700 hover:from-emerald-600 hover:to-teal-600 px-3 py-1.5 rounded-full text-xs font-black tracking-wide text-white shadow cursor-pointer"
          >
            <span>⚡ 12m Quick Store</span>
          </button>

          {/* Account */}
          {user ? (
            <button onClick={() => { setUser(null); navigate('/'); }} className="hover:text-amber-400 text-left">
              <div className="text-[10px] text-gray-300 leading-none">Hello, {user.name}</div>
              <div className="font-bold text-xs">Sign Out</div>
            </button>
          ) : (
            <Link to="/login" className="hover:text-amber-400 text-left block">
              <div className="text-[10px] text-gray-300 leading-none">Hello, Sign in</div>
              <div className="font-bold text-xs">Account</div>
            </Link>
          )}

          {/* Orders */}
          <Link to="/orders" className="hover:text-amber-400 hidden sm:block text-left">
            <div className="text-[10px] text-gray-300 leading-none">Returns</div>
            <div className="font-bold text-xs">& Orders</div>
          </Link>

          {/* Cart Icon */}
          <button
            onClick={onOpenCartDrawer}
            className="flex items-center space-x-1.5 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-md transition relative cursor-pointer"
          >
            <span className="text-lg">🛒</span>
            <span className="font-black text-amber-400 text-xs">₹</span>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-amber-400 text-slate-950 font-black text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow">
                {cartCount}
              </span>
            )}
          </button>
        </div>

      </div>

      {/* MOBILE SEARCH BAR */}
      <div className="px-3 pb-2.5 md:hidden">
        <form onSubmit={handleSearchSubmit} className="flex items-center w-full">
          <input
            type="text"
            placeholder='Search or ask a question...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white text-slate-900 px-3 py-2 rounded-l-md text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 placeholder-gray-400"
          />
          <button
            type="submit"
            className="bg-amber-400 text-slate-900 px-3 py-2 rounded-r-md text-xs font-bold"
          >
            🔍
          </button>
        </form>
      </div>
    </header>
  );
}
