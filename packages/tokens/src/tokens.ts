/**
 * The single source of truth for Kaiwen UI design values.
 * Everything else (CSS variables, Tailwind theme, native theme) is generated from here.
 */
export const spacing = [0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64] as const

/** px at font scale 1. Web output converts to rem so browser text scaling keeps working. */
export const fontSizes = {
  "2xs": 11,
  xs: 12,
  sm: 13,
  base: 14,
  md: 15,
  lg: 16,
  xl: 18,
  "2xl": 20,
  "3xl": 24,
} as const
export const fontWeights = { regular: 400, medium: 500, semibold: 600 } as const
export const lineHeights = { tight: 1.25, ui: 1.4, content: 1.65 } as const
export const iconSizes = { indicator: 12, inline: 14, standard: 16, activity: 18, large: 20, xl: 24 } as const
export const iconStroke = 1.6
export const borderWidth = 1
export const opacity = { disabled: 0.5, dragging: 0.6 } as const

/** Corner radii in px; multiplied by the theme's radius scale. */
export const radii = { xs: 3, sm: 4, md: 5, lg: 8, xl: 10 } as const

export const durations = {
  immediate: 0,
  press: 70,
  hover: 90,
  fast: 110,
  base: 150,
  panel: 170,
  drawer: 190,
  complex: 240,
} as const
export const easings = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.45, 0, 0.2, 1)",
  linear: "linear",
} as const

export const elevation = {
  none: "none",
  floating: "0 1px 2px rgb(0 0 0 / 0.08), 0 6px 20px -4px rgb(0 0 0 / 0.18)",
  dialog: "0 2px 6px rgb(0 0 0 / 0.1), 0 20px 48px -12px rgb(0 0 0 / 0.32)",
} as const

/**
 * Semantic colors. Names shared with shadcn/ui (background, card, popover, ...) keep their
 * upstream meaning so registry components from other sources stay compatible.
 */
export const lightColors = {
  background: "#ffffff",
  foreground: "#1a1a1a",
  surface: "#fafafa",
  "surface-elevated": "#ffffff",
  "surface-recessed": "#f7f7f7",
  "surface-hover": "#f3f3f3",
  "surface-pressed": "#e8e8e8",
  "surface-selected": "#ebebeb",
  toolbar: "#fafafa",
  panel: "#fafafa",
  overlay: "#00000059",
  card: "#ffffff",
  "card-foreground": "#1a1a1a",
  popover: "#ffffff",
  "popover-foreground": "#1a1a1a",
  primary: "#1f1f1f",
  "primary-foreground": "#fafafa",
  secondary: "#f3f3f3",
  "secondary-foreground": "#1a1a1a",
  muted: "#f4f4f4",
  "muted-foreground": "#646464",
  "subtle-foreground": "#676767",
  accent: "#f3f3f3",
  "accent-foreground": "#1a1a1a",
  brand: "#3465c4",
  "brand-foreground": "#ffffff",
  destructive: "#c22f3b",
  "destructive-foreground": "#ffffff",
  success: "#23713f",
  warning: "#8a5a00",
  info: "#2c64a8",
  border: "#e6e6e6",
  separator: "#ebebeb",
  input: "#dcdcdc",
  ring: "#8a8a8a",
  sidebar: "#fafafa",
  "sidebar-foreground": "#434343",
  "sidebar-primary": "#1f1f1f",
  "sidebar-primary-foreground": "#fafafa",
  "sidebar-accent": "#ededed",
  "sidebar-accent-foreground": "#1a1a1a",
  "sidebar-border": "#e6e6e6",
  "sidebar-ring": "#8a8a8a",
  "chart-1": "#3f72c9",
  "chart-2": "#2f8a6b",
  "chart-3": "#b7791f",
  "chart-4": "#8b5fbf",
  "chart-5": "#c2515b",
  "audio-wave": "#7a7a7a",
  "audio-wave-active": "#1a1a1a",
  "audio-recording": "#c22f3b",
  "editor-background": "#ffffff",
  "editor-gutter": "#757575",
  "editor-selection": "#cfdcf5",
  "editor-line": "#f7f7f7",
} as const

export type ColorToken = keyof typeof lightColors
export type ColorSet = Record<ColorToken, string>

