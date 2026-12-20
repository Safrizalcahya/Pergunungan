import { AnimatePresence, MotionConfig } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeaderBar } from './components/HeaderBar';
import { LightboxModal } from './components/LightboxModal';
import { ManageCatalogView } from './components/ManageCatalogView';
import { MountainEditorModal } from './components/MountainEditorModal';
import { MountainIndexView } from './components/MountainIndexView';
import { ScrollProgressBar } from './components/MotionPrimitives';
import { NestedPortalStage } from './components/NestedPortalStage';
import { OriginBismoView } from './components/OriginBismoView';
import { buildDefaultCatalog } from './data/defaultMountains';
import { auth, googleProvider } from './lib/firebase';
import {
  deleteMountainFromCloud,
  deleteSlotFromCloud,
  loadCatalogFromCloud,
  reorderMountainsInCloud,
  saveMountainToCloud,
  saveSlotToCloud,
  seedCatalogToCloud,
  updateMountainSlotCountInCloud,
} from './services/catalogService';
import {
  OWNER_EMAIL,
  type ActiveView,
  type CatalogSettings,
  type Mountain,
  type PhotoSlot,
} from './types/catalog';

const DEFAULT_DATA = buildDefaultCatalog();

function createBlankSlot(mountainId: string, orderIndex: number, ownerId: string): PhotoSlot {
  const num = String(orderIndex + 1).padStart(2, '0');
  return {
    id: `${mountainId}-slot-${num}-${Date.now().toString(36).slice(-4)}`,
    mountainId,
    slotOrder: orderIndex,
    title: `Template Foto ${num}`,
    caption: 'Klik untuk mengunggah foto dan menulis cerita lucu pada momen ini.',
    weatherMood: 'Momen Lucu',
    dateLabel: '',
    imageUrl: '',
    isPlaceholder: true,
    isPublic: true,
    ownerId,
  };
}

