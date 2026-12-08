"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormDirtyContext, REVEAL_UNREAD_EVENT } from "@/components/ui/form-dirty";
import { TabsList } from "@/components/ui/tabs";
import { TYPABLE, focusField, focusFirstFieldError } from "@/components/ui/field-focus";
import { cn } from "@/lib/utils";

/**
 * Baris tab di awal isi form, berisi `TabsTrigger`. Menempel di bawah judul selagi isi digulir,
 * jadi tab lain tetap terjangkau di form panjang. Harus menjadi isi pertama form: keterangan untuk
 * seluruh form ditaruh sesudah baris ini (di dalam `Tabs`), bukan di atasnya, karena baris ini
 * ditarik ke tepi atas dan akan menutupi yang ada di atasnya.
 *
 * Area gulir berpadding `px-6 py-5`, dan batas lengket dihitung dari dalam padding itu. Karena itu
 * barisnya ditarik ke tepi dengan margin negatif dan menempel di `-top-5`; tanpa itu isi form
 * terlihat lewat di atas baris tab. Latar pekatnya milik pembungkus ini, bukan `TabsList`, yang
 * tepinya memudar saat tabnya lebih lebar dari layar.
 */
export function FormDialogTabs({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky -top-5 z-10 -mx-6 -mt-5 bg-card px-6 pt-2">
      <TabsList divider>{children}</TabsList>
    </div>
  );
}

/** Tanda di tab form yang memuat isian wajib, sama dengan tanda * di label isiannya. */
export function FormTabRequiredMark() {
  return (
    <>
      <span aria-hidden className="text-destructive">
        *
      </span>
      <span className="sr-only">, berisi isian wajib</span>
    </>
  );
}

/** Isian yang diketik: tempat fokus saat form baru dibuka untuk entri berikutnya. */
export interface FormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  submitLabel?: string;
  /**
   * "destructive" untuk simpan yang menutup, menghapus, atau tidak bisa dibatalkan: tombolnya
   * berwarna bahaya, dan labelnya menyebut akibatnya ("Tutup lembaga"), bukan "Simpan".
   */
  submitVariant?: "default" | "destructive";
  busy?: boolean;
  disabled?: boolean;
  onSubmit: () => void;
  /**
   * Simpan lalu lanjut ke entri berikutnya tanpa menutup dialog, untuk memasukkan banyak data
   * berturut-turut. Tombolnya tampil di kiri Simpan bila prop ini diisi; pemakainya mengosongkan
   * form sesudah tersimpan dan mengganti `entryKey`.
   */
  onSubmitAndNew?: () => void;
  submitAndNewLabel?: string;
  /**
   * Penanda entri yang sedang diisi. Saat nilainya berganti (form dikosongkan untuk entri
   * berikutnya) tanda "sudah diubah" dihapus, isi digulir ke atas, dan fokus kembali ke isian
   * pertama.
   */
  entryKey?: string | number;
  /** Lewati validasi bawaan browser bila form memvalidasi sendiri (pesan Indonesia) */
  noValidate?: boolean;
  /**
   * Form sudah diubah, sehingga menutupnya bertanya dulu. Tanpa prop ini dialog menilainya sendiri
   * dari isian yang disentuh; isi hanya bila form tahu lebih tepat, mis. membandingkan dengan
   * nilai awalnya.
   */
  dirty?: boolean;
  /** Aksi tambahan di kiri footer, jauh dari Simpan, mis. Hapus untuk data yang salah input */
  secondaryAction?: React.ReactNode;
  /**
   * Dialog lain yang dibuka dari dialog ini, mis. Ajukan mutasi dari form santri. Dirender di dalam
   * dialog ini tetapi di luar form-nya: klik di dialog itu tidak terbaca sebagai klik di luar yang
   * ikut menutup dialog ini, dan mengirimnya tidak ikut mengirim form ini.
   */
  nestedDialog?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}

