import { createIcon } from "@/components/icons/create-icon";

/* Aksi pada data dan komunikasi. */

const TRAY = <path d="M3 15.5V16a5.5 5.5 0 0 0 5.5 5.5h7A5.5 5.5 0 0 0 21 16v-.5" />;
const TRAY_FILL = <path d="M3 15.5h18v.5a5.5 5.5 0 0 1-5.5 5.5h-7A5.5 5.5 0 0 1 3 16z" />;

const EYE = (
  <path d="M12 5c5.3 0 8.4 4.4 9.4 6.1.3.55.3 1.25 0 1.8C20.4 14.6 17.3 19 12 19s-8.4-4.4-9.4-6.1c-.3-.55-.3-1.25 0-1.8C3.6 9.4 6.7 5 12 5z" />
);

const CLOUD = (
  <path d="M6.5 18.5a4.5 4.5 0 0 1-.6-8.96 6.5 6.5 0 0 1 12.6 1.46 3.75 3.75 0 0 1-.25 7.5z" />
);

export const DownloadIcon = createIcon("DownloadIcon", {
  body: TRAY,
  fill: TRAY_FILL,
  line: <path d="M12 3v12.5M7.5 11l4.5 4.5 4.5-4.5" />,
  softBody: true,
});

export const UploadIcon = createIcon("UploadIcon", {
  body: TRAY,
  fill: TRAY_FILL,
  line: <path d="M12 15.5V3M7.5 7.5 12 3l4.5 4.5" />,
  softBody: true,
});

export const UploadCloudIcon = createIcon("UploadCloudIcon", {
  body: (
    <path d="M8 18.5H6.5a4.5 4.5 0 0 1-.6-8.96 6.5 6.5 0 0 1 12.6 1.46 3.75 3.75 0 0 1-.25 7.5H16" />
  ),
  fill: CLOUD,
  line: <path d="M12 21v-8.5m-3 3 3-3 3 3" />,
  softBody: true,
});

export const SearchIcon = createIcon("SearchIcon", {
  body: <circle cx="11" cy="11" r="8.5" />,
  detail: <path d="m17.5 17.5 4 4" />,
});

export const FilterIcon = createIcon("FilterIcon", {
  body: (
    <path d="M4.5 3.5h15c1 0 1.6 1.2 1 2L14.5 13v5.6c0 .5-.25.95-.65 1.2l-2 1.35c-.75.5-1.85 0-1.85-.95V13L3.5 5.5c-.6-.8 0-2 1-2z" />
  ),
  detail: <path d="M7.5 7.5h9" />,
});

export const PencilIcon = createIcon("PencilIcon", {
  body: (
    <path d="M15.2 4.3 4.6 14.9c-.4.4-.65.9-.75 1.45L3 20.4a.5.5 0 0 0 .6.6l4.05-.85c.55-.1 1.05-.35 1.45-.75L19.7 8.8c1.25-1.25 1.25-3.25 0-4.5s-3.25-1.25-4.5 0z" />
  ),
  detail: <path d="m13.5 6 4.5 4.5" />,
});

export const TrashIcon = createIcon("TrashIcon", {
  body: (
    <path d="m5.5 6 .85 11.5a4.5 4.5 0 0 0 4.45 4h2.4a4.5 4.5 0 0 0 4.45-4L18.5 6z" />
  ),
  line: (
    <path d="M3.5 6h17M8.5 6V5a2.5 2.5 0 0 1 2.5-2.5h2A2.5 2.5 0 0 1 15.5 5v1" />
  ),
  detail: <path d="M10 11v5.5m4-5.5v5.5" />,
});

export const SaveIcon = createIcon("SaveIcon", {
  body: (
    <path d="M3 8a5 5 0 0 1 5-5h7.9c.8 0 1.55.3 2.1.85l2.15 2.15c.55.55.85 1.3.85 2.1V16a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5z" />
  ),
  detail: (
    <path d="M7.5 21v-4.5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2V21M8 3.25V5.5A1.5 1.5 0 0 0 9.5 7h4A1.5 1.5 0 0 0 15 5.5V3.25" />
  ),
});

export const EyeIcon = createIcon("EyeIcon", {
  body: EYE,
  detail: <circle cx="12" cy="12" r="3" />,
});

export const EyeOffIcon = createIcon("EyeOffIcon", {
  body: EYE,
  line: <path d="m4 4 16 16" />,
  detail: <circle cx="12" cy="12" r="3" />,
});

