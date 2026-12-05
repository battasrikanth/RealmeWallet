import React, { useEffect, useState } from 'react';
import { Wifi, User, ShieldCheck, Eye, EyeOff, Copy } from 'lucide-react';
import { getBankPreset, formatCardNumberMasked } from '../data/presets';
import { generateQrDataUrl } from '../utils/nativeBridge';
import { RealmeowMascot, AshokaEmblem, UidaiSunburst, SatvenSignatorySvg } from './RealmeowArt';

function useQrImage(payload) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    let active = true;
    if (!payload) {
      setUrl('');
      return;
    }
    generateQrDataUrl(payload, 220).then((res) => {
      if (active) setUrl(res);
    });
    return () => {
      active = false;
    };
  }, [payload]);
  return url;
}

function CardChip({ dark = false }) {
  return (
    <div
      className={`w-10 h-7 rounded-md border flex items-center justify-center relative overflow-hidden ${
        dark
          ? 'bg-gradient-to-br from-slate-800 to-slate-950 border-amber-300/60'
          : 'bg-gradient-to-br from-amber-200 via-yellow-300 to-amber-500 border-amber-100/70'
      }`}
    >
      <div className="w-full h-[1px] bg-black/30 absolute top-1/2" />
      <div className="h-full w-[1px] bg-black/30 absolute left-1/3" />
      <div className="h-full w-[1px] bg-black/30 absolute right-1/3" />
    </div>
  );
}

