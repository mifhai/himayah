/**
 * Fokus ke isian form: dipakai `FormDialog` dan form halaman (`useFieldErrorFocus`). Dipisah dari keduanya supaya
 * tidak saling mengimpor.
 */

export const TYPABLE =
  'input:not([type="hidden"]):not([type="file"]):not([type="radio"]):not([type="checkbox"]):not([disabled]), textarea:not([disabled])';

const FOCUSABLE = `${TYPABLE}, input[type="radio"]:not([disabled]), input[type="checkbox"]:not([disabled]), button:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])`;

/**
 * Menggulir isian ke tengah area form lalu menaruh fokus di kontrolnya; isian yang tinggi, mis. daftar pilihan di
 * ponsel, digulir ke awalnya supaya pertanyaan dan galatnya terlihat. Kontrol yang tersembunyi
 * menolak fokus, jadi dicoba berurutan sampai ada yang menerimanya. Mengembalikan salah bila isian itu
 * tidak punya kontrol yang bisa difokuskan (mis. pita penolakan atau isian berkas): menggulir sudah cukup.
 */
export function focusField(field: HTMLElement, { scroll = true }: { scroll?: boolean } = {}): boolean {
  const controls = field.matches(FOCUSABLE)
    ? [field]
    : [...field.querySelectorAll<HTMLElement>(FOCUSABLE)];
  if (scroll) field.scrollIntoView?.({ block: field.offsetHeight > window.innerHeight * 0.6 ? "start" : "center" });
  for (const control of controls) {
    control.focus({ preventScroll: true });
    if (document.activeElement === control) return true;
  }
  return controls.length > 0;
}

/** Percobaan fokus paling banyak, satu per bingkai. */
export const FOCUS_ATTEMPTS = 6;

/**
 * Menaruh fokus di isian bergalat pertama di dalam `root`, lalu memastikan fokus benar-benar ada di sana. Di peramban,
 * tombol kirim yang baru dipakai (atau baru aktif lagi sesudah kiriman) bisa masih memegang atau merebut fokus pada
 * bingkai yang sama, jadi percobaan diulang di bingkai berikutnya sampai berhasil atau jatahnya habis (UN8b-02).
 * Mengembalikan pembatal. `done` dipanggil sekali, saat fokus sudah pindah atau jatah habis.
 */
export function focusFirstFieldError(root: () => HTMLElement | null, done: () => void, attempts = FOCUS_ATTEMPTS): () => void {
  let frame = 0;
  const attempt = (left: number) => {
    frame = requestAnimationFrame(() => {
      const scope = root();
      // Isian bergalat yang tergambar lebih dulu; pita penolakan (`data-form-notice`) hanya bila tidak ada (BO46-01).
      const error = scope?.querySelector<HTMLElement>("[data-field-error]");
      const notice = error ? null : scope?.querySelector<HTMLElement>("[data-form-notice]");
      const field = error ? (error.closest<HTMLElement>("[data-field]") ?? error.parentElement) : (notice ?? null);
      // Belum ada galat yang tergambar: ditunggu gambar berikutnya (pemanggil memulai lagi).
      if (!field) return;
      // Gulir hanya pada percobaan pertama; isian tanpa kontrol yang bisa difokuskan (pita penolakan, isian berkas)
      // selesai sesudah digulir, tidak diulang (BO56-02).
      const focusable = focusField(field, { scroll: left === attempts });
      if (!focusable || field.contains(document.activeElement) || left <= 1) done();
      else attempt(left - 1);
    });
  };
  attempt(attempts);
  return () => cancelAnimationFrame(frame);
}
