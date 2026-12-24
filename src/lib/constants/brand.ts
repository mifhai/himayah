export const PRIMARY_SCALE = {
  50: "#E9F5ED",
  100: "#D5EDDF",
  200: "#B3DFC6",
  300: "#84C9A3",
  400: "#45A878",
  500: "#0B7A49",
  600: "#0A6B40",
  700: "#095C38",
  800: "#0A4C30",
  900: "#0B3B2B",
} as const;

export const SECONDARY_SCALE = {
  50: "#FFFAEB",
  100: "#FFF3CC",
  200: "#FFE799",
  300: "#FFD75C",
  400: "#F7CB29",
  500: "#EFBF00",
  600: "#CCA300",
  700: "#A98700",
  800: "#866900",
  900: "#634D02",
} as const;

export const BRAND = {
  green: PRIMARY_SCALE[500],
  gold: SECONDARY_SCALE[500],
  success: PRIMARY_SCALE[600],
  warning: SECONDARY_SCALE[400],
  danger: "#DC2626",
  info: "#2563EB",
  neutralDark: "#0B3B2B",
  neutralText: "#496558",
  border: "#D3DFD7",
  background: "#EEF3EE",
  card: "#FFFFFF",
} as const;

/**
 * Warna grafik per tema. `series` untuk satu ukuran, `category` bila tiap bagian
 * punya arti sendiri, dan `tone` bila warnanya menyatakan keadaan.
 */
export const CHART_COLORS = {
  light: {
    series: PRIMARY_SCALE[500],
    category: ["#0B7A49", "#EFBF00", "#0369A1", "#C2410C", "#0F766E", "#78583C", "#64748B", "#65A30D"],
    tone: {
      success: "#0B7A49",
      warning: "#EFBF00",
      severe: "#EA580C",
      danger: "#DC2626",
      critical: "#7F1D1D",
      done: "#78583C",
      neutral: "#94A3B8",
    },
  },
  dark: {
    series: "#5CC98F",
    category: ["#5CC98F", "#C69026", "#539BF5", "#CC6B2C", "#39C5CF", "#A58A6F", "#909DAB", "#8DB33C"],
    tone: {
      success: "#5CC98F",
      warning: "#C69026",
      severe: "#CC6B2C",
      danger: "#E5534B",
      critical: "#AD2E2C",
      done: "#A58A6F",
      neutral: "#6E7681",
    },
  },
} as const;

