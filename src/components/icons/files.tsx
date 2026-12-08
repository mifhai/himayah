import { createIcon } from "@/components/icons/create-icon";

/* Dokumen, berkas, dan media. */

const PAGE = (
  <path d="M13.6 2.5H8.5A4.5 4.5 0 0 0 4 7v10a4.5 4.5 0 0 0 4.5 4.5h7A4.5 4.5 0 0 0 20 17V8.9c0-.8-.3-1.5-.85-2.05l-3.5-3.5a2.9 2.9 0 0 0-2.05-.85z" />
);

const FOLD = <path d="M13.5 2.75V5.5a3 3 0 0 0 3 3h3.25" />;

export const FileTextIcon = createIcon("FileTextIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="M8 13h8m-8 4h5" />,
});

export const FileCheckIcon = createIcon("FileCheckIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="m8.75 15 2.25 2.25 4.25-4.5" />,
});

export const FileWarningIcon = createIcon("FileWarningIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="M12 11.75v3M12 17.5h.01" />,
});

export const FileXIcon = createIcon("FileXIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="m9.75 12.75 4.5 4.5m0-4.5-4.5 4.5" />,
});

export const FileUpIcon = createIcon("FileUpIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="M12 17.75V12m-2.25 2.25L12 12l2.25 2.25" />,
});

export const FileSpreadsheetIcon = createIcon("FileSpreadsheetIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="M8 12h8v5.5H8zm0 2.75h8M12 12v5.5" />,
});

export const FileChartIcon = createIcon("FileChartIcon", {
  body: PAGE,
  line: FOLD,
  detail: <path d="M8.5 17.5v-2.25m3.5 2.25v-5m3.5 5V14" />,
});

export const ClipboardIcon = createIcon("ClipboardIcon", {
  body: (
    <path d="M8 4h-.5a4 4 0 0 0-4 4v9.5a4 4 0 0 0 4 4h9a4 4 0 0 0 4-4V8a4 4 0 0 0-4-4H16" />
  ),
  fill: <rect x="3.5" y="4" width="17" height="17.5" rx="4" />,
  line: <rect x="8" y="2.5" width="8" height="3.5" rx="1.5" />,
  detail: <path d="M8 11.5h8m-8 4h5" />,
});

export const ChecklistIcon = createIcon("ChecklistIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  detail: (
    <path d="m6.75 8 1.25 1.25L10.5 6.75M6.75 15.25l1.25 1.25 2.5-2.5M13.5 8.25h3.75m-3.75 7h3.75" />
  ),
});

export const StampIcon = createIcon("StampIcon", {
  body: (
    <path d="M9.75 2.5h4.5c.95 0 1.6.9 1.35 1.8l-1.1 4.2c-.3 1.2.05 2.45.9 3.35l.6.65h2a2.5 2.5 0 0 1 2.5 2.5v2c0 .55-.45 1-1 1h-15c-.55 0-1-.45-1-1v-2A2.5 2.5 0 0 1 6 12.5h2l.6-.65c.85-.9 1.2-2.15.9-3.35L8.4 4.3c-.25-.9.4-1.8 1.35-1.8z" />
  ),
  line: <path d="M3.5 21.5h17" />,
  detail: <path d="M9 15.25h6" />,
});

export const CertificateIcon = createIcon("CertificateIcon", {
  body: (
    <path d="M12 17.5H6.5a4 4 0 0 1-4-4v-6a4 4 0 0 1 4-4h11a4 4 0 0 1 4 4v2" />
  ),
  fill: <rect x="2.5" y="3.5" width="19" height="14" rx="4" />,
  line: (
    <>
      <circle cx="17" cy="14" r="3.25" />
      <path d="M15 16.75V21l2-1.25L19 21v-4.25" />
    </>
  ),
  detail: <path d="M7 8.5h9m-9 4h3.5" />,
});

export const FolderIcon = createIcon("FolderIcon", {
  body: (
    <path d="M2.5 7.5a4 4 0 0 1 4-4h1.6c.9 0 1.7.4 2.3 1l.6.6c.6.6 1.4 1 2.3 1h4.2a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4h-11a4 4 0 0 1-4-4z" />
  ),
  detail: <path d="M7 11.5h10" />,
});

