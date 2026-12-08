import { createIcon } from "@/components/icons/create-icon";

/* Bangunan dan lokasi. */

export const HomeIcon = createIcon("HomeIcon", {
  body: (
    <path d="M3 11.1c0-1.3.6-2.5 1.6-3.3l4.9-3.9a4 4 0 0 1 5 0l4.9 3.9c1 .8 1.6 2 1.6 3.3v5.4a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
  ),
  detail: <path d="M10 17h4" />,
});

export const MosqueIcon = createIcon("MosqueIcon", {
  body: (
    <path d="M4 21.5V15c0-.85.65-1.5 1.5-1.5h1c-1.65-.95-2.75-2.25-2.75-3.75 0-2.75 3.6-4.35 8.25-7 4.65 2.65 8.25 4.25 8.25 7 0 1.5-1.1 2.8-2.75 3.75h1c.85 0 1.5.65 1.5 1.5v6.5z" />
  ),
  line: <path d="M2 21.5h20" />,
  detail: <path d="M9.5 21.5v-3.25a2.5 2.5 0 0 1 5 0v3.25" />,
});

export const SchoolIcon = createIcon("SchoolIcon", {
  body: (
    <path d="M2.5 19v-4.5A2.5 2.5 0 0 1 5 12h1.75V7.15c0-.7.35-1.35.9-1.75l2.75-1.95c.95-.7 2.25-.7 3.2 0l2.75 1.95c.55.4.9 1.05.9 1.75V12H19a2.5 2.5 0 0 1 2.5 2.5V19a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 19z" />
  ),
  detail: (
    <>
      <circle cx="12" cy="10" r="2" />
      <path d="M10 21.5v-2.75a2 2 0 0 1 4 0v2.75M5.25 15.25v2m13.5-2v2" />
    </>
  ),
});

export const BuildingIcon = createIcon("BuildingIcon", {
  body: (
    <path d="M4 21.5V6.5a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v15z" />
  ),
  line: <path d="M16 9.5h1a3.5 3.5 0 0 1 3.5 3.5v8.5M2 21.5h20" />,
  detail: <path d="M8 7.5h4M8 11.5h4M8 15.5h4" />,
});

export const BranchIcon = createIcon("BranchIcon", {
  body: (
    <>
      <rect x="8" y="2.5" width="8" height="6.5" rx="2.25" />
      <rect x="2.5" y="15" width="8" height="6.5" rx="2.25" />
      <rect x="13.5" y="15" width="8" height="6.5" rx="2.25" />
    </>
  ),
  detail: <path d="M12 9v3m-5.5 3v-1a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v1" />,
});

export const LandmarkIcon = createIcon("LandmarkIcon", {
  body: (
    <path d="m3.4 6.5 7.2-3.6a3.1 3.1 0 0 1 2.8 0l7.2 3.6c1 .5.6 2-.5 2H3.9c-1.1 0-1.5-1.5-.5-2z" />
  ),
  line: <path d="M3 21.5h18" />,
  detail: <path d="M6 12v5.5m4-5.5v5.5m4-5.5v5.5m4-5.5v5.5" />,
});

export const PendopoIcon = createIcon("PendopoIcon", {
  body: (
    <>
      <path d="M9.5 3h5c.7 0 1.3.4 1.6 1l1.15 2.5H6.75L7.9 4c.3-.6.9-1 1.6-1z" />
      <path d="M5.75 6.5h12.5l3 4.25c.4.6 0 1.25-.7 1.25H3.45c-.7 0-1.1-.65-.7-1.25z" />
    </>
  ),
  line: <path d="M2 21.5h20" />,
  detail: <path d="M6.5 12v9.5m11-9.5v9.5" />,
});

export const StoreIcon = createIcon("StoreIcon", {
  body: (
    <path d="M3.25 8.1 5 3.9c.3-.85 1.1-1.4 2-1.4h10c.9 0 1.7.55 2 1.4l1.75 4.2c.85 2-.6 4.15-2.75 4.15-1.2 0-2.3-.7-2.75-1.75-.5 1.05-1.55 1.75-2.75 1.75h-1c-1.2 0-2.25-.7-2.75-1.75-.45 1.05-1.55 1.75-2.75 1.75-2.15 0-3.6-2.15-2.75-4.15z" />
  ),
  detail: (
    <path d="M4.5 13v3.5a5 5 0 0 0 5 5h5a5 5 0 0 0 5-5V13m-5 8.5v-2a2.5 2.5 0 0 0-5 0v2" />
  ),
});

