import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { storage } from './firebase';

const DB_NAME = 'jejak_puncak_media_v1';
const STORE_NAME = 'images';
const IDB_PREFIX = 'idb://';

const memoryCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveBlobToIdb(key: string, blob: Blob): Promise<string> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, key);
    tx.oncomplete = () => {
      const objectUrl = URL.createObjectURL(blob);
      memoryCache.set(`${IDB_PREFIX}${key}`, objectUrl);
      resolve(`${IDB_PREFIX}${key}`);
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function getBlobFromIdb(key: string): Promise<Blob | null> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(key);
    req.onsuccess = () => resolve((req.result as Blob) || null);
    req.onerror = () => reject(req.error);
  });
}

export async function resolveMediaUrl(rawUrl: string): Promise<string> {
  if (!rawUrl) return '';
  if (!rawUrl.startsWith(IDB_PREFIX)) return rawUrl;
  const cached = memoryCache.get(rawUrl);
  if (cached) return cached;
  const key = rawUrl.slice(IDB_PREFIX.length);
  try {
    const blob = await getBlobFromIdb(key);
    if (!blob) return '';
    const objectUrl = URL.createObjectURL(blob);
    memoryCache.set(rawUrl, objectUrl);
    return objectUrl;
  } catch {
    return '';
  }
}

export async function compressImageFile(
  file: File,
  maxDimension = 1440,
  quality = 0.82,
): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Tidak dapat memproses gambar di browser ini.');
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Gagal mengompresi gambar.'));
      },
      'image/jpeg',
      quality,
    );
  });
}

export interface UploadPhotoResult {
  url: string;
  storageMode: 'cloud' | 'local';
  message: string;
}

export async function uploadPhotoAsset(
  file: File,
  mountainId: string,
  slotId: string,
): Promise<UploadPhotoResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Pilih file gambar (JPG, PNG, atau WebP).');
  }
  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Ukuran file terlalu besar. Maksimal 15 MB.');
  }

  const compressed = await compressImageFile(file);
  const cleanKey = `${mountainId}_${slotId}_${Date.now()}`.replace(/[^a-zA-Z0-9_-]/g, '');

  // Attempt Firebase Storage upload first for cross-device persistence
  try {
    const storageRef = ref(storage, `catalog/${mountainId}/${cleanKey}.jpg`);
    await uploadBytes(storageRef, compressed, { contentType: 'image/jpeg' });
    const downloadUrl = await getDownloadURL(storageRef);
    return {
      url: downloadUrl,
      storageMode: 'cloud',
      message: 'Foto tersimpan di cloud Firebase Storage.',
    };
  } catch {
    // Graceful fallback to IndexedDB so uploads never fail inside starter projects
    const idbUrl = await saveBlobToIdb(cleanKey, compressed);
    return {
      url: idbUrl,
      storageMode: 'local',
      message:
        'Foto tersimpan di browser ini. Untuk tampil di semua perangkat, aktifkan Firebase Storage atau tempel tautan URL gambar.',
    };
  }
}

export function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.length > 600) return false;
  return (
    /^https?:\/\/.+/.test(url) ||
    /^\/src\/assets\/.+/.test(url) ||
    /^idb:\/\/[a-zA-Z0-9_-]+$/.test(url)
  );
}
