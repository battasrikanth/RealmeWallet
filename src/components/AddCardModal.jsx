import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  CreditCard,
  Shield,
  Building2,
  Sparkles,
  Image as ImageIcon,
  QrCode,
  Plus,
  Trash2,
  Upload,
  ChevronLeft
} from 'lucide-react';
import { BANK_PRESETS, GOVT_ID_TYPES } from '../data/presets';
import { compressImageFile, extractQrFromImageDataUrl, generateQrDataUrl } from '../utils/nativeBridge';

const CATEGORIES = [
  {
    id: 'bank',
    title: 'Bank Card',
    desc: '11 famous banks (ICICI, HDFC, SBI, Union Bank...) or Realmeow theme',
    icon: CreditCard,
    accent: 'from-violet-600/30 to-indigo-600/20 border-violet-400/30 text-violet-300'
  },
  {
    id: 'govt',
    title: 'Government ID',
    desc: 'Digital Aadhaar, PAN, Voter ID & Driving License (Front & Back)',
    icon: Shield,
    accent: 'from-sky-600/30 to-cyan-600/20 border-sky-400/30 text-sky-300'
  },
  {
    id: 'satven',
    title: 'Satven ID',
    desc: 'Pre-built digital company ID (Photo, Display Name, Associate ID)',
    icon: Building2,
    accent: 'from-blue-600/30 to-indigo-600/20 border-blue-400/30 text-blue-300'
  },
  {
    id: 'custom',
    title: 'Custom Digital ID (Realmeow)',
    desc: 'Add custom Attribute & Value pairs for Front & Back',
    icon: Sparkles,
    accent: 'from-yellow-400/25 to-amber-500/15 border-yellow-300/40 text-yellow-300'
  },
  {
    id: 'photo',
    title: 'Other Card (Photo / PDF)',
    desc: 'Upload Front & Back image or PDF for 3D flip & pinch-to-zoom',
    icon: ImageIcon,
    accent: 'from-emerald-600/25 to-teal-600/15 border-emerald-400/30 text-emerald-300'
  },
  {
    id: 'qr',
    title: 'Active QR Pass',
    desc: 'Metro, Movie, or Ticket QR (pins instantly on launch until Close)',
    icon: QrCode,
    accent: 'from-rose-600/25 to-orange-600/15 border-rose-400/30 text-rose-300'
  }
];

