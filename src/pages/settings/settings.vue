<template>
  <view class="page" :style="pageStyle">
    <view class="panel" :style="panelStyle">
      <view class="title-block">
        <text class="title" :style="primaryTextStyle">设置</text>
        <text class="subtitle" :style="secondaryTextStyle">
          管理番茄钟时长、提醒方式和界面风格。
        </text>
      </view>

      <view class="section-card" :style="cardStyle">
        <text class="section-title" :style="primaryTextStyle">计时</text>

        <view class="field">
          <view class="field-head">
            <text class="field-label" :style="secondaryTextStyle">专注时长</text>
            <text class="field-value" :style="primaryTextStyle">{{ settings.focusMinutes }} 分钟</text>
          </view>
          <slider
            :value="settings.focusMinutes"
            :min="5"
            :max="60"
            :step="5"
            block-size="20"
            :activeColor="themePalette.accentPrimary"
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
            :activeColor="themePalette.accentPrimary"
            backgroundColor="rgba(148, 163, 184, 0.24)"
            @changing="handleBreakChanging"
            @change="handleBreakChange"
          />
        </view>

        <view class="switch-row">
          <view>
            <text class="field-label" :style="secondaryTextStyle">自动开始下一个番茄</text>
          </view>
          <switch
            :checked="settings.autoStartNextPomodoro"
            :color="themePalette.accentPrimary"
            @change="handleAutoStartChange"
          />
        </view>
      </view>

      <view class="section-card" :style="cardStyle">
        <text class="section-title" :style="primaryTextStyle">提醒</text>

        <view class="switch-row">
          <view>
            <text class="field-label" :style="secondaryTextStyle">计时结束铃声</text>
          </view>
          <switch
            :checked="settings.timerEndRingtoneEnabled"
            :color="themePalette.accentPrimary"
            @change="handleRingtoneSwitchChange"
          />
        </view>

        <view v-if="settings.timerEndRingtoneEnabled" class="field">
          <text class="field-label" :style="secondaryTextStyle">铃声选择</text>
          <view class="chip-group">
            <button
              v-for="option in ringtoneOptions"
              :key="option.value"
              class="chip"
              :class="{ active: settings.ringtone === option.value }"
              :style="chipStyle(settings.ringtone === option.value)"
              @click="selectRingtone(option.value)"
            >
              {{ option.label }}
            </button>
          </view>
        </view>

        <view class="switch-row">
          <view>
            <text class="field-label" :style="secondaryTextStyle">振动提醒</text>
          </view>
          <switch
            :checked="settings.vibrationEnabled"
            :color="themePalette.accentPrimary"
            @change="handleVibrationChange"
          />
        </view>
      </view>

      <view class="section-card" :style="cardStyle">
        <text class="section-title" :style="primaryTextStyle">外观</text>

        <view class="field">
          <text class="field-label" :style="secondaryTextStyle">主题模式</text>
          <view class="chip-group">
            <button
              v-for="option in themeOptions"
              :key="option.value"
              class="chip"
              :class="{ active: settings.themeMode === option.value }"
              :style="chipStyle(settings.themeMode === option.value)"
              @click="selectTheme(option.value)"
            >
              {{ option.label }}
            </button>
          </view>
        </view>

        <view class="field">
          <text class="field-label" :style="secondaryTextStyle">配色方案</text>
          <view class="chip-group">
            <button
              v-for="option in colorSchemeOptions"
              :key="option.value"
              class="chip"
              :class="{ active: settings.colorScheme === option.value }"
              :style="chipStyle(settings.colorScheme === option.value)"
              @click="selectColorScheme(option.value)"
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
              :style="chipStyle(settings.fontSize === option.value)"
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
  type ColorScheme,
  type FontSize,
  type Ringtone,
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

const colorSchemeOptions: Option<ColorScheme>[] = [
  { label: "专注绿", value: "focus-green" },
  { label: "活力橙", value: "vitality-orange" },
  { label: "静谧蓝", value: "calm-blue" },
];