export const darkColors: ColorSet = {
  background: "#161616",
  foreground: "#ededed",
  surface: "#1c1c1c",
  "surface-elevated": "#222222",
  "surface-recessed": "#111111",
  "surface-hover": "#262626",
  "surface-pressed": "#323232",
  "surface-selected": "#2d2d2d",
  toolbar: "#1b1b1b",
  panel: "#1b1b1b",
  overlay: "#0000008c",
  card: "#1c1c1c",
  "card-foreground": "#ededed",
  popover: "#212121",
  "popover-foreground": "#ededed",
  primary: "#ebebeb",
  "primary-foreground": "#1a1a1a",
  secondary: "#282828",
  "secondary-foreground": "#ededed",
  muted: "#242424",
  "muted-foreground": "#a6a6a6",
  "subtle-foreground": "#9f9f9f",
  accent: "#2a2a2a",
  "accent-foreground": "#f2f2f2",
  brand: "#7ea6ee",
  "brand-foreground": "#131722",
  destructive: "#ee7a82",
  "destructive-foreground": "#161616",
  success: "#6cc08b",
  warning: "#dfae55",
  info: "#82b1ea",
  border: "#2c2c2c",
  separator: "#272727",
  input: "#3d3d3d",
  ring: "#808080",
  sidebar: "#1b1b1b",
  "sidebar-foreground": "#b8b8b8",
  "sidebar-primary": "#ebebeb",
  "sidebar-primary-foreground": "#1a1a1a",
  "sidebar-accent": "#2b2b2b",
  "sidebar-accent-foreground": "#f2f2f2",
  "sidebar-border": "#2c2c2c",
  "sidebar-ring": "#808080",
  "chart-1": "#7ea6ee",
  "chart-2": "#62bb9a",
  "chart-3": "#dfae55",
  "chart-4": "#b795e4",
  "chart-5": "#ea8a92",
  "audio-wave": "#7d7d7d",
  "audio-wave-active": "#ededed",
  "audio-recording": "#ee7a82",
  "editor-background": "#161616",
  "editor-gutter": "#8a8a8a",
  "editor-selection": "#34435f",
  "editor-line": "#1c1c1c",
}

/** Overrides applied on top of a palette when high contrast is requested. */
export const highContrast: Record<"light" | "dark", Partial<ColorSet>> = {
  light: {
    foreground: "#000000",
    "muted-foreground": "#3a3a3a",
    "subtle-foreground": "#444444",
    border: "#757575",
    separator: "#8a8a8a",
    input: "#5c5c5c",
    "sidebar-border": "#757575",
    "sidebar-foreground": "#111111",
  },
  dark: {
    background: "#0c0c0c",
    foreground: "#ffffff",
    "muted-foreground": "#d2d2d2",
    "subtle-foreground": "#c4c4c4",
    border: "#8a8a8a",
    separator: "#7a7a7a",
    input: "#a2a2a2",
    "sidebar-border": "#8a8a8a",
    "sidebar-foreground": "#f0f0f0",
  },
}

/** Component dimensions per density, in px. */
export const densities = {
  compact: {
    "control-xs": 22,
    "control-sm": 26,
    control: 28,
    "control-lg": 32,
    "control-px": 10,
    "sidebar-row": 26,
    "menu-row": 26,
    toolbar: 34,
    titlebar: 34,
    tab: 34,
    statusbar: 22,
    "table-row": 30,
    "panel-gap": 8,
    "form-gap": 12,
    "card-p": 12,
    icon: 16,
  },
  comfortable: {
    "control-xs": 24,
    "control-sm": 28,
    control: 32,
    "control-lg": 36,
    "control-px": 12,
    "sidebar-row": 28,
    "menu-row": 30,
    toolbar: 36,
    titlebar: 36,
    tab: 36,
    statusbar: 24,
    "table-row": 36,
    "panel-gap": 12,
    "form-gap": 16,
    "card-p": 16,
    icon: 16,
  },
  touch: {
    "control-xs": 32,
    "control-sm": 36,
    control: 44,
    "control-lg": 48,
    "control-px": 16,
    "sidebar-row": 44,
    "menu-row": 44,
    toolbar: 48,
    titlebar: 48,
    tab: 44,
    statusbar: 28,
    "table-row": 48,
    "panel-gap": 16,
    "form-gap": 20,
    "card-p": 16,
    icon: 20,
  },
} as const

export type Density = keyof typeof densities
export type SizeToken = keyof (typeof densities)["compact"]
export type FontSizeToken = keyof typeof fontSizes
export type RadiusToken = keyof typeof radii
export type DurationToken = keyof typeof durations
export type MotionPreference = "full" | "reduced" | "none"

export const fontStacks = {
  sans: '"Inter Variable", "Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", sans-serif',
  mono: 'ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
} as const
