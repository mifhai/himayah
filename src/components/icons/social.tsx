import { createIcon } from "@/components/icons/create-icon";

export const WhatsappIcon = createIcon("WhatsappIcon", {
  body: (
    <path d="M12 2.5a9.5 9.5 0 1 1-4.75 17.73l-3.55.95c-.6.16-1.12-.38-.96-.97l.98-3.57A9.5 9.5 0 0 1 12 2.5z" />
  ),
  line: (
    <path d="M9.5 7.8c.3 0 .55.15.7.4l.85 1.5c.15.25.1.55-.1.75l-.7.7c.55 1.1 1.4 1.95 2.5 2.5l.7-.7c.2-.2.5-.25.75-.1l1.5.85c.25.15.4.4.4.7 0 .95-.85 1.9-2 1.75C10.5 16.2 8.4 14.1 7.75 9.8c-.15-1.15.8-2 1.75-2z" />
  ),
});

export const InstagramIcon = createIcon("InstagramIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  line: (
    <>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M17.25 6.75h.01" strokeWidth={2.25} />
    </>
  ),
});

export const FacebookIcon = createIcon("FacebookIcon", {
  body: <circle cx="12" cy="12" r="9.5" />,
  line: <path d="M12.5 20.75V11c0-2.25 1.1-3.5 3.25-3.5M9.5 13.5h5.75" />,
});

export const ThreadsIcon = createIcon("ThreadsIcon", {
  fill: <ellipse cx="12.15" cy="12" rx="7.75" ry="9.25" />,
  line: (
    <path d="M19.15 7.9C18.2 4.6 15.8 2.75 12.4 2.75 7.3 2.75 4.4 6.4 4.4 12s2.9 9.25 8 9.25c4.4 0 7.25-2.5 7.25-5.75 0-3.2-2.7-5.1-6.6-5.1-2.8 0-4.4 1.3-4.4 3 0 1.6 1.4 2.75 3.4 2.75 2.4 0 3.85-1.6 3.85-4.4 0-2.6-1.15-4.1-3.4-4.1-1.35 0-2.35.55-3 1.45" />
  ),
});

export const YoutubeIcon = createIcon("YoutubeIcon", {
  body: <rect x="2" y="4.5" width="20" height="15" rx="5" />,
  line: (
    <path d="M9.75 9.4v5.2c0 .4.45.65.8.45l4.3-2.6c.35-.2.35-.7 0-.9l-4.3-2.6c-.35-.2-.8.05-.8.45z" />
  ),
});

const TIKTOK_NOTE = (
  <path d="M12.35 2.5h3.25c.2 2.7 2 4.5 4.75 4.75v3.25c-1.8 0-3.4-.55-4.75-1.5v6.5a6 6 0 1 1-6-6v3.25a2.75 2.75 0 1 0 2.75 2.75z" />
);

export const TiktokIcon = createIcon("TiktokIcon", {
  fill: TIKTOK_NOTE,
  line: TIKTOK_NOTE,
});

export const TwitterXIcon = createIcon("TwitterXIcon", {
  body: <path d="M3.5 3.5h5l12 17h-5z" />,
  line: <path d="M20 3.5l-6.55 6.95M4 20.5l6.55-6.95" />,
});

export const TelegramIcon = createIcon("TelegramIcon", {
  body: <circle cx="12" cy="12" r="9.5" />,
  line: (
    <path d="M6.75 11.6 16.6 7.7c.4-.15.8.2.7.6l-1.65 7.9c-.1.45-.6.65-1 .4l-4.2-2.85-3.75-1.1c-.45-.15-.5-.85.05-1.05z" />
  ),
  detail: <path d="m10.45 13.75 3.4-3" />,
});

export const LinkedinIcon = createIcon("LinkedinIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  line: (
    <>
      <path d="M7.5 7.25h.01" strokeWidth={2.25} />
      <path d="M7.5 10.75v6M11.25 16.75v-6M11.25 13.5c0-1.6 1.2-2.75 2.75-2.75s2.5 1.15 2.5 2.75v3.25" />
    </>
  ),
});
