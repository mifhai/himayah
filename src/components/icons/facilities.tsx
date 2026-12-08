import { createIcon } from "@/components/icons/create-icon";

/* Sarana dan prasarana. */

const BOLT = (
  <path d="M13.25 2.15 4.03 12.33a.85.85 0 0 0 .63 1.42h5.9a.3.3 0 0 1 .3.34l-.89 7.41a.45.45 0 0 0 .78.36l9.22-10.18a.85.85 0 0 0-.63-1.42h-5.9a.3.3 0 0 1-.3-.34l.89-7.41a.45.45 0 0 0-.78-.36z" />
);

export const BedIcon = createIcon("BedIcon", {
  body: <path d="M2.5 15.5a3 3 0 0 1 3-3h13a3 3 0 0 1 3 3v3h-19z" />,
  line: (
    <path d="M2.5 18.5v2.25m19-2.25v2.25M4.5 12.5V8a3.5 3.5 0 0 1 3.5-3.5h8A3.5 3.5 0 0 1 19.5 8v4.5" />
  ),
  detail: (
    <path d="M8 12.5v-.75a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v.75" />
  ),
});

export const DormitoryIcon = createIcon("DormitoryIcon", {
  body: (
    <path d="M3 11.1c0-1.3.6-2.5 1.6-3.3l4.9-3.9a4 4 0 0 1 5 0l4.9 3.9c1 .8 1.6 2 1.6 3.3v5.4a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
  ),
  detail: (
    <path d="M7.5 12.5v5.25m0-2h9m0 2v-3a1.5 1.5 0 0 0-1.5-1.5h-4.5v2.5" />
  ),
});

export const OfficeIcon = createIcon("OfficeIcon", {
  body: <rect x="3.5" y="2.5" width="17" height="19" rx="3.5" />,
  line: <path d="M2 21.5h20" />,
  detail: (
    <path d="M8 7.5h.01m3.99 0h.01m3.99 0h.01M8 12h.01m3.99 0h.01m3.99 0h.01M10 21.5V19a2 2 0 0 1 4 0v2.5" />
  ),
});

export const ClassroomIcon = createIcon("ClassroomIcon", {
  body: <rect x="2" y="3" width="20" height="14" rx="4" />,
  line: <path d="m7 17-1.5 4.5M17 17l1.5 4.5" />,
  detail: <path d="M6.5 8h7m-7 4h4" />,
});

export const LibraryIcon = createIcon("LibraryIcon", {
  body: (
    <>
      <rect x="2.5" y="3" width="5.5" height="18.5" rx="1.75" />
      <rect x="8" y="3" width="5.5" height="18.5" rx="1.75" />
      <rect
        x="14.75"
        y="3.25"
        width="5.25"
        height="18.25"
        rx="1.75"
        transform="rotate(-13 17.4 12.4)"
      />
    </>
  ),
  detail: <path d="M2.5 7.5h11" />,
});

export const LabIcon = createIcon("LabIcon", {
  body: (
    <path d="M9.5 2.5v5.85c0 .6-.15 1.2-.5 1.7l-5.4 8c-1 1.5.05 3.45 1.85 3.45h13.1c1.8 0 2.85-1.95 1.85-3.45l-5.4-8c-.35-.5-.5-1.1-.5-1.7V2.5" />
  ),
  line: <path d="M8 2.5h8" />,
  detail: <path d="M5.75 15h12.5" />,
});

export const ComputerIcon = createIcon("ComputerIcon", {
  body: <rect x="2" y="3" width="20" height="14" rx="4.5" />,
  line: <path d="M12 17v4.5M7.5 21.5h9" />,
});

export const KitchenIcon = createIcon("KitchenIcon", {
  body: <path d="M3.5 11h17v5.5a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5z" />,
  line: <path d="M2 11h20M12 4.25v-1.5" />,
  detail: <path d="M5 11a7 7 0 0 1 14 0" />,
});

export const DiningIcon = createIcon("DiningIcon", {
  body: (
    <path d="M16.5 2.5c2.1 0 3.75 2.6 3.75 5.25 0 2.4-1.6 4.25-3.75 4.25s-3.75-1.85-3.75-4.25c0-2.65 1.65-5.25 3.75-5.25z" />
  ),
  line: <path d="M3.75 2.5v5a3.25 3.25 0 0 0 6.5 0v-5M7 2.5v19" />,
  detail: <path d="M16.5 12v9.5" />,
});

export const ClinicIcon = createIcon("ClinicIcon", {
  body: (
    <path d="M12 21c-1-.75-2.25-1.6-3.5-2.6C5.6 16 2 12.9 2 8.75 2 5.4 4.6 3 7.5 3c1.85 0 3.4.85 4.5 2.4C13.1 3.85 14.65 3 16.5 3 19.4 3 22 5.4 22 8.75c0 4.15-3.6 7.25-6.5 9.65-1.25 1-2.5 1.85-3.5 2.6z" />
  ),
  detail: <path d="M6.25 12H9l1.5-2.5 3 4.75L15 12h2.75" />,
});

