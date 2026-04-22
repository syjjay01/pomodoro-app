export type ThemeMode = "light" | "dark" | "system";
export type FontSize = "small" | "medium" | "large";
export type ColorScheme = "focus-green" | "vitality-orange" | "calm-blue";
export type Ringtone = "classic" | "bell" | "digital";

export interface Settings {
  focusMinutes: number;
  breakMinutes: number;
  autoStartNextPomodoro: boolean;
  timerEndRingtoneEnabled: boolean;
  ringtone: Ringtone;
  vibrationEnabled: boolean;
  themeMode: ThemeMode;
  colorScheme: ColorScheme;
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
  accentButtonText: string;
  timerText: string;
  borderColor: string;
  progressTrack: string;
  shadowColor: string;
}

interface SchemeTokens {
  primary: string;
  accentSoft: string;
}

export const SETTINGS_STORAGE_KEY = "pomodoro_settings";
export const APP_VERSION = "1.0.0";

export const defaultSettings: Settings = {
  focusMinutes: 25,
  breakMinutes: 5,
  autoStartNextPomodoro: false,
  timerEndRingtoneEnabled: true,
  ringtone: "classic",
  vibrationEnabled: true,
  themeMode: "system",
  colorScheme: "focus-green",
  fontSize: "medium",
};

const clampToStep = (
  value: number,
  min: number,
  max: number,
  step: number
): number => {
  const clamped = Math.min(max, Math.max(min, Math.floor(value)));
  const stepped = Math.round((clamped - min) / step) * step + min;
  return Math.min(max, Math.max(min, stepped));
};

const isThemeMode = (value: unknown): value is ThemeMode =>
  value === "light" || value === "dark" || value === "system";

const isFontSize = (value: unknown): value is FontSize =>
  value === "small" || value === "medium" || value === "large";

const isColorScheme = (value: unknown): value is ColorScheme =>
  value === "focus-green" || value === "vitality-orange" || value === "calm-blue";

const isRingtone = (value: unknown): value is Ringtone =>
  value === "classic" || value === "bell" || value === "digital";

export const getSettings = (): Settings => {
  const stored = uni.getStorageSync(SETTINGS_STORAGE_KEY) as Partial<Settings> | undefined;

  if (!stored || typeof stored !== "object") {
    return { ...defaultSettings };
  }

  return {
    focusMinutes:
      typeof stored.focusMinutes === "number"
        ? clampToStep(stored.focusMinutes, 5, 60, 5)
        : defaultSettings.focusMinutes,
    breakMinutes:
      typeof stored.breakMinutes === "number"
        ? clampToStep(stored.breakMinutes, 1, 30, 1)
        : defaultSettings.breakMinutes,
    autoStartNextPomodoro:
      typeof stored.autoStartNextPomodoro === "boolean"
        ? stored.autoStartNextPomodoro
        : defaultSettings.autoStartNextPomodoro,
    timerEndRingtoneEnabled:
      typeof stored.timerEndRingtoneEnabled === "boolean"
        ? stored.timerEndRingtoneEnabled
        : defaultSettings.timerEndRingtoneEnabled,
    ringtone: isRingtone(stored.ringtone) ? stored.ringtone : defaultSettings.ringtone,
    vibrationEnabled:
      typeof stored.vibrationEnabled === "boolean"
        ? stored.vibrationEnabled
        : defaultSettings.vibrationEnabled,
    themeMode: isThemeMode(stored.themeMode) ? stored.themeMode : defaultSettings.themeMode,
    colorScheme: isColorScheme(stored.colorScheme)
      ? stored.colorScheme
      : defaultSettings.colorScheme,
    fontSize: isFontSize(stored.fontSize) ? stored.fontSize : defaultSettings.fontSize,
  };
};