export const BookOpenIcon = createIcon("BookOpenIcon", {
  body: (
    <path d="M12 5.75C10.6 4.35 8 3.4 3.9 3.5A1.5 1.5 0 0 0 2.5 5v12.5c0 .8.65 1.45 1.45 1.5 3.6.1 6.3 1 8.05 2.5 1.75-1.5 4.45-2.4 8.05-2.5.8-.05 1.45-.7 1.45-1.5V5a1.5 1.5 0 0 0-1.4-1.5C16 3.4 13.4 4.35 12 5.75z" />
  ),
  detail: <path d="M12 5.75V21.5" />,
});

export const BookmarkIcon = createIcon("BookmarkIcon", {
  body: (
    <path d="M4 6.75A4.25 4.25 0 0 1 8.25 2.5h7.5A4.25 4.25 0 0 1 20 6.75V19.6c0 1.25-1.45 1.95-2.45 1.2l-4.35-3.25a2 2 0 0 0-2.4 0L6.45 20.8c-1 .75-2.45.05-2.45-1.2z" />
  ),
  detail: <path d="M9 7.5h6" />,
});

export const InboxIcon = createIcon("InboxIcon", {
  body: <rect x="2.5" y="3.5" width="19" height="17" rx="5" />,
  detail: (
    <path d="M2.5 13.5h4.6c.6 0 1.1.35 1.35.9l.5 1.2c.25.55.8.9 1.35.9h3.4c.55 0 1.1-.35 1.35-.9l.5-1.2c.25-.55.75-.9 1.35-.9h4.6" />
  ),
});

export const ImageIcon = createIcon("ImageIcon", {
  body: <rect x="2.5" y="3.5" width="19" height="17" rx="5" />,
  detail: (
    <>
      <circle cx="8.5" cy="9" r="1.75" />
      <path d="m2.75 16.75 4.15-3.65a2 2 0 0 1 2.6 0l3 2.75a2 2 0 0 0 2.6.1l.7-.55a2 2 0 0 1 2.5.05l2.9 2.5" />
    </>
  ),
});

export const ImagePlusIcon = createIcon("ImagePlusIcon", {
  body: <path d="M21.5 12.5v3a5 5 0 0 1-5 5h-9a5 5 0 0 1-5-5v-7a5 5 0 0 1 5-5h4" />,
  fill: <rect x="2.5" y="3.5" width="19" height="17" rx="5" />,
  line: <path d="M19 2.5v6m-3-3h6" />,
  detail: (
    <>
      <circle cx="8.5" cy="9" r="1.75" />
      <path d="m2.75 16.75 4.15-3.65a2 2 0 0 1 2.6 0l3 2.75a2 2 0 0 0 2.6.1l.7-.55a2 2 0 0 1 2.5.05l2.9 2.5" />
    </>
  ),
});

export const CameraIcon = createIcon("CameraIcon", {
  body: (
    <path d="M2 9.5a4 4 0 0 1 4-4h1.2c.6 0 1.15-.3 1.5-.8l.6-.9c.35-.5.9-.8 1.5-.8h2.4c.6 0 1.15.3 1.5.8l.6.9c.35.5.9.8 1.5.8H18a4 4 0 0 1 4 4V16a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5z" />
  ),
  detail: <circle cx="12" cy="13" r="4" />,
});

export const MicIcon = createIcon("MicIcon", {
  body: <rect x="7.5" y="2" width="9" height="13.5" rx="4.5" />,
  line: <path d="M4 11.5a8 8 0 0 0 16 0" />,
  detail: <path d="M12 19.5V22" />,
});

export const PrinterIcon = createIcon("PrinterIcon", {
  body: (
    <path d="M7 18H6a3.5 3.5 0 0 1-3.5-3.5V11A3.5 3.5 0 0 1 6 7.5h12a3.5 3.5 0 0 1 3.5 3.5v3.5A3.5 3.5 0 0 1 18 18h-1" />
  ),
  fill: <rect x="2.5" y="7.5" width="19" height="10.5" rx="3.5" />,
  detail: (
    <path d="M7 7.5V5a2.5 2.5 0 0 1 2.5-2.5h5A2.5 2.5 0 0 1 17 5v2.5M7 15h10v4a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 19zm10.5-4h.01" />
  ),
});
