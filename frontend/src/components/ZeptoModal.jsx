import React, { useState } from 'react';

// Exactly 13 dedicated Quick-Delivery categories as seen in Image 3 & 4
export const QUICK_13_CATEGORIES = [
  { id: 1, name: "Beverages", icon: "🧃", color: "from-orange-500 to-amber-500", highlight: "Up to 50% Off" },
  { id: 2, name: "Snacks & treats", icon: "🍪", color: "from-yellow-500 to-orange-500", highlight: "Buy 1 Get 1" },
  { id: 3, name: "Paan store", icon: "🍃", color: "from-emerald-500 to-teal-600", highlight: "New Arrivals" },
  { id: 4, name: "Bath & body", icon: "🧼", color: "from-cyan-500 to-blue-600", highlight: "Min 40% Off" },
  { id: 5, name: "Cleaners", icon: "✨", color: "from-blue-500 to-indigo-600", highlight: "Combos" },
  { id: 6, name: "Detergents", icon: "🧴", color: "from-purple-500 to-indigo-600", highlight: "Value Packs" },
  { id: 7, name: "Ice cream", icon: "🍨", color: "from-pink-500 to-rose-500", highlight: "Late Night Favs" },
  { id: 8, name: "Pharmacy", icon: "💊", color: "from-red-500 to-rose-600", highlight: "10 Mins Urgent" },
  { id: 9, name: "Dairy & bread", icon: "🍞", color: "from-amber-600 to-yellow-600", highlight: "Fresh Daily" },
  { id: 10, name: "Fruits & Veggies", icon: "🍎", color: "from-green-600 to-emerald-600", highlight: "Farm Fresh" },
  { id: 11, name: "Atta & rice", icon: "🌾", color: "from-yellow-600 to-amber-700", highlight: "Super Savings" },
  { id: 12, name: "Oil & ghee", icon: "🛢️", color: "from-amber-500 to-orange-600", highlight: "Cooking Essentials" },
  { id: 13, name: "Diaper & Baby", icon: "👶", color: "from-violet-500 to-purple-600", highlight: "Diaper Rescue!" }
];