/**
 * Dialog berisi form tambah/ubah, dikirim lewat tombol atau Enter. Judul dan tombolnya tetap di
 * tempat dan hanya isinya yang digulir; di ponsel dialog memenuhi layar. Menutup form yang sudah
 * diubah (klik di luar, Esc, tombol silang, atau Batal) bertanya dulu, supaya isian tidak hilang
 * karena salah klik. Sesudah dikirim, fokus pindah ke isian pertama yang bergalat; form bertab
 * membuka tab galatnya sendiri.
 */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel = "Simpan",
  submitVariant = "default",
  busy = false,
  disabled = false,
  onSubmit,
  onSubmitAndNew,
  submitAndNewLabel = "Simpan & tambah lagi",
  entryKey,
  noValidate = false,
  dirty,
  secondaryAction,
  nestedDialog,
  className,
  children,
}: FormDialogProps) {
  const [touched, setTouched] = useState(false);
  const [asking, setAsking] = useState(false);
  // Dialog yang dibuka lagi mulai tanpa perubahan, juga bila pemakainya tidak memasang ulang.
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setTouched(false);
      setAsking(false);
    }
  }
  const markDirty = useCallback(() => setTouched(true), []);
  const changed = dirty ?? touched;

  const formRef = useRef<HTMLFormElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  // Tombol yang dipakai mengirim, supaya tanda memuat tampil di tombol itu.
  const [sentVia, setSentVia] = useState<"submit" | "new">("submit");
  // Sesudah mengirim, fokus pindah ke isian pertama yang salah begitu galatnya tampil.
  const awaitingErrors = useRef(false);

  // Entri berikutnya di dialog yang sama mulai tanpa perubahan.
  const [seenEntry, setSeenEntry] = useState(entryKey);
  if (entryKey !== seenEntry) {
    setSeenEntry(entryKey);
    setTouched(false);
    setAsking(false);
  }
  // Form bertab mengganti isi tabnya dalam dua tahap gambar: isi tab lama masih terpasang saat
  // efek pertama berjalan. Karena itu fokus baru dipasang di bingkai berikutnya, saat tampilannya
  // sudah tenang; fokus yang dipasang lebih awal hilang begitu isi tab lama dilepas.
  const shownEntry = useRef(entryKey);
  useEffect(() => {
    if (shownEntry.current === entryKey) return;
    shownEntry.current = entryKey;
    awaitingErrors.current = false;
    const frame = requestAnimationFrame(() => {
      // Entri berikutnya langsung bisa diketik, tanpa mengeklik isian pertamanya dulu.
      const first =
        scrollRef.current?.querySelector<HTMLElement>(TYPABLE) ??
        scrollRef.current?.querySelector<HTMLElement>("[data-field]");
      if (first) focusField(first);
      scrollRef.current?.scrollTo?.({ top: 0 });
    });
    return () => cancelAnimationFrame(frame);
  }, [entryKey]);

  // Galat bisa tampil langsung (pemeriksaan form) atau menyusul (jawaban server), jadi diperiksa
  // tiap kali dialog digambar ulang selama masih ditunggu.
  useEffect(() => {
    if (!awaitingErrors.current || busy) return;
    // Isian bergalat yang tergambar lebih dulu. Galat di luar `Field` (daftar foto, berkas, baris berulang) memakai
    // kelompok induknya (UN5-01). Pita penolakan server (`data-form-notice`) dipilih hanya bila tidak ada isian
    // bergalat yang tergambar (BO46-01), walau letaknya di atas. Fokus dipastikan benar-benar pindah: bila tombol
    // kirim masih memegangnya pada bingkai itu, bingkai berikutnya mencoba lagi (UN8b-02).
    return focusFirstFieldError(
      () => formRef.current,
      () => {
        awaitingErrors.current = false;
      }
    );
  });

  const send = (via: "submit" | "new") => {
    if (busy || disabled) return;
    // Teks yang belum terbaca sebagai nilai, mis. tanggal salah ketik, belum masuk ke form.
    // Menyimpan sekarang berarti menyimpan yang bukan tampilannya, jadi pengisi diajak membetulkannya.
    const unread = formRef.current?.querySelector<HTMLElement>("[data-unread-input]");
    if (unread) {
      // Galatnya ditampilkan sekarang juga, bersama fokusnya (UN7-02).
      unread.dispatchEvent(new Event(REVEAL_UNREAD_EVENT));
      focusField(unread.closest<HTMLElement>("[data-field]") ?? unread);
      return;
    }
    awaitingErrors.current = true;
    setSentVia(via);
    if (via === "new") onSubmitAndNew?.();
    else onSubmit();
  };

  // Klik di luar, Esc, tombol silang, dan Batal lewat satu pintu.
  const requestClose = () => {
    if (busy) return;
    if (changed) setAsking(true);
    else onOpenChange(false);
  };

  // Mengetik di kotak cari Combobox belum mengubah isian; pilihannya menandai sendiri.
  const markFromEvent = (event: React.SyntheticEvent) => {
    // Pengisi sudah mulai membetulkan: fokus tidak lagi dipindahkan.
    awaitingErrors.current = false;
    if (!(event.target as Element).closest?.("[cmdk-root]")) markDirty();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? onOpenChange(true) : requestClose())}>
      <DialogContent
        className={cn(
          "flex max-h-[90vh] flex-col gap-0 overflow-hidden p-0",
          "max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none max-sm:rounded-none max-sm:border-0",
          className
        )}
        onEscapeKeyDown={(event) => {
          // Esc di kolom yang sedang menampilkan saran hanya menutup sarannya.
          if ((event.target as Element).closest("[data-suggestions-open]")) {
            event.preventDefault();
          }
        }}
      >
        <FormDirtyContext.Provider value={markDirty}>
          <form
            ref={formRef}
            noValidate={noValidate}
            onSubmit={(event) => {
              event.preventDefault();
              send("submit");
            }}
            onInputCapture={markFromEvent}
            onChangeCapture={markFromEvent}
            className="flex min-h-0 flex-1 flex-col"
          >
            <DialogHeader className="shrink-0 border-b border-border/60 px-6 py-4 pr-14">
              <DialogTitle>{title}</DialogTitle>
              {description ? <DialogDescription>{description}</DialogDescription> : null}
            </DialogHeader>
            {/*
              relative: isi berposisi absolut (label sr-only, <select> tersembunyi milik Select)
              ikut tergulir dan terpotong di sini. Tanpa itu acuannya dialog, sehingga dialog punya
              ruang gulir tersembunyi dan seluruh form bisa tergeser saat sebuah isian digulirkan
              ke tengah layar.
            */}
            <div
              ref={scrollRef}
              className="relative min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-6 py-5"
            >
              {children}
            </div>
            <DialogFooter className="shrink-0 border-t border-border/60 px-6 py-4">
              {secondaryAction ? <div className="sm:mr-auto">{secondaryAction}</div> : null}
              {/* Di ponsel Batal dan "tambah lagi" berbagi satu baris, supaya kaki dialog tidak memakan tiga baris. */}
              <div className={cn(onSubmitAndNew ? "grid grid-cols-[auto_1fr] gap-2" : "grid", "sm:contents")}>
                <Button type="button" variant="outline" onClick={requestClose} disabled={busy}>
                  Batal
                </Button>
                {onSubmitAndNew ? (
                  <Button
                    type="button"
                    variant="outline"
                    loading={busy && sentVia === "new"}
                    disabled={disabled || busy}
                    onClick={() => send("new")}
                  >
                    {busy && sentVia === "new" ? "Menyimpan…" : submitAndNewLabel}
                  </Button>
                ) : null}
              </div>
              <Button
                type="submit"
                variant={submitVariant}
                loading={busy && sentVia === "submit"}
                disabled={disabled || (busy && sentVia === "new")}
              >
                {busy && sentVia === "submit" ? "Menyimpan…" : submitLabel}
              </Button>
            </DialogFooter>
          </form>
        </FormDirtyContext.Provider>
        {nestedDialog}
        <ConfirmDialog
          open={asking}
          onOpenChange={setAsking}
          title="Buang perubahan?"
          description="Isian yang belum disimpan akan hilang."
          confirmLabel="Buang perubahan"
          cancelLabel="Lanjut mengisi"
          variant="destructive"
          onConfirm={() => {
            setAsking(false);
            onOpenChange(false);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
