/**
 * Rincian survei rasa aman santri semester ganjil 2026/2027 (hasil sementara), dalam hitungan jawaban "ya".
 * Jumlahnya cocok dengan `SURVEI_SEMESTER` (214 jawaban). Kelompok dengan kurang dari `batasTampil` jawaban
 * tidak dikirim angkanya sama sekali, supaya santri di kelompok kecil tidak bisa dikenali (rekomendasi
 * tinjauan PRD). Semua angka rekaan.
 */
import { SURVEI_SEMESTER } from "@/lib/himayah/demo/safeindeks";

export type IndikatorSurveiId = keyof typeof SURVEI_SEMESTER.hasil;

/** Indikator Tabel 8.1 yang diukur survei, dengan pertanyaannya dalam bahasa santri. */
export const INDIKATOR_SURVEI: {
  id: IndikatorSurveiId;
  label: string;
  /** Label pendek untuk sumbu grafik */
  pendek: string;
  kelompok: "Pengetahuan santri" | "Rasa aman santri";
  /** `false` untuk pengalaman kekerasan, yang tidak dibaca sebagai nilai baik atau buruk */
  positif: boolean;
  pertanyaan: string;
}[] = [
  {
    id: "tahuCaraMelapor",
    label: "Tahu cara dan tempat melapor",
    pendek: "Tahu cara melapor",
    kelompok: "Pengetahuan santri",
    positif: true,
    pertanyaan: "Kalau ada yang menyakitimu, apakah kamu tahu cara dan tempat melapor?",
  },
  {
    id: "tigaOrangDewasa",
    label: "Dapat menyebut tiga orang dewasa yang dipercaya",
    pendek: "Tiga orang dewasa",
    kelompok: "Pengetahuan santri",
    positif: true,
    pertanyaan: "Apakah ada tiga orang dewasa yang bisa kamu percaya untuk bercerita? Tidak perlu menulis namanya.",
  },
  {
    id: "amanAsrama",
    label: "Merasa aman di asrama",
    pendek: "Aman di asrama",
    kelompok: "Rasa aman santri",
    positif: true,
    pertanyaan: "Apakah kamu merasa aman di asrama?",
  },
  {
    id: "amanKamarMandi",
    label: "Merasa aman di kamar mandi",
    pendek: "Aman di kamar mandi",
    kelompok: "Rasa aman santri",
    positif: true,
    pertanyaan: "Apakah kamu merasa aman di kamar mandi?",
  },
  {
    id: "amanMalam",
    label: "Merasa aman pada malam hari",
    pendek: "Aman malam hari",
    kelompok: "Rasa aman santri",
    positif: true,
    pertanyaan: "Apakah kamu merasa aman pada malam hari?",
  },
  {
    id: "pernahMengalami",
    label: "Pernah mengalami kekerasan semester ini",
    pendek: "Pernah mengalami",
    kelompok: "Rasa aman santri",
    positif: false,
    pertanyaan: "Semester ini, apakah ada yang memukul, mengejek, mengancam, atau menyentuhmu sampai kamu tidak nyaman?",
  },
  {
    id: "pernahMenyaksikan",
    label: "Pernah menyaksikan kekerasan semester ini",
    pendek: "Pernah menyaksikan",
    kelompok: "Rasa aman santri",
    positif: false,
    pertanyaan: "Semester ini, apakah kamu pernah melihat teman diperlakukan seperti itu?",
  },
];

export const RINCIAN_USIA: { label: string; jawaban: number; ya: Record<IndikatorSurveiId, number> }[] = [
  {
    label: "7–12 tahun",
    jawaban: 31,
    ya: { tahuCaraMelapor: 17, tigaOrangDewasa: 14, amanAsrama: 20, amanKamarMandi: 16, amanMalam: 15, pernahMengalami: 4, pernahMenyaksikan: 5 },
  },
  {
    label: "13–15 tahun",
    jawaban: 102,
    ya: { tahuCaraMelapor: 69, tigaOrangDewasa: 39, amanAsrama: 73, amanKamarMandi: 59, amanMalam: 56, pernahMengalami: 10, pernahMenyaksikan: 22 },
  },
  {
    label: "16–18 tahun",
    jawaban: 81,
    ya: { tahuCaraMelapor: 59, tigaOrangDewasa: 35, amanAsrama: 65, amanKamarMandi: 55, amanMalam: 53, pernahMengalami: 5, pernahMenyaksikan: 14 },
  },
];

/** Rasa aman per asrama. Asrama di bawah batas tampil hanya ditandai, tanpa angka. */
export const RINCIAN_ASRAMA: {
  nama: string;
  putri: boolean;
  jawaban?: number;
  amanAsrama?: number;
  amanMalam?: number;
}[] = [
  { nama: "Asrama Al-Fatih", putri: false, jawaban: 34, amanAsrama: 21, amanMalam: 15 },
  { nama: "Asrama Al-Ikhlas", putri: false, jawaban: 29, amanAsrama: 22, amanMalam: 17 },
  { nama: "Asrama Al-Furqan", putri: false, jawaban: 22, amanAsrama: 18, amanMalam: 14 },
  { nama: "Asrama An-Nur", putri: false, jawaban: 18, amanAsrama: 14, amanMalam: 11 },
  { nama: "Asrama Ar-Rahman", putri: false, jawaban: 12, amanAsrama: 9, amanMalam: 7 },
  { nama: "Asrama As-Salam", putri: false },
  { nama: "Asrama Az-Zahra", putri: true, jawaban: 31, amanAsrama: 24, amanMalam: 20 },
  { nama: "Asrama Khadijah", putri: true, jawaban: 27, amanAsrama: 21, amanMalam: 17 },
  { nama: "Asrama Aisyah", putri: true, jawaban: 19, amanAsrama: 13, amanMalam: 11 },
  { nama: "Asrama Ummu Salamah", putri: true },
  { nama: "Asrama Maryam", putri: true },
];

/** Token survei per pesantren, bukan per santri, supaya jawaban tidak bisa dilacak ke orangnya. */
export const SURVEI_TOKEN_AWAL = "DH7Q-4K2M";

export function surveiTautan(token: string): string {
  return `https://himayah.example/survei/${token}`;
}
