import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Delete, ShieldCheck, ArrowLeft, Lock } from 'lucide-react';
import { RealmeowMascot } from './RealmeowArt';

export default function PinGate({
  mode = 'unlock', // 'setup' | 'unlock' | 'change'
  onVerifyPin,
  onSavePin,
  onCancel,
  activeQrCount = 0,
  onBackToQr
}) {
  const [step, setStep] = useState(mode === 'change' ? 'current' : mode === 'setup' ? 'new' : 'unlock');
  const [digits, setDigits] = useState('');
  const [firstNewPin, setFirstNewPin] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const triggerError = (msg) => {
    setError(msg);
    setDigits('');
    setShakeKey((k) => k + 1);
  };

  const titleMap = {
    unlock: 'Unlock Realme Wallet',
    current: 'Enter Current PIN',
    new: mode === 'change' ? 'Enter New 4-Digit PIN' : 'Create 4-Digit Vault PIN',
    confirm: 'Confirm 4-Digit PIN'
  };

  const subtitleMap = {
    unlock: 'Enter your 4-digit PIN to view cards & IDs',
    current: 'Verify your current PIN before changing it',
    new: 'Protects your bank cards, govt IDs & Satven ID',
    confirm: 'Re-enter the same 4 digits to confirm'
  };

  const handleDigit = async (d) => {
    if (digits.length >= 4) return;
    setError('');
    const next = digits + d;
    setDigits(next);

    if (next.length === 4) {
      setTimeout(async () => {
        if (step === 'unlock') {
          const ok = await onVerifyPin(next);
          if (!ok) triggerError('Incorrect PIN. Try again.');
        } else if (step === 'current') {
          const ok = await onVerifyPin(next);
          if (ok) {
            setDigits('');
            setStep('new');
          } else {
            triggerError('Current PIN is incorrect.');
          }
        } else if (step === 'new') {
          setFirstNewPin(next);
          setDigits('');
          setStep('confirm');
        } else if (step === 'confirm') {
          if (next === firstNewPin) {
            await onSavePin(next);
          } else {
            setFirstNewPin('');
            setStep('new');
            triggerError('PINs did not match. Enter new PIN again.');
          }
        }
      }, 110);
    }
  };

  const handleBackspace = () => {
    setDigits((prev) => prev.slice(0, -1));
    setError('');
  };

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <div className="min-h-screen bg-[#0B0D14] text-slate-100 flex flex-col justify-between px-6 safe-top safe-bottom relative overflow-hidden">
      <div className="fixed top-[-10%] left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-indigo-600/20 blur-[110px] pointer-events-none" />

      {/* Top Navigation */}
      <div className="flex items-center justify-between pt-2 relative z-10 min-h-[40px]">
        {onBackToQr && activeQrCount > 0 ? (
          <button
            type="button"
            onClick={onBackToQr}
            className="px-3.5 py-1.5 rounded-full glass-oled text-xs font-semibold text-emerald-300 flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Active QR ({activeQrCount})
          </button>
        ) : onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="px-3.5 py-1.5 rounded-full glass-oled text-xs font-semibold text-slate-300 flex items-center gap-1.5"
          >
            <ArrowLeft size={14} /> Cancel
          </button>
        ) : (
          <div />
        )}
        <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-bold text-slate-400 flex items-center gap-1">
          <ShieldCheck size={12} className="text-yellow-300" /> Air-Gapped
        </span>
      </div>

      {/* Center Mascot & Dots */}
      <div className="flex flex-col items-center text-center space-y-5 relative z-10 my-auto py-4">
        <div className="relative">
          <RealmeowMascot className="w-20 h-20" />
          <div className="w-7 h-7 rounded-full bg-indigo-600 border-2 border-[#0B0D14] flex items-center justify-center absolute -bottom-1 -right-1 shadow-lg">
            <Lock size={13} className="text-white" />
          </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-xl font-extrabold tracking-tight text-white">{titleMap[step]}</h1>
          <p className="text-xs text-slate-400 max-w-[260px]">{subtitleMap[step]}</p>
        </div>

        <motion.div
          key={shakeKey}
          animate={error ? { x: [0, -10, 10, -8, 8, 0] } : {}}
          transition={{ duration: 0.35 }}
          className="flex items-center gap-4 pt-2"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < digits.length;
            return (
              <motion.div
                key={idx}
                animate={{ scale: filled ? 1.18 : 1 }}
                className={`w-4 h-4 rounded-full transition-colors ${
                  filled
                    ? 'bg-indigo-400 shadow-[0_0_14px_rgba(129,140,248,0.85)]'
                    : 'bg-white/10 border border-white/20'
                }`}
              />
            );
          })}
        </motion.div>

        <div className="h-5">
          {error && <p className="text-xs font-semibold text-rose-400">{error}</p>}
        </div>
      </div>

      {/* Keypad */}
      <div className="max-w-[300px] w-full mx-auto pb-6 relative z-10">
        <div className="grid grid-cols-3 gap-4">
          {keys.map((k, idx) => {
            if (k === '') return <div key={idx} />;
            if (k === 'del') {
              return (
                <motion.button
                  key={idx}
                  type="button"
                  whileTap={{ scale: 0.9 }}
                  onClick={handleBackspace}
                  className="h-16 rounded-full flex items-center justify-center text-slate-300 active:bg-white/10"
                >
                  <Delete size={22} />
                </motion.button>
              );
            }
            return (
              <motion.button
                key={idx}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => handleDigit(k)}
                className="h-16 rounded-full glass-oled text-2xl font-bold text-white flex items-center justify-center active:bg-indigo-500/30"
              >
                {k}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