export const ExternalLinkIcon = createIcon("ExternalLinkIcon", {
  body: (
    <path d="M11 3.5H8.5a5 5 0 0 0-5 5v7a5 5 0 0 0 5 5h7a5 5 0 0 0 5-5V13" />
  ),
  fill: <rect x="3.5" y="3.5" width="17" height="17" rx="5" />,
  line: <path d="m12.5 11.5 8-8M15 3.5h5.5V9" />,
  softBody: true,
});

export const CopyIcon = createIcon("CopyIcon", {
  body: <rect x="8.5" y="8.5" width="13" height="13" rx="4" />,
  detail: (
    <path d="M15.5 8.5V6.5a4 4 0 0 0-4-4h-5a4 4 0 0 0-4 4v5a4 4 0 0 0 4 4h2" />
  ),
});

export const SettingsIcon = createIcon("SettingsIcon", {
  body: (
    <path d="m14.25 3.3 4.16 2.4q2.25 1.3 2.25 3.9v4.8q0 2.6-2.25 3.9l-4.16 2.4q-2.25 1.3-4.5 0l-4.16-2.4q-2.25-1.3-2.25-3.9V9.6q0-2.6 2.25-3.9l4.16-2.4q2.25-1.3 4.5 0z" />
  ),
  detail: <circle cx="12" cy="12" r="3" />,
});

export const LoginIcon = createIcon("LoginIcon", {
  body: <path d="M13.5 3h2A5.5 5.5 0 0 1 21 8.5v7a5.5 5.5 0 0 1-5.5 5.5h-2" />,
  fill: <path d="M13.5 3h2A5.5 5.5 0 0 1 21 8.5v7a5.5 5.5 0 0 1-5.5 5.5h-2z" />,
  line: <path d="M3 12h11.5M10.5 8l4 4-4 4" />,
  softBody: true,
});

export const LogoutIcon = createIcon("LogoutIcon", {
  body: <path d="M10.5 3H8.5A5.5 5.5 0 0 0 3 8.5v7A5.5 5.5 0 0 0 8.5 21h2" />,
  fill: <path d="M10.5 3H8.5A5.5 5.5 0 0 0 3 8.5v7A5.5 5.5 0 0 0 8.5 21h2z" />,
  line: <path d="M21 12H9.5M17 8l4 4-4 4" />,
  softBody: true,
});

export const SendIcon = createIcon("SendIcon", {
  body: (
    <path d="M19.9 3.1 4 9.1c-1 .4-1.1 1.8-.15 2.25l5.9 2.9c.2.1.35.25.45.45l2.9 5.9c.45.95 1.85.85 2.25-.15l6-15.9c.35-.95-.6-1.8-1.45-1.45z" />
  ),
  detail: <path d="m10.25 13.75 4.5-4.5" />,
});

export const MailIcon = createIcon("MailIcon", {
  body: <rect x="2" y="4" width="20" height="16" rx="5" />,
  detail: <path d="m6.5 8.5 3.4 2.6c1.25.95 2.95.95 4.2 0l3.4-2.6" />,
});

export const CommentIcon = createIcon("CommentIcon", {
  body: (
    <path d="M7.5 3h9a5 5 0 0 1 5 5v5.5a5 5 0 0 1-5 5h-4.4c-.45 0-.9.15-1.25.45l-3.1 2.4c-.65.5-1.6.05-1.6-.8v-2.1a5 5 0 0 1-3.65-4.95V8a5 5 0 0 1 5-5z" />
  ),
  detail: <path d="M7.5 9h9m-9 4h5" />,
});

export const PhoneIcon = createIcon("PhoneIcon", {
  body: (
    <path d="M6.65 3c.55 0 1.05.3 1.3.8l1.5 3c.25.55.15 1.15-.25 1.55L7.9 9.65c-.3.3-.4.75-.2 1.15a10.8 10.8 0 0 0 5.5 5.5c.4.2.85.1 1.15-.2l1.3-1.3c.4-.4 1-.5 1.55-.25l3 1.5c.5.25.8.75.8 1.3V19c0 1.2-1 2.15-2.2 2.05C10.8 20.4 3.6 13.2 2.95 5.2 2.85 4 3.8 3 5 3z" />
  ),
  detail: <path d="M14.5 6.75c1.5.25 2.5 1.25 2.75 2.75M14.5 3c3.55.35 6.15 2.95 6.5 6.5" />,
});
