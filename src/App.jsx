import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import {
  Plus,
  Settings,
  Shield,
  QrCode,
  ExternalLink,
  CreditCard,
  IdCard,
  Lock
} from 'lucide-react';
import {
  getAllCards,
  saveCard,
  deleteCard,
  getAllActiveQrs,
  saveActiveQr,
  deleteActiveQr,
  hasPinSet,
  setVaultPin,
  verifyVaultPin
} from './utils/vaultDb';
import {
  RealmeWalletNative,
  extractQrFromImageDataUrl,
  generateQrDataUrl,
  inferTicketMeta,
  openDigiLocker,
  syncActiveQrWidget
} from './utils/nativeBridge';
import { UnifiedCardFace } from './components/CardVisuals';
import { RealmeowMascot } from './components/RealmeowArt';
import PinGate from './components/PinGate';
import ActiveQrView from './components/ActiveQrView';
import CardDetailModal from './components/CardDetailModal';
import AddCardModal from './components/AddCardModal';
import SettingsModal from './components/SettingsModal';

export default function App() {
  const [booted, setBooted] = useState(false);
  const [pinConfigured, setPinConfigured] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [view, setView] = useState('wallet'); // 'qr' | 'pin' | 'wallet' | 'change-pin'

  const [cards, setCards] = useState([]);
  const [activeQrs, setActiveQrs] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all' | 'cards' | 'ids' | 'qrs'

  const [selectedCard, setSelectedCard] = useState(null);
  const [editingCard, setEditingCard] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toast, setToast] = useState('');

  // Tracks when Android's Media/File Picker is open so auto-lock doesn't unmount the form
  const pickerActiveRef = useRef(false);
  const suppressLockUntilRef = useRef(0);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2600);
  }, []);

  const refreshData = useCallback(async () => {
    const [loadedCards, loadedQrs] = await Promise.all([getAllCards(), getAllActiveQrs()]);
    setCards(loadedCards);
    setActiveQrs(loadedQrs);
    syncActiveQrWidget(loadedQrs.length);
    return { loadedCards, loadedQrs };
  }, []);

  const ingestSharedPayload = useCallback(
    async (payload) => {
      if (!payload) return null;
      let qrRaw = '';
      let qrImageDataUrl = '';
      const originalImageDataUrl = payload.imageDataUrl || '';

      if (originalImageDataUrl) {
        const extracted = await extractQrFromImageDataUrl(originalImageDataUrl);
        if (extracted) {
          qrRaw = extracted;
          qrImageDataUrl = await generateQrDataUrl(extracted, 360);
        }
      } else if (payload.text) {
        qrRaw = payload.text.trim();
        qrImageDataUrl = await generateQrDataUrl(qrRaw, 360);
      }

      const meta = inferTicketMeta(payload.text || '', payload.subject || '', qrRaw);
      const saved = await saveActiveQr({
        passType: meta.passType,
        title: meta.title,
        subtitle: meta.subtitle,
        qrRaw,
        qrImageDataUrl,
        originalImageDataUrl
      });

      const { loadedQrs } = await refreshData();
      setView('qr');
      showToast('Ticket pinned to Active QR!');
      return { saved, loadedQrs };
    },
    [refreshData, showToast]
  );

  // Initial boot: check PIN, check incoming share intent, decide QR-first vs PIN-second
  useEffect(() => {
    let mounted = true;
    (async () => {
      const hasPin = await hasPinSet();
      let { loadedQrs } = await refreshData();

      if (Capacitor.isNativePlatform()) {
        try {
          const pending = await RealmeWalletNative.consumePendingShare();
          if (pending && pending.hasShare && pending.payload) {
            const res = await ingestSharedPayload(pending.payload);
            if (res?.loadedQrs) loadedQrs = res.loadedQrs;
          }
        } catch {
          // ignore
        }
      }

      if (!mounted) return;
      setPinConfigured(hasPin);
      if (!hasPin) {
        setView('pin');
      } else if (loadedQrs.length > 0) {
        // QR-first: NO PIN asked when unexpired QRs exist
        setView('qr');
      } else {
        // No unexpired QRs -> ask 4-digit PIN directly
        setView('pin');
      }
      setBooted(true);
    })();
    return () => {
      mounted = false;
    };
  }, [refreshData, ingestSharedPayload]);

  // Detect any file/photo picker click BEFORE Android launches the Media Picker Activity
  useEffect(() => {
    const onCaptureClick = (e) => {
      const el = e.target;
      if (!el || typeof el.closest !== 'function') return;
      const isFileInput = el.tagName === 'INPUT' && el.type === 'file';
      const labelHasFile = Boolean(el.closest('label')?.querySelector('input[type="file"]'));
      if (isFileInput || labelHasFile) {
        pickerActiveRef.current = true;
        suppressLockUntilRef.current = Date.now() + 180000; // 3-minute grace while picking
      }
    };
    document.addEventListener('click', onCaptureClick, true);
    return () => document.removeEventListener('click', onCaptureClick, true);
  }, []);

  // Listen for warm-launch Share Sheet intents & smart auto-lock when backgrounded
  useEffect(() => {
    let shareListener;
    let stateListener;

    if (Capacitor.isNativePlatform()) {
      RealmeWalletNative.addListener('sharedTicket', (payload) => {
        ingestSharedPayload(payload);
      }).then((h) => {
        shareListener = h;
      });

      CapApp.addListener('appStateChange', ({ isActive }) => {
        const pickerOpen =
          pickerActiveRef.current && Date.now() < suppressLockUntilRef.current;

        if (!isActive) {
          // Do NOT lock or unmount forms while Android's Media/File Picker is open
          if (pickerOpen) return;
          setUnlocked(false);
          setSelectedCard(null);
          setSettingsOpen(false);
        } else {
          if (pickerOpen) {
            // Returning from Media/File Picker: keep vault unlocked so file selection completes
            setTimeout(() => {
              pickerActiveRef.current = false;
              suppressLockUntilRef.current = 0;
            }, 1200);
            return;
          }
          // Normal return: if active QR exists -> jump straight to QR (no PIN), else require PIN
          getAllActiveQrs().then((qrs) => {
            setActiveQrs(qrs);
            if (qrs.length > 0) {
              setView('qr');
            } else {
              setView('pin');
            }
          });
        }
      }).then((h) => {
        stateListener = h;
      });
    }

    const onVisChange = () => {
      if (document.hidden && !Capacitor.isNativePlatform()) {
        const pickerOpen =
          pickerActiveRef.current && Date.now() < suppressLockUntilRef.current;
        if (!pickerOpen) setUnlocked(false);
      }
    };
    document.addEventListener('visibilitychange', onVisChange);

    return () => {
      shareListener?.remove?.();
      stateListener?.remove?.();
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [ingestSharedPayload]);

  // Tap Close on Active QR -> DELETE IMMEDIATELY (only way a QR expires)
  const handleCloseExpireQr = async (qrId) => {
    await deleteActiveQr(qrId);
    const { loadedQrs } = await refreshData();
    showToast('QR expired & deleted');

    if (loadedQrs.length > 0) {
      setView('qr');
    } else if (!pinConfigured) {
      setView('pin');
    } else if (unlocked) {
      setView('wallet');
    } else {
      // Navigating to wallet after last QR requires PIN!
      setView('pin');
    }
  };

  // Tap "← Wallet" from QR screen -> keep QR active, ask PIN if locked
  const handleNavigateToWalletFromQr = () => {
    if (!pinConfigured || !unlocked) {
      setView('pin');
    } else {
      setView('wallet');
    }
  };

  const handleSaveCard = async (cardData) => {
    await saveCard(cardData);
    await refreshData();
    setEditingCard(null);
    showToast(cardData.id ? 'Card updated' : 'Saved to offline vault');
  };

  const handleDeleteCard = async (id) => {
    await deleteCard(id);
    await refreshData();
    showToast('Card deleted');
  };

  const handleSaveQr = async (qrData) => {
    await saveActiveQr(qrData);
    await refreshData();
    setView('qr');
    showToast('Active QR pinned first!');
  };

  const handleVerifyPin = async (pin) => {
    const ok = await verifyVaultPin(pin);
    if (ok && view === 'pin') {
      setUnlocked(true);
      setView('wallet');
    }
    return ok;
  };

  const handleSaveNewPin = async (pin) => {
    await setVaultPin(pin);
    setPinConfigured(true);
    setUnlocked(true);
    setView('wallet');
    showToast(view === 'change-pin' ? 'Vault PIN updated!' : '4-Digit Vault PIN set!');
  };

  if (!booted) {
    return (
      <div className="min-h-screen bg-[#0B0D14] flex items-center justify-center">
        <RealmeowMascot className="w-20 h-20 animate-pulse" />
      </div>
    );
  }

  // 1. Active QR Full-Focus Launch Screen (No PIN needed)
  if (view === 'qr' && activeQrs.length > 0) {
    return (
      <>
        <ActiveQrView
          qrs={activeQrs}
          onCloseExpireQr={handleCloseExpireQr}
          onNavigateToWallet={handleNavigateToWalletFromQr}
        />
        <ToastBanner message={toast} />
      </>
    );
  }

  // 2. 4-Digit PIN Setup / Unlock / Change Gate
  if (view === 'pin' || view === 'change-pin') {
    return (
      <>
        <PinGate
          mode={view === 'change-pin' ? 'change' : pinConfigured ? 'unlock' : 'setup'}
          onVerifyPin={handleVerifyPin}
          onSavePin={handleSaveNewPin}
          onCancel={view === 'change-pin' ? () => setView('wallet') : undefined}
          activeQrCount={activeQrs.length}
          onBackToQr={activeQrs.length > 0 && view === 'pin' ? () => setView('qr') : undefined}
        />
        <ToastBanner message={toast} />
      </>
    );
  }

  // 3. Unlocked Main Wallet Stack Screen
  const filteredCards = cards.filter((c) => {
    if (filter === 'cards') return c.category === 'bank';
    if (filter === 'ids') return c.category !== 'bank';
    if (filter === 'qrs') return false;
    return true;
  });

  const showEmpty = cards.length === 0 && activeQrs.length === 0;

  return (
    <div className="min-h-screen bg-[#0B0D14] text-slate-100 pb-28 relative overflow-x-hidden">
      {/* Subtle Ambient Midnight Glow */}
      <div className="fixed top-[-12%] left-[-12%] w-72 h-72 rounded-full bg-indigo-600/20 blur-[110px] pointer-events-none" />
      <div className="fixed bottom-[10%] right-[-14%] w-72 h-72 rounded-full bg-violet-600/15 blur-[110px] pointer-events-none" />

      <div className="max-w-md mx-auto px-4 safe-top relative z-10 space-y-4">
        {/* Top Header */}
        <header className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-yellow-400/15 border border-yellow-300/35 flex items-center justify-center">
              <Shield size={18} className="text-yellow-300" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-white leading-none">
                Realme Wallet
              </h1>
              <p className="text-[10px] text-slate-400 mt-0.5">Offline Digital Cards &amp; IDs</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setUnlocked(false);
                setView('pin');
              }}
              className="w-9 h-9 rounded-full glass-oled flex items-center justify-center text-slate-300"
              title="Lock Vault"
            >
              <Lock size={15} />
            </button>
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              className="w-9 h-9 rounded-full glass-oled flex items-center justify-center text-slate-300"
              title="Settings"
            >
              <Settings size={16} />
            </button>
          </div>
        </header>

        {/* Filter Pills */}
        {!showEmpty && (
          <div className="flex items-center gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'cards', label: 'Cards' },
              { id: 'ids', label: 'IDs' },
              { id: 'qrs', label: `QRs${activeQrs.length > 0 ? ` (${activeQrs.length})` : ''}` }
            ].map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                    active
                      ? 'bg-white text-slate-950 shadow'
                      : 'glass-oled text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        )}

        {/* Active Unexpired QR Banner (Always First in Stack when viewing Wallet) */}
        {activeQrs.length > 0 && (filter === 'all' || filter === 'qrs') && (
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => setView('qr')}
            className="w-full text-left rounded-[22px] p-4 bg-gradient-to-r from-[#16222E] via-[#131C2B] to-[#111524] border border-emerald-400/35 shadow-xl flex items-center justify-between"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                <QrCode size={22} />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[9px] font-black uppercase">
                    Active QR
                  </span>
                  {activeQrs.length > 1 && (
                    <span className="text-[10px] font-bold text-slate-400">
                      +{activeQrs.length - 1} more
                    </span>
                  )}
                </div>
                <p className="text-sm font-extrabold text-white truncate mt-1">
                  {activeQrs[0].title}
                </p>
                <p className="text-[11px] text-slate-400 truncate">{activeQrs[0].subtitle}</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-300 shrink-0 pl-2">Open →</span>
          </motion.button>
        )}

        {/* Empty State */}
        {showEmpty ? (
          <div className="py-12 flex flex-col items-center text-center space-y-5">
            <RealmeowMascot className="w-28 h-28" />
            <div className="space-y-1.5">
              <h2 className="text-xl font-extrabold text-white">No Cards Yet</h2>
              <p className="text-xs text-slate-400 max-w-[250px] leading-relaxed">
                Add bank cards, digital Aadhaar/PAN/Satven IDs, Realmeow custom cards, or share a Metro/Movie QR ticket.
              </p>
            </div>
            <div className="flex flex-col items-center gap-2.5 w-full max-w-[220px]">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  setEditingCard(null);
                  setAddOpen(true);
                }}
                className="w-full py-3 rounded-full glow-plus text-white text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <Plus size={18} /> Add Card
              </motion.button>
              <button
                type="button"
                onClick={openDigiLocker}
                className="w-full py-2.5 rounded-full glass-oled text-xs font-bold text-slate-300 flex items-center justify-center gap-1.5"
              >
                <ExternalLink size={13} className="text-sky-400" /> Open DigiLocker
              </button>
            </div>
          </div>
        ) : filter === 'qrs' ? (
          activeQrs.length === 0 && (
            <div className="glass-oled rounded-3xl p-8 text-center space-y-2">
              <QrCode size={28} className="mx-auto text-slate-500" />
              <p className="text-sm font-bold text-slate-200">No Active QR Passes</p>
              <p className="text-xs text-slate-400">
                Share a Metro or Movie ticket to Realme Wallet or tap + to add one.
              </p>
            </div>
          )
        ) : filteredCards.length === 0 ? (
          <div className="glass-oled rounded-3xl p-8 text-center space-y-2">
            <p className="text-sm font-bold text-slate-200">Nothing in this category yet</p>
            <p className="text-xs text-slate-400">Tap the + button below to add a card or ID.</p>
          </div>
        ) : (
          /* Samsung Wallet-style Overlapping Vertical Card Stack */
          <div className="pt-1 pb-6">
            {filteredCards.map((card, idx) => (
              <motion.div
                key={card.id}
                layout
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: 'spring', stiffness: 360, damping: 26 }}
                onClick={() => setSelectedCard(card)}
                className="cursor-pointer relative"
                style={{
                  marginTop: idx === 0 ? 0 : -46,
                  zIndex: idx + 1
                }}
              >
                <UnifiedCardFace card={card} side="front" compact />
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Frosted Bottom Dock matching ExpenseS OLED aesthetic */}
      <div className="fixed bottom-4 left-0 right-0 z-30 px-5 pointer-events-none">
        <div className="max-w-[340px] mx-auto frosted-dock rounded-full h-16 px-6 flex items-center justify-between pointer-events-auto relative">
          <button
            type="button"
            onClick={() => setFilter('cards')}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
              filter === 'cards' ? 'text-indigo-300' : 'text-slate-400'
            }`}
          >
            <CreditCard size={18} />
            Cards
          </button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={() => {
              setEditingCard(null);
              setAddOpen(true);
            }}
            className="w-14 h-14 rounded-full glow-plus text-white flex items-center justify-center -mt-7 border-[3px] border-[#0B0D14]"
            title="Add Card or QR"
          >
            <Plus size={26} strokeWidth={2.6} />
          </motion.button>

          <button
            type="button"
            onClick={() => setFilter('ids')}
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold ${
              filter === 'ids' ? 'text-indigo-300' : 'text-slate-400'
            }`}
          >
            <IdCard size={18} />
            IDs
          </button>
        </div>
      </div>

      
      {/* Modals */}
      <AnimatePresence>
        {selectedCard && (
          <CardDetailModal
            card={selectedCard}
            onClose={() => setSelectedCard(null)}
            onDelete={handleDeleteCard}
            onEdit={(c) => {
              setSelectedCard(null);
              setEditingCard(c);
              setAddOpen(true);
            }}
            onToast={showToast}
          />
        )}
      </AnimatePresence>

      <AddCardModal
        isOpen={addOpen}
        editingCard={editingCard}
        onClose={() => {
          setAddOpen(false);
          setEditingCard(null);
        }}
        onSaveCard={handleSaveCard}
        onSaveQr={handleSaveQr}
        onToast={showToast}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onStartChangePin={() => setView('change-pin')}
        onImportDone={refreshData}
        onToast={showToast}
      />

      <ToastBanner message={toast} />
    </div>
  );
}

function ToastBanner({ message }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-4 py-2 rounded-full bg-slate-900/95 border border-indigo-400/40 text-xs font-bold text-white shadow-2xl whitespace-nowrap"
        >
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
