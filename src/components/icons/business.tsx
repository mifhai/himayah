import { createIcon } from "@/components/icons/create-icon";

/* Bidang unit usaha. */

export const FarmIcon = createIcon("FarmIcon", {
  body: (
    <path d="M18.67 13.69A2.25 4 40 1 1 13.53 19.81 2.25 4 40 1 1 18.67 13.69zM5.33 13.69A2.25 4-40 1 1 10.47 19.81 2.25 4-40 1 1 5.33 13.69zM17.85 7.64A2.25 3.75 34 1 1 13.65 13.86 2.25 3.75 34 1 1 17.85 7.64zM6.15 7.64A2.25 3.75-34 1 1 10.35 13.86 2.25 3.75-34 1 1 6.15 7.64zM12 2A2.25 3.25 0 1 1 12 8.5 2.25 3.25 0 1 1 12 2z" />
  ),
  line: <path d="M12 22V8.5" />,
});

export const LivestockIcon = createIcon("LivestockIcon", {
  body: (
    <path d="M3 21.5V10.2c0-.5.15-1 .45-1.45L5.5 5.9c.2-.3.45-.5.75-.7l4.7-2.45a2.25 2.25 0 0 1 2.1 0l4.7 2.45c.3.2.55.4.75.7l2.05 2.85c.3.45.45.95.45 1.45v11.3z" />
  ),
  line: <path d="M2 21.5h20" />,
  detail: (
    <path d="M7.5 21.5V14a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7.5m-9-8.25 9 8.25m0-8.25-9 8.25M10 8.25h4" />
  ),
});

export const FisheryIcon = createIcon("FisheryIcon", {
  body: (
    <path d="M2.25 12c2.5-4.5 6.5-7 10.5-7 2.4 0 4.3 1.25 5.6 3.1l1.6-2.1c.6-.8 1.8-.35 1.8.6v10.8c0 .95-1.2 1.4-1.8.6l-1.6-2.1c-1.3 1.85-3.2 3.1-5.6 3.1-4 0-8-2.5-10.5-7z" />
  ),
  detail: <path d="M8.75 7.75c1.25 2.6 1.25 5.9 0 8.5" />,
});

export const CraftIcon = createIcon("CraftIcon", {
  body: (
    <>
      <rect x="4.5" y="2.5" width="15" height="4" rx="1.75" />
      <rect x="4.5" y="17.5" width="15" height="4" rx="1.75" />
    </>
  ),
  fill: (
    <>
      <rect x="4.5" y="2.5" width="15" height="4" rx="1.75" />
      <rect x="4.5" y="17.5" width="15" height="4" rx="1.75" />
      <rect x="7" y="6.5" width="10" height="11" />
    </>
  ),
  line: <path d="M7 6.5v11m10-11v11" />,
  detail: <path d="m7 11.5 10-2.5M7 15.5l10-2.5" />,
});
