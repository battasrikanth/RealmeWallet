export const BANK_PRESETS = [
  {
    id: 'icici',
    name: 'ICICI Bank',
    short: 'ICICI',
    gradient: 'linear-gradient(135deg, #6D28D9 0%, #4C1D95 52%, #1E1B4B 100%)',
    accent: '#F97316',
    badgeBg: 'rgba(249, 115, 22, 0.2)',
    textColor: '#FFFFFF',
    support: '1800 1080'
  },
  {
    id: 'hdfc',
    name: 'HDFC Bank',
    short: 'HDFC',
    gradient: 'linear-gradient(135deg, #004C8F 0%, #002F5F 60%, #001B3A 100%)',
    accent: '#ED232A',
    badgeBg: 'rgba(237, 35, 42, 0.24)',
    textColor: '#FFFFFF',
    support: '1800 1600'
  },
  {
    id: 'sbi',
    name: 'State Bank of India',
    short: 'SBI',
    gradient: 'linear-gradient(135deg, #00A9E0 0%, #0B57A4 55%, #082B5E 100%)',
    accent: '#38BDF8',
    badgeBg: 'rgba(56, 189, 248, 0.22)',
    textColor: '#FFFFFF',
    support: '1800 1234'
  },
  {
    id: 'axis',
    name: 'Axis Bank',
    short: 'AXIS',
    gradient: 'linear-gradient(135deg, #97144D 0%, #6D0E37 55%, #340519 100%)',
    accent: '#FBBF24',
    badgeBg: 'rgba(251, 191, 36, 0.2)',
    textColor: '#FFFFFF',
    support: '1860 419 5555'
  },
  {
    id: 'kotak',
    name: 'Kotak Mahindra Bank',
    short: 'KOTAK',
    gradient: 'linear-gradient(135deg, #DC2626 0%, #7F1D1D 45%, #003874 100%)',
    accent: '#EF4444',
    badgeBg: 'rgba(239, 68, 68, 0.24)',
    textColor: '#FFFFFF',
    support: '1860 266 2666'
  },
  {
    id: 'union',
    name: 'Union Bank of India',
    short: 'UNION BANK',
    gradient: 'linear-gradient(135deg, #00579C 0%, #003E73 58%, #002244 100%)',
    accent: '#DA251C',
    badgeBg: 'rgba(218, 37, 28, 0.28)',
    textColor: '#FFFFFF',
    support: '1800 22 22 44',
    stripe: '#DA251C'
  },
  {
    id: 'canara',
    name: 'Canara Bank',
    short: 'CANARA',
    gradient: 'linear-gradient(135deg, #0091D5 0%, #00529B 60%, #002F5D 100%)',
    accent: '#FDB913',
    badgeBg: 'rgba(253, 185, 19, 0.24)',
    textColor: '#FFFFFF',
    support: '1800 1030'
  },
  {
    id: 'bob',
    name: 'Bank of Baroda',
    short: 'BOB',
    gradient: 'linear-gradient(135deg, #F26522 0%, #C2410C 58%, #6C1F06 100%)',
    accent: '#FED7AA',
    badgeBg: 'rgba(254, 215, 170, 0.2)',
    textColor: '#FFFFFF',
    support: '1800 5700'
  },
  {
    id: 'idfc',
    name: 'IDFC FIRST Bank',
    short: 'IDFC FIRST',
    gradient: 'linear-gradient(135deg, #9C1D26 0%, #631117 58%, #2B070A 100%)',
    accent: '#FCA5A5',
    badgeBg: 'rgba(252, 165, 165, 0.2)',
    textColor: '#FFFFFF',
    support: '1800 10 888'
  },
  {
    id: 'indusind',
    name: 'IndusInd Bank',
    short: 'INDUSIND',
    gradient: 'linear-gradient(135deg, #8B1E24 0%, #521015 58%, #1F0507 100%)',
    accent: '#F59E0B',
    badgeBg: 'rgba(245, 158, 11, 0.22)',
    textColor: '#FFFFFF',
    support: '1860 267 7777'
  },
  {
    id: 'yes',
    name: 'YES Bank',
    short: 'YES BANK',
    gradient: 'linear-gradient(135deg, #0056A3 0%, #00356B 58%, #001B3B 100%)',
    accent: '#E11D48',
    badgeBg: 'rgba(225, 29, 72, 0.25)',
    textColor: '#FFFFFF',
    support: '1800 1200'
  },
  {
    id: 'unknown',
    name: 'Other / Unknown Bank (Realmeow)',
    short: 'REALMEOW',
    isRealmeow: true,
    gradient: 'linear-gradient(135deg, #FFF3B0 0%, #FFE066 55%, #FACC15 100%)',
    accent: '#111318',
    badgeBg: 'rgba(17, 19, 24, 0.14)',
    textColor: '#111318',
    support: 'Custom Bank'
  }
];

export const GOVT_ID_TYPES = [
  { id: 'aadhaar', label: 'Aadhaar Card', subtitle: 'UIDAI Digital Copy (Front & Back)' },
  { id: 'pan', label: 'PAN Card', subtitle: 'Income Tax Dept. Digital Copy' },
  { id: 'voter', label: 'Voter ID (EPIC)', subtitle: 'Election Commission Digital Copy' },
  { id: 'dl', label: 'Driving License', subtitle: 'Indian Union Smart DL Copy' }
];

export function getBankPreset(bankId) {
  return BANK_PRESETS.find((b) => b.id === bankId) || BANK_PRESETS[BANK_PRESETS.length - 1];
}

export function formatCardNumberMasked(raw = '', reveal = false) {
  const clean = String(raw || '').replace(/\s+/g, '');
  if (!clean) return '••••  ••••  ••••  ••••';
  if (reveal) {
    return clean.replace(/(.{4})/g, '$1  ').trim();
  }
  const last4 = clean.slice(-4);
  if (clean.length <= 4) return `••••  ••••  ••••  ${last4}`;
  return `••••  ••••  ••••  ${last4}`;
}
