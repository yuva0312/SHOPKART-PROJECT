import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

const DEFAULT_SAVED_ADDRESSES = [
  {
    fullName: "Alex Sharma",
    phone: "9876543210",
    pincode: "560001",
    city: "Bengaluru, Karnataka",
    street: "Flat 402, Green Glen Layout, Bellandur",
    type: "Home"
  },
  {
    fullName: "Alex Sharma",
    phone: "9876543210",
    pincode: "560103",
    city: "Bengaluru, Karnataka",
    street: "Tech Park Block B, Outer Ring Road",
    type: "Work"
  }
];

export default function Checkout({
  cart,
  subtotal,
  discount,
  deliveryFee,
  tax,
  finalTotal,
  cartCount,
  address,
  setAddress,
  savedAddresses = [],
  setSavedAddresses,
  setOrders,
  orders = [],
  setCart,
  setDiscountApplied,
  setCouponCode
}) {
  const navigate = useNavigate();

  // Combine initial default addresses with state if empty
  const activeSavedAddresses = savedAddresses.length > 0 ? savedAddresses : DEFAULT_SAVED_ADDRESSES;

  const [selectedAddrIndex, setSelectedAddrIndex] = useState(0);
  const [useNewAddress, setUseNewAddress] = useState(false);
  const [newAddress, setNewAddress] = useState({
    fullName: '',
    phone: '',
    pincode: '',
    city: '',
    street: '',
    type: 'Home'
  });

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // 'UPI', 'CARD', 'NETBANKING', 'COD'
  const [upiId, setUpiId] = useState('');
  const [cardDetails, setCardDetails] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  });
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  
  // Processing & simulated state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Pre-select first address if not yet set
  React.useEffect(() => {
    if (!address.street && activeSavedAddresses.length > 0 && !useNewAddress) {
      setAddress(activeSavedAddresses[0]);
    }
  }, []);

  const handleSelectSavedAddress = (addr, idx) => {
    setSelectedAddrIndex(idx);
    setUseNewAddress(false);
    setAddress(addr);
  };

  const validatePayment = () => {
    if (paymentMethod === 'UPI') {
      if (!upiId || !upiId.includes('@')) {
        return "Please enter a valid UPI ID (e.g., yourname@okhdfcbank or 9876543210@paytm)";
      }
    } else if (paymentMethod === 'CARD') {
      const cleanNum = cardDetails.number.replace(/\s+/g, '');
      if (cleanNum.length < 15) {
        return "Please enter a valid 16-digit Card Number";
      }
      if (!cardDetails.name.trim()) {
        return "Please enter Name on Card";
      }
      if (!cardDetails.expiry || !cardDetails.expiry.includes('/')) {
        return "Please enter a valid Expiry (MM/YY)";
      }
      if (!cardDetails.cvv || cardDetails.cvv.length < 3) {
        return "Please enter a valid 3 or 4-digit CVV";
      }
    } else if (paymentMethod === 'NETBANKING') {
      if (!selectedBank) {
        return "Please select your bank for Net Banking";
      }
    }
    return null;
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (cart.length === 0) {
      alert("Your cart is empty. Please add items before placing an order.");
      navigate('/');
      return;
    }

    // Determine final address
    let finalDeliveryAddress = address;
    if (useNewAddress) {
      if (!newAddress.fullName || !newAddress.phone || !newAddress.pincode || !newAddress.city || !newAddress.street) {
        setErrorMsg("Please fill out all address fields.");
        return;
      }
      if (newAddress.phone.length < 10) {
        setErrorMsg("Please enter a valid 10-digit mobile number.");
        return;
      }
      finalDeliveryAddress = newAddress;
      setAddress(newAddress);
      setSavedAddresses([newAddress, ...activeSavedAddresses]);
    } else if (!finalDeliveryAddress.street) {
      setErrorMsg("Please select or add a delivery address.");
      return;
    }

    // Validate Payment
    const validationError = validatePayment();
    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    // Simulated Payment Flow
    setIsProcessing(true);

    try {
      if (paymentMethod === 'UPI') {
        setProcessingStep('Sending UPI payment request to ' + upiId + '...');
        await new Promise(r => setTimeout(r, 1200));
        setProcessingStep('UPI Payment verified successfully!');
        await new Promise(r => setTimeout(r, 700));
      } else if (paymentMethod === 'CARD') {
        setProcessingStep('Connecting to secure banking gateway...');
        await new Promise(r => setTimeout(r, 1200));
        setProcessingStep('Verifying 3D Secure OTP & CVV...');
        await new Promise(r => setTimeout(r, 1000));
        setProcessingStep('Transaction approved!');
        await new Promise(r => setTimeout(r, 500));
      } else if (paymentMethod === 'NETBANKING') {
        setProcessingStep(`Authorizing with ${selectedBank}...`);
        await new Promise(r => setTimeout(r, 1400));
        setProcessingStep('Payment authorized by bank!');
        await new Promise(r => setTimeout(r, 600));
      } else {
        setProcessingStep('Confirming Cash on Delivery order...');
        await new Promise(r => setTimeout(r, 900));
      }

      setProcessingStep('Saving order to your account...');

      const orderPayload = {
        customerName: finalDeliveryAddress.fullName,
        phone: finalDeliveryAddress.phone,
        address: `${finalDeliveryAddress.street}, ${finalDeliveryAddress.city} - ${finalDeliveryAddress.pincode}`,
        paymentMethod: paymentMethod === 'COD' 
          ? 'Cash on Delivery' 
          : paymentMethod === 'UPI' 
            ? `UPI (${upiId})` 
            : paymentMethod === 'CARD' 
              ? `Card (ending in ${cardDetails.number.slice(-4)})` 
              : `Net Banking (${selectedBank})`,
        items: cart.map(item => ({
          title: item.title || item.name,
          brand: item.brand || "Shopkart",
          price: item.price,
          qty: item.qty || item.quantity || 1,
          image: item.image
        })),
        totalAmount: finalTotal
      };

      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(orderPayload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setOrders([data.order, ...orders]);
        setCart([]);
        setDiscountApplied(false);
        setCouponCode('');
        setIsProcessing(false);
        navigate('/orders');
      } else {
        setIsProcessing(false);
        setErrorMsg(data.error || 'Failed to record your order on the server.');
      }
    } catch (err) {
      console.error("Order submission network error:", err);
      // Fallback in case backend server is temporarily paused
      const localBackupOrder = {
        _id: "SK-LOCAL-" + Date.now(),
        orderId: "SK-" + Math.floor(100000 + Math.random() * 900000),
        customerName: finalDeliveryAddress.fullName,
        phone: finalDeliveryAddress.phone,
        address: `${finalDeliveryAddress.street}, ${finalDeliveryAddress.city} - ${finalDeliveryAddress.pincode}`,
        paymentMethod: paymentMethod === 'COD' ? 'Cash on Delivery' : paymentMethod,
        items: cart.map(item => ({
          title: item.title,
          brand: item.brand || "Shopkart",
          price: item.price,
          qty: item.qty || 1,
          image: item.image
        })),
        totalAmount: finalTotal,
        status: "Confirmed - Out for 11-min Delivery",
        createdAt: new Date().toISOString()
      };
      setOrders([localBackupOrder, ...orders]);
      setCart([]);
      setDiscountApplied(false);
      setCouponCode('');
      setIsProcessing(false);
      navigate('/orders');
    }
  };

  if (cart.length === 0 && !isProcessing) {
    return (
      <div className="max-w-2xl mx-auto p-8 text-center bg-white rounded-xl shadow-sm my-12 border">
        <h2 className="text-xl font-bold text-slate-800 mb-2">No items to checkout</h2>
        <p className="text-sm text-gray-500 mb-6">Your shopping cart is currently empty.</p>
        <Link to="/" className="bg-amber-400 hover:bg-amber-500 text-slate-900 px-6 py-2.5 rounded-lg font-bold text-sm">
          Return to Store
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 w-full">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">Checkout & Payment</h1>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl flex items-center justify-between">
          <span>⚠️ {errorMsg}</span>
          <button onClick={() => setErrorMsg('')} className="font-bold text-red-500 ml-4">✕</button>
        </div>
      )}

      {/* Simulated Processing Modal */}
      {isProcessing && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl space-y-4">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-amber-500 border-t-transparent"></div>
            <h3 className="text-lg font-bold text-slate-900">Processing Payment</h3>
            <p className="text-xs text-slate-600 font-medium">{processingStep}</p>
            <p className="text-[11px] text-gray-400">Please do not refresh or close this window...</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Address & Payment selection */}
        <div className="lg:col-span-2 space-y-6">

          {/* SECTION 1: Delivery Address */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs">1</span>
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setUseNewAddress(!useNewAddress)}
                className="text-xs font-bold text-amber-600 hover:underline"
              >
                {useNewAddress ? "← Choose Saved Address" : "+ Add New Address"}
              </button>
            </div>

            {/* Saved Addresses List */}
            {!useNewAddress ? (
              <div className="space-y-3">
                {activeSavedAddresses.map((addr, idx) => {
                  const isSelected = selectedAddrIndex === idx;
                  return (
                    <div
                      key={idx}
                      onClick={() => handleSelectSavedAddress(addr, idx)}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition flex items-start gap-3 ${
                        isSelected
                          ? 'border-amber-500 bg-amber-50/30'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={isSelected}
                        onChange={() => handleSelectSavedAddress(addr, idx)}
                        className="mt-1 accent-amber-500"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-slate-900">{addr.fullName}</span>
                          <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-bold uppercase">
                            {addr.type || 'Home'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{addr.street}, {addr.city} - {addr.pincode}</p>
                        <p className="text-xs text-slate-500 mt-0.5">Phone: <strong>{addr.phone}</strong></p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              /* Add New Address Form */
              <div className="space-y-3 pt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={newAddress.fullName}
                    onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                    className="p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="tel"
                    placeholder="10-digit Mobile Number *"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    className="p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Pincode (e.g. 560001) *"
                    value={newAddress.pincode}
                    onChange={(e) => setNewAddress({ ...newAddress, pincode: e.target.value })}
                    className="p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                  <input
                    type="text"
                    placeholder="City / State *"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    className="p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Flat, House no., Building, Apartment, Area *"
                  value={newAddress.street}
                  onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                  className="w-full p-2.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                />
              </div>
            )}
          </div>

          {/* SECTION 2: Payment Method */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2 mb-4">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs">2</span>
              Payment Method
            </h2>

            <div className="space-y-3">
              {/* Option 1: UPI */}
              <div className={`p-4 border-2 rounded-xl transition cursor-pointer ${
                paymentMethod === 'UPI' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200'
              }`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="UPI"
                    checked={paymentMethod === 'UPI'}
                    onChange={() => setPaymentMethod('UPI')}
                    className="accent-amber-500"
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900">UPI (Google Pay, PhonePe, Paytm, BHIM)</div>
                      <div className="text-xs text-gray-500">Fast & zero payment fees</div>
                    </div>
                    <span className="text-xl">⚡</span>
                  </div>
                </label>

                {paymentMethod === 'UPI' && (
                  <div className="mt-3 pl-7">
                    <input
                      type="text"
                      placeholder="Enter UPI ID (e.g., username@okaxis)"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500 uppercase"
                    />
                    <p className="text-[10px] text-gray-400 mt-1">A payment prompt will be simulated to your UPI app.</p>
                  </div>
                )}
              </div>

              {/* Option 2: Credit / Debit Card */}
              <div className={`p-4 border-2 rounded-xl transition cursor-pointer ${
                paymentMethod === 'CARD' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200'
              }`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="CARD"
                    checked={paymentMethod === 'CARD'}
                    onChange={() => setPaymentMethod('CARD')}
                    className="accent-amber-500"
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900">Credit / Debit Card</div>
                      <div className="text-xs text-gray-500">Visa, Mastercard, RuPay, Maestro</div>
                    </div>
                    <span className="text-xl">💳</span>
                  </div>
                </label>

                {paymentMethod === 'CARD' && (
                  <div className="mt-3 pl-7 space-y-2.5">
                    <input
                      type="text"
                      placeholder="16-digit Card Number"
                      maxLength="19"
                      value={cardDetails.number}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setCardDetails({ ...cardDetails, number: val });
                      }}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                    />
                    <input
                      type="text"
                      placeholder="Name on Card"
                      value={cardDetails.name}
                      onChange={(e) => setCardDetails({ ...cardDetails, name: e.target.value })}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="MM / YY"
                        maxLength="5"
                        value={cardDetails.expiry}
                        onChange={(e) => setCardDetails({ ...cardDetails, expiry: e.target.value })}
                        className="text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                      />
                      <input
                        type="password"
                        placeholder="CVV (3 or 4 digits)"
                        maxLength="4"
                        value={cardDetails.cvv}
                        onChange={(e) => setCardDetails({ ...cardDetails, cvv: e.target.value })}
                        className="text-xs p-2.5 border border-slate-300 rounded-lg focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Option 3: Net Banking */}
              <div className={`p-4 border-2 rounded-xl transition cursor-pointer ${
                paymentMethod === 'NETBANKING' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200'
              }`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="NETBANKING"
                    checked={paymentMethod === 'NETBANKING'}
                    onChange={() => setPaymentMethod('NETBANKING')}
                    className="accent-amber-500"
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900">Net Banking</div>
                      <div className="text-xs text-gray-500">All major Indian banks supported</div>
                    </div>
                    <span className="text-xl">🏦</span>
                  </div>
                </label>

                {paymentMethod === 'NETBANKING' && (
                  <div className="mt-3 pl-7">
                    <select
                      value={selectedBank}
                      onChange={(e) => setSelectedBank(e.target.value)}
                      className="w-full text-xs p-2.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="HDFC Bank">HDFC Bank</option>
                      <option value="State Bank of India">State Bank of India (SBI)</option>
                      <option value="ICICI Bank">ICICI Bank</option>
                      <option value="Axis Bank">Axis Bank</option>
                      <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Option 4: Cash on Delivery */}
              <div className={`p-4 border-2 rounded-xl transition cursor-pointer ${
                paymentMethod === 'COD' ? 'border-amber-500 bg-amber-50/20' : 'border-slate-200'
              }`}>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="payment"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={() => setPaymentMethod('COD')}
                    className="accent-amber-500"
                  />
                  <div className="flex-1 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-sm text-slate-900">Cash on Delivery (COD)</div>
                      <div className="text-xs text-gray-500">Pay cash or UPI on delivery at your doorstep</div>
                    </div>
                    <span className="text-xl">💵</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Order Summary & Place Order */}
        <div className="space-y-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-4 pb-2 border-b">Order Summary</h3>

            {/* Quick list of items */}
            <div className="space-y-3 mb-4 max-h-48 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item._id || item.id} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <img src={item.image} alt={item.title} className="w-8 h-8 object-cover rounded border" />
                    <div>
                      <p className="font-semibold text-slate-800 line-clamp-1 max-w-[150px]">{item.title}</p>
                      <p className="text-[10px] text-gray-400">Qty: {item.qty || 1}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900">₹{(item.price * (item.qty || 1)).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </div>

            {/* Price breakdown */}
            <div className="space-y-2 text-xs text-slate-600 border-t pt-3">
              <div className="flex justify-between">
                <span>Items ({cartCount}):</span>
                <span className="font-medium text-slate-900">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Discount Applied:</span>
                  <span>-₹{discount.toLocaleString('en-IN')}</span>
                </div>
              )}

              <div className="flex justify-between items-center">
                <span>Delivery:</span>
                <span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-600 font-bold">FREE (&gt; ₹149)</span>
                  ) : (
                    <span className="font-medium text-slate-900">₹{deliveryFee}</span>
                  )}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Taxes (GST 5%):</span>
                <span className="font-medium text-slate-900">₹{tax.toLocaleString('en-IN')}</span>
              </div>

              <hr className="my-2 border-slate-200" />

              <div className="flex justify-between text-base font-extrabold text-slate-900">
                <span>Order Total:</span>
                <span className="text-amber-600">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isProcessing}
              className="w-full bg-amber-400 hover:bg-amber-500 disabled:opacity-50 text-slate-900 font-bold py-3.5 rounded-lg mt-6 transition shadow-sm active:scale-98 text-sm flex items-center justify-center gap-2"
            >
              <span>Place Order (₹{finalTotal.toLocaleString('en-IN')})</span>
              <span>→</span>
            </button>

            <p className="text-center text-[11px] text-gray-400 mt-3">
              100% Purchase Protection • Fast & Free Returns
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
