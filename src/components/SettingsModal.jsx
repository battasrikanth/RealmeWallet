import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  KeyRound,
  ShieldCheck,
  Download,
  Upload,
  ExternalLink,
  Lock,
  CheckCircle2
} from 'lucide-react';
import { exportEncryptedBackup, importEncryptedBackup } from '../utils/vaultDb';
import { openDigiLocker } from '../utils/nativeBridge';

export default function SettingsModal({ isOpen, onClose, onStartChangePin, onImportDone, onToast }) {
  const [backupPass, setBackupPass] = useState('');
  const [restorePass, setRestorePass] = useState('');
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (backupPass.trim().length < 4) {
      onToast('Enter a passphrase (min 4 chars) to encrypt backup');
      return;
    }
    setBusy(true);
    try {
      await exportEncryptedBackup(backupPass.trim());
      setBackupPass('');
      onToast('AES-256 encrypted backup ready!');
    } catch (err) {
      onToast(err?.message || 'Backup export failed');
    } finally {
      setBusy(false);
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (restorePass.trim().length < 4) {
      onToast('Enter the backup passphrase first');
      return;
    }
    setBusy(true);
    try {
      const text = await file.text();
      const res = await importEncryptedBackup(text, restorePass.trim());
      setRestorePass('');
      onImportDone();
      onToast(`Restored ${res.cardsCount} cards & ${res.qrsCount} QRs`);
    } catch (err) {
      onToast(err?.message || 'Import failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-3"
        >
          <motion.div
            initial={{ y: 70, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 70, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-oled w-full max-w-md rounded-[30px] p-5 max-h-[90vh] overflow-y-auto space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-white">Vault Settings &amp; Privacy</h2>
                <p className="text-[11px] text-slate-400">Realme Wallet • Air-Gapped Android 14</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {/* Security Actions */}
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onStartChangePin();
                }}
                className="w-full p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-left active:scale-[0.98] transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center">
                    <KeyRound size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Change 4-Digit Vault PIN</p>
                    <p className="text-[11px] text-slate-400">Verify current PIN and set a new one</p>
                  </div>
                </div>
                <Lock size={15} className="text-slate-400" />
              </button>

              <button
                type="button"
                onClick={openDigiLocker}
                className="w-full p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between text-left active:scale-[0.98] transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 text-sky-300 flex items-center justify-center">
                    <ExternalLink size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">Open Official DigiLocker</p>
                    <p className="text-[11px] text-slate-400">1-tap shortcut for legally verified govt IDs</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Active Hardening Status */}
            <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/25 space-y-2">
              <div className="flex items-center gap-2 text-emerald-300 text-xs font-extrabold">
                <ShieldCheck size={15} /> Active OS-Level Protections
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[11px] text-slate-300">
                <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-emerald-400" /> Zero Internet Perm</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-emerald-400" /> FLAG_SECURE Active</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-emerald-400" /> Overlay Blocked</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={11} className="text-emerald-400" /> No Cloud Backup</span>
              </div>
            </div>

            {/* Encrypted Export */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Download size={14} className="text-indigo-400" /> Export Encrypted Backup (AES-256)
              </p>
              <input
                type="password"
                placeholder="Set backup encryption passphrase..."
                value={backupPass}
                onChange={(e) => setBackupPass(e.target.value)}
                className="w-full rounded-xl bg-[#0B0D14] border border-white/10 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />
              <button
                type="button"
                disabled={busy}
                onClick={handleExport}
                className="w-full py-2.5 rounded-xl bg-indigo-600 text-white text-xs font-bold disabled:opacity-50"
              >
                Export &amp; Share Encrypted JSON
              </button>
            </div>

            {/* Encrypted Import */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2.5">
              <p className="text-xs font-extrabold text-white flex items-center gap-1.5">
                <Upload size={14} className="text-emerald-400" /> Restore Encrypted Backup
              </p>
              <input
                type="password"
                placeholder="Enter backup passphrase first..."
                value={restorePass}
                onChange={(e) => setRestorePass(e.target.value)}
                className="w-full rounded-xl bg-[#0B0D14] border border-white/10 px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-400"
              />
              <label className="block w-full py-2.5 rounded-xl bg-white/10 text-center text-xs font-bold text-slate-200 cursor-pointer">
                Choose Encrypted Backup (.json)
                <input type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />
              </label>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
