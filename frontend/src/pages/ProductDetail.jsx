import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

/* Deterministic review count so it doesn't flicker on re-render */
const reviewCount = (price) => ((price * 7) % 480) + 95;

export default function ProductDetail({ products, onAddToCart }) {
  const { id } = useParams();
  const navigate = useNavigate();

  const [pincode, setPincode]       = useState('');
  const [pincodeMsg, setPincodeMsg] = useState('');
  const [zoomed, setZoomed]         = useState(false);
  const [zoomPos, setZoomPos]       = useState({ x: 50, y: 50 });
  const [addedToCart, setAddedToCart] = useState(false);
  const [qty, setQty]               = useState(1);

  /* ── Find product ─────────────────────────────────────────── */
  const product = useMemo(
    () => products.find(p => p._id === id || p.id === id),
    [products, id]
  );

  if (products.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin h-12 w-12 border-4 border-amber-400 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-5 bg-slate-50">
        <p className="text-5xl">🔍</p>
        <p className="text-2xl font-black text-slate-700">Product not found</p>
        <Link to="/" className="bg-amber-400 hover:bg-amber-500 text-slate-900 font-black px-8 py-3 rounded-xl transition">
          ← Back to Home
        </Link>
      </div>
    );
  }

  /* ── Computed values ──────────────────────────────────────── */
  const discount = product.mrp > product.price
    ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
    : 0;
  const savings  = product.mrp > product.price ? (product.mrp - product.price) : 0;
  const reviews  = reviewCount(product.price);

  const related  = products
    .filter(p => p.category === product.category && p._id !== product._id && p.id !== product.id)
    .slice(0, 8);

  /* ── Handlers ─────────────────────────────────────────────── */
  const handleMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setZoomPos({
      x: ((e.clientX - r.left) / r.width)  * 100,
      y: ((e.clientY - r.top)  / r.height) * 100,
    });
  };

  const handleAddToCart = () => {
    for (let i = 0; i < qty; i++) onAddToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2200);
  };

  const handleBuyNow = () => {
    for (let i = 0; i < qty; i++) onAddToCart(product);
    navigate('/checkout');
  };

  const checkPincode = () => {
    setPincodeMsg(/^\d{6}$/.test(pincode)
      ? '✅ Delivery available! Arrives in 11 minutes.'
      : '❌ Enter a valid 6-digit pincode.');
  };

  /* ── Star renderer ────────────────────────────────────────── */
  const rating = product.rating || 4.5;
  const renderStars = () =>
    Array.from({ length: 5 }, (_, i) => {
      const full = i < Math.floor(rating);
      const half = !full && i < rating;
      return (
        <span key={i} className={`text-xl ${full || half ? 'text-amber-400' : 'text-slate-300'}`}>
          {full ? '★' : half ? '⭐' : '☆'}
        </span>
      );
    });

  /* ── Specs rows ───────────────────────────────────────────── */
  const specs = [
    ['Brand',        product.brand],
    ['Category',     product.category],
    ['Rating',       `★ ${rating} / 5.0`],
    ['Reviews',      `${reviews} verified ratings`],
    ['Availability', product.stock > 0 ? `✅ In Stock (${product.stock} units left)` : '❌ Out of Stock'],
    ['MRP',          `₹${product.mrp?.toLocaleString('en-IN')}`],
    ['Our Price',    `₹${product.price?.toLocaleString('en-IN')}`],
    ['You Save',     savings > 0 ? `₹${savings.toLocaleString('en-IN')} (${discount}% off)` : '—'],
    ['Delivery',     '⚡ 11-Minute Express • FREE'],
  ];

  /* ══════════════════════════════════════════════════════════ */
  return (
    <div className="bg-slate-50 min-h-screen pb-20">

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 sticky top-16 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center gap-1.5 text-xs font-medium text-slate-500 flex-wrap">
          <Link to="/" className="hover:text-amber-500 transition">Home</Link>
          <span className="text-slate-300">›</span>
          <button
            onClick={() => navigate('/')}
            className="hover:text-amber-500 transition"
          >
            {product.category}
          </button>
          <span className="text-slate-300">›</span>
          <span className="text-slate-800 font-semibold truncate max-w-xs">{product.title}</span>
        </div>
      </div>

      {/* ── Main grid ── */}
      <div className="max-w-7xl mx-auto px-4 pt-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

        {/* ══ LEFT — Image panel ══ */}
        <div className="lg:sticky lg:top-28 flex flex-col gap-4">

          {/* Zoom container */}
          <div
            className="relative overflow-hidden rounded-2xl bg-white shadow-xl border border-slate-100 cursor-crosshair"
            style={{ aspectRatio: '1/1' }}
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={handleMouseMove}
          >
            <img
              src={product.image}
              alt={product.title}
              className="w-full h-full object-contain p-8 select-none"
              style={{
                transition: zoomed ? 'none' : 'transform 0.3s ease',
                transform:  zoomed ? `scale(2.5)` : 'scale(1)',
                transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
              }}
              draggable={false}
            />

            {/* Badges */}
            {discount > 0 && (
              <div className="absolute top-4 left-4 bg-red-600 text-white text-sm font-black px-3 py-1.5 rounded-full shadow-lg">
                {discount}% OFF
              </div>
            )}
            <div className="absolute top-4 right-4 bg-[#002f34] text-white text-xs font-black px-3 py-1.5 rounded-full shadow">
              ⚡ 11 min
            </div>
            {!zoomed && (
              <div className="absolute bottom-3 right-3 bg-black/40 backdrop-blur text-white text-[10px] px-2 py-1 rounded-full font-semibold">
                🔍 Hover to zoom
              </div>
            )}
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-3 justify-center">
            <div className="w-16 h-16 rounded-xl border-2 border-amber-400 bg-white shadow overflow-hidden p-1 flex items-center justify-center">
              <img src={product.image} alt="thumb" className="max-h-full object-contain" />
            </div>
          </div>

          {/* Mobile CTA (shown below image on small screens) */}
          <div className="flex gap-3 lg:hidden">
            <button
              onClick={handleAddToCart}
              className={`flex-1 py-3.5 rounded-xl font-black text-sm transition-all active:scale-95 shadow-lg
                ${addedToCart ? 'bg-green-500 text-white' : 'bg-amber-400 text-slate-900 hover:bg-amber-500'}`}
            >
              {addedToCart ? '✓ Added!' : '🛒 Add to Cart'}
            </button>
            <button
              onClick={handleBuyNow}
              className="flex-1 py-3.5 rounded-xl font-black text-sm bg-slate-900 text-white hover:bg-slate-700 transition-all active:scale-95 shadow-lg"
            >
              ⚡ Buy Now
            </button>
          </div>
        </div>

        {/* ══ RIGHT — Info panel ══ */}
        <div className="flex flex-col gap-5">

          {/* Brand + stock */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="bg-slate-900 text-amber-400 text-xs font-black px-3 py-1 rounded-full tracking-widest uppercase">
              {product.brand}
            </span>
            <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
              product.stock > 10 ? 'bg-green-100 text-green-700' :
              product.stock > 0  ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
            }`}>
              {product.stock > 10 ? '✓ In Stock' : product.stock > 0 ? `⚠ Only ${product.stock} left!` : '✗ Out of Stock'}
            </span>
          </div>

          {/* Title */}
          <h1 className="text-2xl lg:text-3xl font-black text-slate-900 leading-tight">
            {product.title}
          </h1>

          {/* Rating row */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-0.5">{renderStars()}</div>
            <span className="font-black text-amber-600">{rating}</span>
            <span className="text-xs text-slate-500 font-medium">({reviews} ratings)</span>
            <span className="h-4 w-px bg-slate-300" />
            <span className="text-xs text-blue-600 font-semibold cursor-pointer hover:underline">View all reviews</span>
          </div>

          {/* Price card */}
          <div
            className="rounded-2xl p-5 border"
            style={{ background: 'linear-gradient(135deg,#f0fdf4,#ecfdf5)', borderColor: '#bbf7d0' }}
          >
            <div className="flex items-baseline gap-3 flex-wrap mb-2">
              <span className="text-4xl font-black text-slate-900">
                ₹{product.price?.toLocaleString('en-IN')}
              </span>
              {product.mrp > product.price && (
                <span className="text-xl text-slate-400 line-through font-medium">
                  ₹{product.mrp?.toLocaleString('en-IN')}
                </span>
              )}
              {discount > 0 && (
                <span className="bg-red-600 text-white text-sm font-black px-3 py-0.5 rounded-full shadow">
                  {discount}% OFF
                </span>
              )}
            </div>
            {savings > 0 && (
              <p className="text-green-700 font-bold text-sm">
                🎉 You save ₹{savings.toLocaleString('en-IN')} on this order!
              </p>
            )}
            <p className="text-xs text-slate-500 mt-1">Inclusive of all taxes · Free delivery</p>
          </div>

          {/* Delivery + Pincode */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="bg-amber-400 text-slate-900 text-xs font-black px-3 py-1.5 rounded-xl shadow flex items-center gap-1">
                ⚡ 11-Minute Delivery
              </span>
              <span className="bg-blue-50 text-blue-700 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1">
                🚚 FREE Delivery
              </span>
              <span className="bg-purple-50 text-purple-700 text-xs font-bold px-3 py-1.5 rounded-xl flex items-center gap-1">
                🔄 7-Day Returns
              </span>
            </div>

            <div>
              <p className="text-xs font-bold text-slate-600 mb-2">📍 Check delivery at your pincode</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={e => { setPincode(e.target.value.replace(/\D/g,'')); setPincodeMsg(''); }}
                  onKeyDown={e => e.key === 'Enter' && checkPincode()}
                  placeholder="6-digit pincode"
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium outline-none focus:ring-2 focus:ring-amber-400 transition"
                />
                <button
                  onClick={checkPincode}
                  className="bg-slate-900 hover:bg-slate-700 text-white px-5 py-2.5 rounded-xl text-sm font-black transition active:scale-95"
                >
                  Check
                </button>
              </div>
              {pincodeMsg && (
                <p className={`text-xs font-semibold mt-2 ${pincodeMsg.startsWith('✅') ? 'text-green-600' : 'text-red-500'}`}>
                  {pincodeMsg}
                </p>
              )}
            </div>
          </div>

          {/* Quantity + CTA */}
          <div className="space-y-3">
            <div className="flex items-center gap-4">
              <span className="text-sm font-bold text-slate-600">Qty:</span>
              <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-lg bg-white shadow text-lg font-black text-slate-700 hover:bg-amber-50 transition flex items-center justify-center"
                >−</button>
                <span className="w-8 text-center font-black text-slate-900">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.stock || 10, q + 1))}
                  className="w-8 h-8 rounded-lg bg-white shadow text-lg font-black text-slate-700 hover:bg-amber-50 transition flex items-center justify-center"
                >+</button>
              </div>
            </div>

            <div className="hidden lg:flex gap-3">
              <button
                onClick={handleAddToCart}
                className={`flex-1 py-4 rounded-xl font-black text-sm transition-all active:scale-95 shadow-lg
                  ${addedToCart ? 'bg-green-500 text-white shadow-green-500/30' : 'bg-amber-400 text-slate-900 hover:bg-amber-500 shadow-amber-400/30'}`}
              >
                {addedToCart ? '✓ Added to Cart!' : '🛒 Add to Cart'}
              </button>
              <button
                onClick={handleBuyNow}
                className="flex-1 py-4 rounded-xl font-black text-sm bg-slate-900 text-white hover:bg-slate-700 transition-all active:scale-95 shadow-lg shadow-slate-900/20"
              >
                ⚡ Buy Now
              </button>
            </div>
          </div>

          {/* Key Specifications */}
          <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
            <div className="bg-slate-900 px-5 py-3.5 flex items-center gap-2">
              <span className="text-amber-400 font-black text-sm uppercase tracking-widest">Key Specifications</span>
            </div>
            <div className="divide-y divide-slate-100">
              {specs.map(([k, v]) => (
                <div key={k} className="flex px-5 py-3 text-sm hover:bg-slate-50 transition">
                  <span className="w-36 shrink-0 text-slate-500 font-semibold">{k}</span>
                  <span className="text-slate-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5">
            <h3 className="font-black text-sm uppercase tracking-widest text-slate-900 mb-3">About This Product</h3>
            <p className="text-sm text-slate-600 leading-relaxed">{product.desc}</p>
            {product.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                {product.tags.map((t, i) => (
                  <span key={i} className="bg-amber-50 text-amber-700 border border-amber-200 text-xs font-semibold px-2.5 py-1 rounded-full">
                    #{t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: '🛡️', title: 'Genuine Product', sub: '100% Authentic' },
              { icon: '🔄', title: 'Easy Returns',    sub: '7-Day Policy'  },
              { icon: '🔒', title: 'Secure Payment',  sub: 'UPI / COD'     },
            ].map(b => (
              <div key={b.title} className="bg-white border border-slate-200 rounded-xl p-3 text-center">
                <div className="text-2xl mb-1">{b.icon}</div>
                <div className="text-xs font-bold text-slate-800">{b.title}</div>
                <div className="text-[10px] text-slate-500">{b.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Related Products ── */}
      {related.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-slate-900">
              More from <span className="text-amber-500">{product.category}</span>
            </h2>
            <button
              onClick={() => navigate('/')}
              className="text-sm font-bold text-amber-600 hover:underline"
            >
              See all →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {related.map(rel => {
              const rd = rel.mrp > rel.price
                ? Math.round(((rel.mrp - rel.price) / rel.mrp) * 100)
                : 0;
              return (
                <Link
                  key={rel._id || rel.id}
                  to={`/product/${rel._id || rel.id}`}
                  className="bg-white border border-slate-200 rounded-xl p-3 flex flex-col hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 group"
                >
                  <div className="relative h-28 overflow-hidden rounded-lg bg-slate-50 flex items-center justify-center mb-2">
                    <img
                      src={rel.image}
                      alt={rel.title}
                      className="max-h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                    {rd > 0 && (
                      <span className="absolute top-1 left-1 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded">
                        {rd}%
                      </span>
                    )}
                  </div>
                  <h4 className="text-xs font-semibold text-slate-800 line-clamp-2 mb-auto">{rel.title}</h4>
                  <div className="mt-2">
                    <div className="flex items-baseline gap-1">
                      <span className="text-sm font-black text-slate-900">₹{rel.price?.toLocaleString('en-IN')}</span>
                      {rel.mrp > rel.price && (
                        <span className="text-[10px] text-slate-400 line-through">₹{rel.mrp?.toLocaleString('en-IN')}</span>
                      )}
                    </div>
                    <button
                      onClick={e => { e.preventDefault(); onAddToCart(rel); }}
                      className="mt-1.5 w-full bg-amber-400 hover:bg-amber-500 text-slate-900 py-1.5 rounded-lg text-[11px] font-bold transition active:scale-95"
                    >
                      Add to Cart
                    </button>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
