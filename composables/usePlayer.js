import { reactive, computed } from 'vue'
import { createPlayer } from '~/player/engine'
import { createCatalog } from '~/player/catalog'

// One player for the whole site. It lives outside the pages (the bar is in
// app.vue), so music keeps playing while you move between pages.

const STORAGE_KEY = 'mestnost-player'
const VOLUME_KEY = 'mestnost-player-volume'

const state = reactive({
  queue: [],
  index: -1,
  playing: false,
  loading: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  error: null,
})

let player = null
let catalog = null
let lastSave = 0

function save(s) {
  const now = Date.now()
  if (now - lastSave < 2000 && s.playing) return
  lastSave = now
  try {
    const t = s.queue[s.index]
    if (!t) localStorage.removeItem(STORAGE_KEY)
    else localStorage.setItem(STORAGE_KEY, JSON.stringify({ dir: t.releaseId, index: s.index, time: s.currentTime }))
  } catch (e) {}
}

function init() {
  if (player || typeof window === 'undefined') return
  const base = useRuntimeConfig().public.streamBaseUrl
  catalog = createCatalog(base)
  try {
    const v = parseFloat(localStorage.getItem(VOLUME_KEY))
    if (v >= 0 && v <= 1) state.volume = v
  } catch (e) {}
  player = createPlayer({ state, onChange: save })
  window.addEventListener('pagehide', () => {
    lastSave = 0
    save({ ...state, playing: false })
  })
  restore()
}

// Show the last track in the bar (paused) after a reload
async function restore() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch (e) {}
  if (!saved?.dir) return
  try {
    const release = await catalog.getRelease(saved.dir)
    if (release && !state.queue.length) {
      player.playQueue(release.tracks, Math.min(saved.index || 0, release.tracks.length - 1), {
        autoplay: false,
        startAt: saved.time || 0,
      })
    }
  } catch (e) {}
}

export function usePlayer() {
  init()

  const current = computed(() => state.queue[state.index] || null)
  const isReleaseActive = dir => current.value?.releaseId === dir

  async function playRelease(dir, index = 0) {
    init()
    if (isReleaseActive(dir) && index === state.index) return player.toggle()
    if (isReleaseActive(dir)) return player.load(index)
    const release = await catalog.getRelease(dir)
    if (release) player.playQueue(release.tracks, index)
  }

  return {
    state,
    current,
    isReleaseActive,
    playRelease,
    getRelease: dir => (init(), catalog.getRelease(dir)),
    toggle: () => player?.toggle(),
    next: () => player?.next(),
    prev: () => player?.prev(),
    seek: t => player?.seek(t),
    setVolume: v => {
      player?.setVolume(v)
      try {
        localStorage.setItem(VOLUME_KEY, String(state.volume))
      } catch (e) {}
    },
    stop: () => player?.stop(),
  }
}
