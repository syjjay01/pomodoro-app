<template>
  <view class="page" :style="pageStyle">
    <view class="panel" :style="panelStyle">
      <view class="title-block">
        <text class="title" :style="primaryTextStyle">偏好设置</text>
        <text class="subtitle" :style="secondaryTextStyle">
          调整番茄钟时长、主题和字体，让节奏更贴合你。
        </text>
      </view>

      <view class="section-card" :style="cardStyle">
        <text class="section-title" :style="primaryTextStyle">计时设置</text>

        <view class="field">
          <view class="field-head">
            <text class="field-label" :style="secondaryTextStyle">专注时长</text>
            <text class="field-value" :style="primaryTextStyle">{{ settings.focusMinutes }} 分钟</text>
          </view>
          <slider
            :value="settings.focusMinutes"
            :min="5"
            :max="60"
            :step="1"
            block-size="20"
            activeColor="#f97316"
            backgroundColor="rgba(148, 163, 184, 0.24)"
            @changing="handleFocusChanging"
            @change="handleFocusChange"
          />
        </view>

        <view class="field">
          <view class="field-head">
            <text class="field-label" :style="secondaryTextStyle">休息时长</text>
            <text class="field-value" :style="primaryTextStyle">{{ settings.breakMinutes }} 分钟</text>
          </view>
          <slider
            :value="settings.breakMinutes"
            :min="1"
            :max="30"
            :step="1"
            block-size="20"
            activeColor="#22c55e"
            backgroundColor="rgba(148, 163, 184, 0.24)"
            @changing="handleBreakChanging"
            @change="handleBreakChange"
          />
        </view>
      </view>

      <view class="section-card" :style="cardStyle">
        <text class="section-title" :style="primaryTextStyle">显示设置</text>

        <view class="field">
          <text class="field-label" :style="secondaryTextStyle">主题模式</text>
          <view class="chip-group">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              class="chip"
              :class="{ active: settings.themeMode === option.value }"
              @click="selectTheme(option.value)"
            >
              {{ option.label }}
            </button>
          </view>
        </view>

        <view class="field">
          <text class="field-label" :style="secondaryTextStyle">字体大小</text>
          <view class="chip-group">
            <button
              v-for="option in fontOptions"
              :key="option.value"
              class="chip"
              :class="{ active: settings.fontSize === option.value }"
              @click="selectFontSize(option.value)"
            >
              {{ option.label }}
            </button>
          </view>
        </view>
      </view>

      <view class="footer">
        <text class="version" :style="secondaryTextStyle">App 版本 {{ APP_VERSION }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { onLoad, onShow } from "@dcloudio/uni-app";
import {
  APP_VERSION,
  applyTheme,
  getSettings,
  getThemePalette,
  saveSettings,
  type FontSize,
  type Settings,
  type ThemeMode,
} from "@/utils/settings";

interface Option<T> {
  label: string;
  value: T;
}

interface SliderChangeEvent {
  detail: {
    value: number;
  };
}

const themeOptions: Option<ThemeMode>[] = [
  { label: "浅色", value: "light" },
  { label: "深色", value: "dark" },
  { label: "跟随系统", value: "system" },
];

const fontOptions: Option<FontSize>[] = [
  { label: "小", value: "small" },
  { label: "中", value: "medium" },
  { label: "大", value: "large" },
];

const settings = ref<Settings>(getSettings());
const themePalette = computed(() => getThemePalette(settings.value.themeMode));

const pageStyle = computed<Record<string, string>>(() => ({
  background: `radial-gradient(circle at top, rgba(255, 255, 255, 0.12), transparent 42%), linear-gradient(180deg, ${themePalette.value.pageBackground} 0%, ${themePalette.value.pageBackgroundAccent} 100%)`,
  color: themePalette.value.primaryText,
}));

const panelStyle = computed<Record<string, string>>(() => ({
  background: themePalette.value.panelBackground,
  boxShadow: `0 24rpx 60rpx ${themePalette.value.shadowColor}`,
}));

const cardStyle = computed<Record<string, string>>(() => ({
  background: themePalette.value.cardBackground,
  borderColor: themePalette.value.borderColor,
}));

const primaryTextStyle = computed<Record<string, string>>(() => ({
  color: themePalette.value.primaryText,
}));

const secondaryTextStyle = computed<Record<string, string>>(() => ({
  color: themePalette.value.secondaryText,
}));

const persistSettings = (): void => {
  settings.value = saveSettings(settings.value);
  applyTheme(settings.value);
};

const loadSettings = (): void => {
  settings.value = getSettings();
  applyTheme(settings.value);
};

const handleFocusChanging = (event: SliderChangeEvent): void => {
  settings.value = {
    ...settings.value,
    focusMinutes: event.detail.value,
  };
};

const handleFocusChange = (event: SliderChangeEvent): void => {
  settings.value = {
    ...settings.value,
    focusMinutes: event.detail.value,
  };
  persistSettings();
};

const handleBreakChanging = (event: SliderChangeEvent): void => {
  settings.value = {
    ...settings.value,
    breakMinutes: event.detail.value,
  };
};

const handleBreakChange = (event: SliderChangeEvent): void => {
  settings.value = {
    ...settings.value,
    breakMinutes: event.detail.value,
  };
  persistSettings();
};

const selectTheme = (themeMode: ThemeMode): void => {
  settings.value = {
    ...settings.value,
    themeMode,
  };
  persistSettings();
};

const selectFontSize = (fontSize: FontSize): void => {
  settings.value = {
    ...settings.value,
    fontSize,
  };
  persistSettings();
};

onLoad(() => {
  loadSettings();
});

onShow(() => {
  loadSettings();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  padding: 36rpx 28rpx 48rpx;
  box-sizing: border-box;
}

.panel {
  min-height: calc(100vh - 84rpx);
  padding: 42rpx 32rpx;
  border-radius: 36rpx;
  backdrop-filter: blur(14rpx);
  box-sizing: border-box;
}

.title-block {
  display: flex;
  flex-direction: column;
}

.title {
  font-size: calc(46rpx * var(--font-size-multiplier, 1));
  font-weight: 700;
}

.subtitle {
  margin-top: 16rpx;
  line-height: 1.6;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}

.section-card {
  margin-top: 28rpx;
  padding: 28rpx;
  border-radius: 28rpx;
  border-width: 2rpx;
  border-style: solid;
}

.section-title {
  display: block;
  font-size: calc(30rpx * var(--font-size-multiplier, 1));
  font-weight: 700;
}

.field {
  margin-top: 28rpx;
}

.field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20rpx;
  margin-bottom: 12rpx;
}

.field-label,
.field-value {
  line-height: 1.5;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}

.field-value {
  font-size: calc(28rpx * var(--font-size-multiplier, 1));
}

.chip-group {
  margin-top: 18rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.chip {
  min-width: 168rpx;
  height: 76rpx;
  line-height: 76rpx;
  padding: 0 24rpx;
  border-radius: 999rpx;
  border: none;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
  color: #9a3412;
  background: rgba(254, 215, 170, 0.9);
}

.chip::after {
  border: none;
}

.chip.active {
  color: #ffffff;
  background: linear-gradient(135deg, #f97316, #ea580c);
  box-shadow: 0 16rpx 30rpx rgba(249, 115, 22, 0.2);
}

.footer {
  margin-top: 36rpx;
  display: flex;
  justify-content: center;
}

.version {
  opacity: 0.88;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}
</style>
