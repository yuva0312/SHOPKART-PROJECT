import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function Invoice({ invoiceOrder }) {
  const navigate = useNavigate();

  if (!invoiceOrder) {
    return (
      <div className="max-w-md mx-auto p-8 text-center bg-white rounded-xl shadow-sm border mt-12">
        <span className="text-5xl mb-3 block">📄</span>
        <h2 className="text-lg font-bold text-slate-800">No Invoice Selected</h2>
        <p className="text-xs text-gray-500 mt-1 mb-5">Please select an order from your Orders page to view or download its invoice.</p>
        <Link to="/orders" className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-5 py-2.5 rounded-lg font-bold text-xs inline-block transition">
          Go to Returns & Orders
        </Link>
      </div>
    );
  }

  const orderId = invoiceOrder.orderId || invoiceOrder.id || (invoiceOrder._id ? String(invoiceOrder._id).slice(-8).toUpperCase() : 'SK-UNKNOWN');
  const orderDate = invoiceOrder.createdAt 
    ? new Date(invoiceOrder.createdAt).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : invoiceOrder.date || 'Recent';

  const items = invoiceOrder.items || [];
  const totalAmount = invoiceOrder.totalAmount || invoiceOrder.total || 0;
  
  // Calculate itemized breakdown
  const subtotal = items.reduce((sum, it) => sum + (Number(it.price) * (it.qty || it.quantity || 1)), 0) || totalAmount;
  // Calculate GST (5% standard e-commerce aggregate rate)
  const taxableValue = Math.round(subtotal / 1.05);
  const gstAmount = subtotal - taxableValue;
  const cgst = Math.round(gstAmount / 2);
  const sgst = gstAmount - cgst;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 w-full font-sans">
      {/* Top action bar (hidden during print) */}
      <div className="no-print flex flex-wrap justify-between items-center gap-3 mb-6 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <button
          onClick={() => navigate('/orders')}
          className="text-xs font-bold text-slate-700 hover:text-amber-600 flex items-center gap-1.5 transition"
        >
          <span>←</span> Back to Returns & Orders
        </button>
        <div className="flex gap-2">
          <button
            onClick={handlePrint}
            className="bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-2 shadow-sm transition"
          >
            <span>🖨️</span> Print / Save PDF
          </button>
        </div>
      </div>

      {/* Invoice Document Box */}
      <div className="bg-white p-6 sm:p-10 rounded-2xl shadow-sm border border-slate-300 print:border-none print:shadow-none print:p-0">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-6 border-b-2 border-slate-900 gap-4">
          <div>
            <div className="flex items-center space-x-1.5">
              <span className="text-3xl font-black tracking-tight text-slate-900">
                SHOP<span className="text-amber-500">KART</span>
              </span>
              <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-1.5 py-0.5 rounded tracking-wider uppercase">
                Official
              </span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1">Shopkart India Pvt. Ltd. • GSTIN: 29AAFCS0142A1Z5</p>
            <p className="text-[10px] text-gray-400">Outer Ring Road, Bengaluru, Karnataka, India - 560103</p>
          </div>

          <div className="text-left sm:text-right">
            <span className="inline-block bg-slate-900 text-amber-400 text-[10px] font-black uppercase px-2.5 py-1 rounded tracking-wider mb-1">
              TAX INVOICE / BILL OF SUPPLY
            </span>
            <div className="text-sm font-bold text-slate-900">Invoice No: <span className="font-mono text-amber-600">INV-{orderId}</span></div>
            <div className="text-xs text-gray-500">Order ID: <span className="font-mono">{orderId}</span></div>
            <div className="text-xs text-gray-500">Date: {orderDate}</div>
          </div>
        </div>

        {/* Customer & Shipping Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-200 text-xs">
          <div>
            <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">Billed & Shipped To:</h4>
            <div className="font-bold text-slate-900 text-sm">{invoiceOrder.customerName || 'Customer'}</div>
            <div className="text-slate-600 mt-1 leading-relaxed">{invoiceOrder.address || 'Address provided during order checkout'}</div>
            <div className="text-slate-600 mt-1">Phone: <span className="font-semibold text-slate-800">{invoiceOrder.phone || 'N/A'}</span></div>
          </div>

          <div className="sm:text-right">
            <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5">Payment & Delivery Info:</h4>
            <div className="text-slate-700">Payment Mode: <strong className="text-slate-900">{invoiceOrder.paymentMethod || 'Online'}</strong></div>
            <div className="text-slate-700 mt-1">Payment Status: <strong className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Paid / Confirmed</strong></div>
            <div className="text-slate-700 mt-1">Delivery Speed: <strong className="text-amber-700">11-Minute Fast Delivery</strong></div>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="py-6">
          <h4 className="font-bold text-slate-900 text-sm mb-3">Itemized Details</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Item Description</th>
                  <th className="py-2.5 px-3">Brand</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total (INR)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {items.map((item, idx) => {
                  const qty = item.qty || item.quantity || 1;
                  const itemTotal = Number(item.price) * qty;
                  return (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{idx + 1}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800 max-w-xs">{item.title}</td>
                      <td className="py-3 px-3 text-slate-500">{item.brand || 'Shopkart'}</td>
                      <td className="py-3 px-3 text-center font-bold text-slate-800">{qty}</td>
                      <td className="py-3 px-3 text-right text-slate-700">₹{Number(item.price).toLocaleString('en-IN')}</td>
                      <td className="py-3 px-3 text-right font-bold text-slate-900">₹{itemTotal.toLocaleString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Financial & GST Breakdown */}
        <div className="flex flex-col sm:flex-row justify-between items-start pt-4 border-t border-slate-200 gap-6">
          <div className="text-[11px] text-slate-500 space-y-1 max-w-sm">
            <p className="font-bold text-slate-700">Terms & Conditions:</p>
            <p>1. Goods sold are warranted by manufacturers according to their warranty policy.</p>
            <p>2. Hassle-free 7-day return and exchange policy applies.</p>
            <p>3. This is a computer-generated tax invoice and requires no physical signature.</p>
          </div>

          <div className="w-full sm:w-64 space-y-2 text-xs">
            <div className="flex justify-between text-slate-600">
              <span>Taxable Value:</span>
              <span className="font-medium text-slate-900">₹{taxableValue.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>CGST (2.5%):</span>
              <span className="font-medium text-slate-900">₹{cgst.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>SGST (2.5%):</span>
              <span className="font-medium text-slate-900">₹{sgst.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery Charges:</span>
              <span className="font-bold text-emerald-600">FREE</span>
            </div>
            <hr className="my-2 border-slate-200" />
            <div className="flex justify-between text-base font-extrabold text-slate-900">
              <span>Total Paid:</span>
              <span className="text-amber-600">₹{totalAmount.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-6 border-t border-dashed border-slate-200 text-center text-[10px] text-gray-400">
          Thank you for shopping with <strong className="text-slate-600">SHOPKART</strong>! Need support? Contact support@shopkart.com or 1800-SHOP-KART.
        </div>
      </div>
    </div>
  );
}