export const saveSettings = (settings: Settings): Settings => {
  const normalizedSettings: Settings = {
    focusMinutes: clampToStep(settings.focusMinutes, 5, 60, 5),
    breakMinutes: clampToStep(settings.breakMinutes, 1, 30, 1),
    autoStartNextPomodoro: Boolean(settings.autoStartNextPomodoro),
    timerEndRingtoneEnabled: Boolean(settings.timerEndRingtoneEnabled),
    ringtone: isRingtone(settings.ringtone) ? settings.ringtone : defaultSettings.ringtone,
    vibrationEnabled: Boolean(settings.vibrationEnabled),
    themeMode: isThemeMode(settings.themeMode) ? settings.themeMode : defaultSettings.themeMode,
    colorScheme: isColorScheme(settings.colorScheme)
      ? settings.colorScheme
      : defaultSettings.colorScheme,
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

const getSchemeTokens = (scheme: ColorScheme): SchemeTokens => {
  if (scheme === "focus-green") {
    return {
      primary: "#4CAF50",
      accentSoft: "rgba(76, 175, 80, 0.16)",
    };
  }

  if (scheme === "vitality-orange") {
    return {
      primary: "#FF9800",
      accentSoft: "rgba(255, 152, 0, 0.16)",
    };
  }

  return {
    primary: "#2196F3",
    accentSoft: "rgba(33, 150, 243, 0.16)",
  };
};

export const getThemePalette = (settings: Settings): ThemePalette => {
  const resolvedTheme = resolveThemeMode(settings.themeMode);
  const schemeTokens = getSchemeTokens(settings.colorScheme);

  const isDark = resolvedTheme === "dark";
  const background = isDark ? "#121212" : "#FFFFFF";
  const timerText = isDark ? "#EEEEEE" : "#333333";

  return {
    pageBackground: background,
    pageBackgroundAccent: isDark ? "#1C1C1C" : "#F5F7FA",
    panelBackground: isDark ? "rgba(24, 24, 24, 0.92)" : "rgba(255, 255, 255, 0.92)",
    cardBackground: isDark ? "rgba(32, 32, 32, 0.9)" : "rgba(255, 255, 255, 0.94)",
    primaryText: timerText,
    secondaryText: isDark ? "#BDBDBD" : "#666666",
    accentPrimary: schemeTokens.primary,
    accentSecondary: schemeTokens.accentSoft,
    accentBreak: schemeTokens.primary,
    accentButtonText: "#FFFFFF",
    timerText,
    borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(0, 0, 0, 0.08)",
    progressTrack: isDark ? "rgba(238, 238, 238, 0.16)" : "rgba(51, 51, 51, 0.14)",
    shadowColor: isDark ? "rgba(0, 0, 0, 0.42)" : "rgba(15, 23, 42, 0.08)",
  };
};

export const getFontScale = (fontSize: FontSize): number => {
  if (fontSize === "small") {
    return 0.9;
  }

  if (fontSize === "large") {
    return 1.12;
  }

  return 1;
};

export const applyTheme = (settings: Settings): ThemePalette => {
  const palette = getThemePalette(settings);

  // #ifdef H5
  const root = document.documentElement;
  const body = document.body;

  root.setAttribute("data-theme", resolveThemeMode(settings.themeMode));
  root.setAttribute("data-scheme", settings.colorScheme);

  root.style.setProperty("--font-size-multiplier", String(getFontScale(settings.fontSize)));
  root.style.setProperty("--app-bg", palette.pageBackground);
  root.style.setProperty("--app-bg-accent", palette.pageBackgroundAccent);
  root.style.setProperty("--app-panel-bg", palette.panelBackground);
  root.style.setProperty("--app-card-bg", palette.cardBackground);
  root.style.setProperty("--app-text", palette.primaryText);
  root.style.setProperty("--app-text-muted", palette.secondaryText);
  root.style.setProperty("--app-accent", palette.accentPrimary);
  root.style.setProperty("--app-accent-soft", palette.accentSecondary);
  root.style.setProperty("--app-accent-break", palette.accentBreak);
  root.style.setProperty("--app-accent-button-text", palette.accentButtonText);
  root.style.setProperty("--app-timer-text", palette.timerText);
  root.style.setProperty("--app-border", palette.borderColor);
  root.style.setProperty("--app-progress-track", palette.progressTrack);
  root.style.setProperty("--app-shadow", palette.shadowColor);

  body.style.backgroundColor = palette.pageBackground;
  body.style.color = palette.primaryText;
  // #endif

  return palette;
};
