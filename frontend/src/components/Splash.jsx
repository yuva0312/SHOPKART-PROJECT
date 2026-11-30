import React, { useEffect, useState } from 'react';

export default function Splash({ onDone }) {
  const [visible, setVisible] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Fade logo in immediately
    const showTimer = setTimeout(() => setVisible(true), 100);

    // Start fade-out at 1.6s, call onDone at 2.1s
    const fadeTimer = setTimeout(() => setFadeOut(true), 1600);
    const doneTimer = setTimeout(() => onDone(), 2100);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center"
      style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
        transition: 'opacity 0.5s ease',
        opacity: fadeOut ? 0 : 1,
      }}
    >
      {/* Animated background rings */}
      <div
        className="absolute rounded-full border border-amber-500/10"
        style={{
          width: 500,
          height: 500,
          animation: 'pulse 3s ease-in-out infinite',
        }}
      />
      <div
        className="absolute rounded-full border border-amber-500/20"
        style={{
          width: 350,
          height: 350,
          animation: 'pulse 3s ease-in-out infinite 0.5s',
        }}
      />

      {/* Logo block */}
      <div
        style={{
          transition: 'opacity 0.6s ease, transform 0.6s ease',
          opacity: visible ? 1 : 0,
          transform: visible ? 'scale(1) translateY(0)' : 'scale(0.85) translateY(20px)',
        }}
        className="flex flex-col items-center gap-4 z-10"
      >
        {/* Cart icon */}
        <div className="w-24 h-24 bg-amber-400 rounded-3xl flex items-center justify-center shadow-2xl shadow-amber-500/40 mb-2">
          <span style={{ fontSize: 44 }}>🛒</span>
        </div>

        {/* Brand name */}
        <div className="text-center">
          <h1
            className="text-5xl font-black tracking-widest text-white"
            style={{ letterSpacing: '0.12em' }}
          >
            SHOPKART
          </h1>
          <div className="mt-2 inline-block bg-amber-400 text-slate-900 text-xs font-black uppercase px-4 py-1 rounded-full tracking-widest shadow-lg">
            MEGA STORE
          </div>
        </div>

        {/* Tagline */}
        <p className="text-slate-400 text-sm font-medium mt-1 tracking-wide">
          Your everyday superstore. Delivered in 11 minutes.
        </p>

        {/* Loading bar */}
        <div className="w-48 h-1 bg-slate-700 rounded-full mt-6 overflow-hidden">
          <div
            className="h-full bg-amber-400 rounded-full"
            style={{
              animation: 'loadBar 1.6s ease-out forwards',
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes loadBar {
          from { width: 0%; }
          to   { width: 100%; }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50%       { transform: scale(1.05); opacity: 0.8; }
        }
      `}</style>
    </div>
  );
}
