import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Cart({
  cart,
  updateQty,
  removeItem,
  subtotal,
  discount,
  deliveryFee,
  tax,
  finalTotal,
  cartCount,
  couponCode,
  setCouponCode,
  discountApplied,
  appliedPromo,
  applyCoupon,
  removeCoupon
}) {
  const navigate = useNavigate();
  const freeDeliveryThreshold = 149;
  const amountNeededForFree = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryProgress = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  return (
    <div className="max-w-5xl mx-auto p-6 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Shopping Cart</h1>
        <Link to="/" className="text-sm font-semibold text-amber-600 hover:underline">
          ← Continue Shopping
        </Link>
      </div>

      {cart.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-slate-200">
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">Your Shopkart Cart is empty</h2>
          <p className="text-gray-500 mb-6 text-sm">Add items from the store to see them here.</p>
          <Link
            to="/"
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-bold inline-block text-sm transition"
          >
            Explore Today's Deals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Items list */}
          <div className="lg:col-span-2 space-y-4">
            {/* Free Delivery alert banner */}
            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl flex items-center justify-between">
              <div>
                {subtotal >= freeDeliveryThreshold ? (
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-600 font-bold text-sm">✓ Free Delivery Unlocked!</span>
                    <span className="text-xs text-emerald-700">Eligible on orders above ₹149</span>
                  </div>
                ) : (
                  <div>
                    <span className="text-xs font-semibold text-emerald-800">
                      Add ₹{amountNeededForFree.toLocaleString('en-IN')} more to qualify for <strong>FREE Delivery</strong>
                    </span>
                    <div className="w-48 bg-emerald-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${deliveryProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
              <span className="text-2xl">⚡</span>
            </div>

            {cart.map((item) => {
              const itemId = item._id || item.id;
              const itemTotal = item.price * (item.qty || 1);
              return (
                <div
                  key={itemId}
                  className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-4">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-20 h-20 object-cover rounded-lg border bg-slate-50 shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {item.brand || 'Shopkart'}
                      </span>
                      <h3 className="font-semibold text-sm text-slate-800 line-clamp-2 max-w-sm">
                        {item.title}
                      </h3>
                      <div className="flex items-baseline gap-2 mt-1">
                        <span className="font-extrabold text-base text-slate-900">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        {item.mrp > item.price && (
                          <span className="text-xs text-gray-400 line-through">
                            ₹{item.mrp.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end space-x-6 border-t sm:border-t-0 pt-3 sm:pt-0">
                    <div className="flex items-center space-x-2 bg-slate-100 rounded-lg p-1">
                      <button
                        onClick={() => updateQty(itemId, -1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm font-bold text-slate-700 hover:bg-slate-200"
                      >
                        -
                      </button>
                      <span className="font-bold text-sm px-2 text-slate-800">{item.qty || 1}</span>
                      <button
                        onClick={() => updateQty(itemId, 1)}
                        className="w-7 h-7 flex items-center justify-center bg-white rounded shadow-sm font-bold text-slate-700 hover:bg-slate-200"
                      >
                        +
                      </button>
                    </div>

                    <div className="text-right min-w-[80px]">
                      <div className="font-bold text-sm text-slate-900">
                        ₹{itemTotal.toLocaleString('en-IN')}
                      </div>
                      <button
                        onClick={() => removeItem(itemId)}
                        className="text-xs text-red-600 hover:underline mt-0.5"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pricing Details Panel */}
          <div className="space-y-4">
            {/* Promo Code Box */}
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Promotions & Coupons</h3>
              {discountApplied ? (
                <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-lg flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-emerald-800">Coupon "{appliedPromo?.code}" Applied!</p>
                    <p className="text-[11px] text-emerald-600">Saved ₹{discount.toLocaleString('en-IN')}</p>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Try SAVE10 or FLAT50"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 text-xs px-3 py-2 border rounded-lg uppercase tracking-wider font-semibold focus:outline-none focus:border-amber-500"
                    />
                    <button
                      onClick={() => applyCoupon(couponCode)}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                    >
                      Apply
                    </button>
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1.5">Use <strong>SAVE10</strong> for 10% off or <strong>FLAT50</strong> for ₹50 off.</p>
                </div>
              )}
            </div>

            {/* Price Details Card */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h2 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b">Price Details</h2>
              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'}):</span>
                  <span className="font-medium text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount ({appliedPromo?.code}):</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}

                <div className="flex justify-between items-center">
                  <span>Delivery Charges:</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE (Order &gt; ₹149)</span>
                    ) : (
                      <span className="font-medium text-slate-900">₹{deliveryFee}</span>
                    )}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Estimated Taxes (GST 5%):</span>
                  <span className="font-medium text-slate-900">₹{tax.toLocaleString('en-IN')}</span>
                </div>

                <hr className="my-3 border-slate-200" />

                <div className="flex justify-between text-base font-extrabold text-slate-900">
                  <span>Total Amount:</span>
                  <span className="text-amber-600">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="block text-center w-full bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-3 rounded-lg mt-6 transition shadow-sm active:scale-98"
              >
                Proceed to Checkout
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-gray-400">
                <span>🔒 Secure checkout powered by Shopkart</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
