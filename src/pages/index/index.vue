<template>
  <view class="page" :style="pageStyle">
    <view class="panel" :style="panelStyle">
      <view class="header">
        <view>
          <text class="mode-label" :style="primaryTextStyle">{{ modeText }}</text>
          <text class="mode-tip" :style="secondaryTextStyle">{{ modeTip }}</text>
        </view>
        <button class="settings-link" @click="goToSettings">设置</button>
      </view>

      <view class="progress-wrap">
        <canvas
          canvas-id="pomodoro-ring"
          id="pomodoro-ring"
          class="progress-canvas"
        />
        <view class="time-box">
          <text class="time-text" :style="primaryTextStyle">{{ formattedTime }}</text>
          <text class="time-caption" :style="secondaryTextStyle">{{ progressPercent }}%</text>
        </view>
      </view>

      <view class="button-group">
        <button class="action-button primary" @click="handleStart">开始</button>
        <button class="action-button secondary" @click="handlePause">暂停</button>
        <button class="action-button ghost" @click="handleReset">重置</button>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { onHide, onLoad, onReady, onShow, onUnload } from "@dcloudio/uni-app";
import { applyTheme, getSettings, getThemePalette, type Settings } from "@/utils/settings";

type TimerMode = "focus" | "break";

interface TimerConfig {
  focusSeconds: number;
  breakSeconds: number;
}

interface TimerStorageState {
  mode: TimerMode;
  remainingSeconds: number;
  isRunning: boolean;
  shouldResume: boolean;
}

const STORAGE_KEY = "pomodoro_timer_state";
const CANVAS_ID = "pomodoro-ring";
const RING_SIZE = 520;
const RING_LINE_WIDTH = 16;

const settings = ref<Settings>(getSettings());
const mode = ref<TimerMode>("focus");
const remainingSeconds = ref<number>(settings.value.focusMinutes * 60);
const isRunning = ref<boolean>(false);
const shouldResumeAfterShow = ref<boolean>(false);

let timerId: ReturnType<typeof setInterval> | null = null;
let canvasReady = false;

const timerConfig = computed<TimerConfig>(() => ({
  focusSeconds: settings.value.focusMinutes * 60,
  breakSeconds: settings.value.breakMinutes * 60,
}));

const totalSeconds = computed<number>(() =>
  mode.value === "focus"
    ? timerConfig.value.focusSeconds
    : timerConfig.value.breakSeconds
);

const themePalette = computed(() => getThemePalette(settings.value.themeMode));

const modeText = computed<string>(() =>
  mode.value === "focus" ? "专注中" : "休息中"
);

const modeTip = computed<string>(() =>
  mode.value === "focus"
    ? "保持节奏，进入高效专注时间"
    : "放松一下，为下一轮蓄力"
);

const formattedTime = computed<string>(() => {
  const minutes = Math.floor(remainingSeconds.value / 60);
  const seconds = remainingSeconds.value % 60;

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
});

const progress = computed<number>(() => {
  if (totalSeconds.value === 0) {
    return 0;
  }

  return (totalSeconds.value - remainingSeconds.value) / totalSeconds.value;
});

const progressPercent = computed<number>(() =>
  Math.min(100, Math.max(0, Math.round(progress.value * 100)))
);

const pageStyle = computed<Record<string, string>>(() => ({
  background: `radial-gradient(circle at top, rgba(255, 255, 255, 0.12), transparent 42%), linear-gradient(180deg, ${themePalette.value.pageBackground} 0%, ${themePalette.value.pageBackgroundAccent} 100%)`,
  color: themePalette.value.primaryText,
}));

const panelStyle = computed<Record<string, string>>(() => ({
  background: themePalette.value.panelBackground,
  boxShadow: `0 24rpx 60rpx ${themePalette.value.shadowColor}`,
}));

const primaryTextStyle = computed<Record<string, string>>(() => ({
  color: themePalette.value.primaryText,
}));

const secondaryTextStyle = computed<Record<string, string>>(() => ({
  color: themePalette.value.secondaryText,
}));

const clearTimer = (): void => {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
};

const saveState = (): void => {
  const state: TimerStorageState = {
    mode: mode.value,
    remainingSeconds: remainingSeconds.value,
    isRunning: isRunning.value,
    shouldResume: shouldResumeAfterShow.value,
  };

  uni.setStorageSync(STORAGE_KEY, state);
};

const drawProgress = (): void => {
  if (!canvasReady) {
    return;
  }

  const context = uni.createCanvasContext(CANVAS_ID);
  const center = RING_SIZE / 2;
  const radius = center - RING_LINE_WIDTH * 2;
  const startAngle = -Math.PI / 2;
  const endAngle = startAngle + Math.PI * 2 * progress.value;
  const ringColor =
    mode.value === "focus"
      ? themePalette.value.accentPrimary
      : themePalette.value.accentBreak;

  context.clearRect(0, 0, RING_SIZE, RING_SIZE);
  context.setLineCap("round");
  context.setLineWidth(RING_LINE_WIDTH);

  context.beginPath();
  context.setStrokeStyle(themePalette.value.progressTrack);
  context.arc(center, center, radius, 0, Math.PI * 2, false);
  context.stroke();

  context.beginPath();
  context.setStrokeStyle(ringColor);
  context.arc(center, center, radius, startAngle, endAngle, false);
  context.stroke();

  context.draw();
};

const syncView = (): void => {
  saveState();
  drawProgress();
};

