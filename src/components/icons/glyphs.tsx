import { createIcon } from "@/components/icons/create-icon";

/* Ikon satu garis: panah, chevron, dan tanda. */

export const ArrowLeftIcon = createIcon("ArrowLeftIcon", {
  line: <path d="M20 12H4m5.5-5.5L4 12l5.5 5.5" />,
});

export const ArrowRightIcon = createIcon("ArrowRightIcon", {
  line: <path d="M4 12h16m-5.5-5.5L20 12l-5.5 5.5" />,
});

export const ArrowUpIcon = createIcon("ArrowUpIcon", {
  line: <path d="M12 20V4M6.5 9.5 12 4l5.5 5.5" />,
});

export const ArrowDownIcon = createIcon("ArrowDownIcon", {
  line: <path d="M12 4v16m-5.5-5.5L12 20l5.5-5.5" />,
});

export const ChevronLeftIcon = createIcon("ChevronLeftIcon", {
  line: <path d="M15 6s-6 4.42-6 6 6 6 6 6" />,
});

export const ChevronRightIcon = createIcon("ChevronRightIcon", {
  line: <path d="M9 6s6 4.42 6 6-6 6-6 6" />,
});

export const ChevronUpIcon = createIcon("ChevronUpIcon", {
  line: <path d="M6 15s4.42-6 6-6 6 6 6 6" />,
});

export const ChevronDownIcon = createIcon("ChevronDownIcon", {
  line: <path d="M6 9s4.42 6 6 6 6-6 6-6" />,
});

export const CheckIcon = createIcon("CheckIcon", {
  line: <path d="m5 13 4.5 4.5L19 7" />,
});

export const CloseIcon = createIcon("CloseIcon", {
  line: <path d="M18 6 6 18M6 6l12 12" />,
});

export const PlusIcon = createIcon("PlusIcon", {
  line: <path d="M12 5v14m-7-7h14" />,
});

export const MinusIcon = createIcon("MinusIcon", {
  line: <path d="M5 12h14" />,
});

export const MenuIcon = createIcon("MenuIcon", {
  line: <path d="M4 6h16M4 18h16" />,
  detail: <path d="M4 12h16" />,
});

export const LoaderIcon = createIcon("LoaderIcon", {
  line: <path d="M12 3a9 9 0 0 1 9 9" />,
  detail: <circle cx="12" cy="12" r="9" />,
});

export const UndoIcon = createIcon("UndoIcon", {
  line: <path d="M8.5 13.5 4 9l4.5-4.5" />,
  detail: <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />,
});

export const SortIcon = createIcon("SortIcon", {
  line: <path d="M8 21V3M3.5 7.5 8 3l4.5 4.5" />,
  detail: <path d="M16 3v18m-4.5-4.5L16 21l4.5-4.5" />,
});

export const ResetIcon = createIcon("ResetIcon", {
  line: <path d="M3.5 3.5V8H8" />,
  detail: <path d="M3.5 12a8.5 8.5 0 1 0 2.9-6.4L3.5 8" />,
});

export const CircleIcon = createIcon("CircleIcon", {
  line: <circle cx="12" cy="12" r="9.5" />,
});

export const TrendingUpIcon = createIcon("TrendingUpIcon", {
  line: <path d="M15 7h6v6" />,
  detail: <path d="m21 7-7.3 7.3a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 0-1.4 0L3 17" />,
});

export const TrendingDownIcon = createIcon("TrendingDownIcon", {
  line: <path d="M15 17h6v-6" />,
  detail: <path d="m21 17-7.3-7.3a1 1 0 0 0-1.4 0l-2.6 2.6a1 1 0 0 1-1.4 0L3 7" />,
});

export const HashIcon = createIcon("HashIcon", {
  line: <path d="M4 9h16M4 15h16" />,
  detail: <path d="M10 3.5 8 20.5m8-17-2 17" />,
});

export const TypeIcon = createIcon("TypeIcon", {
  line: <path d="M4 7.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.5" />,
  detail: <path d="M12 4v16m-3 0h6" />,
});

export const AlignLeftIcon = createIcon("AlignLeftIcon", {
  line: <path d="M3.5 5.5h17m-17 13h17" />,
  detail: <path d="M3.5 12h11" />,
});

export const AtSignIcon = createIcon("AtSignIcon", {
  line: <circle cx="12" cy="12" r="4" />,
  detail: (
    <path d="M16 8v5.25a2.75 2.75 0 0 0 5.5 0V12a9.5 9.5 0 1 0-3.75 7.57" />
  ),
});