// ======================= BANK CARD =======================
export function BankCardFace({ card, side = 'front', revealed = false, onToggleReveal, onQuickCopy, compact = false }) {
  const preset = getBankPreset(card.bankId);
  const isRealmeow = Boolean(preset.isRealmeow);
  const displayName = card.bankId === 'unknown' && card.customBankName ? card.customBankName : preset.name;

  if (side === 'back') {
    return (
      <div
        className="w-full aspect-[1.586/1] rounded-[22px] relative overflow-hidden shadow-2xl border border-white/15 flex flex-col justify-between"
        style={{ background: preset.gradient, color: preset.textColor }}
      >
        <div className="card-sheen absolute inset-0 pointer-events-none" />
        {isRealmeow && (
          <RealmeowMascot className="w-28 h-28 absolute -bottom-3 -right-2 opacity-20 pointer-events-none" />
        )}
        <div className="pt-4 relative z-10">
          <div className="w-full h-9 bg-black/80" />
        </div>

        <div className="px-5 flex items-center gap-3 relative z-10">
          <div className="flex-1 h-9 rounded-md bg-white/85 px-3 flex items-center justify-between text-slate-800">
            <span className="text-[11px] italic font-serif tracking-wide truncate">
              {card.holderName || 'Authorized Signature'}
            </span>
          </div>
          <div className="px-3 py-1.5 rounded-md bg-white text-slate-950 flex items-center gap-1.5 shadow">
            <span className="text-[10px] font-bold text-slate-500">CVV</span>
            <span className="text-sm font-extrabold font-mono tracking-wider">
              {card.cvv ? (revealed ? card.cvv : '•••') : '—'}
            </span>
          </div>
        </div>

        <div className="px-5 pb-4 flex items-end justify-between text-[10px] opacity-85 relative z-10">
          <div className="space-y-0.5 max-w-[70%]">
            <p className="font-semibold uppercase tracking-wider">{displayName}</p>
            {card.notes ? (
              <p className="truncate opacity-80">{card.notes}</p>
            ) : (
              <p className="opacity-75">24×7 Support: {preset.support}</p>
            )}
          </div>
          <span className="font-black text-xs tracking-widest uppercase opacity-90">{card.network || 'VISA'}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full aspect-[1.586/1] rounded-[22px] p-5 relative overflow-hidden shadow-2xl border border-white/15 flex flex-col justify-between"
      style={{ background: preset.gradient, color: preset.textColor }}
    >
      <div className="card-sheen absolute inset-0 pointer-events-none" />
      {preset.stripe && (
        <div
          className="absolute top-0 left-0 right-0 h-1.5"
          style={{ backgroundColor: preset.stripe }}
        />
      )}
      {isRealmeow && (
        <RealmeowMascot className="w-28 h-28 absolute -bottom-3 -right-2 opacity-25 pointer-events-none" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wider uppercase"
              style={{ backgroundColor: preset.badgeBg, color: isRealmeow ? '#111318' : '#FFFFFF' }}
            >
              {card.cardType || 'DEBIT'}
            </span>
            {card.nickname && (
              <span className="text-[11px] font-medium opacity-80 truncate max-w-[120px]">{card.nickname}</span>
            )}
          </div>
          <h3 className="text-base font-extrabold tracking-tight mt-1 leading-tight">{displayName}</h3>
        </div>
        <div className="flex items-center gap-1.5 opacity-85">
          <Wifi size={16} className="rotate-90" />
        </div>
      </div>

      {/* Chip & Number */}
      <div className="space-y-2.5 relative z-10">
        <div className="flex items-center justify-between">
          <CardChip dark={isRealmeow} />
          {!compact && onToggleReveal && (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleReveal();
                }}
                className={`p-1.5 rounded-full transition ${
                  isRealmeow ? 'bg-black/15 text-black' : 'bg-white/15 text-white'
                }`}
                title={revealed ? 'Hide details' : 'Reveal details'}
              >
                {revealed ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
              {onQuickCopy && card.cardNumber && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onQuickCopy(card.cardNumber, 'Card Number');
                  }}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                    isRealmeow ? 'bg-black text-yellow-300' : 'bg-white/20 text-white'
                  }`}
                >
                  <Copy size={11} /> Copy
                </button>
              )}
            </div>
          )}
        </div>

        <p className="font-mono text-[17px] sm:text-lg font-bold tracking-[0.14em] leading-none">
          {formatCardNumberMasked(card.cardNumber, revealed)}
        </p>
      </div>

      {/* Footer */}
      <div className="flex items-end justify-between relative z-10">
        <div className="flex items-center gap-5">
          <div>
            <p className="text-[8px] uppercase tracking-widest opacity-70">Card Holder</p>
            <p className="text-xs font-bold tracking-wide uppercase truncate max-w-[135px]">
              {card.holderName || 'CARD HOLDER'}
            </p>
          </div>
          <div>
            <p className="text-[8px] uppercase tracking-widest opacity-70">Valid Thru</p>
            <p className="text-xs font-bold font-mono">{card.expiry || 'MM/YY'}</p>
          </div>
        </div>
        <span className="text-sm font-black italic tracking-wider uppercase opacity-95">
          {card.network || 'VISA'}
        </span>
      </div>
    </div>
  );
}

// ======================= AADHAAR CARD =======================
function AadhaarFace({ card, side }) {
  const qrPayload = `UIDAI|Name:${card.fullName || ''}|DOB:${card.dob || ''}|ID:${card.idNumber || ''}|Addr:${card.address || ''}`;
  const qrUrl = useQrImage(qrPayload);

  if (side === 'back') {
    return (
      <div className="w-full aspect-[1.586/1] rounded-[20px] bg-white text-slate-900 overflow-hidden shadow-2xl border border-slate-200 flex flex-col justify-between">
        <div>
          <div className="px-3.5 pt-2.5 pb-1.5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AshokaEmblem className="w-4 h-5" color="#0F172A" />
              <div className="leading-tight">
                <p className="text-[7px] font-bold text-slate-600 uppercase tracking-wide">
                  Unique Identification Authority of India
                </p>
                <div className="flex mt-0.5">
                  <span className="h-1 w-14 bg-[#FF9933] rounded-l-full" />
                  <span className="h-1 w-14 bg-slate-100" />
                  <span className="h-1 w-14 bg-[#138808] rounded-r-full" />
                </div>
              </div>
            </div>
            <UidaiSunburst className="w-8 h-6" />
          </div>
          <div className="h-[1px] bg-slate-200" />
        </div>

        <div className="px-3.5 py-2 flex items-center gap-3 flex-1">
          <div className="flex-1 space-y-1 text-[9.5px] leading-snug">
            <p className="font-extrabold text-slate-800 text-[10px]">Address:</p>
            {card.careOf && <p className="font-semibold text-slate-700">{card.careOf}</p>}
            <p className="text-slate-700 whitespace-pre-line line-clamp-4">
              {card.address || 'Address not entered'}
            </p>
          </div>
          <div className="w-[76px] h-[76px] shrink-0 rounded-lg border border-slate-200 p-1 bg-white flex items-center justify-center">
            {qrUrl ? (
              <img src={qrUrl} alt="Aadhaar QR" className="w-full h-full object-contain" />
            ) : (
              <div className="text-[8px] text-slate-400">QR</div>
            )}
          </div>
        </div>

        <div>
          <div className="text-center pb-1">
            <p className="font-mono text-sm font-extrabold tracking-[0.16em] text-slate-900">
              {card.idNumber || 'XXXX XXXX 0000'}
            </p>
          </div>
          <div className="border-t-2 border-[#DC2626] px-3 py-1 bg-slate-50 flex items-center justify-between text-[7.5px] font-bold text-slate-600">
            <span>1947</span>
            <span>help@uidai.gov.in</span>
            <span>www.uidai.gov.in</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-[1.586/1] rounded-[20px] bg-white text-slate-900 overflow-hidden shadow-2xl border border-slate-200 flex flex-col justify-between">
      <div>
        <div className="px-3.5 pt-2.5 pb-1.5 flex items-center justify-between">
          <AshokaEmblem className="w-5 h-6" color="#0F172A" />
          <div className="text-center flex-1 px-2">
            <div className="bg-gradient-to-r from-[#FF9933] via-[#FF9933] to-[#F59E0B] text-white text-[8px] font-extrabold py-0.5 rounded-t-sm tracking-wide">
              भारत सरकार
            </div>
            <div className="bg-gradient-to-r from-[#138808] to-[#15803D] text-white text-[8.5px] font-extrabold py-0.5 rounded-b-sm tracking-wider">
              GOVERNMENT OF INDIA
            </div>
          </div>
          <UidaiSunburst className="w-9 h-7" />
        </div>
      </div>

      <div className="px-4 py-1 flex items-center gap-3.5 flex-1">
        <div className="w-[64px] h-[78px] rounded-md overflow-hidden border border-slate-300 bg-slate-100 shrink-0 flex items-center justify-center">
          {card.photo ? (
            <img src={card.photo} alt="Portrait" className="w-full h-full object-cover" />
          ) : (
            <User size={28} className="text-slate-400" />
          )}
        </div>
        <div className="space-y-1 text-[10.5px] leading-tight flex-1 min-w-0">
          <p className="font-extrabold text-[13px] text-slate-900 truncate">{card.fullName || 'Card Holder'}</p>
          <p className="text-slate-700 font-semibold">
            DOB: <span className="text-slate-900">{card.dob || 'DD/MM/YYYY'}</span>
          </p>
          <p className="text-slate-700 font-semibold uppercase">{card.gender || 'MALE / FEMALE'}</p>
          {card.vid && (
            <p className="text-[8.5px] text-slate-500 font-mono truncate">VID: {card.vid}</p>
          )}
        </div>
      </div>

      <div>
        <div className="text-center pb-1.5">
          <p className="font-mono text-[16px] font-black tracking-[0.18em] text-slate-950">
            {card.idNumber || 'XXXX XXXX 0000'}
          </p>
        </div>
        <div className="border-t-2 border-[#DC2626] py-1 text-center bg-slate-50">
          <p className="text-[8.5px] font-extrabold tracking-wide text-slate-800">
            मेरा <span className="text-[#DC2626]">आधार</span>, मेरी पहचान
          </p>
        </div>
      </div>
    </div>
  );
}

// ======================= PAN CARD =======================
function PanFace({ card, side }) {
  const qrUrl = useQrImage(`PAN:${card.idNumber || ''}|Name:${card.fullName || ''}|DOB:${card.dob || ''}`);

  if (side === 'back') {
    return (
      <div
        className="w-full aspect-[1.586/1] rounded-[20px] p-4 text-slate-900 overflow-hidden shadow-2xl border border-sky-300/60 flex flex-col justify-between"
        style={{ background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 52%, #93C5FD 100%)' }}
      >
        <div className="flex items-center justify-between border-b border-sky-900/20 pb-1.5">
          <span className="text-[9px] font-black text-sky-950 tracking-wider uppercase">
            Income Tax Department • Govt. of India
          </span>
          <span className="text-[8px] font-bold text-sky-900">NSDL / UTIITSL</span>
        </div>
        <div className="text-[9px] text-sky-950/90 space-y-1.5 leading-relaxed">
          <p className="font-bold">If this card is lost / someone&apos;s lost card is found, please inform/return to:</p>
          <p>Income Tax PAN Services Unit, NSDL e-Governance Infrastructure Limited, 5th Floor, Mantri Sterling, Plot No. 341, Survey No. 997/8, Model Colony, Near Deep Bungalow Chowk, Pune - 411016.</p>
          <p className="font-semibold">Call: +91-20-27218080 • www.tin-nsdl.com</p>
        </div>
        <div className="flex items-center justify-between pt-1 border-t border-sky-900/15 text-[9px] font-mono font-bold text-sky-950">
          <span>PAN: {card.idNumber || 'ABCDE1234F'}</span>
          <span>DIGITAL COPY</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className="w-full aspect-[1.586/1] rounded-[20px] p-3.5 text-slate-900 overflow-hidden shadow-2xl border border-sky-300/70 flex flex-col justify-between relative"
      style={{ background: 'linear-gradient(135deg, #E0F2FE 0%, #93C5FD 48%, #60A5FA 100%)' }}
    >
      <div className="flex items-center justify-between border-b border-blue-950/20 pb-1.5">
        <div className="leading-tight">
          <p className="text-[8.5px] font-extrabold text-blue-950">आयकर विभाग</p>
          <p className="text-[9.5px] font-black text-blue-950 tracking-wide">INCOME TAX DEPARTMENT</p>
        </div>
        <AshokaEmblem className="w-5 h-6" color="#1E3A8A" />
        <div className="text-right leading-tight">
          <p className="text-[8.5px] font-extrabold text-blue-950">भारत सरकार</p>
          <p className="text-[9.5px] font-black text-blue-950 tracking-wide">GOVT. OF INDIA</p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 my-1">
        <div className="w-[54px] h-[64px] rounded overflow-hidden border border-blue-900/30 bg-white/80 shrink-0 flex items-center justify-center">
          {card.photo ? (
            <img src={card.photo} alt="PAN Photo" className="w-full h-full object-cover" />
          ) : (
            <User size={24} className="text-blue-900/40" />
          )}
        </div>
        <div className="text-center flex-1 px-1">
          <p className="text-[7.5px] font-bold text-blue-950/80 uppercase">Permanent Account Number Card</p>
          <p className="font-mono text-[15px] font-black tracking-[0.14em] text-blue-950 mt-0.5">
            {card.idNumber || 'ABCDE1234F'}
          </p>
        </div>
        <div className="w-[56px] h-[56px] rounded bg-white p-0.5 border border-blue-900/20 shrink-0">
          {qrUrl && <img src={qrUrl} alt="PAN QR" className="w-full h-full object-contain" />}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-2 text-[9px] leading-tight">
        <div>
          <p className="text-[7px] font-bold text-blue-950/75 uppercase">Name</p>
          <p className="font-extrabold text-blue-950 uppercase truncate">{card.fullName || 'FULL NAME'}</p>
          <p className="text-[7px] font-bold text-blue-950/75 uppercase mt-1">Father&apos;s Name</p>
          <p className="font-bold text-blue-950 uppercase truncate">{card.fatherName || 'FATHER NAME'}</p>
        </div>
        <div className="flex flex-col justify-between items-end text-right">
          <div>
            <p className="text-[7px] font-bold text-blue-950/75 uppercase">Date of Birth</p>
            <p className="font-extrabold text-blue-950">{card.dob || 'DD/MM/YYYY'}</p>
          </div>
          <p className="font-serif italic text-[11px] text-blue-950/85 border-t border-blue-950/30 pt-0.5 px-1">
            {card.fullName ? card.fullName.split(' ')[0] : 'Signature'}
          </p>
        </div>
      </div>
    </div>
  );
}

// ======================= VOTER ID (EPIC) =======================
function VoterFace({ card, side }) {
  const qrUrl = useQrImage(`EPIC:${card.idNumber || ''}|Name:${card.fullName || ''}|AC:${card.constituency || ''}`);

  if (side === 'back') {
    return (
      <div className="w-full aspect-[1.586/1] rounded-[20px] bg-gradient-to-br from-slate-50 to-emerald-50 text-slate-900 overflow-hidden shadow-2xl border border-emerald-200 flex flex-col justify-between">
        <div className="h-2 w-full flex">
          <div className="flex-1 bg-[#FF9933]" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-[#138808]" />
        </div>
        <div className="px-4 py-2 flex items-center gap-3 flex-1">
          <div className="flex-1 text-[9.5px] space-y-1">
            <p className="font-extrabold text-emerald-900 uppercase text-[9px]">Electoral Details</p>
            <p><span className="font-bold">EPIC No:</span> {card.idNumber || 'ABC1234567'}</p>
            <p><span className="font-bold">Constituency:</span> {card.constituency || 'Assembly Constituency'}</p>
            <p className="line-clamp-3"><span className="font-bold">Address:</span> {card.address || 'Registered Address'}</p>
          </div>
          <div className="w-[68px] h-[68px] bg-white p-1 rounded-lg border border-slate-200 shrink-0">
            {qrUrl && <img src={qrUrl} alt="Voter QR" className="w-full h-full object-contain" />}
          </div>
        </div>
        <div className="px-4 py-1.5 bg-slate-900 text-white text-[8px] flex items-center justify-between">
          <span>Electoral Registration Officer</span>
          <span>Election Commission of India</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-[1.586/1] rounded-[20px] bg-gradient-to-br from-white via-orange-50/40 to-emerald-50/60 text-slate-900 overflow-hidden shadow-2xl border border-slate-200 flex flex-col justify-between">
      <div>
        <div className="h-1.5 w-full flex">
          <div className="flex-1 bg-[#FF9933]" />
          <div className="flex-1 bg-white" />
          <div className="flex-1 bg-[#138808]" />
        </div>
        <div className="px-3.5 pt-2 pb-1 flex items-center justify-between border-b border-slate-200">
          <AshokaEmblem className="w-4 h-5" color="#0F172A" />
          <div className="text-center">
            <p className="text-[8px] font-black text-slate-900 tracking-wide">ELECTION COMMISSION OF INDIA</p>
            <p className="text-[7px] font-bold text-emerald-700 uppercase">Elector Photo Identity Card</p>
          </div>
          <span className="px-1.5 py-0.5 rounded bg-emerald-700 text-white text-[7.5px] font-black">e-EPIC</span>
        </div>
      </div>

      <div className="px-3.5 py-1.5 flex items-center gap-3 flex-1">
        <div className="w-[60px] h-[74px] rounded-md overflow-hidden border border-slate-300 bg-slate-100 shrink-0 flex items-center justify-center">
          {card.photo ? (
            <img src={card.photo} alt="Voter" className="w-full h-full object-cover" />
          ) : (
            <User size={26} className="text-slate-400" />
          )}
        </div>
        <div className="space-y-0.5 text-[9.5px] flex-1 min-w-0">
          <p className="font-mono text-xs font-black text-indigo-900 tracking-wider">{card.idNumber || 'ABC1234567'}</p>
          <p className="font-extrabold text-slate-900 truncate uppercase">{card.fullName || 'ELECTOR NAME'}</p>
          <p className="text-slate-700 truncate"><span className="font-semibold">Father/Spouse:</span> {card.fatherName || '—'}</p>
          <div className="flex gap-3 text-slate-700">
            <span><span className="font-semibold">Gender:</span> {card.gender || '—'}</span>
            <span><span className="font-semibold">DOB:</span> {card.dob || '—'}</span>
          </div>
        </div>
      </div>

      <div className="px-3.5 py-1 bg-indigo-950 text-white text-[7.5px] flex justify-between font-semibold">
        <span>VOTER HELPLINE: 1950</span>
        <span>NVSP / ECI</span>
      </div>
    </div>
  );
}

// ======================= DRIVING LICENSE =======================
function DrivingLicenseFace({ card, side }) {
  const qrUrl = useQrImage(`DL:${card.idNumber || ''}|Name:${card.fullName || ''}|COV:${card.vehicleClass || 'MCWG,LMV'}|Valid:${card.validTill || ''}`);

  if (side === 'back') {
    return (
      <div className="w-full aspect-[1.586/1] rounded-[20px] bg-gradient-to-br from-amber-50 via-white to-sky-50 text-slate-900 overflow-hidden shadow-2xl border border-amber-200 flex flex-col justify-between">
        <div className="px-4 py-2 bg-slate-900 text-amber-300 flex items-center justify-between text-[8.5px] font-bold">
          <span>CLASS OF VEHICLE: {card.vehicleClass || 'MCWG, LMV'}</span>
          <span>SARATHI PARIVAHAN</span>
        </div>
        <div className="px-4 py-2 flex items-center gap-3 flex-1">
          <div className="flex-1 text-[9.5px] space-y-1">
            <p><span className="font-bold">DL No:</span> <span className="font-mono font-extrabold">{card.idNumber || 'TS09 20220001234'}</span></p>
            <p><span className="font-bold">Blood Group:</span> <span className="text-rose-700 font-extrabold">{card.bloodGroup || 'O+'}</span></p>
            <p className="line-clamp-3"><span className="font-bold">Address:</span> {card.address || 'Permanent Address'}</p>
          </div>
          <div className="w-[68px] h-[68px] bg-white p-1 rounded-lg border border-slate-300 shrink-0">
            {qrUrl && <img src={qrUrl} alt="DL QR" className="w-full h-full object-contain" />}
          </div>
        </div>
        <div className="px-4 py-1 bg-slate-100 border-t border-slate-200 text-[7.5px] text-slate-600 flex justify-between font-semibold">
          <span>Issuing Authority: {card.stateName || 'RTA'}</span>
          <span>Valid Throughout India</span>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full aspect-[1.586/1] rounded-[20px] bg-gradient-to-br from-amber-50 via-yellow-50/70 to-sky-100 text-slate-900 overflow-hidden shadow-2xl border border-amber-300/70 flex flex-col justify-between">
      <div className="px-3.5 py-1.5 bg-gradient-to-r from-[#1E3A8A] to-[#0F4C81] text-white flex items-center justify-between">
        <AshokaEmblem className="w-4 h-5" color="#FDE047" />
        <div className="text-center">
          <p className="text-[8.5px] font-black tracking-wider">INDIAN UNION DRIVING LICENCE</p>
          <p className="text-[7px] text-sky-200 uppercase font-semibold">{card.stateName || 'STATE TRANSPORT DEPARTMENT'}</p>
        </div>
        <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-amber-400 text-slate-950">DL</span>
      </div>

      <div className="px-3.5 py-1.5 flex items-center gap-3 flex-1">
        <div className="w-[58px] h-[72px] rounded-md overflow-hidden border border-slate-300 bg-white shrink-0 flex items-center justify-center">
          {card.photo ? (
            <img src={card.photo} alt="DL Holder" className="w-full h-full object-cover" />
          ) : (
            <User size={24} className="text-slate-400" />
          )}
        </div>
        <div className="space-y-0.5 text-[9px] flex-1 min-w-0">
          <p className="font-mono text-[11px] font-black text-blue-950 tracking-wide truncate">
            {card.idNumber || 'TS09 20220001234'}
          </p>
          <p className="font-extrabold text-[11px] text-slate-900 uppercase truncate">{card.fullName || 'HOLDER NAME'}</p>
          <p className="text-slate-700 truncate"><span className="font-semibold">S/W/D:</span> {card.fatherName || '—'}</p>
          <div className="flex gap-3 text-slate-800">
            <span><span className="font-semibold">DOB:</span> {card.dob || '—'}</span>
            <span><span className="font-semibold">BG:</span> <strong className="text-rose-700">{card.bloodGroup || '—'}</strong></span>
          </div>
        </div>
      </div>

      <div className="px-3.5 py-1 bg-amber-100/80 border-t border-amber-300/60 flex items-center justify-between text-[8px] font-bold text-slate-800">
        <span>Issue: {card.issueDate || '—'}</span>
        <span>Valid Till: {card.validTill || '—'}</span>
        <span className="text-blue-900">{card.vehicleClass || 'MCWG/LMV'}</span>
      </div>
    </div>
  );
}

export function GovtIdFace({ card, side = 'front' }) {
  if (card.govtType === 'pan') return <PanFace card={card} side={side} />;
  if (card.govtType === 'voter') return <VoterFace card={card} side={side} />;
  if (card.govtType === 'dl') return <DrivingLicenseFace card={card} side={side} />;
  return <AadhaarFace card={card} side={side} />;
}

// ======================= SATVEN ID (PRESERVED EXACT DIGITAL TEMPLATE) =======================
export function SatvenIdFace({ card, side = 'front', compact = false }) {
  const qrPayload = `SATVEN|Name:${card.displayName || ''}|AssociateID:${card.associateId || ''}`;
  const qrUrl = useQrImage(qrPayload);

  // Compact preview for horizontal stack list
  if (compact) {
    return (
      <div className="w-full aspect-[1.586/1] rounded-[20px] overflow-hidden shadow-2xl border border-slate-200 bg-gradient-to-br from-white via-slate-50 to-slate-200 text-slate-900 flex">
        <div
          className="w-[34%] bg-[#0B4EA2] text-white flex flex-col items-center justify-center px-2 relative"
          style={{ clipPath: 'polygon(0 0, 100% 0, 86% 100%, 0% 100%)' }}
        >
          <span className="text-xl font-bold tracking-tight leading-none">Satven</span>
          <span className="w-12 h-[1.5px] bg-white/85 mt-1" />
          <span className="text-[7px] uppercase tracking-widest text-sky-200 mt-2">Associate ID</span>
        </div>
        <div className="flex-1 p-3.5 flex items-center gap-3">
          <div className="w-14 h-[72px] rounded-xl overflow-hidden border-2 border-white shadow-md bg-slate-200 shrink-0 flex items-center justify-center">
            {card.photo ? (
              <img src={card.photo} alt="Associate" className="w-full h-full object-cover" />
            ) : (
              <User size={24} className="text-slate-400" />
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-extrabold text-slate-900 truncate">{card.displayName || 'Display Name'}</p>
            <p className="text-xs font-semibold text-slate-600">
              Associate ID : <span className="text-slate-900 font-bold">{card.associateId || '00000'}</span>
            </p>
            <p className="text-[8.5px] text-slate-500 pt-1">Tap to open vertical 3D ID</p>
          </div>
        </div>
      </div>
    );
  }

  // Full Vertical Portrait Digital Card (faithful to original Satven ID)
  if (side === 'back') {
    return (
      <div className="w-full max-w-[295px] mx-auto aspect-[54/86] rounded-[22px] overflow-hidden shadow-2xl border border-slate-300 bg-gradient-to-b from-[#F4F5F7] via-[#ECEEF2] to-[#E2E5EB] text-slate-800 flex flex-col justify-between p-6 relative">
        <div className="card-sheen absolute inset-0 pointer-events-none" />
        <div className="flex-1 flex items-start justify-end">
          <span className="text-[9px] font-semibold uppercase tracking-widest text-slate-400">Satven Back</span>
        </div>
        <div className="text-center space-y-2.5 relative z-10 pb-2">
          <p className="text-[11px] text-slate-700 font-medium">
            If found, please drop in the nearest post box
          </p>
          <div className="w-full h-[1px] bg-slate-600/70" />
          <div className="space-y-1 pt-0.5">
            <p className="text-[14px] font-extrabold text-slate-900 leading-tight">
              Satyam Venture Engineering
              <br />
              Services Private Limited
            </p>
            <p className="text-[10px] text-slate-700 leading-snug pt-0.5">
              1-8-301 to 306, Ashoka My Home Chambers
              <br />
              3rd Floor, S.P. Road,
              <br />
              Secunderabad - 500 003. India.
            </p>
            <p className="text-[10.5px] font-semibold text-slate-800 pt-1">
              Tel : +91 40 44304600
              <br />
              Fax : +91 40 27815402
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[295px] mx-auto aspect-[54/86] rounded-[22px] overflow-hidden shadow-2xl border border-slate-300 bg-gradient-to-b from-[#FFFFFF] via-[#F7F8FA] to-[#ECEEF2] text-slate-900 flex flex-col justify-between relative">
      {/* Blue Sloped Satven Header */}
      <div className="relative h-[30%] w-full shrink-0">
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0E56B3] via-[#0B4EA2] to-[#083D82]"
          style={{ clipPath: 'polygon(0 0, 100% 0, 100% 78%, 0 96%)' }}
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-center pb-5">
          <span className="text-[36px] font-bold text-white tracking-tight leading-none font-sans">
            Satven
          </span>
          <div className="w-36 h-[2px] bg-white/90 mt-1 rounded-full" />
        </div>
      </div>

      {/* Centered Portrait Photo overlapping header slope */}
      <div className="flex flex-col items-center -mt-9 relative z-20 px-5">
        <div className="w-[126px] h-[146px] rounded-[16px] overflow-hidden bg-slate-200 border-[4px] border-white shadow-lg flex items-center justify-center">
          {card.photo ? (
            <img src={card.photo} alt="Associate Portrait" className="w-full h-full object-cover" />
          ) : (
            <User size={44} className="text-slate-400" />
          )}
        </div>

        {/* Display Name & Associate ID */}
        <div className="text-center mt-4 space-y-0.5">
          <h3 className="text-[19px] font-extrabold text-slate-900 tracking-tight leading-snug">
            {card.displayName || 'Display Name'}
          </h3>
          <p className="text-[14px] font-medium text-slate-700">
            Associate ID : <span className="font-semibold text-slate-900">{card.associateId || '00000'}</span>
          </p>
        </div>
      </div>

      {/* Bottom QR + Authorised Signatory */}
      <div className="px-5 pb-4 pt-2 flex items-end justify-between gap-2 relative z-10">
        <div className="w-[70px] h-[70px] bg-white p-1 rounded-md border border-slate-200 shadow-sm shrink-0 flex items-center justify-center">
          {qrUrl ? (
            <img src={qrUrl} alt="Satven QR" className="w-full h-full object-contain" />
          ) : (
            <span className="text-[9px] text-slate-400">QR</span>
          )}
        </div>
        <div className="flex flex-col items-center text-center pb-0.5">
          <SatvenSignatorySvg className="w-28 h-8 -mb-1" />
          <p className="text-[11px] font-semibold text-slate-700 tracking-tight">Authorised Signatory</p>
        </div>
      </div>
    </div>
  );
}

// ======================= CUSTOM DIGITAL CARD (REALMEOW THEME) =======================
export function CustomRealmeowFace({ card, side = 'front' }) {
  const fields = (card.fields || []).filter((f) => (f.side || 'front') === side);

  return (
    <div
      className="w-full aspect-[1.586/1] rounded-[22px] overflow-hidden shadow-2xl border border-yellow-300/60 relative flex flex-col justify-between text-[#111318]"
      style={{ background: 'linear-gradient(135deg, #FFF7CC 0%, #FFE066 56%, #FACC15 100%)' }}
    >
      <div className="card-sheen absolute inset-0 pointer-events-none" />
      <RealmeowMascot className="w-32 h-32 absolute -bottom-4 -right-3 opacity-25 pointer-events-none" />

      {/* Sleek Black Top Strip */}
      <div className="bg-[#111318] text-[#FFE066] px-4 py-2.5 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-md bg-[#FFE066] text-[#111318] text-[10px] font-black flex items-center justify-center shrink-0">
            R
          </span>
          <h3 className="text-xs font-extrabold tracking-wide uppercase truncate">
            {card.title || 'Custom Digital Card'}
          </h3>
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-[#FFE066]/15 text-[#FFE066]">
          {side === 'front' ? 'Front' : 'Back'}
        </span>
      </div>

      {/* Body Fields */}
      <div className="px-4 py-3 flex gap-3 items-start flex-1 relative z-10 overflow-hidden">
        {side === 'front' && card.photo && (
          <div className="w-14 h-[68px] rounded-xl overflow-hidden border-2 border-[#111318] bg-white shrink-0 shadow">
            <img src={card.photo} alt="Card" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1 grid grid-cols-2 gap-x-3 gap-y-2 content-start min-w-0">
          {fields.length === 0 ? (
            <div className="col-span-2 text-xs font-semibold text-black/55 pt-2">
              {side === 'front' ? 'No front attributes added.' : 'No back attributes added.'}
            </div>
          ) : (
            fields.slice(0, 6).map((f, idx) => (
              <div key={idx} className={fields.length <= 2 ? 'col-span-2' : 'min-w-0'}>
                <p className="text-[8.5px] font-extrabold uppercase tracking-wider text-black/60 truncate">
                  {f.key}
                </p>
                <p className="text-xs font-extrabold text-[#111318] truncate">{f.value}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-4 pb-2.5 flex items-center justify-between text-[9px] font-bold text-black/65 relative z-10">
        <span>REALMEOW DIGITAL VAULT</span>
        <span className="flex items-center gap-1">
          <ShieldCheck size={11} /> Offline
        </span>
      </div>
    </div>
  );
}

// ======================= PHOTO / PDF CARD =======================
export function PhotoCardFace({ card, side = 'front' }) {
  const src = side === 'back' ? card.backImage : card.frontImage;

  return (
    <div className="w-full aspect-[1.586/1] rounded-[22px] overflow-hidden shadow-2xl border border-white/15 bg-[#121624] relative flex items-center justify-center">
      {src ? (
        <img src={src} alt={`${card.title || 'Card'} ${side}`} className="w-full h-full object-cover" />
      ) : (
        <div className="text-center px-4 space-y-1">
          <p className="text-xs font-bold text-slate-300">
            No {side === 'front' ? 'Front' : 'Back'} image uploaded
          </p>
          <p className="text-[10px] text-slate-500">Edit card to attach image or PDF</p>
        </div>
      )}
      <div className="absolute top-2.5 left-3 px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-md text-[10px] font-bold text-white border border-white/10">
        {card.title || 'Uploaded Card'} • {side === 'front' ? 'Front' : 'Back'}
      </div>
    </div>
  );
}

// ======================= UNIFIED RENDERER =======================
export function UnifiedCardFace({ card, side = 'front', revealed = false, onToggleReveal, onQuickCopy, compact = false }) {
  if (card.category === 'bank') {
    return (
      <BankCardFace
        card={card}
        side={side}
        revealed={revealed}
        onToggleReveal={onToggleReveal}
        onQuickCopy={onQuickCopy}
        compact={compact}
      />
    );
  }
  if (card.category === 'govt') {
    return <GovtIdFace card={card} side={side} />;
  }
  if (card.category === 'satven') {
    return <SatvenIdFace card={card} side={side} compact={compact} />;
  }
  if (card.category === 'custom') {
    return <CustomRealmeowFace card={card} side={side} />;
  }
  return <PhotoCardFace card={card} side={side} />;
}
