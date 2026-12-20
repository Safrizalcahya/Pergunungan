import { motion } from 'framer-motion';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { isSafeImageUrl, uploadPhotoAsset } from '../lib/mediaStore';
import { slugifyId } from '../services/catalogService';
import {
  VALIDATION_LIMITS,
  WEATHER_MOODS,
  type Mountain,
  type WeatherMood,
} from '../types/catalog';
import { SmartImage } from './SmartImage';

interface MountainEditorModalProps {
  mountain: Mountain | null;
  currentSlotCount: number;
  nextOrderIndex: number;
  ownerId: string;
  onClose: () => void;
  onSave: (mountain: Mountain, targetSlotCount: number, isNew: boolean) => Promise<void>;
  onDelete?: (mountainId: string) => Promise<void>;
}

const ACCENT_OPTIONS = ['#E5A93B', '#D97757', '#7DA38B', '#8FA89B', '#96AAB8', '#B89F7D'];

export function MountainEditorModal({
  mountain,
  currentSlotCount,
  nextOrderIndex,
  ownerId,
  onClose,
  onSave,
  onDelete,
}: MountainEditorModalProps) {
  const isNew = !mountain;
  const [name, setName] = useState(mountain?.name || '');
  const [subtitle, setSubtitle] = useState(mountain?.subtitle || '');
  const [elevation, setElevation] = useState(String(mountain?.elevation ?? 2000));
  const [region, setRegion] = useState(mountain?.region || 'Jawa Tengah');
  const [hikeDate, setHikeDate] = useState(mountain?.hikeDate || '');
  const [storySummary, setStorySummary] = useState(mountain?.storySummary || '');
  const [funnyHighlight, setFunnyHighlight] = useState(mountain?.funnyHighlight || '');
  const [coverImageUrl, setCoverImageUrl] = useState(mountain?.coverImageUrl || '');
  const [accentHue, setAccentHue] = useState(mountain?.accentHue || '#E5A93B');
  const [weatherTags, setWeatherTags] = useState<string[]>(
    mountain?.weatherTags || ['Cerah', 'Momen Lucu'],
  );
  const [slotCount, setSlotCount] = useState<number>(isNew ? 3 : currentSlotCount);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  function toggleTag(tag: WeatherMood) {
    setWeatherTags((prev) => {
      if (prev.includes(tag)) return prev.filter((t) => t !== tag);
      if (prev.length >= VALIDATION_LIMITS.weatherTagsMax) return prev;
      return [...prev, tag];
    });
  }

  async function handleCoverUpload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    setFeedback('');
    try {
      const mId = mountain?.id || slugifyId(name || 'gunung-baru');
      const result = await uploadPhotoAsset(file, mId, 'cover');
      setCoverImageUrl(result.url);
      setFeedback(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah sampul.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Nama gunung wajib diisi.');
      return;
    }
    const cleanUrl = coverImageUrl.trim();
    if (!isSafeImageUrl(cleanUrl)) {
      setError('Tautan URL sampul tidak valid.');
      return;
    }
    const elevNum = Math.max(0, Math.min(VALIDATION_LIMITS.elevationMax, Number(elevation) || 0));
    const safeSlotCount = Math.max(1, Math.min(VALIDATION_LIMITS.photoSlotCountMax, Math.round(slotCount) || 1));

    setSaving(true);
    try {
      const id = mountain?.id || slugifyId(name);
      await onSave(
        {
          id,
          name: name.trim().slice(0, VALIDATION_LIMITS.mountainNameMax),
          subtitle: subtitle.trim().slice(0, VALIDATION_LIMITS.subtitleMax),
          elevation: elevNum,
          region: region.trim().slice(0, VALIDATION_LIMITS.regionMax),
          orderIndex: mountain?.orderIndex ?? nextOrderIndex,
          isOrigin: Boolean(mountain?.isOrigin),
          isPublic: true,
          storySummary: storySummary.trim().slice(0, VALIDATION_LIMITS.storySummaryMax),
          funnyHighlight: funnyHighlight.trim().slice(0, VALIDATION_LIMITS.funnyHighlightMax),
          weatherTags: weatherTags.slice(0, VALIDATION_LIMITS.weatherTagsMax),
          coverImageUrl: cleanUrl,
          accentHue,
          hikeDate: (hikeDate.trim() || 'Belum diisi').slice(0, VALIDATION_LIMITS.dateLabelMax),
          photoSlotCount: safeSlotCount,
          ownerId: mountain?.ownerId || ownerId,
        },
        safeSlotCount,
        isNew,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan gunung.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={isNew ? 'Tambah Gunung Baru' : `Edit ${mountain?.name}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070809]/90 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.95 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#121519]/95 shadow-2xl backdrop-blur-xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-display text-xl font-semibold text-[#F5F3EF]">
            {isNew ? 'Tambah Gunung Baru' : `Edit ${mountain.name}`}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="flex h-9 w-9 items-center justify-center text-[#9AA3AC] hover:text-[#F5F3EF]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-5 overflow-y-auto p-6">
          {/* Cover upload */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <div className="relative aspect-[16/10] overflow-hidden border border-white/10 sm:col-span-5">
              <SmartImage
                src={coverImageUrl}
                alt={name || 'Sampul gunung'}
                fallbackSeed={mountain?.id || name || 'new'}
                accentHue={accentHue}
                compactFallback
                className="h-full w-full"
              />
            </div>
            <div className="flex flex-col justify-between gap-3 sm:col-span-7">
              <div>
                <p className="text-xs font-medium text-[#9AA3AC]">Foto Sampul Bab</p>
                <p className="mt-1 text-xs text-[#6F7882]">
                  Tampil di pintu utama dan di jendela portal dari gunung sebelumnya.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleCoverUpload(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 bg-[#E5A93B] px-3.5 py-2 text-xs font-semibold text-[#0C0E10] hover:bg-[#F0BA55]"
                >
                  {uploading ? (
                    <Upload className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {uploading ? 'Mengunggah...' : 'Unggah Sampul'}
                </button>
                {coverImageUrl && (
                  <button
                    type="button"
                    onClick={() => setCoverImageUrl('')}
                    className="border border-white/15 px-3 py-2 text-xs text-[#9AA3AC] hover:text-[#F5F3EF]"
                  >
                    Hapus
                  </button>
                )}
              </div>
              <input
                type="text"
                placeholder="Atau tempel URL sampul (https://...)"
                maxLength={VALIDATION_LIMITS.imageUrlMax}
                value={coverImageUrl}
                onChange={(e) => setCoverImageUrl(e.target.value)}
                className="w-full border border-white/15 bg-[#0C0E10] px-3 py-2 text-xs font-mono-tabular text-[#F5F3EF] placeholder:text-[#66707A] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#9AA3AC]">Nama Gunung</label>
              <input
                type="text"
                required
                maxLength={VALIDATION_LIMITS.mountainNameMax}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Mis. Gunung Ciremai"
                className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9AA3AC]">Wilayah</label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.regionMax}
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9AA3AC]">Kalimat Pembuka</label>
            <input
              type="text"
              maxLength={VALIDATION_LIMITS.subtitleMax}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Satu kalimat singkat karakter gunung ini"
              className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#9AA3AC]">Tinggi (mdpl)</label>
              <input
                type="number"
                min={0}
                max={VALIDATION_LIMITS.elevationMax}
                value={elevation}
                onChange={(e) => setElevation(e.target.value)}
                className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9AA3AC]">Tanggal Mendaki</label>
              <input
                type="text"
                maxLength={VALIDATION_LIMITS.dateLabelMax}
                placeholder="Mis. Mei 2024"
                value={hikeDate}
                onChange={(e) => setHikeDate(e.target.value)}
                className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#9AA3AC]">
                Jumlah Slot Foto (1–40)
              </label>
              <input
                type="number"
                min={1}
                max={VALIDATION_LIMITS.photoSlotCountMax}
                value={slotCount}
                onChange={(e) => setSlotCount(Number(e.target.value))}
                className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm font-mono-tabular text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9AA3AC]">
              Label Cuaca & Suasana (maks. 6)
            </label>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {WEATHER_MOODS.map((tag) => {
                const selected = weatherTags.includes(tag);
                return (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                      selected
                        ? 'bg-[#E5A93B] text-[#0C0E10]'
                        : 'border border-white/15 text-[#9AA3AC] hover:text-[#F5F3EF]'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9AA3AC]">Ringkasan Cerita</label>
            <textarea
              rows={3}
              maxLength={VALIDATION_LIMITS.storySummaryMax}
              value={storySummary}
              onChange={(e) => setStorySummary(e.target.value)}
              className="mt-1.5 w-full resize-none border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#9AA3AC]">Sorotan Momen Lucu</label>
            <textarea
              rows={2}
              maxLength={VALIDATION_LIMITS.funnyHighlightMax}
              value={funnyHighlight}
              onChange={(e) => setFunnyHighlight(e.target.value)}
              className="mt-1.5 w-full resize-none border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-[#9AA3AC]">Warna Kontur Peta Cadangan</span>
            <div className="mt-2 flex items-center gap-2.5">
              {ACCENT_OPTIONS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Pilih warna ${hex}`}
                  onClick={() => setAccentHue(hex)}
                  className={`h-7 w-7 border transition-transform ${
                    accentHue === hex ? 'scale-110 border-[#F5F3EF]' : 'border-white/20 opacity-70'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          {error && <p className="text-xs text-[#F08C7B]">{error}</p>}
          {feedback && <p className="text-xs text-[#E5A93B]">{feedback}</p>}
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4">
          {!isNew && onDelete ? (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                await onDelete(mountain.id);
                onClose();
              }}
              className="flex items-center gap-1.5 text-xs font-medium text-[#9AA3AC] hover:text-[#F08C7B]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Hapus Gunung
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F3EF] hover:border-white/35"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="bg-[#E5A93B] px-5 py-2 text-xs font-semibold text-[#0C0E10] hover:bg-[#F0BA55] disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : isNew ? 'Tambah Gunung' : 'Simpan Perubahan'}
            </button>
          </div>
        </div>
      </motion.form>
    </motion.div>
  );
}
