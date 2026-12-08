import { createIcon } from "@/components/icons/create-icon";

/* Dasbor, waktu, dan tipe isian. */

export const DashboardIcon = createIcon("DashboardIcon", {
  body: (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2.5" />
      <rect x="13" y="13" width="8" height="8" rx="2.5" />
    </>
  ),
  detail: (
    <>
      <rect x="13" y="3" width="8" height="8" rx="2.5" />
      <rect x="3" y="13" width="8" height="8" rx="2.5" />
    </>
  ),
});

export const ChartBarIcon = createIcon("ChartBarIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  detail: <path d="M7.5 17v-3.5M12 17V7m4.5 10v-6" />,
});

export const ChartLineIcon = createIcon("ChartLineIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  detail: (
    <path d="m7 15.5 3.25-3.75a1 1 0 0 1 1.45-.05l1.6 1.6a1 1 0 0 0 1.45-.05L17 9" />
  ),
});

export const ChartPieIcon = createIcon("ChartPieIcon", {
  body: <path d="M10.5 3.5a9 9 0 1 0 10 10h-10z" />,
  detail: <path d="M14.5 2.75a7.5 7.5 0 0 1 6.75 6.75H14.5z" />,
});

export const CalendarIcon = createIcon("CalendarIcon", {
  body: <rect x="3" y="4" width="18" height="17.5" rx="5" />,
  line: <path d="M8 2.5V6m8-3.5V6" />,
  detail: (
    <path d="M3.5 10h17M8 14h.01M12 14h.01M16 14h.01M8 17.5h.01M12 17.5h.01" />
  ),
});

export const CalendarRangeIcon = createIcon("CalendarRangeIcon", {
  body: <rect x="3" y="4" width="18" height="17.5" rx="5" />,
  line: <path d="M8 2.5V6m8-3.5V6" />,
  detail: <path d="M3.5 10h17M8 14h8m-8 3.5h4" />,
});

export const ClockIcon = createIcon("ClockIcon", {
  body: <circle cx="12" cy="12" r="10" />,
  detail: <path d="M12 7v5l3 2" />,
});

export const HistoryIcon = createIcon("HistoryIcon", {
  body: <path d="M3 12a9 9 0 1 0 2.8-6.5L3.5 8.5" />,
  fill: <circle cx="12" cy="12" r="9" />,
  line: <path d="M3.5 3.75V8.5h4.75" />,
  detail: <path d="M12 7.5V12l3 2" />,
});

export const SunIcon = createIcon("SunIcon", {
  body: <circle cx="12" cy="12" r="4.75" />,
  detail: (
    <path d="M12 2v2.25m0 15.5V22M2 12h2.25m15.5 0H22M4.93 4.93l1.6 1.6m10.94 10.94 1.6 1.6M4.93 19.07l1.6-1.6m10.94-10.94 1.6-1.6" />
  ),
});

export const MoonIcon = createIcon("MoonIcon", {
  body: (
    <path d="M21.9 13.4A10 10 0 1 1 10.6 2.1a8 8 0 0 0 11.3 11.3z" />
  ),
});

export const GiftIcon = createIcon("GiftIcon", {
  body: (
    <>
      <path d="M4 11.5h16V17a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 17z" />
      <rect x="2.5" y="7" width="19" height="4.5" rx="1.75" />
    </>
  ),
  line: (
    <path d="M12 7C10.5 4 8.75 2.5 7.25 2.5a2.25 2.25 0 0 0 0 4.5H12zm0 0c1.5-3 3.25-4.5 4.75-4.5a2.25 2.25 0 0 1 0 4.5H12z" />
  ),
  detail: <path d="M12 7v14.5" />,
});

export const BriefcaseIcon = createIcon("BriefcaseIcon", {
  body: <rect x="2.5" y="7" width="19" height="14.5" rx="5" />,
  line: <path d="M8 7V5.5a3 3 0 0 1 3-3h2a3 3 0 0 1 3 3V7" />,
  detail: <path d="M2.75 12.25c5.7 2.65 12.8 2.65 18.5 0M12 13.5v1.5" />,
});

export const LinkIcon = createIcon("LinkIcon", {
  line: <path d="M9.5 7H8a5 5 0 0 0 0 10h1.5m5-10H16a5 5 0 0 1 0 10h-1.5" />,
  detail: <path d="M8.5 12h7" />,
});

export const TagIcon = createIcon("TagIcon", {
  body: (
    <path d="M2.5 5A2.5 2.5 0 0 1 5 2.5h6.5c.9 0 1.75.35 2.4 1l7 7c1.3 1.3 1.3 3.45 0 4.75l-5.65 5.65c-1.3 1.3-3.45 1.3-4.75 0l-7-7c-.65-.65-1-1.5-1-2.4z" />
  ),
  detail: <circle cx="7.75" cy="7.75" r="1.5" />,
});

export const CheckboxIcon = createIcon("CheckboxIcon", {
  body: <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />,
  line: <path d="m7.5 12.5 3 3 6-7" />,
  softBody: true,
});

export const RadioIcon = createIcon("RadioIcon", {
  body: <circle cx="12" cy="12" r="10" />,
  line: <circle cx="12" cy="12" r="4" />,
  softBody: true,
});

export const ToggleIcon = createIcon("ToggleIcon", {
  body: <rect x="2" y="5.5" width="20" height="13" rx="6.5" />,
  line: <circle cx="8.5" cy="12" r="3" />,
  softBody: true,
});
