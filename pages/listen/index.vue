<template>
  <div class="listen">
    <button type="button" class="card" :class="{ active: radioTrack }" :aria-label="radioLabel" @click="startRadio">
      <span class="card-head">
        <span class="card-title">Местность радио</span>
        <span v-if="radioTrack" class="card-sub">{{ radioTrack.artist }} — {{ radioTrack.title }}</span>
      </span>
      <span class="card-cover">
        <img src="/static/mestnost_radio.webp" alt="" width="800" height="800" />
        <span class="card-time"><PlayerIcon name="shuffle" :size="18" /></span>
        <span class="card-play"><PlayerIcon :name="radioIcon" :size="26" /></span>
      </span>
    </button>

    <button
      v-for="mix in mixes"
      :key="mix.slug"
      type="button"
      class="card"
      :class="{ active: isActive(mix) }"
      :aria-label="`${isActive(mix) && state.playing ? 'Пауза' : 'Играть'}: ${mix.artist}`"
      @click="playMix(mix.slug)"
    >
      <span class="card-head">
        <span class="card-title">{{ mix.artist }} @ HKCR</span>
        <span v-if="mix.styles" class="card-sub">{{ mix.styles }}</span>
      </span>
      <span class="card-cover">
        <img :src="mix.cover" alt="" width="600" height="600" loading="lazy" />
        <span class="card-time">{{ formatTime(mix.duration) }}</span>
        <span class="card-play"><PlayerIcon :name="isActive(mix) ? activeIcon : 'play'" :size="26" /></span>
      </span>
    </button>
  </div>
</template>

<script setup>
import { mixes } from '~/player/mixes'
import { formatTime } from '~/player/catalog'

// Listening page: a grid of flat cards, the shuffle radio first, then the mixes
const { state, current, isRadioActive, playRadio, isMixActive, playMix, preload } = usePlayer()

// The saved queue is restored only in the browser, so wait for mount to
// render the same markup as the static page first
const mounted = ref(false)
const radioPending = ref(false)
const isActive = mix => mounted.value && isMixActive(mix.slug)
const activeIcon = computed(() => (state.loading ? 'loading' : state.playing ? 'pause' : 'play'))
const radioTrack = computed(() => (mounted.value && isRadioActive.value ? current.value : null))
const radioIcon = computed(() => {
  if (radioPending.value) return 'loading'
  return radioTrack.value ? activeIcon.value : 'play'
})
const radioLabel = computed(() => `${radioTrack.value && state.playing ? 'Пауза' : 'Играть'}: Местность радио`)

async function startRadio() {
  radioPending.value = true
  try {
    await playRadio()
  } catch (e) {
    // Bucket unreachable: back to the play icon, can be pressed again
  } finally {
    radioPending.value = false
  }
}

// Fetch the catalog ahead of the tap: iOS only allows play() right after it
onMounted(() => {
  mounted.value = true
  preload().catch(() => {})
})

const title = 'Слушать — Mestnost Records'
const description = 'Радио комната «Местность»'
useSeoMeta({ title, ogTitle: title, description, ogDescription: description })
</script>

<style scoped>
.listen {
  --accent: #91a79d;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.25rem;
  max-width: 1140px;
  margin: 0 auto;
  padding: 1rem 1.5rem 4rem;
}

.card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: #1b1d1c;
  color: #f5fafa;
  font-family: NotoSans, sans-serif;
  letter-spacing: 0.04em;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.card-head {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: 1;
  width: 100%;
  /* Room for two lines, so the card does not jump when the radio starts */
  min-height: 5.4rem;
  padding: 0.9rem 1rem;
}

.card-title,
.card-sub {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card-title {
  font-size: 1.1rem;
  font-weight: bold;
  /* Long names such as "Anderdog, Dessin Bizarre @ HKCR" wrap instead of being cut */
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  white-space: normal;
}

.card-sub {
  margin-top: 0.15rem;
  font-size: 0.85rem;
  opacity: 0.7;
}

.card-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  aspect-ratio: 1;
}

.card-cover img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-time {
  position: absolute;
  left: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 0.7rem;
  background: #111;
  color: #f5fafa;
  font-size: 0.85rem;
  font-variant-numeric: tabular-nums;
}

/* Always visible, so a card reads as something to press */
.card-play {
  position: absolute;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  background: #f5fafa;
  color: #111;
  transition: background-color 0.15s ease;
}

.card.active {
  background: var(--accent);
  color: #111;
}

.card.active .card-play {
  background: var(--accent);
}

.card:focus-visible {
  outline: 2px solid #f5fafa;
  outline-offset: 2px;
}

/* Not on touch screens, where a tap would leave the hover stuck */
@media (hover: hover) {
  .card:not(.active):hover {
    background: #f5fafa;
    color: #111;
  }
}

@media (max-width: 768px) {
  .listen {
    grid-template-columns: repeat(2, 1fr);
    gap: 0.75rem;
    padding: 0 0.75rem 3rem;
  }

  .card-head {
    min-height: 4.3rem;
    padding: 0.6rem 0.7rem;
  }

  .card-title {
    font-size: 0.9rem;
  }

  .card-sub {
    font-size: 0.72rem;
  }

  .card-time {
    height: 26px;
    padding: 0 0.5rem;
    font-size: 0.72rem;
  }

  .card-play {
    width: 44px;
    height: 44px;
  }
}
</style>
