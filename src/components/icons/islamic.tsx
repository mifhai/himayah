import { createIcon } from "@/components/icons/create-icon";

/* Ibadah, bangunan masjid, dan kehidupan pesantren. */

const TASBIH_BEADS = [
  [10.12, 17],
  [6.87, 15.13],
  [5, 11.88],
  [5, 8.12],
  [6.87, 4.87],
  [10.12, 3],
  [13.88, 3],
  [17.13, 4.87],
  [19, 8.12],
  [19, 11.88],
  [17.13, 15.13],
  [13.88, 17],
];

export const KaabaIcon = createIcon("KaabaIcon", {
  body: (
    <path d="M9.83 3.08 20.34 5.48a1.5 1.5 0 0 1 1.16 1.47v10.12a1.5 1.5 0 0 1-.83 1.34l-5.76 2.89a1.2 1.2 0 0 1-.85.08L3.61 18.55a1.5 1.5 0 0 1-1.11-1.45V7.21a1.5 1.5 0 0 1 .87-1.36l5.82-2.71a1 1 0 0 1 .64-.06z" />
  ),
  line: <path d="M3 6.4 14.5 9l6.5-3M14.5 9v12.4" />,
  detail: <path d="m2.5 10.5 12 2.75 7-3.25M7.75 16.5v-3.25" />,
});

export const DomeIcon = createIcon("DomeIcon", {
  body: (
    <>
      <path d="M12 2.25c4.2 3.2 9.5 5.2 9.5 10 0 1.95-.9 3.6-2.25 4.75H4.75C3.4 15.85 2.5 14.2 2.5 12.25c0-4.8 5.3-6.8 9.5-10z" />
      <path d="M4.75 17h14.5v4.5H4.75z" />
    </>
  ),
  line: <path d="M2.5 21.5h19" />,
  detail: (
    <path d="M10.25 6.5C8.75 8.5 8 10.5 8 12.75c0 1.5.3 3 .75 4.25m5-10.5c1.5 2 2.25 4 2.25 6.25 0 1.5-.3 3-.75 4.25" />
  ),
});

export const MinaretIcon = createIcon("MinaretIcon", {
  body: (
    <>
      <path d="M12 2c2 1.8 4 3.2 4 5.25 0 .45-.1.85-.3 1.25H8.3c-.2-.4-.3-.8-.3-1.25C8 5.2 10 3.8 12 2z" />
      <rect x="6" y="8.5" width="12" height="2.75" rx="1.375" />
      <path d="M8.25 11.25 7.5 21.5h9l-.75-10.25z" />
    </>
  ),
  line: <path d="M4.5 21.5h15" />,
  detail: <path d="M10.75 18v-2.5a1.25 1.25 0 0 1 2.5 0V18" />,
});

export const MihrabIcon = createIcon("MihrabIcon", {
  body: (
    <path d="M3.5 21.5V11c0-4 4-6.5 8.5-9 4.5 2.5 8.5 5 8.5 9v10.5z" />
  ),
  line: <path d="M2 21.5h20" />,
  detail: <path d="M8 21.5V13c0-2 2-3.25 4-4.5 2 1.25 4 2.5 4 4.5v8.5" />,
});

export const MimbarIcon = createIcon("MimbarIcon", {
  body: (
    <path d="M2.5 21.5V19c0-.85.65-1.5 1.5-1.5h3v-3c0-.85.65-1.5 1.5-1.5h3V8.5c0-2.75 2.5-4.5 5-6 2.5 1.5 5 3.25 5 6v13z" />
  ),
  line: <path d="M2 21.5h20" />,
  detail: <path d="M14.25 21.5v-8.25a2.25 2.25 0 0 1 4.5 0v8.25" />,
});

export const QuranIcon = createIcon("QuranIcon", {
  body: (
    <path d="M12 6c-2-1.95-5-3-8.5-3.25a1 1 0 0 0-1 1v6a1 1 0 0 0 .95 1c3.55.25 6.55 1.3 8.55 3.25 2-1.95 5-3 8.55-3.25a1 1 0 0 0 .95-1v-6a1 1 0 0 0-1-1C17 3 14 4.05 12 6z" />
  ),
  line: <path d="M7.75 11.5 17.5 21.5M16.25 11.5 6.5 21.5" />,
  detail: <path d="M12 6v8" />,
});

export const KitabIcon = createIcon("KitabIcon", {
  body: (
    <path d="M5.21 19.13 3.41 7.77a3.68 3.68 0 0 1 3.06-4.21l10-1.58a1.84 1.84 0 0 1 2.1 1.53l2.31 14.54a1.84 1.84 0 0 1-1.53 2.1L8.9 21.81a3.22 3.22 0 0 1-3.69-2.68z" />
  ),
  line: <path d="M20.08 13.05 7.82 14.99a3.22 3.22 0 0 0-2.68 3.69" />,
  detail: (
    <path d="m9.23 18.03 11.36-1.8M10.99 5.64l3.27 2.98-2.19 3.83-3.26-2.97z" />
  ),
});

