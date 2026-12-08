/**
 * Isian teks yang diperiksa sebelum dialog atau laci ditutup tanpa sengaja: kotak teks dan isian
 * satu baris. Kotak pencarian dan kotak cari di dalam pilihan tidak dihitung, karena isinya bukan
 * pekerjaan yang hilang.
 */
const TEXT_INPUTS =
  'textarea:not([disabled]):not([readonly]), input:not([type]):not([disabled]):not([readonly]), input[type="text"]:not([disabled]):not([readonly])';

/**
 * Apakah di dalam `root` ada teks yang sudah diketik. Dibaca dari isiannya saat hendak ditutup,
 * jadi tidak perlu menyimpan tanda "sudah diubah" dan tidak salah saat isinya dikosongkan lagi.
 */
export function hasTypedText(root: ParentNode | null | undefined): boolean {
  if (!root) return false;
  return [...root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(TEXT_INPUTS)].some(
    (field) =>
      field.value.trim() !== "" &&
      !field.closest('[cmdk-root], [role="search"], [data-search-input]') &&
      field.getAttribute("role") !== "combobox"
  );
}
