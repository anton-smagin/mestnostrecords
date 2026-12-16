<template>
  <transition name="player-slide">
    <div v-if="current" class="player-bar" :class="{ relief: relief }" role="region" aria-label="Плеер">
      <div
        class="player-progress"
        role="slider"
        aria-label="Позиция"
        :aria-valuenow="Math.round(state.currentTime)"
        :aria-valuemax="Math.round(state.duration)"
        @pointerdown="startSeek"
      >
        <div class="player-progress-fill" :style="{ width: `${progress}%` }" />
      </div>
      <div class="player-inner">
        <NuxtLink v-if="pageLink && !pageLink.external" :to="pageLink.to" class="player-cover">
          <img v-if="current.cover" :src="current.cover" :alt="current.album" />
        </NuxtLink>
        <a v-else-if="pageLink" :href="pageLink.to" class="player-cover">
          <img v-if="current.cover" :src="current.cover" :alt="current.album" />
        </a>
        <span v-else class="player-cover">
          <img v-if="current.cover" :src="current.cover" :alt="current.album" />
        </span>

        <div class="player-meta">
          <div class="player-title">{{ current.title }}</div>
          <div class="player-sub">
            <span v-if="state.error" class="player-error">{{ state.error }}</span>
            <template v-else>{{ current.artist }} — {{ current.album }}</template>
          </div>
        </div>

        <div class="player-volume">
          <button
            type="button"
            class="player-btn"
            :aria-label="state.volume ? 'Выключить звук' : 'Включить звук'"
            @click="toggleMute"
          >
            <PlayerIcon :name="state.volume ? 'volume' : 'mute'" :size="18" />
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            aria-label="Громкость"
            :value="state.volume"
            :style="{ '--vol': `${state.volume * 100}%` }"
            @input="setVolume(parseFloat($event.target.value))"
          />
        </div>

        <div class="player-time">{{ formatTime(state.currentTime) }} / {{ formatTime(state.duration) }}</div>

        <div class="player-controls">
          <button type="button" class="player-btn hide-sm" aria-label="Предыдущий трек" @click="prev">
            <PlayerIcon name="prev" :size="18" />
          </button>
          <button
            type="button"
            class="player-btn player-main"
            :aria-label="state.playing ? 'Пауза' : 'Играть'"
            @click="toggle"
          >
            <PlayerIcon :name="state.loading ? 'loading' : state.playing ? 'pause' : 'play'" :size="22" />
          </button>
          <button
            type="button"
            class="player-btn"
            aria-label="Следующий трек"
            :disabled="state.index >= state.queue.length - 1"
            @click="next"
          >
            <PlayerIcon name="next" :size="18" />
          </button>
          <button type="button" class="player-btn player-close" aria-label="Закрыть плеер" @click="stop">
            <PlayerIcon name="close" :size="16" />
          </button>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { formatTime, pageSlugOf, isReliefDir } from '~/player/catalog'

const { state, current, toggle, next, prev, seek, stop, setVolume } = usePlayer()

// Mute remembers the level to come back to
let volumeBeforeMute = 1
function toggleMute() {
  if (state.volume) {
    volumeBeforeMute = state.volume
    setVolume(0)
  } else setVolume(volumeBeforeMute || 1)
}
const { reliefSite, reliefPath, isReliefRoute } = useRelief()
const route = useRoute()
const relief = computed(() => isReliefRoute(route.path))

const progress = computed(() => (state.duration ? (state.currentTime / state.duration) * 100 : 0))

// Release page of the playing track (on the other site it is an external link);
// mixes live on the listen page
const pageLink = computed(() => {
  if (state.source === 'mixes') return reliefSite ? null : { to: '/listen', external: false }
  const dir = current.value?.releaseId
  const slug = dir && pageSlugOf(dir)
  if (!slug) return null
  if (isReliefDir(dir)) return { to: reliefPath(`/releases/${slug}`), external: false }
  if (reliefSite) return { to: `https://mestnostrecords.com/releases/${slug}`, external: true }
  return { to: `/releases/${slug}`, external: false }
})