export default function AddCardModal({ isOpen, editingCard, onClose, onSaveCard, onSaveQr, onToast }) {
  const [step, setStep] = useState('pick'); // 'pick' | 'form'
  const [cat, setCat] = useState('bank');
  const [busy, setBusy] = useState(false);

  // Bank fields
  const [bankId, setBankId] = useState('icici');
  const [customBankName, setCustomBankName] = useState('');
  const [cardType, setCardType] = useState('DEBIT');
  const [network, setNetwork] = useState('VISA');
  const [nickname, setNickname] = useState('');
  const [holderName, setHolderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [notes, setNotes] = useState('');

  // Govt ID fields
  const [govtType, setGovtType] = useState('aadhaar');
  const [fullName, setFullName] = useState('');
  const [idNumber, setIdNumber] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState('Male');
  const [fatherName, setFatherName] = useState('');
  const [careOf, setCareOf] = useState('');
  const [address, setAddress] = useState('');
  const [vid, setVid] = useState('');
  const [constituency, setConstituency] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [validTill, setValidTill] = useState('');
  const [vehicleClass, setVehicleClass] = useState('MCWG, LMV');
  const [stateName, setStateName] = useState('Telangana');
  const [photo, setPhoto] = useState('');

  // Satven ID fields (strictly 3!)
  const [displayName, setDisplayName] = useState('');
  const [associateId, setAssociateId] = useState('');

  // Custom Realmeow fields
  const [customTitle, setCustomTitle] = useState('');
  const [customFields, setCustomFields] = useState([
    { key: '', value: '', side: 'front' }
  ]);

  // Photo / PDF card fields
  const [photoTitle, setPhotoTitle] = useState('');
  const [frontImage, setFrontImage] = useState('');
  const [backImage, setBackImage] = useState('');

  // Manual QR pass fields
  const [qrPassType, setQrPassType] = useState('metro');
  const [qrTitle, setQrTitle] = useState('');
  const [qrSubtitle, setQrSubtitle] = useState('');
  const [qrRaw, setQrRaw] = useState('');
  const [qrOriginalImg, setQrOriginalImg] = useState('');

  const resetAll = () => {
    setStep('pick');
    setCat('bank');
    setBankId('icici');
    setCustomBankName('');
    setCardType('DEBIT');
    setNetwork('VISA');
    setNickname('');
    setHolderName('');
    setCardNumber('');
    setExpiry('');
    setCvv('');
    setNotes('');
    setGovtType('aadhaar');
    setFullName('');
    setIdNumber('');
    setDob('');
    setGender('Male');
    setFatherName('');
    setCareOf('');
    setAddress('');
    setVid('');
    setConstituency('');
    setBloodGroup('');
    setIssueDate('');
    setValidTill('');
    setVehicleClass('MCWG, LMV');
    setStateName('Telangana');
    setPhoto('');
    setDisplayName('');
    setAssociateId('');
    setCustomTitle('');
    setCustomFields([{ key: '', value: '', side: 'front' }]);
    setPhotoTitle('');
    setFrontImage('');
    setBackImage('');
    setQrPassType('metro');
    setQrTitle('');
    setQrSubtitle('');
    setQrRaw('');
    setQrOriginalImg('');
  };

  useEffect(() => {
    if (!isOpen) return;
    if (editingCard) {
      setCat(editingCard.category);
      setStep('form');
      if (editingCard.category === 'bank') {
        setBankId(editingCard.bankId || 'icici');
        setCustomBankName(editingCard.customBankName || '');
        setCardType(editingCard.cardType || 'DEBIT');
        setNetwork(editingCard.network || 'VISA');
        setNickname(editingCard.nickname || '');
        setHolderName(editingCard.holderName || '');
        setCardNumber(editingCard.cardNumber || '');
        setExpiry(editingCard.expiry || '');
        setCvv(editingCard.cvv || '');
        setNotes(editingCard.notes || '');
      } else if (editingCard.category === 'govt') {
        setGovtType(editingCard.govtType || 'aadhaar');
        setFullName(editingCard.fullName || '');
        setIdNumber(editingCard.idNumber || '');
        setDob(editingCard.dob || '');
        setGender(editingCard.gender || 'Male');
        setFatherName(editingCard.fatherName || '');
        setCareOf(editingCard.careOf || '');
        setAddress(editingCard.address || '');
        setVid(editingCard.vid || '');
        setConstituency(editingCard.constituency || '');
        setBloodGroup(editingCard.bloodGroup || '');
        setIssueDate(editingCard.issueDate || '');
        setValidTill(editingCard.validTill || '');
        setVehicleClass(editingCard.vehicleClass || 'MCWG, LMV');
        setStateName(editingCard.stateName || 'Telangana');
        setPhoto(editingCard.photo || '');
      } else if (editingCard.category === 'satven') {
        setDisplayName(editingCard.displayName || '');
        setAssociateId(editingCard.associateId || '');
        setPhoto(editingCard.photo || '');
      } else if (editingCard.category === 'custom') {
        setCustomTitle(editingCard.title || '');
        setPhoto(editingCard.photo || '');
        setCustomFields(
          editingCard.fields && editingCard.fields.length > 0
            ? editingCard.fields
            : [{ key: '', value: '', side: 'front' }]
        );
      } else if (editingCard.category === 'photo') {
        setPhotoTitle(editingCard.title || '');
        setFrontImage(editingCard.frontImage || '');
        setBackImage(editingCard.backImage || '');
      }
    } else {
      resetAll();
    }
  }, [isOpen, editingCard]);

  const handleFilePick = async (file, setter, maxDim = 900) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file, maxDim, 0.86);
      setter(dataUrl);
    } catch (err) {
      onToast(err?.message || 'Could not process file');
    } finally {
      setBusy(false);
    }
  };

  const handleQrImagePick = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressImageFile(file, 1300, 0.92);
      setQrOriginalImg(dataUrl);
      const decoded = await extractQrFromImageDataUrl(dataUrl);
      if (decoded) {
        setQrRaw(decoded);
        onToast('QR code extracted automatically!');
      } else {
        onToast('Ticket saved! Original image will display cleanly.');
      }
    } catch (err) {
      onToast(err?.message || 'Could not load ticket');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (cat === 'qr') {
        if (!qrRaw.trim() && !qrOriginalImg) {
          onToast('Upload a ticket image/PDF or enter QR text');
          setBusy(false);
          return;
        }
        const qrImageDataUrl = qrRaw.trim() ? await generateQrDataUrl(qrRaw.trim(), 360) : '';
        await onSaveQr({
          passType: qrPassType,
          title: qrTitle.trim() || (qrPassType === 'metro' ? 'Metro QR Ticket' : qrPassType === 'movie' ? 'Movie Ticket' : 'QR Pass'),
          subtitle: qrSubtitle.trim() || 'Scan at entry point',
          qrRaw: qrRaw.trim(),
          qrImageDataUrl,
          originalImageDataUrl: qrOriginalImg
        });
        onClose();
        return;
      }

      const baseId = editingCard ? editingCard.id : undefined;

      if (cat === 'bank') {
        await onSaveCard({
          id: baseId,
          category: 'bank',
          bankId,
          customBankName: customBankName.trim(),
          cardType,
          network,
          nickname: nickname.trim(),
          holderName: holderName.trim(),
          cardNumber: cardNumber.trim(),
          expiry: expiry.trim(),
          cvv: cvv.trim(),
          notes: notes.trim()
        });
      } else if (cat === 'govt') {
        await onSaveCard({
          id: baseId,
          category: 'govt',
          govtType,
          fullName: fullName.trim(),
          idNumber: idNumber.trim(),
          dob: dob.trim(),
          gender,
          fatherName: fatherName.trim(),
          careOf: careOf.trim(),
          address: address.trim(),
          vid: vid.trim(),
          constituency: constituency.trim(),
          bloodGroup: bloodGroup.trim(),
          issueDate: issueDate.trim(),
          validTill: validTill.trim(),
          vehicleClass: vehicleClass.trim(),
          stateName: stateName.trim(),
          photo
        });
      } else if (cat === 'satven') {
        await onSaveCard({
          id: baseId,
          category: 'satven',
          displayName: displayName.trim(),
          associateId: associateId.trim(),
          photo
        });
      } else if (cat === 'custom') {
        const cleaned = customFields.filter((f) => f.key.trim() || f.value.trim());
        await onSaveCard({
          id: baseId,
          category: 'custom',
          title: customTitle.trim() || 'Custom Card',
          photo,
          fields: cleaned.map((f) => ({
            key: f.key.trim() || 'Field',
            value: f.value.trim(),
            side: f.side === 'back' ? 'back' : 'front'
          }))
        });
      } else if (cat === 'photo') {
        await onSaveCard({
          id: baseId,
          category: 'photo',
          title: photoTitle.trim() || 'Other Card',
          frontImage,
          backImage
        });
      }
      onClose();
    } finally {
      setBusy(false);
    }
  };

  const inputClass =
    'w-full rounded-2xl bg-[#111524] border border-white/10 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-400';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-2 sm:p-4"
        >
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 28 }}
            className="glass-oled w-full max-w-md rounded-[30px] p-5 max-h-[92vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                {step === 'form' && !editingCard && (
                  <button
                    type="button"
                    onClick={() => setStep('pick')}
                    className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-200"
                  >
                    <ChevronLeft size={16} />
                  </button>
                )}
                <div>
                  <h2 className="text-base font-extrabold text-white">
                    {editingCard
                      ? 'Edit Card'
                      : step === 'pick'
                      ? 'Add to Realme Wallet'
                      : CATEGORIES.find((c) => c.id === cat)?.title}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Stored 100% offline inside private vault
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-slate-300"
              >
                <X size={18} />
              </button>
            </div>

            {step === 'pick' ? (
              <div className="space-y-2.5">
                {CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        setCat(item.id);
                        setStep('form');
                      }}
                      className={`w-full text-left p-3.5 rounded-2xl bg-gradient-to-r border flex items-center gap-3.5 ${item.accent}`}
                    >
                      <div className="w-11 h-11 rounded-2xl bg-black/30 flex items-center justify-center shrink-0">
                        <Icon size={20} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-extrabold text-white">{item.title}</p>
                        <p className="text-[11px] text-slate-300 leading-snug mt-0.5">{item.desc}</p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                {/* ---------- BANK CARD FORM ---------- */}
                {cat === 'bank' && (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1.5">Select Bank</label>
                      <select
                        value={bankId}
                        onChange={(e) => setBankId(e.target.value)}
                        className={inputClass}
                      >
                        {BANK_PRESETS.map((b) => (
                          <option key={b.id} value={b.id} className="bg-[#111524] text-white">
                            {b.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    {bankId === 'unknown' && (
                      <div>
                        <label className="text-xs font-bold text-yellow-300 block mb-1">
                          Bank Name (Uses Realmeow Theme)
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g., Federal Bank / Slice / OneCard"
                          value={customBankName}
                          onChange={(e) => setCustomBankName(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    )}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">Card Type</label>
                        <select value={cardType} onChange={(e) => setCardType(e.target.value)} className={inputClass}>
                          <option value="DEBIT">Debit Card</option>
                          <option value="CREDIT">Credit Card</option>
                          <option value="FOREX">Forex / Prepaid</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">Network</label>
                        <select value={network} onChange={(e) => setNetwork(e.target.value)} className={inputClass}>
                          <option value="VISA">VISA</option>
                          <option value="MASTERCARD">Mastercard</option>
                          <option value="RUPAY">RuPay</option>
                          <option value="AMEX">Amex</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        Card Number (Full or Masked / Last 4) *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., 4321 8765 1234 4821 or XXXX 4821"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">Holder Name</label>
                        <input
                          type="text"
                          placeholder="Name on card"
                          value={holderName}
                          onChange={(e) => setHolderName(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">Nickname (Optional)</label>
                        <input
                          type="text"
                          placeholder="Salary / Coral"
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">Valid Thru (MM/YY)</label>
                        <input
                          type="text"
                          placeholder="09/29"
                          value={expiry}
                          onChange={(e) => setExpiry(e.target.value)}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">CVV (Optional)</label>
                        <input
                          type="password"
                          maxLength={4}
                          placeholder="Optional"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value)}
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Back Notes (Optional)</label>
                      <input
                        type="text"
                        placeholder="Billing date, branch, or reminder..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                  </>
                )}

                {/* ---------- GOVT ID FORM ---------- */}
                {cat === 'govt' && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      {GOVT_ID_TYPES.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setGovtType(g.id)}
                          className={`p-2.5 rounded-2xl text-left border transition ${
                            govtType === g.id
                              ? 'bg-indigo-600/30 border-indigo-400 text-white'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          <p className="text-xs font-extrabold">{g.label}</p>
                        </button>
                      ))}
                    </div>

                    {/* Passport Photo Upload */}
                    <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10">
                      <div className="w-12 h-14 rounded-lg bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {photo ? (
                          <img src={photo} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                          <Upload size={16} className="text-slate-400" />
                        )}
                      </div>
                      <label className="flex-1 cursor-pointer">
                        <span className="text-xs font-bold text-indigo-300 block">
                          {photo ? 'Change Card Photo (Gallery)' : 'Upload Card Photo from Gallery'}
                        </span>
                        <span className="text-[10px] text-slate-400">Rendered directly onto digital ID</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0], setPhoto, 500)}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Exact name on ID"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        {govtType === 'aadhaar'
                          ? 'Aadhaar Number (Original or Masked XXXX XXXX 1234) *'
                          : govtType === 'pan'
                          ? 'PAN Number *'
                          : govtType === 'voter'
                          ? 'EPIC Number *'
                          : 'Driving License Number *'}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder={
                          govtType === 'aadhaar'
                            ? 'XXXX XXXX 1234'
                            : govtType === 'pan'
                            ? 'ABCDE1234F'
                            : govtType === 'voter'
                            ? 'ABC1234567'
                            : 'TS09 20220001234'
                        }
                        value={idNumber}
                        onChange={(e) => setIdNumber(e.target.value)}
                        className={`${inputClass} font-mono uppercase`}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="text-xs font-bold text-slate-300 block mb-1">DOB</label>
                        <input
                          type="text"
                          placeholder="DD/MM/YYYY"
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className={inputClass}
                        />
                      </div>
                      {govtType === 'aadhaar' || govtType === 'voter' ? (
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Gender</label>
                          <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputClass}>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                          </select>
                        </div>
                      ) : (
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Father&apos;s Name</label>
                          <input
                            type="text"
                            placeholder="Father / S/W/D name"
                            value={fatherName}
                            onChange={(e) => setFatherName(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      )}
                    </div>

                    {govtType === 'aadhaar' && (
                      <>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">C/O (Back)</label>
                            <input
                              type="text"
                              placeholder="S/O Name"
                              value={careOf}
                              onChange={(e) => setCareOf(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">VID (Optional)</label>
                            <input
                              type="text"
                              placeholder="16-digit VID"
                              value={vid}
                              onChange={(e) => setVid(e.target.value)}
                              className={`${inputClass} font-mono`}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Address (Back)</label>
                          <textarea
                            rows={2}
                            placeholder="Full address printed on back..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </>
                    )}

                    {govtType === 'voter' && (
                      <>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Father / Spouse Name</label>
                          <input
                            type="text"
                            placeholder="Father or Spouse name"
                            value={fatherName}
                            onChange={(e) => setFatherName(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Assembly Constituency (Back)</label>
                          <input
                            type="text"
                            placeholder="e.g., Siddipet / Jubilee Hills"
                            value={constituency}
                            onChange={(e) => setConstituency(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Address (Back)</label>
                          <textarea
                            rows={2}
                            placeholder="Voter address..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </>
                    )}

                    {govtType === 'dl' && (
                      <>
                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">Blood Grp</label>
                            <input
                              type="text"
                              placeholder="O+"
                              value={bloodGroup}
                              onChange={(e) => setBloodGroup(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">Issue Date</label>
                            <input
                              type="text"
                              placeholder="MM/YYYY"
                              value={issueDate}
                              onChange={(e) => setIssueDate(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">Valid Till</label>
                            <input
                              type="text"
                              placeholder="MM/YYYY"
                              value={validTill}
                              onChange={(e) => setValidTill(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">Vehicle Class</label>
                            <input
                              type="text"
                              placeholder="MCWG, LMV"
                              value={vehicleClass}
                              onChange={(e) => setVehicleClass(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-bold text-slate-300 block mb-1">State / RTA</label>
                            <input
                              type="text"
                              placeholder="Telangana"
                              value={stateName}
                              onChange={(e) => setStateName(e.target.value)}
                              className={inputClass}
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-300 block mb-1">Address (Back)</label>
                          <textarea
                            rows={2}
                            placeholder="Address..."
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={inputClass}
                          />
                        </div>
                      </>
                    )}
                  </>
                )}

                {/* ---------- SATVEN ID FORM (STRICTLY 3 FIELDS) ---------- */}
                {cat === 'satven' && (
                  <>
                    <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-400/25 text-xs text-blue-200">
                      Preserved Satven digital front &amp; back layout is built in. Enter only your 3 details below.
                    </div>
                    <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-white/5 border border-white/10">
                      <div className="w-16 h-20 rounded-xl bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center border border-white/15">
                        {photo ? (
                          <img src={photo} alt="Passport" className="w-full h-full object-cover" />
                        ) : (
                          <Upload size={18} className="text-slate-400" />
                        )}
                      </div>
                      <label className="flex-1 cursor-pointer">
                        <span className="text-xs font-bold text-blue-300 block">
                          1. Passport Photo *
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {photo ? 'Photo selected — tap to replace' : 'Tap to upload from gallery'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0], setPhoto, 600)}
                        />
                      </label>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">2. Display Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter Display Name"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">3. Associate ID *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter Associate ID"
                        value={associateId}
                        onChange={(e) => setAssociateId(e.target.value)}
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  </>
                )}

                {/* ---------- CUSTOM DIGITAL ID (REALMEOW THEME) ---------- */}
                {cat === 'custom' && (
                  <>
                    <div className="p-3 rounded-2xl bg-yellow-400/10 border border-yellow-300/30 text-[11px] text-yellow-200">
                      Styled automatically in <strong>Realmeow Light Yellow &amp; Black</strong> digital theme. Assign each field to Front or Back!
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Card Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Gym Membership / Hostel ID / Parking Pass"
                        value={customTitle}
                        onChange={(e) => setCustomTitle(e.target.value)}
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10">
                      <div className="w-11 h-12 rounded-lg bg-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {photo ? (
                          <img src={photo} alt="Custom" className="w-full h-full object-cover" />
                        ) : (
                          <Upload size={14} className="text-slate-400" />
                        )}
                      </div>
                      <label className="flex-1 cursor-pointer">
                        <span className="text-xs font-bold text-yellow-300 block">
                          {photo ? 'Change Optional Photo' : 'Add Optional Photo (Gallery)'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0], setPhoto, 500)}
                        />
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-slate-300">Attributes &amp; Values</label>
                        <button
                          type="button"
                          onClick={() =>
                            setCustomFields((prev) => [...prev, { key: '', value: '', side: 'front' }])
                          }
                          className="px-2.5 py-1 rounded-full bg-yellow-400/20 text-yellow-300 text-[11px] font-bold flex items-center gap-1"
                        >
                          <Plus size={12} /> Add Attribute
                        </button>
                      </div>

                      {customFields.map((row, idx) => (
                        <div key={idx} className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Attribute (e.g., Member ID)"
                              value={row.key}
                              onChange={(e) => {
                                const next = [...customFields];
                                next[idx] = { ...next[idx], key: e.target.value };
                                setCustomFields(next);
                              }}
                              className={`${inputClass} py-2 text-xs`}
                            />
                            {customFields.length > 1 && (
                              <button
                                type="button"
                                onClick={() => setCustomFields((prev) => prev.filter((_, i) => i !== idx))}
                                className="p-2 text-slate-400 hover:text-rose-400"
                              >
                                <Trash2 size={14} />
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              placeholder="Value (e.g., RM-2048)"
                              value={row.value}
                              onChange={(e) => {
                                const next = [...customFields];
                                next[idx] = { ...next[idx], value: e.target.value };
                                setCustomFields(next);
                              }}
                              className={`${inputClass} py-2 text-xs flex-1`}
                            />
                            <div className="p-0.5 rounded-xl bg-[#0B0D14] border border-white/10 flex shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...customFields];
                                  next[idx] = { ...next[idx], side: 'front' };
                                  setCustomFields(next);
                                }}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold ${
                                  row.side !== 'back' ? 'bg-yellow-400 text-black' : 'text-slate-400'
                                }`}
                              >
                                Front
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...customFields];
                                  next[idx] = { ...next[idx], side: 'back' };
                                  setCustomFields(next);
                                }}
                                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold ${
                                  row.side === 'back' ? 'bg-yellow-400 text-black' : 'text-slate-400'
                                }`}
                              >
                                Back
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {/* ---------- OTHER PHOTO / PDF CARD ---------- */}
                {cat === 'photo' && (
                  <>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Card Title *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Health Insurance / Old Company ID"
                        value={photoTitle}
                        onChange={(e) => setPhotoTitle(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="cursor-pointer rounded-2xl border border-dashed border-white/20 bg-white/5 p-3 text-center flex flex-col items-center justify-center gap-2 min-h-[120px]">
                        {frontImage ? (
                          <img src={frontImage} alt="Front" className="w-full h-24 object-cover rounded-xl" />
                        ) : (
                          <>
                            <Upload size={20} className="text-emerald-300" />
                            <span className="text-xs font-bold text-white">Front Side</span>
                            <span className="text-[10px] text-slate-400">Image or PDF</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0], setFrontImage, 1200)}
                        />
                      </label>
                      <label className="cursor-pointer rounded-2xl border border-dashed border-white/20 bg-white/5 p-3 text-center flex flex-col items-center justify-center gap-2 min-h-[120px]">
                        {backImage ? (
                          <img src={backImage} alt="Back" className="w-full h-24 object-cover rounded-xl" />
                        ) : (
                          <>
                            <Upload size={20} className="text-sky-300" />
                            <span className="text-xs font-bold text-white">Back Side</span>
                            <span className="text-[10px] text-slate-400">Image or PDF</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          onChange={(e) => handleFilePick(e.target.files?.[0], setBackImage, 1200)}
                        />
                      </label>
                    </div>
                  </>
                )}

                {/* ---------- MANUAL QR PASS ---------- */}
                {cat === 'qr' && (
                  <>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'metro', label: 'Metro' },
                        { id: 'movie', label: 'Movie' },
                        { id: 'generic', label: 'Other QR' }
                      ].map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setQrPassType(p.id)}
                          className={`py-2 rounded-xl text-xs font-bold border ${
                            qrPassType === p.id
                              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                              : 'bg-white/5 border-white/10 text-slate-400'
                          }`}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>

                    <label className="cursor-pointer block rounded-2xl border border-dashed border-emerald-400/40 bg-emerald-500/10 p-3.5 text-center">
                      <span className="text-xs font-bold text-emerald-200 block">
                        {qrOriginalImg ? 'Ticket Loaded — Tap to Replace' : 'Upload Ticket Screenshot / PDF (Auto-Extracts QR)'}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        Tip: You can also tap Share Ticket → Realme Wallet from PhonePe!
                      </span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        className="hidden"
                        onChange={(e) => handleQrImagePick(e.target.files?.[0])}
                      />
                    </label>

                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Ticket Title</label>
                      <input
                        type="text"
                        placeholder="e.g., Hyderabad Metro / PVR Screen 3"
                        value={qrTitle}
                        onChange={(e) => setQrTitle(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">Route / Seat Info</label>
                      <input
                        type="text"
                        placeholder="e.g., Prakash Nagar → S.R Nagar"
                        value={qrSubtitle}
                        onChange={(e) => setQrSubtitle(e.target.value)}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-slate-300 block mb-1">
                        QR Value (Auto-filled on upload or enter manually)
                      </label>
                      <input
                        type="text"
                        placeholder="Ticket code / UPI link / QR payload"
                        value={qrRaw}
                        onChange={(e) => setQrRaw(e.target.value)}
                        className={`${inputClass} font-mono text-xs`}
                      />
                    </div>
                  </>
                )}

                <motion.button
                  whileTap={{ scale: 0.96 }}
                  disabled={busy}
                  type="submit"
                  className="w-full py-3.5 rounded-2xl glow-plus text-white font-extrabold text-sm tracking-wide disabled:opacity-50 mt-2"
                >
                  {busy ? 'Processing...' : editingCard ? 'Save Changes' : cat === 'qr' ? 'Pin Active QR Pass' : 'Save to Offline Vault'}
                </motion.button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
