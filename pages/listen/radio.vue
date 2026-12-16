<template>
  <div class="radio">
    <button
      type="button"
      class="radio-btn"
      :class="{ active: track, paused: track && !state.playing }"
      :aria-label="track && state.playing ? 'Пауза' : 'Включить радио'"
      @click="start"
    >
      <img v-if="track?.cover" :src="track.cover" alt="" />
      <span class="radio-icon"><PlayerIcon :name="icon" :size="56" /></span>
    </button>
    <div v-if="track" class="radio-track">
      <div>{{ track.title }}</div>
      <div class="radio-artist">{{ track.artist }}</div>
    </div>
  </div>
</template>

<script setup>
// Shuffle radio: every track of every release in random order
const { state, current, isRadioActive, playRadio, preload } = usePlayer()

// The saved queue is restored only in the browser, so wait for mount to
// render the same markup as the static page first
const mounted = ref(false)
const pending = ref(false)
const track = computed(() => (mounted.value && isRadioActive.value ? current.value : null))
const icon = computed(() => {
  if (pending.value || (track.value && state.loading)) return 'loading'
  if (!track.value) return 'shuffle'
  return state.playing ? 'pause' : 'play'
})

async function start() {
  pending.value = true
  try {
    await playRadio()
  } catch (e) {
    // Bucket unreachable: back to the shuffle icon, can be pressed again
  } finally {
    pending.value = false
  }
}

// Fetch the catalog ahead of the tap: iOS only allows play() right after it
onMounted(() => {
  mounted.value = true
  preload().catch(() => {})
})

useSeoMeta({
  title: 'Радио — Mestnost Records',
  ogTitle: 'Радио — Mestnost Records',
  description: 'Все релизы лейбла «Местность» вперемешку',
  ogDescription: 'Все релизы лейбла «Местность» вперемешку',
})
</script>

<style scoped>
.radio-btn {
  position: relative;
  width: min(360px, 80vw);
  aspect-ratio: 1;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: none;
  color: inherit;
  transition: border-color 0.3s ease, background-color 0.3s ease;
}

.radio-btn:not(.active):hover {
  border-color: #91a79d;
  background-color: rgba(145, 167, 157, 0.2);
}

.radio-btn.active {
  border-color: transparent;
}

.radio-btn img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.radio-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* Over the cover the icon shows on hover or while paused */
.active .radio-icon {
  background: rgba(0, 0, 0, 0.45);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.paused .radio-icon,
.active:focus-visible .radio-icon {
  opacity: 1;
}

@media (hover: hover) {
  .active:hover .radio-icon {
    opacity: 1;
  }
}

.radio-track {
  margin-top: 1.5rem;
  font-family: NotoSans, sans-serif;
  letter-spacing: 0.08em;
}

.radio-artist {
  font-size: 0.85em;
  opacity: 0.65;
}
</style>
