<script setup lang="ts">
import { onLaunch, onShow } from "@dcloudio/uni-app";
import { applyTheme, getSettings } from "@/utils/settings";

const applyGlobalAppearance = (): void => {
  applyTheme(getSettings());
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
  background-color: var(--app-bg, #ffffff);
  color: var(--app-text, #333333);
  transition: background-color 0.25s ease, color 0.25s ease;
}

/* #ifdef H5 */
body {
  background-color: var(--app-bg, #ffffff);
  color: var(--app-text, #333333);
  font-size: calc(14px * var(--font-size-multiplier, 1));
  transition: background-color 0.25s ease, color 0.25s ease;
}
/* #endif */
</style>
