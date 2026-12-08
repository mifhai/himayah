export const PRIMARY_SCALE = {
  50: "#F0FDF1",
  100: "#DCFBDF",
  200: "#B8F5C0",
  300: "#8AEA98",
  400: "#56D869",
  500: "#0B7914",
  600: "#0E6B16",
  700: "#125E18",
  800: "#155119",
  900: "#17431A",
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
  neutralDark: "#1F2937",
  neutralText: "#475569",
  border: "#E2E8F0",
  background: "#F8FAFC",
  card: "#FFFFFF",
} as const;

/**
 * Warna grafik per tema. `series` untuk satu ukuran, `category` bila tiap bagian
 * punya arti sendiri, dan `tone` bila warnanya menyatakan keadaan.
 */
export const CHART_COLORS = {
  light: {
    series: PRIMARY_SCALE[500],
    category: ["#0B7914", "#EFBF00", "#0369A1", "#C2410C", "#0F766E", "#78583C", "#64748B", "#65A30D"],
    tone: {
      success: "#0B7914",
      warning: "#EFBF00",
      severe: "#EA580C",
      danger: "#DC2626",
      critical: "#7F1D1D",
      done: "#78583C",
      neutral: "#94A3B8",
    },
  },
  dark: {
    series: "#57AB5A",
    category: ["#57AB5A", "#C69026", "#539BF5", "#CC6B2C", "#39C5CF", "#A58A6F", "#909DAB", "#8DB33C"],
    tone: {
      success: "#57AB5A",
      warning: "#C69026",
      severe: "#CC6B2C",
      danger: "#E5534B",
      critical: "#AD2E2C",
      done: "#A58A6F",
      neutral: "#6E7681",
    },
  },
} as const;

