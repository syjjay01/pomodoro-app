export type ThemeMode = "light" | "dark" | "system";
export type FontSize = "small" | "medium" | "large";

export interface Settings {
  focusMinutes: number;
  breakMinutes: number;
  themeMode: ThemeMode;
  fontSize: FontSize;
}

export interface ThemePalette {
  pageBackground: string;
  pageBackgroundAccent: string;
  panelBackground: string;
  cardBackground: string;
  primaryText: string;
  secondaryText: string;
  accentPrimary: string;
  accentSecondary: string;
  accentBreak: string;
  borderColor: string;
  progressTrack: string;
  shadowColor: string;
}

export const SETTINGS_STORAGE_KEY = "pomodoro_settings";
export const APP_VERSION = "1.0.0";

export const defaultSettings: Settings = {
  focusMinutes: 25,
  breakMinutes: 5,
  themeMode: "system",
  fontSize: "medium",
};

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.floor(value)));

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "system";

const isFontSize = (value: unknown): value is FontSize =>
  value === "small" || value === "medium" || value === "large";

export const getSettings = (): Settings => {
  const stored = uni.getStorageSync(SETTINGS_STORAGE_KEY) as Partial<Settings> | undefined;

  if (!stored || typeof stored !== "object") {
    return { ...defaultSettings };
  }

  return {
    focusMinutes:
      typeof stored.focusMinutes === "number"
        ? clamp(stored.focusMinutes, 5, 60)
        : defaultSettings.focusMinutes,
    breakMinutes:
      typeof stored.breakMinutes === "number"
        ? clamp(stored.breakMinutes, 1, 30)
        : defaultSettings.breakMinutes,
    themeMode: isThemeMode(stored.themeMode) ? stored.themeMode : defaultSettings.themeMode,
    fontSize: isFontSize(stored.fontSize) ? stored.fontSize : defaultSettings.fontSize,
  };
};

export const saveSettings = (settings: Settings): Settings => {
  const normalizedSettings: Settings = {
    focusMinutes: clamp(settings.focusMinutes, 5, 60),
    breakMinutes: clamp(settings.breakMinutes, 1, 30),
    themeMode: isThemeMode(settings.themeMode) ? settings.themeMode : defaultSettings.themeMode,
    fontSize: isFontSize(settings.fontSize) ? settings.fontSize : defaultSettings.fontSize,
  };

  uni.setStorageSync(SETTINGS_STORAGE_KEY, normalizedSettings);
  return normalizedSettings;
};

export const resolveThemeMode = (themeMode: ThemeMode): Exclude<ThemeMode, "system"> => {
  if (themeMode !== "system") {
    return themeMode;
  }

  const systemInfo = uni.getSystemInfoSync();
  return systemInfo.theme === "dark" ? "dark" : "light";
};

export const getThemePalette = (themeMode: ThemeMode): ThemePalette => {
  const resolvedTheme = resolveThemeMode(themeMode);

  if (resolvedTheme === "dark") {
    return {
      pageBackground: "#111827",
      pageBackgroundAccent: "#1f2937",
      panelBackground: "rgba(17, 24, 39, 0.82)",
      cardBackground: "rgba(31, 41, 55, 0.92)",
      primaryText: "#f8fafc",
      secondaryText: "#cbd5e1",
      accentPrimary: "#fb923c",
      accentSecondary: "#fed7aa",
      accentBreak: "#4ade80",
      borderColor: "rgba(148, 163, 184, 0.22)",
      progressTrack: "rgba(148, 163, 184, 0.24)",
      shadowColor: "rgba(15, 23, 42, 0.35)",
    };
  }

  return {
    pageBackground: "#fff7ed",
    pageBackgroundAccent: "#fdba74",
    panelBackground: "rgba(255, 255, 255, 0.84)",
    cardBackground: "rgba(255, 255, 255, 0.92)",
    primaryText: "#1f2937",
    secondaryText: "#9a3412",
    accentPrimary: "#f97316",
    accentSecondary: "#fed7aa",
    accentBreak: "#22c55e",
    borderColor: "rgba(194, 65, 12, 0.12)",
    progressTrack: "rgba(148, 163, 184, 0.18)",
    shadowColor: "rgba(194, 65, 12, 0.14)",
  };
};

export const getFontScale = (fontSize: FontSize): number => {
  if (fontSize === "small") {
    return 0.92;
  }

  if (fontSize === "large") {
    return 1.12;
  }

  return 1;
};

export const applyTheme = (settings: Settings): ThemePalette => {
  const palette = getThemePalette(settings.themeMode);

  // #ifdef H5
  const root = document.documentElement;
  const body = document.body;

  root.style.setProperty("--app-bg", palette.pageBackground);
  root.style.setProperty("--app-bg-accent", palette.pageBackgroundAccent);
  root.style.setProperty("--app-panel-bg", palette.panelBackground);
  root.style.setProperty("--app-card-bg", palette.cardBackground);
  root.style.setProperty("--app-text", palette.primaryText);
  root.style.setProperty("--app-text-muted", palette.secondaryText);
  root.style.setProperty("--app-accent", palette.accentPrimary);
  root.style.setProperty("--app-accent-soft", palette.accentSecondary);
  root.style.setProperty("--app-accent-break", palette.accentBreak);
  root.style.setProperty("--app-border", palette.borderColor);
  root.style.setProperty("--app-progress-track", palette.progressTrack);
  root.style.setProperty("--app-shadow", palette.shadowColor);

  body.style.backgroundColor = palette.pageBackground;
  body.style.color = palette.primaryText;
  // #endif

  return palette;
};
