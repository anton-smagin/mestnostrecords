import { reactive, computed } from 'vue'
import { createPlayer } from '~/player/engine'
import { createCatalog } from '~/player/catalog'
import { mixTracks } from '~/player/mixes'

// One player for the whole site. It lives outside the pages (the bar is in
// app.vue), so music keeps playing while you move between pages.

const STORAGE_KEY = 'mestnost-player'
const VOLUME_KEY = 'mestnost-player-volume'

const state = reactive({
  // What the queue is: 'release', 'mixes' or 'radio' (all releases shuffled)
  source: 'release',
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
    else localStorage.setItem(STORAGE_KEY, JSON.stringify({ source: s.source, dir: t.releaseId, n: t.n, index: s.index, time: s.currentTime }))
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
  trackListens(player.audio, Number(useRuntimeConfig().public.yandexMetrikaId))
  window.addEventListener('pagehide', () => {
    lastSave = 0
    save({ ...state, playing: false })
  })
  restore()
}

// Yandex Metrika goals for listens (plugins/yandex-metrika.client.js loads
// the counter). Each goal carries params (album → "N. Artist — Title"),
// so the Metrika reports show listens per release and per track:
// - track_play: a track started playing (once per track load, not on resume)
// - track_30s: the track played for 30 seconds
// - track_complete: the track played to the end
function trackListens(el, ymId) {
  if (!ymId) return
  // The track being listened to, captured on 'playing': by the time our
  // 'ended' listener runs, the player has already moved on to the next one
  let track = null
  let src = null
  let sent = {}
  const goal = name => {
    if (!track || sent[name] || typeof window.ym !== 'function') return
    sent[name] = true
    const release = track.album || track.releaseId
    const label = `${track.n ? `${track.n}. ` : ''}${[track.artist, track.title].filter(Boolean).join(' — ')}`
    window.ym(ymId, 'reachGoal', name, { [name]: { [release]: label } })
  }
  el.addEventListener('playing', () => {
    if (el.currentSrc !== src) {
      src = el.currentSrc
      track = state.queue[state.index] || null
      sent = {}
    }
    goal('track_play')
  })
  el.addEventListener('timeupdate', () => {
    if (el.currentSrc === src && el.currentTime >= 30) goal('track_30s')
  })
  el.addEventListener('ended', () => goal('track_complete'))
}

// Show the last track in the bar (paused) after a reload
async function restore() {
  let saved = null
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch (e) {}
  if (!saved?.dir) return
  try {
    const source = saved.source || 'release'
    const { tracks, index } = await savedQueue({ ...saved, source })
    if (!tracks?.[index] || state.queue.length) return
    state.source = source
    player.playQueue(tracks, index, { autoplay: false, startAt: saved.time || 0 })
  } catch (e) {}
}

async function savedQueue({ source, dir, n, index }) {
  if (source === 'mixes') {
    const tracks = mixTracks(catalog.url)
    return { tracks, index: tracks.findIndex(t => t.releaseId === dir) }
  }
  if (source === 'radio') {
    // A new shuffle that starts with the saved track
    const tracks = await catalog.getShuffled()
    const i = tracks.findIndex(t => t.releaseId === dir && t.n === n)
    if (i > 0) tracks.unshift(...tracks.splice(i, 1))
    return { tracks, index: i < 0 ? -1 : 0 }
  }
  const tracks = (await catalog.getRelease(dir))?.tracks
  return { tracks, index: Math.min(index || 0, (tracks?.length || 0) - 1) }
}

export function usePlayer() {
  init()

  const current = computed(() => state.queue[state.index] || null)
  const isReleaseActive = dir => state.source === 'release' && current.value?.releaseId === dir
  const isRadioActive = computed(() => state.source === 'radio' && Boolean(current.value))
  const isMixActive = slug => state.source === 'mixes' && current.value?.releaseId === `mixes/${slug}`

  async function playRelease(dir, index = 0) {
    init()
    if (isReleaseActive(dir) && index === state.index) return player.toggle()
    if (isReleaseActive(dir)) return player.load(index)
    const release = await catalog.getRelease(dir)
    if (release) start('release', release.tracks, index)
  }

  function start(source, tracks, index) {
    state.source = source
    player.playQueue(tracks, index)
  }

  // Shuffle radio over all releases
  async function playRadio() {
    if (isRadioActive.value) return player.toggle()
    start('radio', await catalog.getShuffled(), 0)
  }

  function playMix(slug) {
    if (isMixActive(slug)) return player.toggle()
    const tracks = mixTracks(catalog.url)
    start('mixes', tracks, tracks.findIndex(t => t.releaseId === `mixes/${slug}`))
  }

  return {
    state,
    current,
    isReleaseActive,
    playRelease,
    isRadioActive,
    playRadio,
    isMixActive,
    playMix,
    preload: () => catalog.load(),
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
