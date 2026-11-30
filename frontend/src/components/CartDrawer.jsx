import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function CartDrawer({
  isOpen,
  onClose,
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

  if (!isOpen) return null;

  const freeDeliveryThreshold = 149;
  const amountNeededForFree = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryProgress = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 bg-slate-900 text-white flex items-center justify-between shadow">
            <div className="flex items-center space-x-2">
              <span className="text-xl">🛒</span>
              <h2 className="text-lg font-bold">Shopping Cart ({cartCount})</h2>
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-full text-gray-300 hover:text-white hover:bg-slate-800 transition"
              aria-label="Close cart drawer"
            >
              ✕
            </button>
          </div>

          {/* Free delivery banner */}
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5">
            {subtotal >= freeDeliveryThreshold ? (
              <div className="flex items-center text-xs font-semibold text-emerald-800">
                <span className="mr-1.5">🎉</span>
                <span>You unlocked <strong>FREE Delivery</strong> on this order!</span>
              </div>
            ) : (
              <div>
                <p className="text-xs text-amber-900 font-medium">
                  Add <strong>₹{amountNeededForFree.toLocaleString('en-IN')}</strong> more for <strong>FREE Delivery</strong> (orders above ₹149)
                </p>
                <div className="w-full bg-amber-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className="bg-amber-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${deliveryProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
                <span className="text-5xl mb-3">🛍️</span>
                <p className="font-semibold text-slate-800 text-base">Your cart is empty</p>
                <p className="text-xs text-gray-400 mt-1 mb-4">Looks like you haven't added anything to your cart yet.</p>
                <button
                  onClick={onClose}
                  className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-5 py-2 rounded-lg font-bold text-xs transition"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              cart.map((item) => {
                const itemId = item._id || item.id;
                return (
                  <div key={itemId} className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-16 h-16 object-cover rounded-lg bg-white shrink-0 border"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-semibold text-slate-800 line-clamp-1">{item.title}</h4>
                        <button
                          onClick={() => removeItem(itemId)}
                          className="text-xs text-gray-400 hover:text-red-500 ml-2"
                          title="Remove item"
                        >
                          ✕
                        </button>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">{item.brand || 'Shopkart'}</p>
                      
                      <div className="flex items-center justify-between mt-2">
                        <div className="text-xs font-bold text-slate-900">
                          ₹{(item.price * (item.qty || 1)).toLocaleString('en-IN')}
                          {item.qty > 1 && (
                            <span className="text-[10px] text-gray-400 font-normal ml-1">
                              (₹{item.price}/ea)
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-1.5 bg-white border border-slate-300 rounded-lg p-0.5">
                          <button
                            onClick={() => updateQty(itemId, -1)}
                            className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-700 hover:bg-slate-100 rounded"
                          >
                            -
                          </button>
                          <span className="text-xs font-bold px-1.5 text-slate-800">{item.qty || 1}</span>
                          <button
                            onClick={() => updateQty(itemId, 1)}
                            className="w-5 h-5 flex items-center justify-center text-xs font-bold text-slate-700 hover:bg-slate-100 rounded"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer / Summary */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-slate-50 space-y-3">
              {/* Promo code */}
              <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                {discountApplied ? (
                  <div className="flex items-center justify-between text-xs text-emerald-700">
                    <span className="font-semibold">Coupon <strong>{appliedPromo?.code || 'SAVE10'}</strong> applied (-₹{discount.toLocaleString('en-IN')})</span>
                    <button 
                      onClick={removeCoupon}
                      className="text-red-500 font-bold hover:underline ml-2"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Promo code (SAVE10, FLAT50)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-1 text-xs px-2.5 py-1.5 border border-slate-300 rounded focus:outline-none focus:border-amber-500 uppercase"
                    />
                    <button
                      onClick={() => applyCoupon(couponCode)}
                      className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold px-3 py-1.5 rounded"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Itemized pricing breakdown */}
              <div className="space-y-1 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-medium text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Discount:</span>
                    <span>-₹{discount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span>Delivery Charges:</span>
                  <span>
                    {deliveryFee === 0 ? (
                      <span className="text-emerald-600 font-bold">FREE (Above ₹149)</span>
                    ) : (
                      <span className="font-medium text-slate-900">₹{deliveryFee}</span>
                    )}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Taxes (GST 5%):</span>
                  <span className="font-medium text-slate-900">₹{tax.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-2 border-t border-slate-200">
                  <span>Total Amount:</span>
                  <span className="text-amber-600">₹{finalTotal.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-1">
                <Link
                  to="/cart"
                  onClick={onClose}
                  className="flex-1 text-center bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold py-2 rounded-lg text-xs"
                >
                  View Full Cart
                </Link>
                <button
                  onClick={() => {
                    onClose();
                    navigate('/checkout');
                  }}
                  className="flex-1 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold py-2 rounded-lg text-xs transition shadow-sm"
                >
                  Proceed to Checkout →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