export const QalamIcon = createIcon("QalamIcon", {
  body: (
    <path d="m2.24 20.8 3.87-11.3a3 3 0 0 1 1.58-1.75l5.96-2.77a.75.75 0 0 0 .21-.15l2.21-2.2a1.5 1.5 0 0 1 2.12 0l3.18 3.18a1.5 1.5 0 0 1 0 2.12l-2.2 2.21a.75.75 0 0 0-.15.21l-2.77 5.96a3 3 0 0 1-1.75 1.58L3.2 21.76a.75.75 0 0 1-.96-.96z" />
  ),
  line: <path d="m2.6 21.4 5.87-5.87" />,
  detail: (
    <>
      <circle cx="10.06" cy="13.94" r="1.75" />
      <path d="m13.77 4.93 5.3 5.3" />
    </>
  ),
});

export const TasbihIcon = createIcon("TasbihIcon", {
  fill: <circle cx="12" cy="10" r="7.25" />,
  line: (
    <>
      {TASBIH_BEADS.map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r=".75" />
      ))}
      <path d="M12 17.5v2L10.25 22M12 19.5l1.75 2.5" />
    </>
  ),
  detail: <circle cx="12" cy="10" r="7.25" />,
});

export const SajadahIcon = createIcon("SajadahIcon", {
  body: (
    <path d="M8.28 2.5h10.39a2.5 2.5 0 0 1 2.45 3.02l-2.95 14a2.5 2.5 0 0 1-2.45 1.98H5.33a2.5 2.5 0 0 1-2.45-3.02l2.95-14A2.5 2.5 0 0 1 8.28 2.5z" />
  ),
  line: (
    <path d="m6.49 18 1.05-5c.37-1.75 3.18-3.25 5.2-4.5 1.48 1.25 3.67 2.75 3.3 4.5l-1.05 5" />
  ),
});

export const PeciIcon = createIcon("PeciIcon", {
  body: (
    <path d="M3 8c0-2.1 4-3.75 9-3.75S21 5.9 21 8l1 7.75c.1 1-.4 1.65-1.3 2.05-2.2 1.1-5.45 1.95-8.7 1.95s-6.5-.85-8.7-1.95c-.9-.4-1.4-1.05-1.3-2.05z" />
  ),
  detail: <path d="M3 8c0 2.1 4 3.75 9 3.75S21 10.1 21 8" />,
});

export const BedugIcon = createIcon("BedugIcon", {
  body: (
    <path d="M6.71 2.82C16.55.99 21.1 3.93 21.71 8.29s-2.95 8.44-12.92 9.39" />
  ),
  fill: (
    <path d="M6.71 2.82C16.55.99 21.1 3.93 21.71 8.29s-2.95 8.44-12.92 9.39A4.25 7.5-8 0 0 6.71 2.82z" />
  ),
  line: (
    <>
      <ellipse
        cx="7.75"
        cy="10.25"
        rx="4.25"
        ry="7.5"
        transform="rotate(-8 7.75 10.25)"
      />
      <path d="m9.75 22 7.75-8.5m-2.25 6 2.5 2.5" />
    </>
  ),
  detail: <path d="M2.25 16.25 6.9 11.25" />,
});

export const RebanaIcon = createIcon("RebanaIcon", {
  fill: (
    <path d="M2.13 12.68A9.6 5.5-18 0 1 20.39 6.75l1.47 4.52A9.6 5.5-18 0 1 3.6 17.2z" />
  ),
  line: (
    <path d="M2.13 12.68A9.6 5.5-18 1 1 20.39 6.75 9.6 5.5-18 1 1 2.13 12.68zm0 0 1.47 4.52a9.6 5.5-18 0 0 18.26-5.93l-1.47-4.52" />
  ),
  detail: (
    <path d="m7.84 16.99.54 1.66m5-2.42.54 1.67m4.38-4.31.54 1.66" />
  ),
});

export const LanternIcon = createIcon("LanternIcon", {
  body: (
    <path d="M12 2.5c2.1 1.4 3.8 3.35 4 5.75l3.75 4.2c.5.6.5 1.5 0 2.1L16 19H8l-3.75-4.45c-.5-.6-.5-1.5 0-2.1L8 8.25c.2-2.4 1.9-4.35 4-5.75z" />
  ),
  line: <path d="M8 8.25h8M8.5 21.5h7M9.75 19v2.5m4.5-2.5v2.5" />,
  detail: (
    <path d="M12 10.75c1.05 1.15 1.85 2.1 1.85 3.05a1.85 1.85 0 0 1-3.7 0c0-.95.8-1.9 1.85-3.05z" />
  ),
});

