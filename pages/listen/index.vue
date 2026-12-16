<template>
  <ul class="mixes">
    <li v-for="mix in mixes" :key="mix.slug">
      <button
        type="button"
        class="mix"
        :class="{ active: isMixActive(mix.slug) }"
        :aria-label="`${isMixActive(mix.slug) && state.playing ? 'Пауза' : 'Играть'}: ${mix.artist}`"
        @click="playMix(mix.slug)"
      >
        <span class="mix-cover">
          <img :src="mix.cover" alt="" width="600" height="600" loading="lazy" />
          <span class="mix-icon">
            <PlayerIcon :name="isMixActive(mix.slug) ? activeIcon : 'play'" :size="40" />
          </span>
        </span>
        <span class="mix-artist">{{ mix.artist }}</span>
      </button>
    </li>
  </ul>
</template>

<script setup>
import { mixes } from '~/player/mixes'

const { state, isMixActive, playMix } = usePlayer()
const activeIcon = computed(() => (state.loading ? 'loading' : state.playing ? 'pause' : 'play'))

useSeoMeta({
  title: 'Миксы — Mestnost Records',
  ogTitle: 'Миксы — Mestnost Records',
  description: 'Миксы артистов «Местности» для радио HKCR',
  ogDescription: 'Миксы артистов «Местности» для радио HKCR',
})
</script>

<style scoped>
.mixes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 2rem 1.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.mix {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font-family: NotoSans, sans-serif;
  letter-spacing: 0.08em;
}

.mix-cover {
  position: relative;
  display: block;
}

.mix-cover img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1;
  object-fit: cover;
}

.mix-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.45);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.mix.active .mix-icon,
.mix:focus-visible .mix-icon {
  opacity: 1;
}

/* Not on touch screens, where a tap would leave the hover stuck */
@media (hover: hover) {
  .mix:hover .mix-icon {
    opacity: 1;
  }
}

.mix-artist {
  display: block;
  margin-top: 0.7rem;
}

.mix.active .mix-artist {
  color: #91a79d;
}

@media (max-width: 768px) {
  .mixes {
    grid-template-columns: repeat(2, 1fr);
    gap: 1.5rem 1rem;
  }
}
</style>
