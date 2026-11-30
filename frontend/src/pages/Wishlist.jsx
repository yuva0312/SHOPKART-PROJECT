import React from 'react';
import { Link } from 'react-router-dom';

export default function Wishlist({ wishlist, toggleWishlist, addToCart }) {
  return (
    <div className="max-w-5xl mx-auto p-6 w-full">
      <h1 className="text-2xl font-bold mb-6">Your Wishlist ({wishlist.length})</h1>
      {wishlist.length === 0 ? (
        <div className="bg-white p-8 rounded-lg shadow text-center">
          <p className="text-gray-600 mb-4">Your Wishlist is empty.</p>
          <Link to="/" className="bg-amber-400 px-6 py-2 rounded font-bold inline-block">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlist.map((product) => (
            <div key={product._id || product.id} className="bg-white p-4 rounded-lg shadow flex flex-col justify-between">
              <div>
                <img src={product.image} alt={product.title} className="w-full h-44 object-cover rounded mb-3" />
                <h3 className="font-semibold">{product.title}</h3>
                <div className="text-lg font-bold mt-1">₹{product.price.toLocaleString('en-IN')}</div>
              </div>
              <div className="mt-4 flex space-x-2">
                <button onClick={() => { addToCart(product); toggleWishlist(product); }} className="flex-1 bg-amber-400 py-2 rounded font-semibold text-sm">Move to Cart</button>
                <button onClick={() => toggleWishlist(product)} className="px-3 border rounded text-sm text-red-600">Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}