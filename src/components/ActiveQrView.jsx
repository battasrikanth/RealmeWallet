import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sun, X, ChevronLeft, ChevronRight, Ticket, Train, Film, QrCode } from 'lucide-react';
import { setScreenBrightness } from '../utils/nativeBridge';

export default function ActiveQrView({ qrs, onCloseExpireQr, onNavigateToWallet }) {
  const [index, setIndex] = useState(0);
  const [showOriginal, setShowOriginal] = useState(false);
  const [maxBright, setMaxBright] = useState(true);

  const safeIndex = Math.min(index, Math.max(qrs.length - 1, 0));
  const current = qrs[safeIndex];

  useEffect(() => {
    setScreenBrightness(maxBright);
    return () => {
      setScreenBrightness(false);
    };
  }, [maxBright]);

  useEffect(() => {
    setShowOriginal(false);
  }, [current?.id]);

  if (!current) return null;

  const hasDecodedQr = Boolean(current.qrImageDataUrl);
  const hasOriginalImage = Boolean(current.originalImageDataUrl);

  const PassIcon =
    current.passType === 'metro' ? Train : current.passType === 'movie' ? Film : Ticket;

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100 flex flex-col justify-between px-4 safe-top safe-bottom relative overflow-hidden">
      <div className="fixed top-[-12%] left-1/2 -translate-x-1/2 w-80 h-64 rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none" />

      {/* Top Bar */}
      <div className="flex items-center justify-between pt-2 relative z-10">
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={onNavigateToWallet}
          className="px-3.5 py-2 rounded-full glass-oled text-xs font-bold text-slate-100 flex items-center gap-1.5"
        >
          <ArrowLeft size={15} /> Wallet
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setMaxBright((b) => !b)}
          className={`px-3 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 border ${
            maxBright
              ? 'bg-amber-400/15 border-amber-300/40 text-amber-200'
              : 'glass-oled text-slate-400'
          }`}
        >
          <Sun size={13} className={maxBright ? 'text-amber-300' : 'text-slate-400'} />
          {maxBright ? 'Max Brightness' : 'Auto Brightness'}
        </motion.button>
      </div>

      {/* Active Ticket Card */}
      <div className="flex-1 flex flex-col items-center justify-center py-4 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, x: 24, scale: 0.97 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -24, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="w-full max-w-[345px] rounded-[28px] overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.75)] bg-white text-slate-900"
          >
            {/* Ticket Header */}
            <div
              className={`px-5 py-4 flex items-center justify-between ${
                current.passType === 'movie'
                  ? 'bg-[#181D2D] text-white'
                  : 'bg-slate-50 text-slate-900 border-b border-dashed border-slate-300'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    current.passType === 'movie'
                      ? 'bg-indigo-500/25 text-indigo-300'
                      : 'bg-sky-100 text-sky-700'
                  }`}
                >
                  <PassIcon size={18} />
                </div>
                <div className="min-w-0">
                  <h2 className="text-sm font-extrabold truncate">{current.title || 'Active QR Pass'}</h2>
                  <p
                    className={`text-[11px] truncate ${
                      current.passType === 'movie' ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {current.subtitle || 'Ready to scan'}
                  </p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-600 text-[9px] font-black uppercase tracking-wider shrink-0">
                Active
              </span>
            </div>

            {/* QR / Original Image Body */}
            <div className="p-5 flex flex-col items-center justify-center bg-white">
              {showOriginal && hasOriginalImage ? (
                <div className="w-full max-h-[360px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50">
                  <img
                    src={current.originalImageDataUrl}
                    alt="Original Shared Ticket"
                    className="w-full h-auto object-contain"
                  />
                </div>
              ) : hasDecodedQr ? (
                <div className="flex flex-col items-center">
                  <img
                    src={current.qrImageDataUrl}
                    alt="Scannable QR Code"
                    className="w-[240px] h-[240px] object-contain"
                    style={{ imageRendering: 'pixelated' }}
                  />
                  {current.qrRaw && current.qrRaw.length <= 44 && (
                    <p className="mt-2 font-mono text-[11px] font-semibold text-slate-600 tracking-wider break-all text-center">
                      {current.qrRaw}
                    </p>
                  )}
                </div>
              ) : hasOriginalImage ? (
                <div className="w-full max-h-[340px] overflow-y-auto rounded-xl border border-slate-200">
                  <img
                    src={current.originalImageDataUrl}
                    alt="Ticket Pass"
                    className="w-full h-auto object-contain"
                  />
                </div>
              ) : (
                <div className="py-12 text-center text-slate-400">
                  <QrCode size={42} className="mx-auto mb-2" />
                  <p className="text-xs">No QR image found</p>
                </div>
              )}

              {/* Toggle Original Ticket vs Crisp QR */}
              {hasDecodedQr && hasOriginalImage && (
                <div className="w-full mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">Original Ticket</span>
                  <button
                    type="button"
                    onClick={() => setShowOriginal((v) => !v)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                      showOriginal ? 'bg-indigo-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                        showOriginal ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Multiple Active QRs Switcher */}
        {qrs.length > 1 && (
          <div className="flex items-center gap-4 mt-4">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + qrs.length) % qrs.length)}
              className="w-8 h-8 rounded-full glass-oled flex items-center justify-center text-slate-200"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="flex items-center gap-1.5">
              {qrs.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setIndex(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === safeIndex ? 'w-5 bg-white' : 'w-2 bg-white/30'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % qrs.length)}
              className="w-8 h-8 rounded-full glass-oled flex items-center justify-center text-slate-200"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      {/* Prominent Close (Expire & Delete Immediately) Button */}
      <div className="w-full max-w-[345px] mx-auto pb-4 space-y-2 relative z-10">
        <motion.button
          type="button"
          whileTap={{ scale: 0.96 }}
          onClick={() => onCloseExpireQr(current.id)}
          className="w-full py-3.5 rounded-full bg-[#EF5350] hover:bg-[#E53935] text-white font-extrabold text-sm shadow-[0_8px_24px_rgba(239,83,80,0.45)] flex items-center justify-center gap-2"
        >
          <X size={18} strokeWidth={2.8} /> Close
        </motion.button>
        <p className="text-center text-[11px] text-slate-400">
          Tap Close to expire &amp; delete this QR immediately
        </p>
      </div>
    </div>
  );
}
