import {
  ArrowDown,
  ArrowUp,
  CloudUpload,
  Edit3,
  Minus,
  Plus,
} from 'lucide-react';
import type { Mountain, PhotoSlot } from '../types/catalog';

interface ManageCatalogViewProps {
  mountains: Mountain[];
  slotsByMountain: Record<string, PhotoSlot[]>;
  isOwner: boolean;
  isSignedIn: boolean;
  cloudSynced: boolean;
  syncBusy: boolean;
  userEmail?: string | null;
  onSignIn: () => void;
  onSeedCloud: () => void;
  onAddMountain: () => void;
  onEditMountain: (mountain: Mountain) => void;
  onMoveMountain: (index: number, delta: -1 | 1) => void;
  onSetSlotCount: (mountainId: string, nextCount: number) => void;
  onOpenMountain: (index: number) => void;
}

export function ManageCatalogView({
  mountains,
  slotsByMountain,
  isOwner,
  isSignedIn,
  cloudSynced,
  syncBusy,
  userEmail,
  onSignIn,
  onSeedCloud,
  onAddMountain,
  onEditMountain,
  onMoveMountain,
  onSetSlotCount,
  onOpenMountain,
}: ManageCatalogViewProps) {
  const totalSlots = mountains.reduce(
    (sum, m) => sum + (slotsByMountain[m.id]?.length || 0),
    0,
  );
  const totalFilled = mountains.reduce(
    (sum, m) =>
      sum +
      (slotsByMountain[m.id] || []).filter(
        (s) => Boolean(s.imageUrl && !s.isPlaceholder),
      ).length,
    0,
  );

  if (!isOwner) {
    return (
      <div className="mx-auto max-w-[760px] px-6 py-20 text-center">
        <p className="text-xs font-medium text-[#E5A93B]">Akses Pemilik</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-[#F5F3EF] sm:text-4xl">
          Kelola & Unggah Foto Katalog
        </h1>
        <p className="mx-auto mt-4 max-w-[54ch] text-sm leading-relaxed text-[#9AA3AC]">
          {isSignedIn
            ? `Akun ${userEmail || 'ini'} hanya memiliki akses baca. Masuk menggunakan akun pemilik katalog untuk mengunggah foto, mengubah jumlah slot, dan mengurutkan gunung.`
            : 'Masuk dengan akun Google pemilik untuk mengunggah foto pendakian, menulis cerita lucu, mengatur jumlah slot tiap gunung, dan menyinkronkan katalog ke cloud.'}
        </p>
        <button
          type="button"
          onClick={onSignIn}
          className="mt-8 rounded-full bg-[#E8B044] px-7 py-3 text-sm font-semibold text-[#090B0D] transition-colors hover:bg-[#F3C15D]"
        >
          Masuk dengan Google
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-6 py-10 lg:px-10 lg:py-14">
      <div className="flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-8 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#F6F4EF] sm:text-4xl">
            Kelola Katalog Pendakian
          </h1>
          <p className="mt-2 max-w-[62ch] text-sm text-[#9AA3AE]">
            Atur urutan efek masuk antar gunung, tambah gunung baru, atau sesuaikan jumlah slot foto tiap gunung langsung dari tabel ini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!cloudSynced && (
            <button
              type="button"
              disabled={syncBusy}
              onClick={onSeedCloud}
              className="inline-flex items-center gap-2 rounded-full border border-[#E8B044]/60 px-5 py-2.5 text-xs font-semibold text-[#E8B044] transition-colors hover:bg-[#E8B044]/10 disabled:opacity-50"
            >
              <CloudUpload className="h-4 w-4" aria-hidden="true" />
              {syncBusy ? 'Menyimpan ke Cloud...' : 'Simpan Awal ke Cloud'}
            </button>
          )}
          <button
            type="button"
            onClick={onAddMountain}
            className="inline-flex items-center gap-2 rounded-full bg-[#E8B044] px-5 py-2.5 text-xs font-semibold text-[#090B0D] transition-colors hover:bg-[#F3C15D]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Tambah Gunung
          </button>
        </div>
      </div>

      {/* Compact summary row */}
      <div className="mt-8 grid grid-cols-2 rounded-2xl border border-white/[0.09] bg-[#121519]/70 backdrop-blur-md sm:grid-cols-4">
        <div className="p-5 sm:border-r sm:border-white/[0.08] sm:px-6">
          <p className="text-xs text-[#9AA3AE]">Total Gunung</p>
          <p className="mt-1 font-mono-tabular text-2xl font-medium text-[#F6F4EF]">
            {mountains.length}
          </p>
        </div>
        <div className="p-5 sm:border-r sm:border-white/[0.08] sm:px-6">
          <p className="text-xs text-[#9AA3AE]">Total Slot Foto</p>
          <p className="mt-1 font-mono-tabular text-2xl font-medium text-[#F6F4EF]">
            {totalSlots}
          </p>
        </div>
        <div className="border-t border-white/[0.08] p-5 sm:border-r sm:border-t-0 sm:px-6">
          <p className="text-xs text-[#9AA3AE]">Foto Terisi</p>
          <p className="mt-1 font-mono-tabular text-2xl font-medium text-[#E8B044]">
            {totalFilled}
          </p>
        </div>
        <div className="border-t border-white/[0.08] p-5 sm:border-t-0 sm:px-6">
          <p className="text-xs text-[#9AA3AE]">Penyimpanan Cloud</p>
          <p className="mt-1 text-sm font-medium text-[#F6F4EF]">
            {cloudSynced ? 'Tersinkronisasi' : 'Siap disinkronkan'}
          </p>
        </div>
      </div>

      {/* Ordered Mountain Table */}
      <div className="mt-8 overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-white/15 text-xs font-medium text-[#9AA3AC]">
              <th className="py-3 pr-4">Urutan</th>
              <th className="px-4 py-3">Gunung</th>
              <th className="px-4 py-3">Ketinggian</th>
              <th className="px-4 py-3">Terisi / Slot</th>
              <th className="px-4 py-3">Atur Jumlah Slot</th>
              <th className="py-3 pl-4 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10 text-sm">
            {mountains.map((m, idx) => {
              const slots = slotsByMountain[m.id] || [];
              const filled = slots.filter((s) => Boolean(s.imageUrl && !s.isPlaceholder)).length;
              return (
                <tr key={m.id} className="transition-colors hover:bg-white/[0.02]">
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-1.5">
                      <span className="w-7 font-mono-tabular text-xs text-[#E5A93B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <button
                        type="button"
                        disabled={idx === 0}
                        aria-label={`Naikkan ${m.name}`}
                        onClick={() => onMoveMountain(idx, -1)}
                        className="flex h-7 w-7 items-center justify-center border border-white/10 text-[#9AA3AC] hover:border-white/30 hover:text-[#F5F3EF] disabled:opacity-25"
                      >
                        <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === mountains.length - 1}
                        aria-label={`Turunkan ${m.name}`}
                        onClick={() => onMoveMountain(idx, 1)}
                        className="flex h-7 w-7 items-center justify-center border border-white/10 text-[#9AA3AC] hover:border-white/30 hover:text-[#F5F3EF] disabled:opacity-25"
                      >
                        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => onOpenMountain(idx)}
                      className="text-left hover:text-[#E5A93B]"
                    >
                      <span className="font-display text-base font-semibold text-[#F5F3EF] transition-colors hover:text-[#E5A93B]">
                        {m.name}
                      </span>
                      <span className="block text-xs text-[#9AA3AC]">{m.region}</span>
                    </button>
                  </td>

                  <td className="px-4 py-4 font-mono-tabular text-xs text-[#B8C0C8]">
                    {m.elevation.toLocaleString('id-ID')} mdpl
                  </td>

                  <td className="px-4 py-4 font-mono-tabular text-xs text-[#F5F3EF]">
                    {filled} / {slots.length}
                  </td>

                  <td className="px-4 py-4">
                    <div className="inline-flex items-center border border-white/15 bg-[#14171A]">
                      <button
                        type="button"
                        disabled={slots.length <= 1}
                        aria-label={`Kurangi slot ${m.name}`}
                        onClick={() => onSetSlotCount(m.id, slots.length - 1)}
                        className="flex h-8 w-8 items-center justify-center text-[#9AA3AC] hover:text-[#F5F3EF] disabled:opacity-30"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center font-mono-tabular text-xs text-[#F5F3EF]">
                        {slots.length}
                      </span>
                      <button
                        type="button"
                        disabled={slots.length >= 40}
                        aria-label={`Tambah slot ${m.name}`}
                        onClick={() => onSetSlotCount(m.id, slots.length + 1)}
                        className="flex h-8 w-8 items-center justify-center text-[#9AA3AC] hover:text-[#F5F3EF] disabled:opacity-30"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </td>

                  <td className="py-4 pl-4 text-right">
                    <button
                      type="button"
                      onClick={() => onEditMountain(m)}
                      className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-xs font-medium text-[#F5F3EF] transition-colors hover:border-[#E5A93B]/60 hover:text-[#E5A93B]"
                    >
                      <Edit3 className="h-3 w-3" aria-hidden="true" />
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
