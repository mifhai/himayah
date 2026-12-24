/** Kontak pertolongan yang disebut di halaman masuk. Halaman depan memakai `KONTAK` di `features/halaman-depan/isi.ts`. */

export interface HelpContact {
  name: string;
  number: string;
  href: string;
}

export const TELEPONTREN: HelpContact = {
  name: "Telepontren",
  number: "0822-2666-1854",
  href: "https://wa.me/6282226661854",
};

export const SAPA_129: HelpContact = {
  name: "SAPA 129",
  number: "129",
  href: "tel:129",
};