export const WudhuIcon = createIcon("WudhuIcon", {
  body: (
    <path d="M2.5 7.5h12.75a6.25 6.25 0 0 1 6.25 6.25V14h-5v-.25c0-.7-.55-1.25-1.25-1.25H2.5z" />
  ),
  line: (
    <>
      <rect x="6.5" y="2.5" width="6" height="2.25" rx="1.125" />
      <path d="M9.5 4.75V7.5" />
    </>
  ),
  detail: (
    <path d="M19 16.5c.95 1.2 1.9 2.1 1.9 3.25a1.9 1.9 0 0 1-3.8 0c0-1.15.95-2.05 1.9-3.25z" />
  ),
});

export const CrescentIcon = createIcon("CrescentIcon", {
  body: (
    <path d="M14.52 2.19A10 10 0 1 0 21.35 16.83 8.2 8.2 0 1 1 14.52 2.19z" />
  ),
  line: (
    <path d="m14.58 6.77 1.97 1.87 2.53-.99-1.17 2.45 1.73 2.1-2.7-.35-1.46 2.29-.5-2.67-2.63-.69 2.39-1.29z" />
  ),
});

export const RubElHizbIcon = createIcon("RubElHizbIcon", {
  body: (
    <path d="M12.72 2.8 15 5h3.1a.9.9 0 0 1 .9.9V9l2.2 2.28a1 1 0 0 1 0 1.44L19 15v3.1a.9.9 0 0 1-.9.9H15l-2.28 2.2a1 1 0 0 1-1.44 0L9 19H5.9a.9.9 0 0 1-.9-.9V15l-2.2-2.28a1 1 0 0 1 0-1.44L5 9V5.9a.9.9 0 0 1 .9-.9H9l2.28-2.2a1 1 0 0 1 1.44 0z" />
  ),
  detail: <circle cx="12" cy="12" r="3.25" />,
});

export const KetupatIcon = createIcon("KetupatIcon", {
  body: (
    <path d="M10.4 4.75a2.25 2.25 0 0 1 3.2 0l6.55 6.55a2.25 2.25 0 0 1 0 3.2l-6.55 6.55a2.25 2.25 0 0 1-3.2 0L3.85 14.5a2.25 2.25 0 0 1 0-3.2z" />
  ),
  line: <path d="M12 4.1c-.35-1-1-1.6-2.25-2M12 4.1c.35-1 1-1.6 2.25-2" />,
  detail: <path d="m7.1 8.05 9.8 9.8m0-9.8-9.8 9.8" />,
});

export const PrayerIcon = createIcon("PrayerIcon", {
  body: (
    <>
      <path d="M13 21.5v-14c0-2.75 1.25-5 3-5s3.25 2.25 3.25 5v3.25c.35-.4.8-.75 1.3-.8.7-.05 1.2.5 1.1 1.2-.3 2-1.2 4-2.55 5.35-.55.55-.85 1.25-.85 2v3z" />
      <path d="M11 21.5v-14c0-2.75-1.25-5-3-5S4.75 4.75 4.75 7.5v3.25c-.35-.4-.8-.75-1.3-.8-.7-.05-1.2.5-1.1 1.2.3 2 1.2 4 2.55 5.35.55.55.85 1.25.85 2v3z" />
    </>
  ),
  detail: <path d="M15.1 3.75V9m2.05-5.25V9M8.9 3.75V9M6.85 3.75V9" />,
});

export const QiblaIcon = createIcon("QiblaIcon", {
  body: <path d="M10.6 2.1A10 10 0 1 1 2.1 10.6" />,
  fill: <circle cx="12" cy="12" r="10" />,
  line: (
    <>
      <path d="m3.9 3.9 5.5 1.3-4.2 4.2z" />
      <rect x="9.25" y="9.25" width="7.5" height="7.5" rx="1.75" />
    </>
  ),
  detail: <path d="M9.25 12h7.5" />,
  softBody: true,
});

export const ZakatIcon = createIcon("ZakatIcon", {
  body: (
    <>
      <rect x="2" y="3.5" width="20" height="5" rx="2.25" />
      <path d="M3.75 8.5v8a5 5 0 0 0 5 5h6.5a5 5 0 0 0 5-5v-8z" />
    </>
  ),
  line: <path d="M8.5 6h7" />,
  detail: (
    <path d="M14.4 12a3.1 3.1 0 1 0 0 5.25 2.5 2.5 0 0 1 0-5.25z" />
  ),
});

export const HijriCalendarIcon = createIcon("HijriCalendarIcon", {
  body: <rect x="3" y="4" width="18" height="17.5" rx="5" />,
  line: <path d="M8 2.5V6m8-3.5V6" />,
  detail: (
    <path d="M15.75 10.25a4.75 4.75 0 1 0 0 7.75 3.8 3.8 0 0 1 0-7.75z" />
  ),
});

export const PrayerTimeIcon = createIcon("PrayerTimeIcon", {
  body: <path d="M21.68 9.45A10 10 0 1 1 14.55 2.33" />,
  fill: <circle cx="12" cy="12" r="10" />,
  line: (
    <path d="M20.6 3.1a3.75 3.75 0 1 0 0 5.3 3 3 0 0 1 0-5.3z" />
  ),
  detail: <path d="M12 8v4.25l2.75 1.5" />,
});