export const DoorIcon = createIcon("DoorIcon", {
  body: <path d="M5.5 21.5V6.5a4 4 0 0 1 4-4h5a4 4 0 0 1 4 4v15z" />,
  line: <path d="M3 21.5h18" />,
  detail: <path d="M14.5 11.25v1.5" />,
});

export const GateIcon = createIcon("GateIcon", {
  body: (
    <>
      <rect x="2.5" y="3.5" width="4.5" height="18" rx="2" />
      <rect x="17" y="3.5" width="4.5" height="18" rx="2" />
    </>
  ),
  line: <path d="M7 9.5c3-1.75 7-1.75 10 0" />,
  detail: <path d="M10.25 8.5v13m3.5-13v13" />,
});

export const FieldIcon = createIcon("FieldIcon", {
  body: <rect x="2" y="4" width="20" height="16" rx="4.5" />,
  detail: (
    <>
      <path d="M12 4v16" />
      <circle cx="12" cy="12" r="3.25" />
    </>
  ),
});

export const GardenIcon = createIcon("GardenIcon", {
  body: (
    <>
      <path d="M12 11c0-4.5 3-7.5 9.5-8 0 5-3 8-9.5 8z" />
      <path d="M12 14.5c0-3.75-2.5-6.25-9-6.75 0 4.5 3.5 6.75 9 6.75z" />
    </>
  ),
  line: <path d="M4 21.5h16" />,
  detail: <path d="M12 21.5V11" />,
});

export const MapPinIcon = createIcon("MapPinIcon", {
  body: (
    <path d="M12 2.5a8 8 0 0 0-8 8c0 4.9 4.6 8.9 6.7 10.5.8.6 1.8.6 2.6 0C15.4 19.4 20 15.4 20 10.5a8 8 0 0 0-8-8z" />
  ),
  detail: <circle cx="12" cy="10.5" r="3" />,
});

export const MapPinOffIcon = createIcon("MapPinOffIcon", {
  body: (
    <path d="M12 2.5a8 8 0 0 0-8 8c0 4.9 4.6 8.9 6.7 10.5.8.6 1.8.6 2.6 0C15.4 19.4 20 15.4 20 10.5a8 8 0 0 0-8-8z" />
  ),
  line: <path d="m3.5 3.5 17 17" />,
});

export const LocateIcon = createIcon("LocateIcon", {
  body: <circle cx="12" cy="12" r="7" />,
  line: <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />,
  detail: <circle cx="12" cy="12" r="3" />,
});

export const MapIcon = createIcon("MapIcon", {
  body: (
    <path d="M2.5 7.6c0-1 .6-1.85 1.5-2.2l3-1.2c.8-.3 1.65-.3 2.4 0l5.2 2.1c.75.3 1.6.3 2.4 0l2.1-.85c1.05-.4 2.4.35 2.4 1.7v9.25c0 1-.6 1.85-1.5 2.2l-3 1.2c-.8.3-1.65.3-2.4 0l-5.2-2.1c-.75-.3-1.6-.3-2.4 0l-2.1.85c-1.05.4-2.4-.35-2.4-1.7z" />
  ),
  detail: <path d="M8.25 4v13.5M15.75 6.5V20" />,
});

export const CompassIcon = createIcon("CompassIcon", {
  body: <circle cx="12" cy="12" r="10" />,
  line: <path d="m7.5 7.5 7 2 2 7-7-2z" />,
  detail: <path d="M12 12h.01" />,
  softBody: true,
});

export const GlobeIcon = createIcon("GlobeIcon", {
  body: <circle cx="12" cy="12" r="10" />,
  detail: (
    <path d="M2.5 12h19M12 2c2.5 2.6 3.8 6 3.8 10s-1.3 7.4-3.8 10c-2.5-2.6-3.8-6-3.8-10S9.5 4.6 12 2z" />
  ),
});
