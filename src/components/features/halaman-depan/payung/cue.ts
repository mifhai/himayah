/** Yang sedang dipilih pembaca di bagian yang bisa ditekan. Dipisah dari `views.ts` supaya ringan dimuat halaman. */
export interface Cue {
  /** Orang yang sudah disebut dalam hati di "Siapa payungmu?" */
  people: readonly [boolean, boolean, boolean];
  /** Langkah pesantren yang sudah ditandai, 0 sampai 5 */
  steps: number;
  /** Tahap penanganan yang dipilih di bagian Satgas */
  stage: number;
  /** Halaman masuk: bagian hari yang sudah lewat, 0 sampai 1 */
  day?: number;
}

export const INITIAL_CUE: Cue = { people: [false, false, false], steps: 0, stage: 1 };
