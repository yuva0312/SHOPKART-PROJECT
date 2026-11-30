import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';
const CATEGORIES = ['Mobiles', 'Electronics', 'Laptops', 'Fashion'];

export default function Admin({ products, fetchProducts, orders, fetchOrders }) {
  const [adminTab, setAdminTab] = useState('products');
  const [newProd, setNewProd] = useState({ title: '', category: 'Mobiles', price: '', mrp: '', stock: '10', image: '', desc: '' });

  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newProd.title || !newProd.price || !newProd.image) return;
    const productToAdd = {
      title: newProd.title,
      category: newProd.category,
      price: Number(newProd.price),
      mrp: Number(newProd.mrp) || Math.round(Number(newProd.price) * 1.2),
      stock: Number(newProd.stock) || 10,
      rating: 4.5,
      image: newProd.image,
      desc: newProd.desc || 'No description provided.',
      reviews: []
    };

    await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(productToAdd)
    });
    fetchProducts();
    setNewProd({ title: '', category: 'Mobiles', price: '', mrp: '', stock: '10', image: '', desc: '' });
  };

  const handleDeleteProduct = async (id) => {
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchProducts();
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    await fetch(`${API_URL}/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    fetchOrders();
  };

  const totalRevenue = orders.filter((o) => o.status !== 'Cancelled').reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="max-w-5xl mx-auto p-6 w-full space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">Admin Dashboard (MongoDB)</h1>
          <p className="text-sm text-gray-600">Total Revenue: <strong className="text-green-600">₹{totalRevenue.toLocaleString('en-IN')}</strong> • Total Orders: <strong>{orders.length}</strong></p>
        </div>
        <div className="flex space-x-2">
          <button onClick={() => setAdminTab('products')} className={`px-4 py-2 rounded font-semibold text-sm ${adminTab === 'products' ? 'bg-amber-400 text-slate-900' : 'bg-white border'}`}>
            Products ({products.length})
          </button>
          <button onClick={() => setAdminTab('orders')} className={`px-4 py-2 rounded font-semibold text-sm ${adminTab === 'orders' ? 'bg-amber-400 text-slate-900' : 'bg-white border'}`}>
            Orders ({orders.length})
          </button>
          <Link to="/" className="bg-slate-800 text-white px-4 py-2 rounded font-semibold text-sm">Back to Store</Link>
        </div>
      </div>

      {adminTab === 'products' ? (
        <>
          <form onSubmit={handleAddProduct} className="bg-white p-6 rounded-lg shadow space-y-4">
            <h2 className="text-lg font-bold">Add New Product to Database</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" required placeholder="Product Title" value={newProd.title} onChange={(e) => setNewProd({...newProd, title: e.target.value})} className="border p-2.5 rounded text-sm" />
              <select value={newProd.category} onChange={(e) => setNewProd({...newProd, category: e.target.value})} className="border p-2.5 rounded text-sm">
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <input type="number" required placeholder="Selling Price (₹)" value={newProd.price} onChange={(e) => setNewProd({...newProd, price: e.target.value})} className="border p-2.5 rounded text-sm" />
              <input type="number" placeholder="MRP Price (₹)" value={newProd.mrp} onChange={(e) => setNewProd({...newProd, mrp: e.target.value})} className="border p-2.5 rounded text-sm" />
              <input type="number" required placeholder="Stock Quantity" value={newProd.stock} onChange={(e) => setNewProd({...newProd, stock: e.target.value})} className="border p-2.5 rounded text-sm" />
              <input type="url" required placeholder="Image URL" value={newProd.image} onChange={(e) => setNewProd({...newProd, image: e.target.value})} className="border p-2.5 rounded text-sm" />
            </div>
            <textarea placeholder="Product description..." value={newProd.desc} onChange={(e) => setNewProd({...newProd, desc: e.target.value})} className="border p-2.5 rounded text-sm w-full" rows="2"></textarea>
            <button type="submit" className="bg-amber-500 hover:bg-amber-600 font-bold px-6 py-2.5 rounded text-slate-900">Save Product to MongoDB</button>
          </form>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-bold mb-4">Database Inventory ({products.length})</h2>
            <div className="space-y-3">
              {products.map(p => (
                <div key={p._id || p.id} className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center space-x-4">
                    <img src={p.image} alt={p.title} className="w-14 h-14 object-cover rounded" />
                    <div>
                      <h4 className="font-semibold text-sm">{p.title}</h4>
                      <span className="text-xs text-gray-500">₹{p.price.toLocaleString('en-IN')} • Stock: <strong>{p.stock ?? 10}</strong></span>
                    </div>
                  </div>
                  <button onClick={() => handleDeleteProduct(p._id || p.id)} className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded text-xs font-bold">Delete</button>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="bg-white p-6 rounded-lg shadow space-y-4">
          <h2 className="text-lg font-bold">MongoDB Orders Management</h2>
          {orders.map((ord) => (
            <div key={ord._id || ord.id} className="border rounded-lg p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <div className="font-bold text-sm">{ord.id} — ₹{ord.total.toLocaleString('en-IN')}</div>
                <div className="text-xs text-gray-600">Customer: {ord.address?.fullName} ({ord.address?.city}) • {ord.date}</div>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xs font-semibold">Status:</span>
                <select value={ord.status} onChange={(e) => updateOrderStatus(ord.id, e.target.value)} className="border rounded px-2.5 py-1.5 text-xs font-bold bg-gray-50">
                  <option value="Order Placed">Order Placed</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Out for Delivery">Out for Delivery</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}