import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  RotateCw,
  Maximize2,
  X,
  Sun,
  Copy,
  Eye,
  EyeOff,
  Trash2,
  Edit3,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import { UnifiedCardFace } from './CardVisuals';
import { copySensitiveText, setScreenBrightness } from '../utils/nativeBridge';

export default function CardDetailModal({ card, onClose, onDelete, onEdit, onToast }) {
  const [flipped, setFlipped] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [maxBright, setMaxBright] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const pinchStartDist = useRef(null);
  const pinchStartScale = useRef(1);

  // Auto re-mask bank details after 15 seconds
  useEffect(() => {
    if (!revealed) return;
    const t = setTimeout(() => setRevealed(false), 15000);
    return () => clearTimeout(t);
  }, [revealed]);

  // Brightness control in zoom lightbox
  useEffect(() => {
    setScreenBrightness(zoomOpen && maxBright);
    return () => {
      setScreenBrightness(false);
    };
  }, [zoomOpen, maxBright]);

  if (!card) return null;

  const handleCopy = async (val, label) => {
    if (!val) return;
    await copySensitiveText(val);
    onToast(`${label} copied (auto-clears in 30s)`);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist.current = Math.hypot(dx, dy);
      pinchStartScale.current = zoomScale;
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && pinchStartDist.current) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const next = Math.min(4, Math.max(1, pinchStartScale.current * (dist / pinchStartDist.current)));
      setZoomScale(Number(next.toFixed(2)));
    }
  };

  const handleTouchEnd = () => {
    pinchStartDist.current = null;
  };

  const isVerticalSatven = card.category === 'satven';

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-40 bg-[#0B0D14]/98 backdrop-blur-xl flex flex-col justify-between px-4 safe-top safe-bottom overflow-y-auto"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onClose}
          className="px-3.5 py-2 rounded-full glass-oled text-xs font-bold text-slate-200 flex items-center gap-1.5"
        >
          <ArrowLeft size={15} /> Back
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setZoomScale(1.6);
              setMaxBright(true);
              setZoomOpen(true);
            }}
            className="p-2.5 rounded-full glass-oled text-slate-200"
            title="Full-screen zoom"
          >
            <Maximize2 size={15} />
          </button>
          <button
            type="button"
            onClick={() => onEdit(card)}
            className="p-2.5 rounded-full glass-oled text-indigo-300"
            title="Edit card"
          >
            <Edit3 size={15} />
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="p-2.5 rounded-full glass-oled text-rose-400"
            title="Delete card"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* 3D Flip Card Stage */}
      <div className="flex-1 flex flex-col items-center justify-center py-6">
        <div
          onClick={() => setFlipped((f) => !f)}
          className={`w-full ${isVerticalSatven ? 'max-w-[295px]' : 'max-w-[370px]'} perspective-1200 cursor-pointer`}
        >
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className="relative w-full preserve-3d"
          >
            {/* Front */}
            <div className="w-full backface-hidden">
              <UnifiedCardFace
                card={card}
                side="front"
                revealed={revealed}
                onToggleReveal={() => setRevealed((r) => !r)}
                onQuickCopy={handleCopy}
              />
            </div>

            {/* Back */}
            <div className="w-full backface-hidden rotate-y-180 absolute inset-0">
              <UnifiedCardFace
                card={card}
                side="back"
                revealed={revealed}
                onToggleReveal={() => setRevealed((r) => !r)}
                onQuickCopy={handleCopy}
              />
            </div>
          </motion.div>
        </div>

        {/* Flip Cue Pill */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => setFlipped((f) => !f)}
          className="mt-6 px-5 py-2.5 rounded-full glass-oled text-xs font-bold text-indigo-200 flex items-center gap-2 border border-indigo-400/25"
        >
          <RotateCw size={14} />
          {flipped ? 'Flip to Front' : 'Tap to Flip Front / Back'}
        </motion.button>

        {/* Quick Action Pills for Bank Cards */}
        {card.category === 'bank' && (
          <div className="w-full max-w-[370px] mt-5 space-y-2.5">
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleCopy(card.cardNumber, 'Card Number')}
                disabled={!card.cardNumber}
                className="py-2.5 px-2 rounded-2xl glass-oled text-[11px] font-bold text-slate-100 flex flex-col items-center gap-1 disabled:opacity-40 active:scale-95 transition"
              >
                <Copy size={14} className="text-indigo-400" />
                Copy Number
              </button>
              <button
                type="button"
                onClick={() => handleCopy(card.expiry, 'Expiry')}
                disabled={!card.expiry}
                className="py-2.5 px-2 rounded-2xl glass-oled text-[11px] font-bold text-slate-100 flex flex-col items-center gap-1 disabled:opacity-40 active:scale-95 transition"
              >
                <Copy size={14} className="text-sky-400" />
                Copy Expiry
              </button>
              <button
                type="button"
                onClick={() => handleCopy(card.cvv, 'CVV')}
                disabled={!card.cvv}
                className="py-2.5 px-2 rounded-2xl glass-oled text-[11px] font-bold text-slate-100 flex flex-col items-center gap-1 disabled:opacity-40 active:scale-95 transition"
              >
                <Copy size={14} className="text-amber-300" />
                Copy CVV
              </button>
            </div>
            <button
              type="button"
              onClick={() => setRevealed((r) => !r)}
              className="w-full py-2.5 rounded-2xl bg-indigo-600/20 border border-indigo-400/30 text-xs font-bold text-indigo-200 flex items-center justify-center gap-2"
            >
              {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
              {revealed ? 'Mask Number & CVV' : 'Reveal Number & CVV (15s)'}
            </button>
          </div>
        )}

        {/* Quick Copy ID Number for Govt / Satven */}
        {(card.category === 'govt' || card.category === 'satven') && (
          <div className="mt-4">
            <button
              type="button"
              onClick={() =>
                handleCopy(
                  card.category === 'satven' ? card.associateId : card.idNumber,
                  card.category === 'satven' ? 'Associate ID' : 'ID Number'
                )
              }
              className="px-4 py-2 rounded-2xl glass-oled text-xs font-bold text-slate-200 flex items-center gap-1.5"
            >
              <Copy size={13} className="text-indigo-400" />
              Copy {card.category === 'satven' ? 'Associate ID' : 'ID Number'}
            </button>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {confirmDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              className="glass-oled rounded-3xl p-5 max-w-xs w-full space-y-4 text-center"
            >
              <h3 className="text-base font-extrabold text-white">Delete This Card?</h3>
              <p className="text-xs text-slate-400">
                This removes the card permanently from your local device vault.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="py-2.5 rounded-2xl bg-white/10 text-xs font-bold text-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(card.id);
                    onClose();
                  }}
                  className="py-2.5 rounded-2xl bg-rose-600 text-xs font-bold text-white"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Pinch-to-Zoom Lightbox */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black flex flex-col justify-between p-4 safe-top safe-bottom"
          >
            <div className="flex items-center justify-between z-20">
              <button
                type="button"
                onClick={() => {
                  setZoomOpen(false);
                  setZoomScale(1);
                  setMaxBright(false);
                }}
                className="w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center"
              >
                <X size={18} />
              </button>

              <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-mono font-bold text-white">
                {zoomScale.toFixed(1)}x
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.max(1, Number((s - 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center"
                >
                  <ZoomOut size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomScale((s) => Math.min(4, Number((s + 0.5).toFixed(1))))}
                  className="w-9 h-9 rounded-full bg-white/15 text-white flex items-center justify-center"
                >
                  <ZoomIn size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setMaxBright((b) => !b)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center ${
                    maxBright ? 'bg-amber-400 text-black' : 'bg-white/15 text-white'
                  }`}
                >
                  <Sun size={16} />
                </button>
              </div>
            </div>

            <div
              className="flex-1 overflow-auto flex items-center justify-center touch-pan-x touch-pan-y"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onDoubleClick={() => setZoomScale((s) => (s > 1.2 ? 1 : 2.2))}
            >
              <div
                style={{
                  transform: `scale(${zoomScale})`,
                  transformOrigin: 'center center',
                  transition: pinchStartDist.current ? 'none' : 'transform 0.18s ease-out'
                }}
                className={`w-full ${isVerticalSatven ? 'max-w-[295px]' : 'max-w-[360px]'}`}
              >
                <UnifiedCardFace card={card} side={flipped ? 'back' : 'front'} revealed={revealed} />
              </div>
            </div>

            <div className="flex justify-center z-20 pb-2">
              <div className="p-1 rounded-full bg-white/15 backdrop-blur-md flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setFlipped(false)}
                  className={`px-5 py-1.5 rounded-full text-xs font-bold transition ${
                    !flipped ? 'bg-white text-black' : 'text-white/75'
                  }`}
                >
                  Front
                </button>
                <button
                  type="button"
                  onClick={() => setFlipped(true)}
                  className={`px-5 py-1.5 rounded-full text-xs font-bold transition ${
                    flipped ? 'bg-white text-black' : 'text-white/75'
                  }`}
                >
                  Back
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
