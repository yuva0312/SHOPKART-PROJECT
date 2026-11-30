import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Login({ setUser }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic validation
    if (!form.email || !form.password) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }
    if (mode === 'signup') {
      if (!form.name) { setError('Please enter your name.'); setLoading(false); return; }
      if (form.password !== form.confirmPassword) {
        setError('Passwords do not match.'); setLoading(false); return;
      }
      if (form.password.length < 6) {
        setError('Password must be at least 6 characters.'); setLoading(false); return;
      }
    }

    // Simulate async auth (replace with real API call)
    setTimeout(() => {
      const displayName = mode === 'signup'
        ? form.name
        : (form.email.includes('@') ? form.email.split('@')[0] : form.email);
      setUser({ name: displayName, email: form.email });
      setLoading(false);
      navigate('/');
    }, 600);
  };

  const handleGuest = () => {
    setUser({ name: 'Guest', email: '', isGuest: true });
    navigate('/');
  };

  const isLogin = mode === 'login';

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-10"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #0f172a 100%)',
      }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute top-20 left-10 w-72 h-72 rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, #f59e0b, transparent)' }}
      />
      <div
        className="absolute bottom-20 right-10 w-72 h-72 rounded-full opacity-10 blur-3xl"
        style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }}
      />

      <div className="relative w-full max-w-md z-10">

        {/* Logo header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-400 rounded-2xl shadow-2xl shadow-amber-500/40 mb-4">
            <span style={{ fontSize: 28 }}>🛒</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-widest">SHOPKART</h1>
          <span className="inline-block bg-amber-400 text-slate-900 text-[10px] font-black uppercase px-3 py-0.5 rounded-full tracking-widest mt-1">
            MEGA STORE
          </span>
        </div>

        {/* Card */}
        <div
          className="rounded-2xl shadow-2xl overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.12)' }}
        >
          {/* Tab switcher */}
          <div className="flex border-b border-white/10">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-4 text-sm font-bold tracking-wide transition-colors ${isLogin ? 'text-amber-400 border-b-2 border-amber-400 bg-white/5' : 'text-slate-400 hover:text-white'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex-1 py-4 text-sm font-bold tracking-wide transition-colors ${!isLogin ? 'text-amber-400 border-b-2 border-amber-400 bg-white/5' : 'text-slate-400 hover:text-white'}`}
            >
              Create Account
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Name — only for signup */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-400 transition"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            )}

            {/* Email or Phone */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email or Phone</label>
              <input
                type="text"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email or phone number"
                className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-400 transition"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">Password</label>
              <input
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={isLogin ? 'Enter your password' : 'Create a password (min 6 chars)'}
                className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-400 transition"
                style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
              />
            </div>

            {/* Confirm Password — signup only */}
            {!isLogin && (
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-amber-400 transition"
                  style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="text-red-400 text-xs font-semibold bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                ⚠️ {error}
              </div>
            )}

            {/* Forgot password — login only */}
            {isLogin && (
              <div className="text-right">
                <button type="button" className="text-xs text-amber-400 hover:underline font-semibold">
                  Forgot password?
                </button>
              </div>
            )}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl font-black text-slate-900 text-sm tracking-wide transition-all active:scale-95 shadow-lg shadow-amber-500/30"
              style={{
                background: loading
                  ? 'rgba(245,158,11,0.5)'
                  : 'linear-gradient(90deg, #f59e0b, #fbbf24)',
              }}
            >
              {loading
                ? (isLogin ? 'Signing in...' : 'Creating account...')
                : (isLogin ? '🔑 Sign In to Shopkart' : '🚀 Create My Account')}
            </button>

            {/* Divider */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-slate-500 text-xs font-medium">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            {/* Continue as Guest */}
            <button
              type="button"
              onClick={handleGuest}
              className="w-full py-3 rounded-xl font-bold text-sm text-slate-300 hover:text-white transition-all border border-white/15 hover:border-white/30 hover:bg-white/5 active:scale-95"
            >
              👤 Continue as Guest
            </button>
          </form>
        </div>

        {/* Footer note */}
        <p className="text-center text-slate-600 text-xs mt-6 leading-relaxed">
          By continuing, you agree to Shopkart's{' '}
          <span className="text-amber-500 cursor-pointer hover:underline">Terms of Use</span>
          {' '}&{' '}
          <span className="text-amber-500 cursor-pointer hover:underline">Privacy Policy</span>.
        </p>
      </div>
    </div>
  );
}