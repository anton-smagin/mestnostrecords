// Framework-free audio player: a queue of tracks played through one <audio>
// element. Vue (composables/usePlayer.js) passes in a reactive `state`
// object; anything else (a plain object, a Capacitor app) works too.
//
// A track is { src, title, artist, album, cover, duration, releaseId, n }.

const emptyState = () => ({
  queue: [],
  index: -1,
  playing: false,
  loading: false,
  currentTime: 0,
  duration: 0,
  volume: 1,
  error: null,
})

export function createPlayer({ state = emptyState(), audio, onChange } = {}) {
  Object.assign(state, { ...emptyState(), ...state })
  const el = audio || new Audio()
  el.preload = 'metadata'
  el.volume = state.volume
  const changed = () => onChange && onChange(state)

  const current = () => state.queue[state.index] || null

  function load(index, { autoplay = true, startAt = 0 } = {}) {
    const track = state.queue[index]
    if (!track) return
    state.index = index
    state.error = null
    state.currentTime = startAt
    state.duration = track.duration || 0
    state.loading = autoplay
    el.src = track.src
    if (startAt) {
      const seekOnce = () => {
        el.currentTime = startAt
        el.removeEventListener('loadedmetadata', seekOnce)
      }
      el.addEventListener('loadedmetadata', seekOnce)
    }
    updateMediaSession()
    if (autoplay) play()
    else el.load()
    changed()
  }

  function play() {
    if (!current()) return
    const p = el.play()
    if (p && p.catch) {
      p.catch(err => {
        // AbortError just means a newer src replaced this one
        if (err.name !== 'AbortError') {
          state.playing = false
          state.loading = false
          state.error = err.name === 'NotAllowedError' ? null : 'Не удалось воспроизвести'
        }
      })
    }
  }

  function pause() {
    el.pause()
  }

  function toggle() {
    if (el.paused) play()
    else pause()
  }

  // Replace the queue (e.g. a whole album) and start at `startIndex`
  function playQueue(tracks, startIndex = 0, opts) {
    state.queue = tracks.slice()
    load(startIndex, opts)
  }

  function playIndex(index) {
    if (index === state.index) toggle()
    else load(index)
  }

  function next() {
    if (state.index < state.queue.length - 1) load(state.index + 1)
  }

  function prev() {
    // Like most players: first restart the track, then go back
    if (el.currentTime > 3 || state.index === 0) seek(0)
    else load(state.index - 1)
  }

  function seek(time) {
    if (!current()) return
    const max = el.duration || state.duration || 0
    const t = Math.max(0, Math.min(time, max))
    el.currentTime = t
    state.currentTime = t
    changed()
  }

  function setVolume(v) {
    el.volume = Math.max(0, Math.min(1, v))
    state.volume = el.volume
  }

  function stop() {
    el.pause()
    el.removeAttribute('src')
    el.load()
    Object.assign(state, emptyState(), { volume: state.volume })
    if (typeof navigator !== 'undefined' && navigator.mediaSession) {
      navigator.mediaSession.metadata = null
      setPlaybackState('none')
    }
    changed()
  }

  // Tell the OS whether we are playing; otherwise iOS can get out of sync
  // and a headphone button press turns into play-then-pause
  function setPlaybackState(value) {
    if (typeof navigator === 'undefined' || !navigator.mediaSession) return
    try {
      navigator.mediaSession.playbackState = value
    } catch (e) {}
  }

  function updatePositionState() {
    if (typeof navigator === 'undefined' || !navigator.mediaSession?.setPositionState) return
    const duration = el.duration || state.duration
    if (!isFinite(duration) || duration <= 0) return
    try {
      navigator.mediaSession.setPositionState({
        duration,
        playbackRate: el.playbackRate || 1,
        position: Math.min(el.currentTime, duration),
      })
    } catch (e) {}
  }

  el.addEventListener('playing', () => {
    state.playing = true
    state.loading = false
    setPlaybackState('playing')
    updatePositionState()
  })
  el.addEventListener('play', () => {
    state.playing = true
    setPlaybackState('playing')
  })
  el.addEventListener('pause', () => {
    state.playing = false
    setPlaybackState('paused')
    updatePositionState()
    changed()
  })
  el.addEventListener('seeked', updatePositionState)
  el.addEventListener('waiting', () => {
    state.loading = true
  })
  el.addEventListener('canplay', () => {
    state.loading = false
  })
  el.addEventListener('timeupdate', () => {
    state.currentTime = el.currentTime
    changed()
  })
  el.addEventListener('durationchange', () => {
    if (isFinite(el.duration) && el.duration > 0) state.duration = el.duration
    updatePositionState()
  })
  el.addEventListener('ended', () => {
    if (state.index < state.queue.length - 1) load(state.index + 1)
    else {
      state.playing = false
      seek(0)
    }
  })
  el.addEventListener('error', () => {
    if (!el.getAttribute('src')) return
    state.playing = false
    state.loading = false
    state.error = 'Не удалось загрузить трек'
  })

  // Lock screen / headphone / keyboard media keys
  function updateMediaSession() {
    if (typeof navigator === 'undefined' || !navigator.mediaSession) return
    const t = current()
    if (!t) return
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: t.title,
        artist: t.artist,
        album: t.album,
        artwork: t.cover ? [{ src: t.cover, sizes: '600x600', type: 'image/jpeg' }] : [],
      })
    } catch (e) {}
  }

  // iOS keeps the lock screen buttons reliably only when the handlers are
  // (re)set once the audio is actually playing, so this runs on every 'playing'
  function setActionHandlers() {
    if (typeof navigator === 'undefined' || !navigator.mediaSession) return
    const ms = navigator.mediaSession
    const handlers = {
      play,
      pause,
      previoustrack: prev,
      nexttrack: next,
      seekto: d => seek(d.seekTime),
      // No ±10 s seeking: with these handlers iOS shows seek buttons
      // instead of previous/next track
      seekbackward: null,
      seekforward: null,
    }
    for (const [action, fn] of Object.entries(handlers)) {
      try {
        ms.setActionHandler(action, fn)
      } catch (e) {}
    }
  }

  setActionHandlers()
  el.addEventListener('playing', setActionHandlers)

  return {
    state,
    audio: el,
    current,
    load,
    play,
    pause,
    toggle,
    playQueue,
    playIndex,
    next,
    prev,
    seek,
    setVolume,
    stop,
  }
}