const fontOptions: Option<FontSize>[] = [
  { label: "小", value: "small" },
  { label: "标准", value: "medium" },
  { label: "大", value: "large" },
];

const ringtoneOptions: Option<Ringtone>[] = [
  { label: "经典提示", value: "classic" },
  { label: "钟声", value: "bell" },
  { label: "电子音", value: "digital" },
];

const settings = ref<Settings>(getSettings());

const themePalette = computed(() => getThemePalette(settings.value));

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

const chipStyle = (isActive: boolean): Record<string, string> => {
  if (isActive) {
    return {
      background: themePalette.value.accentPrimary,
      color: themePalette.value.accentButtonText,
      borderColor: themePalette.value.accentPrimary,
    };
  }

  return {
    background: themePalette.value.accentSecondary,
    color: themePalette.value.primaryText,
    borderColor: "transparent",
  };
};

const persistSettings = (): void => {
  settings.value = saveSettings(settings.value);
  applyTheme(settings.value);
};

const loadAndApplySettings = (): void => {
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

const resolveSwitchValue = (event: Event): boolean => {
  const detail = (event as Event & { detail?: { value?: unknown } }).detail;
  return detail?.value === true;
};

const handleAutoStartChange = (event: Event): void => {
  settings.value = {
    ...settings.value,
    autoStartNextPomodoro: resolveSwitchValue(event),
  };
  persistSettings();
};

const handleRingtoneSwitchChange = (event: Event): void => {
  settings.value = {
    ...settings.value,
    timerEndRingtoneEnabled: resolveSwitchValue(event),
  };
  persistSettings();
};

const handleVibrationChange = (event: Event): void => {
  settings.value = {
    ...settings.value,
    vibrationEnabled: resolveSwitchValue(event),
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

const selectColorScheme = (colorScheme: ColorScheme): void => {
  settings.value = {
    ...settings.value,
    colorScheme,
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

const selectRingtone = (ringtone: Ringtone): void => {
  settings.value = {
    ...settings.value,
    ringtone,
  };
  persistSettings();
};

onLoad(() => {
  loadAndApplySettings();
});

onShow(() => {
  loadAndApplySettings();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  padding: 32rpx 24rpx 40rpx;
  box-sizing: border-box;
}

.panel {
  min-height: calc(100vh - 72rpx);
  padding: 36rpx 28rpx;
  border-radius: 28rpx;
  backdrop-filter: blur(14rpx);
  box-sizing: border-box;
}

.title-block {
  display: flex;
  flex-direction: column;
}

.title {
  font-size: calc(44rpx * var(--font-size-multiplier, 1));
  font-weight: 700;
}

.subtitle {
  margin-top: 14rpx;
  line-height: 1.6;
  font-size: calc(25rpx * var(--font-size-multiplier, 1));
}

.section-card {
  margin-top: 24rpx;
  padding: 24rpx;
  border-radius: 24rpx;
  border-width: 2rpx;
  border-style: solid;
}

.section-title {
  display: block;
  font-size: calc(30rpx * var(--font-size-multiplier, 1));
  font-weight: 700;
}

.field {
  margin-top: 24rpx;
}

.field-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
  margin-bottom: 10rpx;
}

.field-label,
.field-value {
  line-height: 1.5;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}

.field-value {
  font-size: calc(28rpx * var(--font-size-multiplier, 1));
}

.switch-row {
  margin-top: 24rpx;
  padding: 8rpx 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16rpx;
}

.chip-group {
  margin-top: 14rpx;
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.chip {
  min-width: 160rpx;
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 20rpx;
  border-radius: 999rpx;
  border: 2rpx solid transparent;
  font-size: calc(24rpx * var(--font-size-multiplier, 1));
}

.chip::after {
  border: none;
}

.footer {
  margin-top: 30rpx;
  display: flex;
  justify-content: center;
}

.version {
  opacity: 0.86;
  font-size: calc(24rpx * var(--font-size-multiplier, 1));
}
</style>
