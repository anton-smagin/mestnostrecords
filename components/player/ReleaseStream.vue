<template>
  <ClientOnly>
    <div v-if="release" class="release-stream" :class="{ active: isActive }">
      <button class="stream-play" type="button" @click="playAll">
        <PlayerIcon :name="isActive && state.playing ? 'pause' : 'play'" :size="18" />
        <span>{{ isActive && state.playing ? 'Пауза' : isActive ? 'Продолжить' : 'Слушать' }}</span>
      </button>
      <ol class="stream-tracks">
        <li
          v-for="(track, i) in release.tracks"
          :key="track.src"
          :class="{ current: isActive && state.index === i }"
        >
          <button type="button" class="stream-track" @click="playRelease(dir, i)">
            <span class="stream-n">
              <PlayerIcon
                v-if="isActive && state.index === i"
                :name="state.loading ? 'loading' : state.playing ? 'pause' : 'play'"
                :size="14"
              />
              <template v-else>{{ track.n || i + 1 }}</template>
            </span>
            <span class="stream-title">
              {{ track.title }}
              <span v-if="track.artist !== release.artist" class="stream-artist">{{ track.artist }}</span>
            </span>
            <span class="stream-time">{{ formatTime(track.duration) }}</span>
          </button>
        </li>
      </ol>
    </div>
  </ClientOnly>
</template>

<script setup>
import { pageStreams, formatTime } from '~/player/catalog'

// Tracklist of a release with play buttons. Without `dir` it finds the
// release from the page URL (player/catalog.js → pageStreams).
const props = defineProps({
  dir: { type: String, default: null },
})

const route = useRoute()
const dir = computed(() => props.dir || pageStreams[route.path.replace(/\/$/, '').split('/').pop()] || null)

const { state, isReleaseActive, playRelease, getRelease, toggle } = usePlayer()
const release = ref(null)
const isActive = computed(() => dir.value && isReleaseActive(dir.value))

function playAll() {
  if (isActive.value) toggle()
  else playRelease(dir.value, 0)
}

onMounted(async () => {
  if (!dir.value) return
  try {
    release.value = await getRelease(dir.value)
  } catch (e) {
    // No stream (bucket unreachable): the page keeps the Bandcamp player
  }
})
</script>

<style scoped>
.release-stream {
  margin: 0 auto 2.5em;
  text-align: left;
  font-family: NotoSans, sans-serif;
  letter-spacing: 0.08em;
  color: #f5fafa;
}

.stream-play {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  padding: 0.5em 1.2em 0.5em 0.9em;
  margin-bottom: 1em;
  border: 1px solid currentColor;
  border-radius: 2em;
  background: none;
  color: inherit;
  font: inherit;
  letter-spacing: 0.2em;
  text-transform: lowercase;
  cursor: pointer;
}

.stream-play:hover {
  background: rgba(127, 127, 127, 0.18);
}

.stream-tracks {
  list-style: none;
  padding: 0;
  margin: 0;
}

.stream-tracks li + li {
  border-top: 1px solid rgba(127, 127, 127, 0.25);
}

.stream-track {
  display: flex;
  align-items: baseline;
  width: 100%;
  gap: 0.8em;
  padding: 0.55em 0.2em;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.stream-track:hover,
.current .stream-track {
  background: rgba(127, 127, 127, 0.14);
}

.stream-n {
  flex: 0 0 1.8em;
  text-align: right;
  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}

.current .stream-n {
  opacity: 1;
}

.stream-n svg {
  vertical-align: -2px;
}

.stream-title {
  flex: 1;
  min-width: 0;
}

.current .stream-title {
  font-weight: bold;
}

.stream-artist {
  display: block;
  font-size: 0.85em;
  opacity: 0.6;
  font-weight: normal;
}

.stream-time {
  opacity: 0.6;
  font-variant-numeric: tabular-nums;
}
</style>

<style>
.relief-theme .release-stream {
  color: #111;
}
</style>
