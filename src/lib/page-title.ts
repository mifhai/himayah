/** Nama aplikasi di judul tab browser. */
export const APP_NAME = "HIMAYAH";

/**
 * Pola judul tab browser: nama halaman dulu, lalu nama aplikasi. Dipakai `metadata.title.template`
 * di layout akar.
 */
export const PAGE_TITLE_TEMPLATE = `%s — ${APP_NAME}`;

/** Judul tab yang dipasang dari browser, dengan pola yang sama dengan judul dari rute. */
export function formatPageTitle(title: string): string {
  return PAGE_TITLE_TEMPLATE.replace("%s", title);
}