const switchMode = (): void => {
  mode.value = mode.value === "focus" ? "break" : "focus";
  remainingSeconds.value =
    mode.value === "focus"
      ? timerConfig.value.focusSeconds
      : timerConfig.value.breakSeconds;
};

const tick = (): void => {
  if (remainingSeconds.value > 0) {
    remainingSeconds.value -= 1;
    syncView();
    return;
  }

  uni.showToast({
    title: "时间到！",
    icon: "none",
  });

  switchMode();
  syncView();
};

const startTimer = (): void => {
  if (timerId !== null) {
    return;
  }

  isRunning.value = true;
  shouldResumeAfterShow.value = true;
  saveState();

  timerId = setInterval(() => {
    tick();
  }, 1000);
};

const pauseTimer = (resumeOnShow = false): void => {
  clearTimer();
  isRunning.value = false;
  shouldResumeAfterShow.value = resumeOnShow;
  saveState();
};

const resetTimer = (): void => {
  clearTimer();
  mode.value = "focus";
  remainingSeconds.value = timerConfig.value.focusSeconds;
  isRunning.value = false;
  shouldResumeAfterShow.value = false;
  syncView();
};

const loadSettings = (resetDuration = false): void => {
  const nextSettings = getSettings();
  const hasDurationChanged =
    nextSettings.focusMinutes !== settings.value.focusMinutes ||
    nextSettings.breakMinutes !== settings.value.breakMinutes;

  settings.value = nextSettings;
  applyTheme(nextSettings);

  if (resetDuration || hasDurationChanged) {
    remainingSeconds.value =
      mode.value === "focus"
        ? timerConfig.value.focusSeconds
        : timerConfig.value.breakSeconds;
    saveState();
  }

  nextTick(() => {
    drawProgress();
  });
};

const restoreState = (): void => {
  const storedState = uni.getStorageSync(STORAGE_KEY) as TimerStorageState | undefined;

  if (!storedState || typeof storedState !== "object") {
    resetTimer();
    return;
  }

  if (storedState.mode === "focus" || storedState.mode === "break") {
    mode.value = storedState.mode;
  }

  const maxSeconds =
    mode.value === "focus"
      ? timerConfig.value.focusSeconds
      : timerConfig.value.breakSeconds;

  remainingSeconds.value =
    typeof storedState.remainingSeconds === "number"
      ? Math.min(maxSeconds, Math.max(0, Math.floor(storedState.remainingSeconds)))
      : maxSeconds;

  isRunning.value = false;
  shouldResumeAfterShow.value = Boolean(storedState.shouldResume);
};

const handleStart = (): void => {
  startTimer();
};

const handlePause = (): void => {
  pauseTimer(false);
};

const handleReset = (): void => {
  resetTimer();
};

const goToSettings = (): void => {
  uni.navigateTo({
    url: "/pages/settings/settings",
  });
};

onLoad(() => {
  loadSettings();
  restoreState();
});

onReady(() => {
  nextTick(() => {
    canvasReady = true;
    drawProgress();
  });
});

onShow(() => {
  loadSettings();
  syncView();

  if (shouldResumeAfterShow.value) {
    startTimer();
  }
});

onHide(() => {
  if (isRunning.value) {
    pauseTimer(true);
    return;
  }

  saveState();
});

onUnload(() => {
  clearTimer();
  isRunning.value = false;
  shouldResumeAfterShow.value = false;
  saveState();
});
</script>

<style scoped lang="scss">
.page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48rpx 28rpx;
  box-sizing: border-box;
}

.panel {
  width: 100%;
  max-width: 680rpx;
  padding: 48rpx 40rpx;
  border-radius: 36rpx;
  backdrop-filter: blur(14rpx);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header {
  width: 100%;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24rpx;
}

.mode-label {
  display: block;
  font-weight: 700;
  font-size: calc(48rpx * var(--font-size-multiplier, 1));
}

.mode-tip {
  display: block;
  margin-top: 16rpx;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}

.settings-link {
  min-width: 132rpx;
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 28rpx;
  border-radius: 999rpx;
  border: none;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
  color: #ffffff;
  background: linear-gradient(135deg, #fb923c, #f97316);
}

.settings-link::after {
  border: none;
}

.progress-wrap {
  position: relative;
  width: 520rpx;
  height: 520rpx;
  margin-top: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.progress-canvas {
  width: 520rpx;
  height: 520rpx;
}

.time-box {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.time-text {
  line-height: 1;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  font-size: calc(88rpx * var(--font-size-multiplier, 1));
}

.time-caption {
  margin-top: 18rpx;
  font-size: calc(26rpx * var(--font-size-multiplier, 1));
}

.button-group {
  width: 100%;
  margin-top: 52rpx;
  display: flex;
  gap: 20rpx;
}

.action-button {
  flex: 1;
  height: 88rpx;
  line-height: 88rpx;
  border: none;
  border-radius: 999rpx;
  font-size: calc(30rpx * var(--font-size-multiplier, 1));
  font-weight: 600;
}

.action-button::after {
  border: none;
}

.primary {
  color: #ffffff;
  background: linear-gradient(135deg, #f97316, #ea580c);
  box-shadow: 0 16rpx 30rpx rgba(249, 115, 22, 0.22);
}

.secondary {
  color: #7c2d12;
  background: #fed7aa;
}

.ghost {
  color: #475569;
  background: #ffffff;
}
</style>
