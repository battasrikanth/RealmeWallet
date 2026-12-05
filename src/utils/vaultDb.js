import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const DB_NAME = 'realme_wallet_vault_v1';
const DB_VERSION = 1;
const STORE_CARDS = 'cards';
const STORE_QRS = 'qrs';
const STORE_META = 'meta';

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_CARDS)) {
        db.createObjectStore(STORE_CARDS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_QRS)) {
        db.createObjectStore(STORE_QRS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_META)) {
        db.createObjectStore(STORE_META, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function runTx(storeName, mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    try {
      result = fn(store);
    } catch (err) {
      reject(err);
      return;
    }
    tx.oncomplete = () => resolve(result && 'result' in result ? result.result : result);
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAllCards() {
  const rows = await runTx(STORE_CARDS, 'readonly', (s) => s.getAll());
  return (rows || []).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
}

export async function saveCard(card) {
  const item = {
    ...card,
    id: card.id || `card_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    updatedAt: Date.now()
  };
  await runTx(STORE_CARDS, 'readwrite', (s) => s.put(item));
  return item;
}

export async function deleteCard(id) {
  await runTx(STORE_CARDS, 'readwrite', (s) => s.delete(id));
}

export async function getAllActiveQrs() {
  const rows = await runTx(STORE_QRS, 'readonly', (s) => s.getAll());
  return (rows || []).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

export async function saveActiveQr(qr) {
  const item = {
    ...qr,
    id: qr.id || `qr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: qr.createdAt || Date.now()
  };
  await runTx(STORE_QRS, 'readwrite', (s) => s.put(item));
  return item;
}

export async function deleteActiveQr(id) {
  await runTx(STORE_QRS, 'readwrite', (s) => s.delete(id));
}

// --- Salted SHA-256 PIN Hashing ---
function toHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hashPinWithSalt(pin, saltHex) {
  const data = new TextEncoder().encode(`rw_pin:${saltHex}:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return toHex(new Uint8Array(digest));
}

export async function hasPinSet() {
  const rec = await runTx(STORE_META, 'readonly', (s) => s.get('vault_pin'));
  return Boolean(rec && rec.hash && rec.salt);
}

export async function setVaultPin(pin) {
  const saltBytes = crypto.getRandomValues(new Uint8Array(16));
  const salt = toHex(saltBytes);
  const hash = await hashPinWithSalt(pin, salt);
  await runTx(STORE_META, 'readwrite', (s) => s.put({ key: 'vault_pin', salt, hash, updatedAt: Date.now() }));
}

export async function verifyVaultPin(pin) {
  const rec = await runTx(STORE_META, 'readonly', (s) => s.get('vault_pin'));
  if (!rec || !rec.hash || !rec.salt) return false;
  const candidate = await hashPinWithSalt(pin, rec.salt);
  return candidate === rec.hash;
}

// --- AES-256-GCM Encrypted Backup Export / Import ---
function bytesToBase64(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function base64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveBackupKey(passphrase, saltBytes) {
  const rawKey = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: saltBytes, iterations: 120000, hash: 'SHA-256' },
    rawKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function exportEncryptedBackup(passphrase) {
  const cards = await getAllCards();
  const qrs = await getAllActiveQrs();
  const plaintext = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), cards, qrs });

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveBackupKey(passphrase, salt);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    new TextEncoder().encode(plaintext)
  );

  const envelope = JSON.stringify(
    {
      app: 'RealmeWallet',
      format: 'AES-256-GCM-PBKDF2',
      salt: bytesToBase64(salt),
      iv: bytesToBase64(iv),
      ciphertext: bytesToBase64(new Uint8Array(cipherBuf))
    },
    null,
    2
  );

  const today = new Date().toISOString().slice(0, 10);
  const fileName = `realme-wallet-backup-${today}.json`;

  if (Capacitor.isNativePlatform()) {
    await Filesystem.writeFile({
      path: fileName,
      data: envelope,
      directory: Directory.Cache,
      encoding: Encoding.UTF8
    });
    const { uri } = await Filesystem.getUri({
      path: fileName,
      directory: Directory.Cache
    });
    await Share.share({
      title: 'Realme Wallet Encrypted Backup',
      text: 'Encrypted AES-256 Realme Wallet vault backup',
      url: uri,
      dialogTitle: 'Save Encrypted Vault Backup'
    });
  } else {
    const blob = new Blob([envelope], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export async function importEncryptedBackup(jsonText, passphrase) {
  const parsed = JSON.parse(jsonText);
  if (parsed.app !== 'RealmeWallet' || !parsed.ciphertext || !parsed.salt || !parsed.iv) {
    throw new Error('Invalid Realme Wallet backup file.');
  }
  const key = await deriveBackupKey(passphrase, base64ToBytes(parsed.salt));
  let plainBuf;
  try {
    plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: base64ToBytes(parsed.iv) },
      key,
      base64ToBytes(parsed.ciphertext)
    );
  } catch {
    throw new Error('Incorrect backup passphrase or corrupted file.');
  }
  const data = JSON.parse(new TextDecoder().decode(plainBuf));
  const cards = Array.isArray(data.cards) ? data.cards : [];
  const qrs = Array.isArray(data.qrs) ? data.qrs : [];

  for (const c of cards) await saveCard(c);
  for (const q of qrs) await saveActiveQr(q);
  return { cardsCount: cards.length, qrsCount: qrs.length };
}
