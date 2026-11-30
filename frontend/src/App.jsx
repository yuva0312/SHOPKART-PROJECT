import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Splash             from './components/Splash';
import Navbar             from './components/Navbar';
import Home               from './components/Home';
import QuickDeliveryModal from './components/ZeptoModal';
import CartDrawer         from './components/CartDrawer';
import Cart               from './pages/Cart';
import Checkout           from './pages/Checkout';
import Orders             from './pages/Orders';
import Wishlist           from './pages/Wishlist';
import Invoice            from './pages/Invoice';
import Admin              from './pages/Admin';
import Login              from './pages/Login';
import ProductDetail      from './pages/ProductDetail';

export default function App() {
  // ── Splash ──────────────────────────────────────────────────────────────
  const [showSplash, setShowSplash] = useState(true);

  // ── Auth ─────────────────────────────────────────────────────────────────
  const [user, setUser] = useState(null);

  // ── Products ─────────────────────────────────────────────────────────────
  const [products, setProducts] = useState([]);

  const fetchProducts = useCallback(() => {
    fetch('http://localhost:5000/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(err => console.error('Error fetching products:', err));
  }, []);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  // ── Orders ───────────────────────────────────────────────────────────────
  const [orders, setOrders] = useState([]);

  const fetchOrders = useCallback(() => {
    fetch('http://localhost:5000/api/orders')
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error('Error fetching orders:', err));
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  // ── Cart & Drawer ─────────────────────────────────────────────────────────
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const handleAddToCart = (product) => {
    const productId = product._id || product.id;
    setCart(prev => {
      const existing = prev.find(item => (item._id || item.id) === productId);
      if (existing) {
        return prev.map(item =>
          (item._id || item.id) === productId ? { ...item, qty: (item.qty || 1) + 1 } : item
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const updateQty = (id, delta) => {
    setCart(prev =>
      prev
        .map(item => ((item._id || item.id) === id ? { ...item, qty: (item.qty || 1) + delta } : item))
        .filter(item => (item.qty || 1) > 0)
    );
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => (item._id || item.id) !== id));
  };

  // ── Promo Codes & Itemized Pricing ────────────────────────────────────────
  const [couponCode, setCouponCode]           = useState('');
  const [discountApplied, setDiscountApplied] = useState(false);
  const [appliedPromo, setAppliedPromo]       = useState(null);

  const applyCoupon = (codeToApply) => {
    const code = (codeToApply || couponCode).trim().toUpperCase();
    if (code === 'SAVE10') {
      setDiscountApplied(true);
      setAppliedPromo({ code: 'SAVE10', type: 'PERCENT', value: 10 });
    } else if (code === 'FLAT50') {
      setDiscountApplied(true);
      setAppliedPromo({ code: 'FLAT50', type: 'FLAT', value: 50 });
    } else {
      alert('Invalid promo code. You can use SAVE10 (10% off) or FLAT50 (₹50 off).');
    }
  };

  const removeCoupon = () => {
    setDiscountApplied(false);
    setAppliedPromo(null);
    setCouponCode('');
  };

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
  }, [cart]);

  const cartCount = useMemo(() => {
    return cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (!discountApplied || !appliedPromo || cartSubtotal === 0) return 0;
    if (appliedPromo.type === 'PERCENT') {
      return Math.round((cartSubtotal * appliedPromo.value) / 100);
    }
    return Math.min(cartSubtotal, appliedPromo.value);
  }, [cartSubtotal, discountApplied, appliedPromo]);

  const deliveryFee = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= 149 ? 0 : 40;
  }, [cartSubtotal]);

  const estimatedTax = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    const taxableAmount = Math.max(0, cartSubtotal - discountAmount);
    return Math.round(taxableAmount * 0.05);
  }, [cartSubtotal, discountAmount]);

  const finalTotal = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return Math.max(0, cartSubtotal - discountAmount + deliveryFee + estimatedTax);
  }, [cartSubtotal, discountAmount, deliveryFee, estimatedTax]);

  // ── Wishlist ──────────────────────────────────────────────────────────────
  const [wishlist, setWishlist] = useState([]);

  const toggleWishlist = (product) => {
    const prodId = product._id || product.id;
    setWishlist(prev => {
      const exists = prev.find(p => (p._id || p.id) === prodId);
      return exists ? prev.filter(p => (p._id || p.id) !== prodId) : [...prev, product];
    });
  };

  // ── Search / Filter ───────────────────────────────────────────────────────
  const [searchQuery, setSearchQuery]           = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedBrand, setSelectedBrand]       = useState(null);

  // ── 12-Mins Quick Modal State ─────────────────────────────────────────────
  const [isQuickOpen, setIsQuickOpen] = useState(false);

  // ── Invoice ───────────────────────────────────────────────────────────────
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // ── Standard Default Checkout Address ─────────────────────────────────────
  const [address, setAddress] = useState({
    fullName: '',
    phone: '',
    pincode: '',
    city: '',
    street: ''
  });
  const [savedAddresses, setSavedAddresses] = useState([]);

  // ── Splash done ───────────────────────────────────────────────────────────
  const handleSplashDone = useCallback(() => setShowSplash(false), []);

  if (showSplash) {
    return <Splash onDone={handleSplashDone} />;
  }

  // ── Shared Navbar props ───────────────────────────────────────────────────
  const navbarProps = {
    user,
    setUser,
    cartCount,
    wishlistCount: wishlist.length,
    ordersCount:   orders.length,
    products,
    search:    searchQuery,
    setSearch: setSearchQuery,
    onOpenCartDrawer: () => setIsCartOpen(true),
    onOpenQuickModal: () => setIsQuickOpen(true)
  };

  const sharedCartProps = {
    cart,
    updateQty,
    removeItem,
    subtotal: cartSubtotal,
    discount: discountAmount,
    deliveryFee,
    tax: estimatedTax,
    finalTotal,
    cartCount,
    couponCode,
    setCouponCode,
    discountApplied,
    appliedPromo,
    applyCoupon,
    removeCoupon
  };

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans">
        {/* Working Shopping Cart Drawer */}
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          {...sharedCartProps}
        />

        {/* 12-Min Quick Delivery Modal with 13 Categories */}
        <QuickDeliveryModal
          isOpen={isQuickOpen}
          onClose={() => setIsQuickOpen(false)}
          onSelectCategory={(catName) => {
            setSelectedCategory(catName);
            setSelectedBrand(null);
          }}
          onAddToCart={handleAddToCart}
          products={products}
        />

        {/* Navbar */}
        <Routes>
          <Route path="/login" element={null} />
          <Route path="*" element={<Navbar {...navbarProps} />} />
        </Routes>

        <Routes>
          {/* Login / Signup */}
          <Route
            path="/login"
            element={
              user ? <Navigate to="/" replace /> : <Login setUser={setUser} />
            }
          />

          {/* Home */}
          <Route
            path="/"
            element={
              <Home
                products={products}
                search={searchQuery}
                setSearch={setSearchQuery}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                selectedBrand={selectedBrand}
                setSelectedBrand={setSelectedBrand}
                onAddToCart={handleAddToCart}
                toggleWishlist={toggleWishlist}
                wishlist={wishlist}
                onOpenQuickModal={() => setIsQuickOpen(true)}
              />
            }
          />

          {/* Product Detail */}
          <Route
            path="/product/:id"
            element={
              <ProductDetail
                products={products}
                onAddToCart={handleAddToCart}
              />
            }
          />

          {/* Dedicated Cart Page */}
          <Route
            path="/cart"
            element={
              <Cart {...sharedCartProps} />
            }
          />

          {/* Checkout & Payment */}
          <Route
            path="/checkout"
            element={
              <Checkout
                cart={cart}
                subtotal={cartSubtotal}
                discount={discountAmount}
                deliveryFee={deliveryFee}
                tax={estimatedTax}
                finalTotal={finalTotal}
                cartCount={cartCount}
                address={address}
                setAddress={setAddress}
                savedAddresses={savedAddresses}
                setSavedAddresses={setSavedAddresses}
                setOrders={setOrders}
                orders={orders}
                setCart={setCart}
                setDiscountApplied={setDiscountApplied}
                setCouponCode={setCouponCode}
              />
            }
          />

          {/* Orders */}
          <Route
            path="/orders"
            element={
              <Orders
                orders={orders}
                fetchOrders={fetchOrders}
                setInvoiceOrder={setInvoiceOrder}
              />
            }
          />

          {/* Invoice */}
          <Route
            path="/invoice"
            element={<Invoice invoiceOrder={invoiceOrder} />}
          />

          {/* Wishlist */}
          <Route
            path="/wishlist"
            element={
              <Wishlist
                wishlist={wishlist}
                toggleWishlist={toggleWishlist}
                addToCart={handleAddToCart}
              />
            }
          />

          {/* Admin */}
          <Route
            path="/admin"
            element={
              <Admin
                products={products}
                fetchProducts={fetchProducts}
                orders={orders}
                fetchOrders={fetchOrders}
              />
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}