export default function App() {
  const [settings, setSettings] = useState<CatalogSettings>(DEFAULT_DATA.settings);
  const [mountains, setMountains] = useState<Mountain[]>(DEFAULT_DATA.mountains);
  const [slotsByMountain, setSlotsByMountain] = useState<Record<string, PhotoSlot[]>>(
    DEFAULT_DATA.slotsByMountain,
  );
  const [cloudSynced, setCloudSynced] = useState(false);
  const [syncBusy, setSyncBusy] = useState(false);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [activeView, setActiveView] = useState<ActiveView>('portal');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const [activeLightbox, setActiveLightbox] = useState<{
    mountainId: string;
    slotId: string;
  } | null>(null);
  const [editingMountain, setEditingMountain] = useState<{
    mode: 'new' | 'edit';
    mountain: Mountain | null;
  } | null>(null);

  const [notice, setNotice] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);

  const showNotice = useCallback((text: string, kind: 'info' | 'error' = 'info') => {
    setNotice({ kind, text });
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const isOwner = useMemo(() => {
    return Boolean(
      user &&
        user.emailVerified &&
        user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase(),
    );
  }, [user]);

  // Load persisted catalog from Firestore once on startup
  useEffect(() => {
    let active = true;
    void loadCatalogFromCloud().then((result) => {
      if (!active || !result) return;
      if (result.settings) setSettings(result.settings);
      if (result.mountains.length > 0) {
        setMountains(result.mountains);
        setSlotsByMountain(result.slotsByMountain);
        setCloudSynced(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleAuthAction = useCallback(async () => {
    if (user) {
      await signOut(auth);
      showNotice('Berhasil keluar dari akun.');
      return;
    }
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      if (cred.user.email?.toLowerCase() === OWNER_EMAIL.toLowerCase()) {
        showNotice('Berhasil masuk sebagai pemilik katalog. Semua akses unggah dan edit aktif.');
      } else {
        showNotice('Anda masuk sebagai pengunjung (akses baca).', 'info');
      }
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : 'Gagal masuk dengan Google.',
        'error',
      );
    }
  }, [user, showNotice]);

  const ensureSeededBeforeMutation = useCallback(async (): Promise<boolean> => {
    if (cloudSynced || !isOwner) return cloudSynced;
    setSyncBusy(true);
    try {
      await seedCatalogToCloud(settings, mountains, slotsByMountain);
      setCloudSynced(true);
      return true;
    } finally {
      setSyncBusy(false);
    }
  }, [cloudSynced, isOwner, settings, mountains, slotsByMountain]);

  const handleSeedCloud = useCallback(async () => {
    if (!isOwner) return;
    setSyncBusy(true);
    try {
      await seedCatalogToCloud(settings, mountains, slotsByMountain);
      setCloudSynced(true);
      showNotice('Seluruh 22 gunung dan template slot berhasil disimpan ke cloud.');
    } catch (err) {
      showNotice(
        err instanceof Error ? err.message : 'Gagal menyimpan katalog awal ke cloud.',
        'error',
      );
    } finally {
      setSyncBusy(false);
    }
  }, [isOwner, settings, mountains, slotsByMountain, showNotice]);

  const handleGoToIndex = useCallback(
    (targetIndex: number, forcedDir?: number) => {
      const clamped = Math.max(0, Math.min(mountains.length - 1, targetIndex));
      setDirection(forcedDir ?? (clamped >= currentIndex ? 1 : -1));
      setCurrentIndex(clamped);
      setActiveView('portal');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [mountains.length, currentIndex],
  );

  const handleAddSlot = useCallback(
    async (mountainId: string) => {
      if (!isOwner || !user) return;
      const existing = slotsByMountain[mountainId] || [];
      if (existing.length >= 40) return;

      const synced = await ensureSeededBeforeMutation();
      const newSlot = createBlankSlot(mountainId, existing.length, user.uid);
      const nextList = [...existing, newSlot];

      setSlotsByMountain((prev) => ({ ...prev, [mountainId]: nextList }));
      setMountains((prev) =>
        prev.map((m) =>
          m.id === mountainId ? { ...m, photoSlotCount: nextList.length } : m,
        ),
      );

      if (synced) {
        await saveSlotToCloud(newSlot, true);
        await updateMountainSlotCountInCloud(mountainId, nextList.length);
      }
      showNotice(`Slot foto ke-${nextList.length} ditambahkan.`);
    },
    [isOwner, user, slotsByMountain, ensureSeededBeforeMutation, showNotice],
  );

  const handleRemoveLastSlot = useCallback(
    async (mountainId: string) => {
      if (!isOwner) return;
      const existing = slotsByMountain[mountainId] || [];
      if (existing.length <= 1) return;
      const removed = existing[existing.length - 1];
      const nextList = existing.slice(0, -1);

      const synced = await ensureSeededBeforeMutation();
      setSlotsByMountain((prev) => ({ ...prev, [mountainId]: nextList }));
      setMountains((prev) =>
        prev.map((m) =>
          m.id === mountainId ? { ...m, photoSlotCount: nextList.length } : m,
        ),
      );

      if (synced) {
        await deleteSlotFromCloud(mountainId, removed.id);
        await updateMountainSlotCountInCloud(mountainId, nextList.length);
      }
      showNotice(`Jumlah slot dikurangi menjadi ${nextList.length}.`);
    },
    [isOwner, slotsByMountain, ensureSeededBeforeMutation, showNotice],
  );

  const handleSetSlotCount = useCallback(
    async (mountainId: string, desiredRaw: number) => {
      if (!isOwner || !user) return;
      const desired = Math.max(1, Math.min(40, Math.round(desiredRaw)));
      const existing = slotsByMountain[mountainId] || [];
      if (desired === existing.length) return;

      const synced = await ensureSeededBeforeMutation();
      if (desired > existing.length) {
        const added: PhotoSlot[] = [];
        for (let i = existing.length; i < desired; i += 1) {
          added.push(createBlankSlot(mountainId, i, user.uid));
        }
        const nextList = [...existing, ...added];
        setSlotsByMountain((prev) => ({ ...prev, [mountainId]: nextList }));
        setMountains((prev) =>
          prev.map((m) =>
            m.id === mountainId ? { ...m, photoSlotCount: nextList.length } : m,
          ),
        );
        if (synced) {
          for (const slot of added) {
            await saveSlotToCloud(slot, true);
          }
          await updateMountainSlotCountInCloud(mountainId, nextList.length);
        }
      } else {
        const toDelete = existing.slice(desired);
        const nextList = existing.slice(0, desired);
        setSlotsByMountain((prev) => ({ ...prev, [mountainId]: nextList }));
        setMountains((prev) =>
          prev.map((m) =>
            m.id === mountainId ? { ...m, photoSlotCount: nextList.length } : m,
          ),
        );
        if (synced) {
          for (const slot of toDelete) {
            await deleteSlotFromCloud(mountainId, slot.id);
          }
          await updateMountainSlotCountInCloud(mountainId, nextList.length);
        }
      }
    },
    [isOwner, user, slotsByMountain, ensureSeededBeforeMutation],
  );

  const handleSaveSlot = useCallback(
    async (updated: PhotoSlot, successMsg?: string) => {
      if (!isOwner) return;
      const synced = await ensureSeededBeforeMutation();

      setSlotsByMountain((prev) => {
        const list = prev[updated.mountainId] || [];
        return {
          ...prev,
          [updated.mountainId]: list.map((s) => (s.id === updated.id ? updated : s)),
        };
      });

      if (synced) {
        await saveSlotToCloud(updated, false);
      }
      if (successMsg) showNotice(successMsg);
    },
    [isOwner, ensureSeededBeforeMutation, showNotice],
  );

  const handleDeleteSlot = useCallback(
    async (mountainId: string, slotId: string) => {
      if (!isOwner) return;
      const existing = slotsByMountain[mountainId] || [];
      if (existing.length <= 1) return;
      const nextList = existing
        .filter((s) => s.id !== slotId)
        .map((s, idx) => ({ ...s, slotOrder: idx }));

      const synced = await ensureSeededBeforeMutation();
      setSlotsByMountain((prev) => ({ ...prev, [mountainId]: nextList }));
      setMountains((prev) =>
        prev.map((m) =>
          m.id === mountainId ? { ...m, photoSlotCount: nextList.length } : m,
        ),
      );
      if (synced) {
        await deleteSlotFromCloud(mountainId, slotId);
        await updateMountainSlotCountInCloud(mountainId, nextList.length);
      }
      showNotice('Slot foto dihapus.');
    },
    [isOwner, slotsByMountain, ensureSeededBeforeMutation, showNotice],
  );

  const handleUseAsCover = useCallback(
    async (mountainId: string, imageUrl: string) => {
      if (!isOwner) return;
      const target = mountains.find((m) => m.id === mountainId);
      if (!target) return;
      const synced = await ensureSeededBeforeMutation();
      const updated = { ...target, coverImageUrl: imageUrl };
      setMountains((prev) => prev.map((m) => (m.id === mountainId ? updated : m)));
      if (synced) {
        await saveMountainToCloud(updated, false);
      }
      showNotice(`Foto sampul ${target.name} diperbarui.`);
    },
    [isOwner, mountains, ensureSeededBeforeMutation, showNotice],
  );

  const handleSaveMountain = useCallback(
    async (mountain: Mountain, targetSlotCount: number, isNew: boolean) => {
      if (!isOwner || !user) return;
      const synced = await ensureSeededBeforeMutation();

      if (isNew) {
        const safeId = mountains.some((m) => m.id === mountain.id)
          ? `${mountain.id}-${Date.now().toString(36).slice(-4)}`
          : mountain.id;
        const createdMountain: Mountain = {
          ...mountain,
          id: safeId,
          orderIndex: mountains.length,
          ownerId: user.uid,
          photoSlotCount: targetSlotCount,
        };
        const createdSlots = Array.from({ length: targetSlotCount }, (_, idx) =>
          createBlankSlot(safeId, idx, user.uid),
        );

        setMountains((prev) => [...prev, createdMountain]);
        setSlotsByMountain((prev) => ({ ...prev, [safeId]: createdSlots }));

        if (synced) {
          await saveMountainToCloud(createdMountain, true);
          for (const slot of createdSlots) {
            await saveSlotToCloud(slot, true);
          }
        }
        setCurrentIndex(mountains.length);
        setActiveView('portal');
        showNotice(`${createdMountain.name} ditambahkan ke urutan terakhir.`);
      } else {
        setMountains((prev) => prev.map((m) => (m.id === mountain.id ? mountain : m)));
        if (synced) {
          await saveMountainToCloud(mountain, false);
        }
        await handleSetSlotCount(mountain.id, targetSlotCount);
        showNotice(`Data ${mountain.name} disimpan.`);
      }
    },
    [isOwner, user, mountains, ensureSeededBeforeMutation, handleSetSlotCount, showNotice],
  );

  const handleDeleteMountain = useCallback(
    async (mountainId: string) => {
      if (!isOwner || mountains.length <= 1) return;
      const existingSlots = slotsByMountain[mountainId] || [];
      const synced = await ensureSeededBeforeMutation();
      const nextMountains = mountains
        .filter((m) => m.id !== mountainId)
        .map((m, idx) => ({ ...m, orderIndex: idx }));

      setMountains(nextMountains);
      setSlotsByMountain((prev) => {
        const copy = { ...prev };
        delete copy[mountainId];
        return copy;
      });
      setCurrentIndex((idx) => Math.max(0, Math.min(nextMountains.length - 1, idx)));

      if (synced) {
        await deleteMountainFromCloud(
          mountainId,
          existingSlots.map((s) => s.id),
        );
        await reorderMountainsInCloud(
          nextMountains.map((m) => ({ id: m.id, orderIndex: m.orderIndex })),
        );
      }
      showNotice('Gunung dihapus dari katalog.');
    },
    [isOwner, mountains, slotsByMountain, ensureSeededBeforeMutation, showNotice],
  );

  const handleMoveMountain = useCallback(
    async (index: number, delta: -1 | 1) => {
      if (!isOwner) return;
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= mountains.length) return;
      const synced = await ensureSeededBeforeMutation();

      const next = [...mountains];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      const reindexed = next.map((m, idx) => ({ ...m, orderIndex: idx }));
      setMountains(reindexed);

      if (synced) {
        await reorderMountainsInCloud(
          reindexed.map((m) => ({ id: m.id, orderIndex: m.orderIndex })),
        );
      }
    },
    [isOwner, mountains, ensureSeededBeforeMutation],
  );

  const activeLightboxMountain = activeLightbox
    ? mountains.find((m) => m.id === activeLightbox.mountainId) || null
    : null;
  const activeLightboxSlots = activeLightbox
    ? slotsByMountain[activeLightbox.mountainId] || []
    : [];
  const activeLightboxSlot = activeLightbox
    ? activeLightboxSlots.find((s) => s.id === activeLightbox.slotId) || null
    : null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#090B0D] text-[#F6F4EF]">
        <ScrollProgressBar />
        <HeaderBar
          activeView={activeView}
          onNavigate={(view) => {
            setActiveView(view);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isOwner={isOwner}
          isSignedIn={Boolean(user)}
          authLoading={!authReady}
          onAuthAction={() => void handleAuthAction()}
        />

        {/* Inline transient notification */}
        {notice && (
          <div
            role="status"
            aria-live="polite"
            className={`fixed right-5 top-20 z-50 max-w-sm rounded-2xl border px-4 py-3 text-xs leading-relaxed shadow-2xl backdrop-blur-xl ${
              notice.kind === 'error'
                ? 'border-[#F08C7B]/50 bg-[#231513]/95 text-[#F6C8BF]'
                : 'border-[#E8B044]/45 bg-[#16191D]/95 text-[#F6F4EF]'
            }`}
          >
            {notice.text}
          </div>
        )}

        <main>
          {activeView === 'portal' && (
            <NestedPortalStage
              mountains={mountains}
              currentIndex={currentIndex}
              direction={direction}
              slotsByMountain={slotsByMountain}
              canEdit={isOwner}
              onGoToIndex={handleGoToIndex}
              onOpenSlot={(slot) =>
                setActiveLightbox({ mountainId: slot.mountainId, slotId: slot.id })
              }
              onEditMountain={(mountain) =>
                setEditingMountain({ mode: 'edit', mountain })
              }
              onAddSlot={(mId) => void handleAddSlot(mId)}
              onRemoveLastSlot={(mId) => void handleRemoveLastSlot(mId)}
              onOpenIndex={() => setActiveView('index')}
            />
          )}

          {activeView === 'index' && (
            <MountainIndexView
              mountains={mountains}
              slotsByMountain={slotsByMountain}
              onSelectMountain={(idx) => handleGoToIndex(idx, 1)}
            />
          )}

          {activeView === 'origin' && (
            <OriginBismoView
              settings={settings}
              bismo={mountains.find((m) => m.isOrigin) || mountains[0]}
              totalMountains={mountains.length}
              onStartJourney={() => handleGoToIndex(0, -1)}
            />
          )}

          {activeView === 'manage' && (
            <ManageCatalogView
              mountains={mountains}
              slotsByMountain={slotsByMountain}
              isOwner={isOwner}
              isSignedIn={Boolean(user)}
              cloudSynced={cloudSynced}
              syncBusy={syncBusy}
              userEmail={user?.email}
              onSignIn={() => void handleAuthAction()}
              onSeedCloud={() => void handleSeedCloud()}
              onAddMountain={() => setEditingMountain({ mode: 'new', mountain: null })}
              onEditMountain={(m) => setEditingMountain({ mode: 'edit', mountain: m })}
              onMoveMountain={(idx, delta) => void handleMoveMountain(idx, delta)}
              onSetSlotCount={(mId, count) => void handleSetSlotCount(mId, count)}
              onOpenMountain={(idx) => handleGoToIndex(idx, 1)}
            />
          )}
        </main>

        {/* Second-level dive-in photo & story lightbox */}
        <AnimatePresence>
          {activeLightboxMountain && activeLightboxSlot && (
            <LightboxModal
              mountain={activeLightboxMountain}
              slots={activeLightboxSlots}
              activeSlot={activeLightboxSlot}
              canEdit={isOwner}
              onClose={() => setActiveLightbox(null)}
              onSelectSlot={(slot) =>
                setActiveLightbox({ mountainId: slot.mountainId, slotId: slot.id })
              }
              onSaveSlot={handleSaveSlot}
              onDeleteSlot={handleDeleteSlot}
              onUseAsCover={handleUseAsCover}
            />
          )}
        </AnimatePresence>

        {/* Mountain Editor / Add New Peak Modal */}
        <AnimatePresence>
          {editingMountain && (
            <MountainEditorModal
              mountain={editingMountain.mountain}
              currentSlotCount={
                editingMountain.mountain
                  ? slotsByMountain[editingMountain.mountain.id]?.length || 3
                  : 3
              }
              nextOrderIndex={mountains.length}
              ownerId={user?.uid || 'local-template'}
              onClose={() => setEditingMountain(null)}
              onSave={handleSaveMountain}
              onDelete={editingMountain.mode === 'edit' ? handleDeleteMountain : undefined}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
