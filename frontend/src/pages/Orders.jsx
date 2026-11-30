import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const ORDER_STEPS = [
  { key: 'placed', label: 'Order Placed', desc: 'Received & confirmed', icon: '📝' },
  { key: 'packed', label: 'Packed', desc: 'Quality checked & packed', icon: '📦' },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Rider is on the way', icon: '🛵' },
  { key: 'delivered', label: 'Delivered', desc: 'Package handed over', icon: '✅' }
];

// Helper to determine step index based on order status text
const getStepIndex = (status) => {
  if (!status) return 0;
  const s = status.toLowerCase();
  if (s.includes('delivered')) return 3;
  if (s.includes('out') || s.includes('transit') || s.includes('way')) return 2;
  if (s.includes('pack') || s.includes('shipped') || s.includes('prep')) return 1;
  return 0; // Placed / confirmed
};

export default function Orders({ orders = [], fetchOrders, setInvoiceOrder }) {
  const navigate = useNavigate();

  // Track live timers for orders (11-minute quick delivery simulation)
  const [secondsRemaining, setSecondsRemaining] = useState({});

  useEffect(() => {
    // Initialise seconds for orders
    const initialTimers = {};
    orders.forEach(order => {
      const orderId = order._id || order.id || order.orderId;
      if (order.status !== 'Cancelled' && !order.status?.toLowerCase().includes('delivered')) {
        initialTimers[orderId] = 650; // 10 mins 50 secs
      } else {
        initialTimers[orderId] = 0;
      }
    });
    setSecondsRemaining(initialTimers);

    const interval = setInterval(() => {
      setSecondsRemaining(prev => {
        const next = { ...prev };
        let updated = false;
        Object.keys(next).forEach(id => {
          if (next[id] > 0) {
            next[id] -= 1;
            updated = true;
          }
        });
        return updated ? next : prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [orders]);

  const formatTimer = (totalSeconds) => {
    if (!totalSeconds || totalSeconds <= 0) return 'Arriving now';
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs} mins`;
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await fetch(`${API_URL}/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (fetchOrders) fetchOrders();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 w-full font-sans">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Live Order Tracking & History</h1>
          <p className="text-xs text-gray-500 mt-0.5">Real-time status, ETA timer, and tax invoices</p>
        </div>
        <Link
          to="/"
          className="text-xs font-bold text-amber-600 hover:underline flex items-center gap-1"
        >
          <span>←</span> Continue Shopping
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-xl shadow-sm text-center border border-slate-200">
          <span className="text-6xl mb-4 block">📦</span>
          <h2 className="text-xl font-bold text-slate-800 mb-2">No orders placed yet</h2>
          <p className="text-xs text-gray-500 mb-6">Your placed orders and live 11-min tracking will show up here.</p>
          <Link
            to="/"
            className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-bold text-xs inline-block transition"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order, orderIdx) => {
            const rawId = order._id || order.id || order.orderId;
            const displayOrderId = order.orderId || order.id || (rawId ? String(rawId).slice(-8).toUpperCase() : `SK-${orderIdx + 1}`);
            const isCancelled = order.status === 'Cancelled';
            const stepIdx = isCancelled ? -1 : getStepIndex(order.status);
            const isDelivered = stepIdx === 3;
            const timeLeft = secondsRemaining[rawId] || 0;

            const items = order.items || [];
            const total = order.totalAmount || order.total || 0;
            const formattedDate = order.createdAt 
              ? new Date(order.createdAt).toLocaleDateString('en-IN', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : order.date || 'Recent';

            return (
              <div
                key={rawId || orderIdx}
                className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition ${
                  isCancelled 
                    ? 'border-red-200 bg-red-50/10' 
                    : isDelivered 
                      ? 'border-emerald-200' 
                      : 'border-amber-300 ring-1 ring-amber-100'
                }`}
              >
                {/* Header Strip */}
                <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-wrap justify-between items-center gap-3">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">
                      {isCancelled ? '❌' : isDelivered ? '🎉' : '⚡'}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-amber-400">ORDER #{displayOrderId}</span>
                        <span className="text-[10px] bg-slate-800 text-gray-300 px-2 py-0.5 rounded">
                          {formattedDate}
                        </span>
                      </div>
                      <div className="text-xs text-gray-300 mt-0.5">
                        Delivering to: <span className="font-semibold text-white">{order.customerName || 'Customer'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <div className="text-xs text-gray-400">Total Paid</div>
                      <div className="text-sm font-extrabold text-amber-400">₹{total.toLocaleString('en-IN')}</div>
                    </div>
                    <button
                      onClick={() => {
                        setInvoiceOrder(order);
                        navigate('/invoice');
                      }}
                      className="bg-amber-400 hover:bg-amber-500 text-slate-950 font-bold px-3 py-1.5 rounded-lg text-xs flex items-center gap-1 transition"
                    >
                      <span>📄</span>
                      <span>Tax Invoice</span>
                    </button>
                  </div>
                </div>

                {/* Live ETA Banner (Active orders only) */}
                {!isCancelled && !isDelivered && (
                  <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-amber-50 px-5 py-3 border-b border-amber-200 flex flex-wrap justify-between items-center gap-2">
                    <div className="flex items-center space-x-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                      </span>
                      <span className="text-xs font-bold text-slate-800">
                        Estimated Delivery In: <span className="text-amber-700 font-extrabold text-sm font-mono ml-1">{formatTimer(timeLeft)}</span>
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Payment Mode: <strong className="text-slate-800">{order.paymentMethod || 'Online'}</strong>
                    </div>
                  </div>
                )}

                {/* Visual Step-by-Step Order Tracker */}
                <div className="p-5 sm:p-6">
                  {isCancelled ? (
                    <div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg font-semibold flex items-center gap-2">
                      <span>✕</span>
                      <span>This order has been cancelled upon request.</span>
                    </div>
                  ) : (
                    <div className="my-2">
                      <div className="relative">
                        {/* Connecting Line */}
                        <div className="absolute top-5 left-6 right-6 h-1 bg-slate-200 -z-0 hidden sm:block">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-500"
                            style={{ width: `${(stepIdx / (ORDER_STEPS.length - 1)) * 100}%` }}
                          />
                        </div>

                        {/* Steps */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 relative z-10">
                          {ORDER_STEPS.map((step, idx) => {
                            const isCompleted = idx <= stepIdx;
                            const isCurrent = idx === stepIdx;
                            return (
                              <div key={step.key} className="flex flex-col items-center text-center">
                                <div
                                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm transition-all duration-300 ${
                                    isCompleted
                                      ? 'bg-emerald-600 text-white ring-4 ring-emerald-100'
                                      : 'bg-white border-2 border-slate-300 text-slate-400'
                                  }`}
                                >
                                  {isCompleted ? '✓' : step.icon}
                                </div>
                                <div className="mt-2">
                                  <p className={`text-xs font-bold ${isCurrent ? 'text-emerald-700' : isCompleted ? 'text-slate-800' : 'text-slate-400'}`}>
                                    {step.label}
                                  </p>
                                  <p className="text-[10px] text-gray-400 mt-0.5 hidden sm:block">
                                    {step.desc}
                                  </p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Items list preview */}
                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Items in this order</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {items.map((it, itIdx) => (
                        <div key={itIdx} className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                          {it.image ? (
                            <img src={it.image} alt={it.title} className="w-12 h-12 object-cover rounded bg-white border shrink-0" />
                          ) : (
                            <div className="w-12 h-12 bg-slate-200 rounded flex items-center justify-center text-xs text-gray-500 shrink-0">🛍️</div>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-800 line-clamp-1">{it.title}</p>
                            <div className="flex justify-between items-center text-[11px] text-gray-500 mt-0.5">
                              <span>Qty: <strong className="text-slate-700">{it.qty || it.quantity || 1}</strong></span>
                              <span className="font-bold text-slate-900">₹{(Number(it.price) * (it.qty || it.quantity || 1)).toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer options */}
                  <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap justify-between items-center gap-2">
                    <div className="text-[11px] text-slate-500">
                      Shipping to: <strong>{order.address}</strong>
                    </div>
                    {!isCancelled && !isDelivered && (
                      <button
                        onClick={() => updateOrderStatus(rawId, 'Cancelled')}
                        className="text-xs text-red-600 hover:text-red-700 font-semibold hover:underline"
                      >
                        Cancel Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
