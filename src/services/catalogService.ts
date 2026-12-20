import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { isSafeImageUrl } from '../lib/mediaStore';
import {
  VALIDATION_LIMITS,
  WEATHER_MOODS,
  type CatalogSettings,
  type Mountain,
  type PhotoSlot,
  type WeatherMood,
} from '../types/catalog';

function clampStr(value: string, max: number): string {
  return (value || '').trim().slice(0, max);
}

function clampMood(value: string): WeatherMood {
  return (WEATHER_MOODS as readonly string[]).includes(value)
    ? (value as WeatherMood)
    : 'Momen Lucu';
}

export function slugifyId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || `item-${Date.now()}`;
}

export async function ensureAdminRecord(displayName: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    if (!snap.exists()) {
      await setDoc(doc(db, 'admins', user.uid), {
        uid: user.uid,
        displayName: clampStr(displayName || 'Pemilik Katalog', 120),
        role: 'owner',
        createdAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function loadCatalogFromCloud(): Promise<{
  settings: CatalogSettings | null;
  mountains: Mountain[];
  slotsByMountain: Record<string, PhotoSlot[]>;
} | null> {
  try {
    const settingsSnap = await getDoc(doc(db, 'catalog_settings', 'main'));
    if (!settingsSnap.exists()) {
      return null;
    }
    const settings = settingsSnap.data() as CatalogSettings;

    const mQuery = query(
      collection(db, 'mountains'),
      where('isPublic', '==', true),
      limit(100),
    );
    const mSnap = await getDocs(mQuery);
    const mountains: Mountain[] = mSnap.docs
      .map((d) => d.data() as Mountain)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    if (mountains.length === 0) {
      return null;
    }

    const slotsByMountain: Record<string, PhotoSlot[]> = {};
    // Load slots per mountain bounded with limit(40)
    await Promise.all(
      mountains.map(async (mountain) => {
        const sQuery = query(
          collection(db, 'mountains', mountain.id, 'slots'),
          where('isPublic', '==', true),
          limit(40),
        );
        try {
          const sSnap = await getDocs(sQuery);
          slotsByMountain[mountain.id] = sSnap.docs
            .map((d) => d.data() as PhotoSlot)
            .sort((a, b) => a.slotOrder - b.slotOrder);
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.LIST,
            `mountains/${mountain.id}/slots`,
          );
        }
      }),
    );

    return { settings, mountains, slotsByMountain };
  } catch (err) {
    // Graceful return for missing doc / initial state before seeding
    console.warn('Memuat katalog cloud gagal atau belum diinisialisasi:', err);
    return null;
  }
}

export async function seedCatalogToCloud(
  settings: CatalogSettings,
  mountains: Mountain[],
  slotsByMountain: Record<string, PhotoSlot[]>,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Silakan masuk sebagai pemilik terlebih dahulu.');

  await ensureAdminRecord(user.displayName || 'Pemilik Katalog');

  try {
    // Batch 1: settings + all mountains (committed first so slot exists() checks pass)
    const batch1 = writeBatch(db);
    batch1.set(doc(db, 'catalog_settings', 'main'), {
      title: clampStr(settings.title, VALIDATION_LIMITS.titleMax) || 'Jejak Puncak',
      tagline: clampStr(settings.tagline, VALIDATION_LIMITS.taglineMax),
      introNote: clampStr(settings.introNote, VALIDATION_LIMITS.introNoteMax),
      seeded: true,
      isPublic: true,
      ownerId: user.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    for (const m of mountains) {
      const mId = slugifyId(m.id);
      batch1.set(doc(db, 'mountains', mId), {
        id: mId,
        name: clampStr(m.name, VALIDATION_LIMITS.mountainNameMax) || 'Gunung',
        subtitle: clampStr(m.subtitle, VALIDATION_LIMITS.subtitleMax),
        elevation: Math.max(0, Math.min(VALIDATION_LIMITS.elevationMax, Math.round(m.elevation || 0))),
        region: clampStr(m.region, VALIDATION_LIMITS.regionMax),
        orderIndex: Math.max(0, Math.min(500, Math.round(m.orderIndex))),
        isOrigin: Boolean(m.isOrigin),
        isPublic: true,
        storySummary: clampStr(m.storySummary, VALIDATION_LIMITS.storySummaryMax),
        funnyHighlight: clampStr(m.funnyHighlight, VALIDATION_LIMITS.funnyHighlightMax),
        weatherTags: (m.weatherTags || []).slice(0, VALIDATION_LIMITS.weatherTagsMax).map((t) => clampStr(t, VALIDATION_LIMITS.weatherTagItemMax)),
        coverImageUrl: isSafeImageUrl(m.coverImageUrl) ? m.coverImageUrl : '',
        accentHue: clampStr(m.accentHue || '#E5A93B', 32),
        hikeDate: clampStr(m.hikeDate || 'Belum diisi', VALIDATION_LIMITS.dateLabelMax),
        photoSlotCount: Math.max(0, Math.min(VALIDATION_LIMITS.photoSlotCountMax, (slotsByMountain[m.id] || []).length)),
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await batch1.commit();

    // Batch 2+: slots in chunks of 350 to stay well under Firestore 500-op batch limit
    const allSlots: Array<{ mountainId: string; slot: PhotoSlot }> = [];
    for (const m of mountains) {
      const mId = slugifyId(m.id);
      const list = slotsByMountain[m.id] || [];
      for (const s of list) {
        allSlots.push({ mountainId: mId, slot: s });
      }
    }

    for (let i = 0; i < allSlots.length; i += 300) {
      const chunk = allSlots.slice(i, i + 300);
      const slotBatch = writeBatch(db);
      for (const { mountainId, slot } of chunk) {
        const sId = slugifyId(slot.id);
        const safeUrl = isSafeImageUrl(slot.imageUrl) ? slot.imageUrl : '';
        slotBatch.set(doc(db, 'mountains', mountainId, 'slots', sId), {
          id: sId,
          mountainId,
          slotOrder: Math.max(0, Math.min(100, Math.round(slot.slotOrder))),
          title: clampStr(slot.title, VALIDATION_LIMITS.titleMax) || 'Momen Pendakian',
          caption: clampStr(slot.caption, VALIDATION_LIMITS.captionMax),
          weatherMood: clampMood(slot.weatherMood),
          dateLabel: clampStr(slot.dateLabel, VALIDATION_LIMITS.dateLabelMax),
          imageUrl: safeUrl,
          isPlaceholder: !safeUrl,
          isPublic: true,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await slotBatch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'mountains');
  }
}

export async function saveMountainToCloud(
  mountain: Mountain,
  isNew: boolean,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `mountains/${mountain.id}`;
  const safeUrl = isSafeImageUrl(mountain.coverImageUrl) ? mountain.coverImageUrl : '';
  try {
    if (isNew) {
      await setDoc(doc(db, 'mountains', mountain.id), {
        id: mountain.id,
        name: clampStr(mountain.name, VALIDATION_LIMITS.mountainNameMax) || 'Gunung Baru',
        subtitle: clampStr(mountain.subtitle, VALIDATION_LIMITS.subtitleMax),
        elevation: Math.max(0, Math.min(VALIDATION_LIMITS.elevationMax, Math.round(mountain.elevation || 0))),
        region: clampStr(mountain.region, VALIDATION_LIMITS.regionMax),
        orderIndex: Math.max(0, Math.min(500, Math.round(mountain.orderIndex))),
        isOrigin: Boolean(mountain.isOrigin),
        isPublic: true,
        storySummary: clampStr(mountain.storySummary, VALIDATION_LIMITS.storySummaryMax),
        funnyHighlight: clampStr(mountain.funnyHighlight, VALIDATION_LIMITS.funnyHighlightMax),
        weatherTags: (mountain.weatherTags || []).slice(0, VALIDATION_LIMITS.weatherTagsMax).map((t) => clampStr(t, VALIDATION_LIMITS.weatherTagItemMax)),
        coverImageUrl: safeUrl,
        accentHue: clampStr(mountain.accentHue || '#E5A93B', 32),
        hikeDate: clampStr(mountain.hikeDate || 'Belum diisi', VALIDATION_LIMITS.dateLabelMax),
        photoSlotCount: Math.max(0, Math.min(VALIDATION_LIMITS.photoSlotCountMax, Math.round(mountain.photoSlotCount))),
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'mountains', mountain.id), {
        name: clampStr(mountain.name, VALIDATION_LIMITS.mountainNameMax) || 'Gunung',
        subtitle: clampStr(mountain.subtitle, VALIDATION_LIMITS.subtitleMax),
        elevation: Math.max(0, Math.min(VALIDATION_LIMITS.elevationMax, Math.round(mountain.elevation || 0))),
        region: clampStr(mountain.region, VALIDATION_LIMITS.regionMax),
        isOrigin: Boolean(mountain.isOrigin),
        isPublic: true,
        storySummary: clampStr(mountain.storySummary, VALIDATION_LIMITS.storySummaryMax),
        funnyHighlight: clampStr(mountain.funnyHighlight, VALIDATION_LIMITS.funnyHighlightMax),
        weatherTags: (mountain.weatherTags || []).slice(0, VALIDATION_LIMITS.weatherTagsMax).map((t) => clampStr(t, VALIDATION_LIMITS.weatherTagItemMax)),
        coverImageUrl: safeUrl,
        accentHue: clampStr(mountain.accentHue || '#E5A93B', 32),
        hikeDate: clampStr(mountain.hikeDate || 'Belum diisi', VALIDATION_LIMITS.dateLabelMax),
        photoSlotCount: Math.max(0, Math.min(VALIDATION_LIMITS.photoSlotCountMax, Math.round(mountain.photoSlotCount))),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function reorderMountainsInCloud(updates: Array<{ id: string; orderIndex: number }>): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const batch = writeBatch(db);
    for (const item of updates) {
      batch.update(doc(db, 'mountains', item.id), {
        orderIndex: Math.max(0, Math.min(500, Math.round(item.orderIndex))),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'mountains');
  }
}

export async function saveSlotToCloud(
  slot: PhotoSlot,
  isNew: boolean,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `mountains/${slot.mountainId}/slots/${slot.id}`;
  const safeUrl = isSafeImageUrl(slot.imageUrl) ? slot.imageUrl : '';
  try {
    if (isNew) {
      await setDoc(doc(db, 'mountains', slot.mountainId, 'slots', slot.id), {
        id: slot.id,
        mountainId: slot.mountainId,
        slotOrder: Math.max(0, Math.min(100, Math.round(slot.slotOrder))),
        title: clampStr(slot.title, VALIDATION_LIMITS.titleMax) || 'Momen Baru',
        caption: clampStr(slot.caption, VALIDATION_LIMITS.captionMax),
        weatherMood: clampMood(slot.weatherMood),
        dateLabel: clampStr(slot.dateLabel, VALIDATION_LIMITS.dateLabelMax),
        imageUrl: safeUrl,
        isPlaceholder: !safeUrl,
        isPublic: true,
        ownerId: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'mountains', slot.mountainId, 'slots', slot.id), {
        title: clampStr(slot.title, VALIDATION_LIMITS.titleMax) || 'Momen',
        caption: clampStr(slot.caption, VALIDATION_LIMITS.captionMax),
        weatherMood: clampMood(slot.weatherMood),
        dateLabel: clampStr(slot.dateLabel, VALIDATION_LIMITS.dateLabelMax),
        imageUrl: safeUrl,
        isPlaceholder: !safeUrl,
        isPublic: true,
        slotOrder: Math.max(0, Math.min(100, Math.round(slot.slotOrder))),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function deleteSlotFromCloud(mountainId: string, slotId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `mountains/${mountainId}/slots/${slotId}`;
  try {
    await deleteDoc(doc(db, 'mountains', mountainId, 'slots', slotId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function updateMountainSlotCountInCloud(
  mountainId: string,
  photoSlotCount: number,
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const path = `mountains/${mountainId}`;
  try {
    await updateDoc(doc(db, 'mountains', mountainId), {
      photoSlotCount: Math.max(0, Math.min(VALIDATION_LIMITS.photoSlotCountMax, Math.round(photoSlotCount))),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function deleteMountainFromCloud(
  mountainId: string,
  slotIds: string[],
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    const batch = writeBatch(db);
    for (const sId of slotIds) {
      batch.delete(doc(db, 'mountains', mountainId, 'slots', sId));
    }
    batch.delete(doc(db, 'mountains', mountainId));
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `mountains/${mountainId}`);
  }
}

export async function saveSettingsToCloud(settings: CatalogSettings): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  try {
    await updateDoc(doc(db, 'catalog_settings', 'main'), {
      title: clampStr(settings.title, VALIDATION_LIMITS.titleMax) || 'Jejak Puncak',
      tagline: clampStr(settings.tagline, VALIDATION_LIMITS.taglineMax),
      introNote: clampStr(settings.introNote, VALIDATION_LIMITS.introNoteMax),
      seeded: true,
      isPublic: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, 'catalog_settings/main');
  }
}