export const BathroomIcon = createIcon("BathroomIcon", {
  body: <path d="M8.75 13.25a5.5 5.5 0 0 1 11 0z" />,
  line: <path d="M4.25 21.5v-14a5 5 0 0 1 10 0" />,
  detail: (
    <path d="M10.75 16.75V18m3.5-1.25V18m3.5-1.25V18M12.5 20.25v1.25m3.5-1.25v1.25" />
  ),
});

export const LaundryIcon = createIcon("LaundryIcon", {
  body: <rect x="3" y="2.5" width="18" height="19" rx="5" />,
  detail: (
    <>
      <circle cx="12" cy="13.25" r="4.5" />
      <path d="M7.25 6.25h.01m3.24 0h.01" />
    </>
  ),
});

export const DropletIcon = createIcon("DropletIcon", {
  body: (
    <path d="M12 2.5c3 3.4 7.5 8 7.5 12.5a7.5 7.5 0 0 1-15 0c0-4.5 4.5-9.1 7.5-12.5z" />
  ),
  detail: <path d="M8 15a4 4 0 0 0 4 4" />,
});

export const ElectricIcon = createIcon("ElectricIcon", {
  body: BOLT,
});

export const ElectricOffIcon = createIcon("ElectricOffIcon", {
  body: (
    <path d="m17.77 14.1 2.2-2.43a.85.85 0 0 0-.63-1.42h-5.9a.3.3 0 0 1-.3-.34l.89-7.41a.45.45 0 0 0-.78-.36l-3.53 3.9M6.23 9.9l-2.2 2.43a.85.85 0 0 0 .63 1.42h5.9a.3.3 0 0 1 .3.34l-.89 7.41a.45.45 0 0 0 .78.36l3.53-3.9" />
  ),
  fill: BOLT,
  line: <path d="m3.5 3.5 17 17" />,
});

export const PlugIcon = createIcon("PlugIcon", {
  body: <path d="M6 8.5h12v4a6 6 0 0 1-12 0z" />,
  line: <path d="M9 8.5v-6m6 6v-6m-10.5 6h15" />,
  detail: <path d="M12 18.5v3" />,
});

export const RecycleIcon = createIcon("RecycleIcon", {
  line: (
    <path d="m7.25 11.25 3-5.25c.75-1.3 2.75-1.3 3.5 0l2.5 4.35m.5-3.35-.5 3.35-3.35-.5" />
  ),
  detail: (
    <>
      <path
        transform="rotate(120 12 13.4)"
        d="m7.25 11.25 3-5.25c.75-1.3 2.75-1.3 3.5 0l2.5 4.35m.5-3.35-.5 3.35-3.35-.5"
      />
      <path
        transform="rotate(240 12 13.4)"
        d="m7.25 11.25 3-5.25c.75-1.3 2.75-1.3 3.5 0l2.5 4.35m.5-3.35-.5 3.35-3.35-.5"
      />
    </>
  ),
});

export const WifiIcon = createIcon("WifiIcon", {
  line: <path d="M8.75 15.75a5 5 0 0 1 6.5 0M12 19.5h.01" />,
  detail: <path d="M2 8.75a15 15 0 0 1 20 0M5.25 12.25a10 10 0 0 1 13.5 0" />,
});

export const WrenchIcon = createIcon("WrenchIcon", {
  body: (
    <path d="m20.9 5.6-3.1 3.1a1.4 1.4 0 0 1-2 0l-.5-.5a1.4 1.4 0 0 1 0-2l3.1-3.1a6 6 0 0 0-7.8 7.6l-6.6 6.6a2.7 2.7 0 0 0 3.8 3.8l6.6-6.6a6 6 0 0 0 6.5-8.9z" />
  ),
  detail: <path d="M5.9 19.2h.01" />,
});

export const HardHatIcon = createIcon("HardHatIcon", {
  body: <path d="M4 17v-3.5A8 8 0 0 1 9.5 6v5.5m5 0V6a8 8 0 0 1 5.5 7.5V17" />,
  fill: <path d="M4 17v-3.5a8 8 0 0 1 16 0V17z" />,
  line: (
    <path d="M2.5 18.5A1.5 1.5 0 0 1 4 17h16a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1-1.5-1.5zM9.5 6V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v1" />
  ),
});

export const ConstructionIcon = createIcon("ConstructionIcon", {
  body: <rect x="2.5" y="7" width="19" height="7.5" rx="2.5" />,
  line: <path d="M6 14.5v7m12-7v7M6 7V3.5M18 7V3.5" />,
  detail: <path d="m8 7-3.25 7.5M14 7l-3.25 7.5M20 7l-3.25 7.5" />,
});
