import { Capacitor, registerPlugin } from '@capacitor/core';
import { AppLauncher } from '@capacitor/app-launcher';
import { Preferences } from '@capacitor/preferences';
import jsQR from 'jsqr';
import QRCode from 'qrcode';

export const RealmeWalletNative = registerPlugin('RealmeWalletNative');

export async function setScreenBrightness(maxOn) {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await RealmeWalletNative.setBrightness({ level: maxOn ? 1.0 : -1.0 });
  } catch {
    // ignore on web
  }
}

export async function copySensitiveText(text) {
  if (!text) return;
  if (Capacitor.isNativePlatform()) {
    try {
      await RealmeWalletNative.copySensitive({ text: String(text) });
      return;
    } catch {
      // fallback below
    }
  }
  try {
    await navigator.clipboard.writeText(String(text));
  } catch {
    // fallback ignored
  }
}

export async function syncActiveQrWidget(activeCount) {
  try {
    await Preferences.set({ key: 'rw_active_qr_count', value: String(activeCount || 0) });
    if (Capacitor.isNativePlatform()) {
      await RealmeWalletNative.refreshWidget();
    }
  } catch {
    // ignore on web
  }
}

export async function openDigiLocker() {
  const pkg = 'com.digilocker.android';
  const playUrl = 'https://play.google.com/store/apps/details?id=com.digilocker.android';
  if (!Capacitor.isNativePlatform()) {
    window.open(playUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  try {
    const { value: installed } = await AppLauncher.canOpenUrl({ url: pkg });
    await AppLauncher.openUrl({ url: installed ? pkg : playUrl });
  } catch {
    await AppLauncher.openUrl({ url: playUrl });
  }
}

export async function compressImageFile(file, maxDim = 1000, quality = 0.86) {
  if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    const base64 = await readFileAsDataUrl(file);
    if (Capacitor.isNativePlatform()) {
      const res = await RealmeWalletNative.renderPdfBase64({ base64 });
      return res.imageDataUrl;
    }
    throw new Error('PDF rendering works natively on Android 14 APK. On web preview, upload an image.');
  }

  const dataUrl = await readFileAsDataUrl(file);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxDim || height > maxDim) {
        const scale = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('Could not read image'));
    img.src = dataUrl;
  });
}

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('File read failed'));
    reader.readAsDataURL(file);
  });
}

export async function generateQrDataUrl(payload, size = 340) {
  if (!payload) return '';
  try {
    return await QRCode.toDataURL(String(payload), {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: { dark: '#000000', light: '#FFFFFF' }
    });
  } catch {
    return '';
  }
}

// Multi-pass offline QR detector (handles full vertical PhonePe Metro & BookMyShow tickets reliably)
export async function extractQrFromImageDataUrl(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const tryScan = (sx, sy, sw, sh, targetMax) => {
        const scale = Math.min(1, targetMax / Math.max(sw, sh));
        const cw = Math.max(64, Math.round(sw * scale));
        const ch = Math.max(64, Math.round(sh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
        const imgData = ctx.getImageData(0, 0, cw, ch);
        return jsQR(imgData.data, cw, ch, { inversionAttempts: 'attemptBoth' });
      };

      const w = img.width;
      const h = img.height;
      // Pass 1: Full image at crisp resolution
      let found = tryScan(0, 0, w, h, 1200);
      // Pass 2: Middle band (typical for vertical PhonePe Metro & BookMyShow tickets)
      if (!found && h > w) {
        found = tryScan(0, Math.round(h * 0.2), w, Math.round(h * 0.65), 1000);
      }
      // Pass 3: Lower-middle band
      if (!found && h > w) {
        found = tryScan(0, Math.round(h * 0.35), w, Math.round(h * 0.55), 1000);
      }
      // Pass 4: Smaller downsample (sometimes noisy screenshots decode better smaller)
      if (!found) {
        found = tryScan(0, 0, w, h, 640);
      }

      resolve(found ? found.data : null);
    };
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

export function inferTicketMeta(payloadText = '', subject = '', qrRaw = '') {
  const combined = `${subject} ${payloadText} ${qrRaw}`.toLowerCase();
  if (combined.includes('metro') || combined.includes('hmrl') || combined.includes('hyderabad') || /^\d{20,30}$/.test((qrRaw || '').trim())) {
    return {
      passType: 'metro',
      title: subject && subject.trim().length > 2 ? subject.trim() : 'Metro QR Ticket',
      subtitle: payloadText && payloadText.trim().length > 2 ? payloadText.trim().slice(0, 80) : 'Scan at Metro Entry & Exit Gates'
    };
  }
  if (combined.includes('bookmyshow') || combined.includes('pvr') || combined.includes('inox') || combined.includes('movie') || combined.includes('seat') || combined.includes('screen')) {
    return {
      passType: 'movie',
      title: subject && subject.trim().length > 2 ? subject.trim() : 'Movie Ticket QR',
      subtitle: payloadText && payloadText.trim().length > 2 ? payloadText.trim().slice(0, 80) : 'Cinema Entry Pass'
    };
  }
  return {
    passType: 'generic',
    title: subject && subject.trim().length > 2 ? subject.trim() : 'Shared QR Pass',
    subtitle: payloadText && payloadText.trim().length > 2 ? payloadText.trim().slice(0, 80) : 'Scan QR at checkpoint'
  };
}
