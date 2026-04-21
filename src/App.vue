<script setup lang="ts">
import { onLaunch, onShow } from "@dcloudio/uni-app";
import { loadSettings, type FontSizeMode, type ThemeMode } from "@/utils/storage";

type ResolvedTheme = "light" | "dark";

const getResolvedTheme = (theme: ThemeMode): ResolvedTheme => {
  if (theme === "light" || theme === "dark") {
    return theme;
  }

  const systemInfo = uni.getSystemInfoSync();
  return systemInfo.theme === "dark" ? "dark" : "light";
};

const getFontSizeMultiplier = (fontSize: FontSizeMode): number => {
  if (fontSize === "small") {
    return 0.9;
  }

  if (fontSize === "large") {
    return 1.1;
  }

  return 1;
};

const applyGlobalAppearance = (): void => {
  const settings = loadSettings();
  const resolvedTheme = getResolvedTheme(settings.theme);
  const fontSizeMultiplier = getFontSizeMultiplier(settings.fontSize);

  // #ifdef H5
  const rootElement = document.documentElement;

  rootElement.setAttribute("data-theme", resolvedTheme);
  rootElement.style.setProperty(
    "--font-size-multiplier",
    String(fontSizeMultiplier)
  );
  // #endif
};

onLaunch(() => {
  applyGlobalAppearance();
});

onShow(() => {
  applyGlobalAppearance();
});
</script>

<style lang="scss">
:root {
  --font-size-multiplier: 1;
}

page {
  background-color: var(--app-bg, #fff7ed);
  color: var(--app-text, #1f2937);
  transition: background-color 0.25s ease, color 0.25s ease;
}

/* #ifdef H5 */
:root[data-theme="light"] {
  --app-bg: #fff7ed;
  --app-text: #1f2937;
}

:root[data-theme="dark"] {
  --app-bg: #111827;
  --app-text: #f8fafc;
}

body {
  background-color: var(--app-bg, #fff7ed);
  color: var(--app-text, #1f2937);
  font-size: calc(14px * var(--font-size-multiplier));
  transition: background-color 0.25s ease, color 0.25s ease;
}
/* #endif */
</style>