export default function QuickDeliveryModal({
  isOpen,
  onClose,
  onSelectCategory,
  onAddToCart,
  products = []
}) {
  if (!isOpen) return null;

  // Filter 12-min quick items
  const quickItems = products.filter(p => {
    const cat = (p.category || "").toLowerCase();
    return (
      cat.includes("oil") ||
      cat.includes("rice") ||
      cat.includes("atta") ||
      cat.includes("tea") ||
      cat.includes("dairy") ||
      cat.includes("snack") ||
      cat.includes("beverage") ||
      cat.includes("fruit") ||
      cat.includes("vegetable") ||
      cat.includes("clean") ||
      cat.includes("pharmacy") ||
      cat.includes("ice cream") ||
      cat.includes("bath")
    );
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* HEADER: QUICK DELIVERY / NOW HEADER */}
        <div className="bg-gradient-to-r from-sky-50 via-teal-50 to-emerald-50 border-b border-slate-200 p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <span className="text-xl font-black text-slate-900 tracking-tight">
                shopkart <span className="text-[#007b8a] italic underline decoration-amber-400">now</span>
              </span>
              <span className="text-[10px] bg-emerald-500 text-white font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                ⚡ Instant Delivery
              </span>
            </div>

            <div className="flex items-center gap-3">
              <div className="bg-white px-2.5 py-1 rounded-full border border-slate-300 text-xs font-bold text-slate-700 flex items-center gap-1 shadow-sm">
                <span>🪙 Pay</span>
                <span className="text-amber-600 font-extrabold">₹6</span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-slate-200 hover:bg-slate-300 flex items-center justify-center text-slate-700 font-bold transition text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          {/* 12 MINS PILL WITHOUT HARDCODED ADDRESS */}
          <div className="bg-white p-3 rounded-xl border border-teal-200 shadow-sm flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-[#007b8a] text-white px-3 py-1.5 rounded-lg flex flex-col items-center justify-center shadow-md flex-shrink-0">
                <span className="text-base font-black leading-none">12</span>
                <span className="text-[9px] font-extrabold uppercase tracking-tight">mins</span>
              </div>

              <div>
                <div className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <span>Fast Delivery Store</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded font-bold">12-MIN DISPATCH</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Order packed and delivered to your doorstep in 12 minutes
                </div>
              </div>
            </div>

            <span className="text-xs bg-teal-50 text-[#007b8a] font-bold px-2.5 py-1 rounded-lg border border-teal-200">
              Live & Open
            </span>
          </div>
        </div>

        {/* BODY CONTENT */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* LATE NIGHT CRAVINGS HERO BANNER */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white p-5 sm:p-6 shadow-lg">
            <div className="relative z-10 max-w-md">
              <span className="bg-lime-400 text-slate-950 text-[11px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Up to 55% off
              </span>
              <h3 className="text-2xl sm:text-3xl font-black mt-2 mb-1 tracking-tight">
                Late Night Cravings
              </h3>
              <p className="text-xs sm:text-sm text-purple-200 mb-3">
                Comfort food, drinks & munchies delivered in 12 minutes!
              </p>
              <div className="flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="bg-white/20 backdrop-blur px-2.5 py-1 rounded-md">⚡ BOGO Deals</span>
                <span className="bg-white/20 backdrop-blur px-2.5 py-1 rounded-md">🍟 Pringles & Coke</span>
                <span className="bg-white/20 backdrop-blur px-2.5 py-1 rounded-md">🍨 Ice Cream Tubs</span>
              </div>
            </div>
            <div className="absolute right-3 bottom-2 text-7xl sm:text-8xl opacity-30 select-none">
              🍟🍫
            </div>
          </div>

          {/* 13 CATEGORIES GRID */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <span>🛒 13 Quick Delivery Categories</span>
                <span className="text-xs font-normal text-slate-500">(Instant 12-min dispatch)</span>
              </h4>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-7 gap-2.5">
              {QUICK_13_CATEGORIES.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => {
                    onSelectCategory(cat.name);
                    onClose();
                  }}
                  className="flex flex-col items-center p-2 rounded-xl border border-slate-200 hover:border-[#007b8a] hover:bg-teal-50/50 transition group cursor-pointer text-center bg-white shadow-xs"
                >
                  <div className={`w-11 h-11 rounded-full flex items-center justify-center text-xl mb-1.5 bg-gradient-to-br ${cat.color} text-white shadow-sm group-hover:scale-110 transition duration-200`}>
                    {cat.icon}
                  </div>
                  <span className="text-[11px] font-bold text-slate-800 leading-tight line-clamp-2">
                    {cat.name}
                  </span>
                  <span className="text-[9px] text-[#007b8a] font-extrabold mt-0.5">
                    {cat.highlight}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* DIAPER RESCUE & TRENDING SPECIALS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-amber-50 to-orange-100 p-4 rounded-xl border border-amber-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] bg-purple-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase">
                  Trending ⚡
                </span>
                <h4 className="text-base font-black text-slate-900 mt-1">Diaper Rescue!</h4>
                <p className="text-xs text-slate-600 mb-2">Pampers, Huggies & MamyPoko in 12 mins</p>
                <button
                  onClick={() => { onSelectCategory("Diaper & Baby"); onClose(); }}
                  className="text-xs bg-slate-900 text-amber-400 font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-slate-800 cursor-pointer"
                >
                  Explore Diapers →
                </button>
              </div>
              <div className="text-4xl">👶🍼</div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-100 p-4 rounded-xl border border-blue-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] bg-emerald-600 text-white font-extrabold px-2 py-0.5 rounded-full uppercase">
                  Weekend Offer 🎉
                </span>
                <h4 className="text-base font-black text-slate-900 mt-1">Buy 1 Get 1 Free</h4>
                <p className="text-xs text-slate-600 mb-2">Snacks, drinks, biscuits & chocolates</p>
                <button
                  onClick={() => { onSelectCategory("Snacks & treats"); onClose(); }}
                  className="text-xs bg-[#007b8a] text-white font-bold px-3 py-1.5 rounded-lg shadow-sm hover:bg-[#00606b] cursor-pointer"
                >
                  Grab BOGO Deals →
                </button>
              </div>
              <div className="text-4xl">🍿🥤</div>
            </div>
          </div>

          {/* ASSURED CASHBACK & OFFERS ROW */}
          <div className="border border-slate-200 rounded-xl p-4 bg-slate-50">
            <div className="text-xs font-black text-slate-700 uppercase tracking-wide mb-3 flex items-center gap-2">
              <span>🎁 Assured Cashback Every Time!</span>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-lg font-black text-amber-600">₹50</div>
                <div className="text-[10px] font-bold text-slate-600 uppercase">above ₹499</div>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-lg font-black text-slate-700">₹100</div>
                <div className="text-[10px] font-bold text-slate-600 uppercase">above ₹899</div>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-lg font-black text-emerald-600">Free</div>
                <div className="text-[10px] font-bold text-slate-600 uppercase">delivery &gt; ₹149</div>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-xs">
                <div className="text-lg font-black text-indigo-600">Zero</div>
                <div className="text-[10px] font-bold text-slate-600 uppercase">handling fees</div>
              </div>
            </div>
          </div>

          {/* QUICK ITEMS PREVIEW */}
          <div>
            <h4 className="text-sm font-black text-slate-900 mb-3">🔥 Fast-Selling 12-Min Items</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {quickItems.slice(0, 8).map(prod => {
                const pid = prod._id || prod.id;
                return (
                  <div key={pid} className="border border-slate-200 rounded-xl p-2.5 bg-white flex flex-col justify-between hover:shadow-md transition">
                    <div>
                      <div className="h-24 flex items-center justify-center bg-slate-50 rounded-lg mb-2 relative overflow-hidden">
                        <img src={prod.image} alt={prod.title} className="max-h-full object-contain" />
                        <span className="absolute top-1 left-1 bg-[#007b8a] text-white text-[8px] font-extrabold px-1 rounded">
                          12 mins
                        </span>
                      </div>
                      <h5 className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-tight mb-1">{prod.title}</h5>
                    </div>
                    <div>
                      <div className="text-xs font-black text-slate-900 mb-1.5">
                        ₹{prod.price} <span className="text-[10px] text-slate-400 line-through">₹{prod.mrp}</span>
                      </div>
                      <button
                        onClick={() => onAddToCart(prod)}
                        className="w-full bg-amber-400 hover:bg-amber-500 text-slate-900 text-[10px] font-extrabold py-1.5 rounded-md transition shadow-xs cursor-pointer"
                      >
                        + Add 12m
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* FOOTER */}
        <div className="border-t border-slate-200 p-3 bg-slate-100 flex items-center justify-between text-xs">
          <span className="text-slate-600 font-semibold">
            ⚡ Deliveries dispatched from local dark stores within 12 mins
          </span>
          <button
            onClick={onClose}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-1.5 rounded-lg transition cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
