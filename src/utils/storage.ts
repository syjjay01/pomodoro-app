export type ThemeMode = "light" | "dark" | "system";
export type FontSizeMode = "small" | "medium" | "large";

export interface Settings {
  focusTime: number;
  breakTime: number;
  theme: ThemeMode;
  fontSize: FontSizeMode;
}

const SETTINGS_STORAGE_KEY = "pomodoro_settings";

export const getDefaultSettings = (): Settings => ({
  focusTime: 25,
  breakTime: 5,
  theme: "system",
  fontSize: "medium",
});

export const loadSettings = (): Settings => {
  const defaultSettings = getDefaultSettings();
  const storedSettings = uni.getStorageSync(SETTINGS_STORAGE_KEY) as
    | Partial<Settings>
    | undefined;

  if (!storedSettings || typeof storedSettings !== "object") {
    return defaultSettings;
  }

  return {
    focusTime:
      typeof storedSettings.focusTime === "number"
        ? storedSettings.focusTime
        : defaultSettings.focusTime,
    breakTime:
      typeof storedSettings.breakTime === "number"
        ? storedSettings.breakTime
        : defaultSettings.breakTime,
    theme:
      storedSettings.theme === "light" ||
      storedSettings.theme === "dark" ||
      storedSettings.theme === "system"
        ? storedSettings.theme
        : defaultSettings.theme,
    fontSize:
      storedSettings.fontSize === "small" ||
      storedSettings.fontSize === "medium" ||
      storedSettings.fontSize === "large"
        ? storedSettings.fontSize
        : defaultSettings.fontSize,
  };
};

export const saveSettings = (settings: Settings): void => {
  uni.setStorageSync(SETTINGS_STORAGE_KEY, settings);
};