// Click or drag along the progress line
function startSeek(e) {
  const bar = e.currentTarget
  const seekTo = ev => {
    const rect = bar.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width))
    seek(x * state.duration)
  }
  seekTo(e)
  const up = () => {
    window.removeEventListener('pointermove', seekTo)
    window.removeEventListener('pointerup', up)
  }
  window.addEventListener('pointermove', seekTo)
  window.addEventListener('pointerup', up)
}

// Keep page content clear of the bar
watch(
  () => Boolean(current.value),
  on => document.documentElement.classList.toggle('has-player', on),
  { immediate: true },
)
</script>

<style scoped>
.player-bar {
  --player-bg: rgba(12, 12, 12, 0.96);
  --player-fg: #f5fafa;
  --player-accent: #91a79d;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background: var(--player-bg);
  color: var(--player-fg);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-family: NotoSans, sans-serif;
  letter-spacing: 0.08em;
  text-align: left;
  padding-bottom: env(safe-area-inset-bottom);
  backdrop-filter: blur(6px);
}

.player-bar.relief {
  --player-bg: rgba(238, 237, 232, 0.97);
  --player-fg: #111;
  --player-accent: #111;
  border-top-color: rgba(0, 0, 0, 0.15);
}

.player-progress {
  position: absolute;
  left: 0;
  right: 0;
  top: -6px;
  height: 12px;
  cursor: pointer;
  touch-action: none;
}

.player-progress::before,
.player-progress-fill {
  content: '';
  position: absolute;
  left: 0;
  top: 5px;
  height: 2px;
}

.player-progress::before {
  right: 0;
  background: rgba(127, 127, 127, 0.3);
}

.player-progress-fill {
  background: var(--player-accent);
}

.player-progress:hover::before,
.player-progress:hover .player-progress-fill {
  top: 4px;
  height: 4px;
}

.player-inner {
  display: flex;
  align-items: center;
  gap: 14px;
  height: 64px;
  padding: 0 16px;
}

.player-cover {
  flex: 0 0 44px;
  width: 44px;
  height: 44px;
  background: rgba(127, 127, 127, 0.25);
}

.player-cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.player-meta {
  flex: 1;
  min-width: 0;
}

.player-title,
.player-sub {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.player-title {
  font-size: 0.95em;
}

.player-sub {
  font-size: 0.8em;
  opacity: 0.65;
}

.player-error {
  color: #e57373;
}

.player-time {
  font-size: 0.8em;
  opacity: 0.65;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.player-volume {
  display: flex;
  align-items: center;
}

.player-volume input {
  width: 90px;
  height: 2px;
  appearance: none;
  -webkit-appearance: none;
  background: linear-gradient(to right, var(--player-fg) var(--vol), rgba(127, 127, 127, 0.4) var(--vol));
  cursor: pointer;
}

.player-volume input::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--player-fg);
}

.player-volume input::-moz-range-thumb {
  width: 10px;
  height: 10px;
  border: 0;
  border-radius: 50%;
  background: var(--player-fg);
}

.player-controls {
  display: flex;
  align-items: center;
  gap: 4px;
}

.player-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  color: inherit;
  cursor: pointer;
}

.player-btn:hover:not(:disabled) {
  background: rgba(127, 127, 127, 0.2);
}

.player-btn:disabled {
  opacity: 0.3;
  cursor: default;
}

.player-main {
  width: 44px;
  height: 44px;
  border: 1px solid currentColor;
}

.player-close {
  opacity: 0.6;
  margin-left: 4px;
}

@media (max-width: 768px) {
  .player-time,
  .hide-sm {
    display: none;
  }

  .player-inner {
    gap: 10px;
    padding: 0 10px;
  }

  .player-volume input {
    width: 60px;
  }
}

/* Volume is hidden on touch screens only (iOS ignores audio.volume and
   phones have hardware buttons), not in a narrow desktop window */
@media (hover: none), (pointer: coarse) {
  .player-volume {
    display: none;
  }
}

.player-slide-enter-active,
.player-slide-leave-active {
  transition: transform 0.25s ease;
}

.player-slide-enter-from,
.player-slide-leave-to {
  transform: translateY(100%);
}
</style>

<style>
html.has-player body {
  padding-bottom: 72px;
}
</style>
