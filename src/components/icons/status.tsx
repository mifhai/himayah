import { createIcon } from "@/components/icons/create-icon";

/* Status, keamanan, dan pemberitahuan. */

const DISC = <circle cx="12" cy="12" r="10" />;

export const CheckCircleIcon = createIcon("CheckCircleIcon", {
  body: DISC,
  line: <path d="m8 12.5 2.75 2.75L16 9.5" />,
  softBody: true,
});

export const XCircleIcon = createIcon("XCircleIcon", {
  body: DISC,
  line: <path d="m9 9 6 6m0-6-6 6" />,
  softBody: true,
});

export const InfoIcon = createIcon("InfoIcon", {
  body: DISC,
  line: <path d="M12 11.25v5M12 7.75h.01" />,
  softBody: true,
});

export const AlertCircleIcon = createIcon("AlertCircleIcon", {
  body: DISC,
  line: <path d="M12 7.5v5.25M12 16.25h.01" />,
  softBody: true,
});

export const HelpCircleIcon = createIcon("HelpCircleIcon", {
  body: DISC,
  line: (
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.9 2.05c-.85.6-1.4 1.1-1.4 2.2M12 17h.01" />
  ),
  softBody: true,
});

export const WarningIcon = createIcon("WarningIcon", {
  body: (
    <path d="M10.1 4.2 2.9 16.9c-.85 1.5.25 3.35 1.95 3.35h14.3c1.7 0 2.8-1.85 1.95-3.35L13.9 4.2c-.85-1.5-2.95-1.5-3.8 0z" />
  ),
  line: <path d="M12 9.5v4.25M12 16.75h.01" />,
  softBody: true,
});

export const ShieldCheckIcon = createIcon("ShieldCheckIcon", {
  body: (
    <path d="M12 2.5c.35 0 .7.07 1 .2l6.1 2.3c.9.35 1.4 1.1 1.4 2V12c0 5-3.9 8.2-7.6 9.4-.6.2-1.2.2-1.8 0C7.4 20.2 3.5 17 3.5 12V7c0-.9.5-1.65 1.4-2L11 2.7c.3-.13.65-.2 1-.2z" />
  ),
  detail: <path d="m8.5 12.25 2.5 2.5 4.75-5" />,
});

export const LockIcon = createIcon("LockIcon", {
  body: <rect x="3.5" y="9.5" width="17" height="12" rx="4.5" />,
  line: <path d="M7.5 9.5V7a4.5 4.5 0 0 1 9 0v2.5" />,
  detail: <path d="M12 14.5v2.5" />,
});

export const KeyIcon = createIcon("KeyIcon", {
  body: <circle cx="8" cy="8" r="6" />,
  line: <path d="M12.25 12.25 21.5 21.5m-5.25-5.25L18.5 14m1.25 5.75 2-2" />,
  detail: <path d="M7.75 7.75h.01" />,
});

export const StarIcon = createIcon("StarIcon", {
  body: (
    <path d="M10.9 3.6a1.2 1.2 0 0 1 2.2 0l2.1 4.6 5 .6c1 .1 1.4 1.4.7 2.1l-3.7 3.4 1 4.9c.2 1-.9 1.8-1.8 1.3L12 17.6l-4.4 2.5c-.9.5-2-.3-1.8-1.3l1-4.9-3.7-3.4c-.7-.7-.3-2 .7-2.1l5-.6z" />
  ),
});

export const HeartIcon = createIcon("HeartIcon", {
  body: (
    <path d="M12 21c-1-.75-2.25-1.6-3.5-2.6C5.6 16 2 12.9 2 8.75 2 5.4 4.6 3 7.5 3c1.85 0 3.4.85 4.5 2.4C13.1 3.85 14.65 3 16.5 3 19.4 3 22 5.4 22 8.75c0 4.15-3.6 7.25-6.5 9.65-1.25 1-2.5 1.85-3.5 2.6z" />
  ),
});

export const FlagIcon = createIcon("FlagIcon", {
  body: (
    <path d="M4 3.75c2.75-1.6 5.5-1.6 8 0s5.25 1.6 8 0v11.5c-2.75 1.6-5.5 1.6-8 0s-5.25-1.6-8 0z" />
  ),
  line: <path d="M4 2v20" />,
});

export const BellIcon = createIcon("BellIcon", {
  body: (
    <path d="M5.2 9.7a6.8 6.8 0 0 1 13.6 0c0 2.6.5 4.2 1.2 5.3.7 1 .05 2.5-1.2 2.5H5.2c-1.25 0-1.9-1.5-1.2-2.5.7-1.1 1.2-2.7 1.2-5.3z" />
  ),
  detail: <path d="M9.5 20.5a3 3 0 0 0 5 0" />,
});
