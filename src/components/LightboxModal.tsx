import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { isSafeImageUrl, uploadPhotoAsset } from '../lib/mediaStore';
import {
  VALIDATION_LIMITS,
  WEATHER_MOODS,
  type Mountain,
  type PhotoSlot,
  type WeatherMood,
} from '../types/catalog';
import { SmartImage } from './SmartImage';

interface LightboxModalProps {
  mountain: Mountain;
  slots: PhotoSlot[];
  activeSlot: PhotoSlot;
  canEdit: boolean;
  onClose: () => void;
  onSelectSlot: (slot: PhotoSlot) => void;
  onSaveSlot: (updated: PhotoSlot, notice?: string) => Promise<void>;
  onDeleteSlot: (mountainId: string, slotId: string) => Promise<void>;
  onUseAsCover: (mountainId: string, imageUrl: string) => Promise<void>;
}

export function LightboxModal({
  mountain,
  slots,
  activeSlot,
  canEdit,
  onClose,
  onSelectSlot,
  onSaveSlot,
  onDeleteSlot,
  onUseAsCover,
}: LightboxModalProps) {
  const [title, setTitle] = useState(activeSlot.title);
  const [caption, setCaption] = useState(activeSlot.caption);
  const [weatherMood, setWeatherMood] = useState<WeatherMood>(activeSlot.weatherMood);
  const [dateLabel, setDateLabel] = useState(activeSlot.dateLabel);
  const [imageUrl, setImageUrl] = useState(activeSlot.imageUrl);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string>('');
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const idx = slots.findIndex((s) => s.id === activeSlot.id);
  const prevSlot = idx > 0 ? slots[idx - 1] : null;
  const nextSlot = idx >= 0 && idx < slots.length - 1 ? slots[idx + 1] : null;

  useEffect(() => {
    setTitle(activeSlot.title);
    setCaption(activeSlot.caption);
    setWeatherMood(activeSlot.weatherMood);
    setDateLabel(activeSlot.dateLabel);
    setImageUrl(activeSlot.imageUrl);
    setFeedback('');
    setError('');
  }, [activeSlot]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && prevSlot) onSelectSlot(prevSlot);
      if (e.key === 'ArrowRight' && nextSlot) onSelectSlot(nextSlot);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, onSelectSlot, prevSlot, nextSlot]);

  async function handleFileSelect(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError('');
    setFeedback('');
    try {
      const result = await uploadPhotoAsset(file, mountain.id, activeSlot.id);
      setImageUrl(result.url);
      setFeedback(result.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSave() {
    setError('');
    const trimmedUrl = imageUrl.trim();
    if (!isSafeImageUrl(trimmedUrl)) {
      setError('Tautan gambar harus diawali https://, http://, atau diunggah langsung dari perangkat.');
      return;
    }
    if (!title.trim()) {
      setError('Judul momen tidak boleh kosong.');
      return;
    }
    setSaving(true);
    try {
      await onSaveSlot(
        {
          ...activeSlot,
          title: title.trim().slice(0, VALIDATION_LIMITS.titleMax),
          caption: caption.trim().slice(0, VALIDATION_LIMITS.captionMax),
          weatherMood,
          dateLabel: dateLabel.trim().slice(0, VALIDATION_LIMITS.dateLabelMax),
          imageUrl: trimmedUrl,
          isPlaceholder: !trimmedUrl,
        },
        'Slot foto dan cerita berhasil disimpan.',
      );
      setFeedback('Perubahan tersimpan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan perubahan.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`Detail foto ${activeSlot.title}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#070809]/92 p-4 backdrop-blur-sm sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 18 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.92, y: 12 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex max-h-[92vh] w-full max-w-[1200px] flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#121519]/95 shadow-2xl backdrop-blur-xl lg:flex-row"
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#090B0D]/80 text-[#F6F4EF] backdrop-blur-md transition-colors hover:border-[#E8B044] hover:text-[#E8B044]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Left: High-resolution Media Preview */}
        <div className="relative flex min-h-[280px] flex-col bg-[#0C0E10] lg:w-[60%]">
          <div className="relative flex-1 overflow-hidden">
            <SmartImage
              src={imageUrl}
              alt={title}
              fallbackSeed={`${mountain.id}-${activeSlot.id}`}
              accentHue={mountain.accentHue}
              elevation={mountain.elevation}
              fallbackLabel={title}
              className="h-full min-h-[280px] w-full lg:min-h-[540px]"
              imgClassName="h-full w-full object-contain bg-[#0C0E10]"
            />

            {canEdit && (
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileSelect(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="flex shrink-0 items-center gap-2 bg-[#E5A93B] px-4 py-2 text-xs font-semibold text-[#0C0E10] transition-colors hover:bg-[#F0BA55] disabled:opacity-50"
                >
                  {uploading ? (
                    <Upload className="h-3.5 w-3.5 animate-bounce" aria-hidden="true" />
                  ) : (
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{uploading ? 'Mengunggah...' : imageUrl ? 'Ganti Foto' : 'Unggah Foto'}</span>
                </button>

                {imageUrl && (
                  <>
                    <button
                      type="button"
                      onClick={() => void onUseAsCover(mountain.id, imageUrl)}
                      className="border border-white/25 bg-[#0C0E10]/85 px-3.5 py-2 text-xs font-medium text-[#F5F3EF] backdrop-blur-sm transition-colors hover:border-[#E5A93B]"
                    >
                      Jadikan Sampul {mountain.name.replace(/^Gunung |^Bukit /, '')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className="border border-white/20 bg-[#0C0E10]/85 px-3 py-2 text-xs text-[#9AA3AC] backdrop-blur-sm transition-colors hover:text-[#F5F3EF]"
                    >
                      Kosongkan
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Slot prev/next footer */}
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-xs text-[#9AA3AC]">
            <button
              type="button"
              disabled={!prevSlot}
              onClick={() => prevSlot && onSelectSlot(prevSlot)}
              className="flex items-center gap-1.5 transition-colors hover:text-[#F5F3EF] disabled:opacity-30"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Sebelumnya
            </button>
            <span className="font-mono-tabular">
              Slot {String(idx + 1).padStart(2, '0')} / {String(slots.length).padStart(2, '0')}
            </span>
            <button
              type="button"
              disabled={!nextSlot}
              onClick={() => nextSlot && onSelectSlot(nextSlot)}
              className="flex items-center gap-1.5 transition-colors hover:text-[#F5F3EF] disabled:opacity-30"
            >
              Berikutnya
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Story View or Owner Editor */}
        <div className="flex flex-1 flex-col overflow-y-auto p-6 lg:w-[40%] lg:p-8">
          <div className="pr-10 text-xs text-[#9AA3AC]">
            <span>{mountain.name}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{weatherMood}</span>
          </div>

          {!canEdit ? (
            <div className="mt-5 flex flex-1 flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#F5F3EF] sm:text-3xl">
                  {activeSlot.title}
                </h2>
                {activeSlot.dateLabel && (
                  <p className="mt-2 font-mono-tabular text-xs text-[#E5A93B]">
                    {activeSlot.dateLabel}
                  </p>
                )}
                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-[#D0D5DA]">
                  {activeSlot.caption}
                </p>
              </div>
              <p className="mt-8 border-t border-white/10 pt-4 text-xs text-[#9AA3AC]">
                Masuk sebagai pemilik di bagian atas untuk mengunggah foto atau mengedit cerita pada slot ini.
              </p>
            </div>
          ) : (
            <div className="mt-5 flex flex-1 flex-col gap-4">
              <div>
                <label className="block text-xs font-medium text-[#9AA3AC]">
                  Judul Momen
                </label>
                <input
                  type="text"
                  maxLength={VALIDATION_LIMITS.titleMax}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#9AA3AC]">
                    Suasana / Cuaca
                  </label>
                  <select
                    value={weatherMood}
                    onChange={(e) => setWeatherMood(e.target.value as WeatherMood)}
                    className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3 py-2.5 text-sm text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
                  >
                    {WEATHER_MOODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#9AA3AC]">
                    Tanggal (Opsional)
                  </label>
                  <input
                    type="text"
                    placeholder="Mis. Agu 2024"
                    maxLength={VALIDATION_LIMITS.dateLabelMax}
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3 py-2.5 text-sm text-[#F5F3EF] placeholder:text-[#66707A] focus:border-[#E5A93B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9AA3AC]">
                  Cerita Lucu / Catatan
                </label>
                <textarea
                  rows={5}
                  maxLength={VALIDATION_LIMITS.captionMax}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="mt-1.5 w-full resize-none border border-white/15 bg-[#0C0E10] px-3.5 py-2.5 text-sm leading-relaxed text-[#F5F3EF] focus:border-[#E5A93B] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#9AA3AC]">
                  Atau Tempel Tautan URL Foto
                </label>
                <input
                  type="text"
                  placeholder="https://..."
                  maxLength={VALIDATION_LIMITS.imageUrlMax}
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="mt-1.5 w-full border border-white/15 bg-[#0C0E10] px-3.5 py-2 text-xs font-mono-tabular text-[#F5F3EF] placeholder:text-[#66707A] focus:border-[#E5A93B] focus:outline-none"
                />
              </div>

              {error && <p className="text-xs text-[#F08C7B]">{error}</p>}
              {feedback && <p className="text-xs text-[#E5A93B]">{feedback}</p>}

              <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                <button
                  type="button"
                  disabled={slots.length <= 1 || saving}
                  onClick={async () => {
                    await onDeleteSlot(mountain.id, activeSlot.id);
                    onClose();
                  }}
                  className="flex items-center gap-1.5 text-xs font-medium text-[#9AA3AC] transition-colors hover:text-[#F08C7B] disabled:opacity-30"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Hapus Slot
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="border border-white/15 px-4 py-2 text-xs font-medium text-[#F5F3EF] hover:border-white/35"
                  >
                    Tutup
                  </button>
                  <button
                    type="button"
                    disabled={saving || uploading}
                    onClick={() => void handleSave()}
                    className="bg-[#E5A93B] px-5 py-2 text-xs font-semibold text-[#0C0E10] transition-colors hover:bg-[#F0BA55] disabled:opacity-50"
                  >
                    {saving ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
