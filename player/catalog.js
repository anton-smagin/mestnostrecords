// The streaming catalog: manifest.json in the Selectel bucket lists every
// release (dir, artist, album, cover, tracks). Framework-free, so a future
// app can reuse it.

// Release page slug (last part of its URL) → release dir in the bucket
export const pageStreams = {
  'anderdog-sleep-paralysis': 'mes001',
  'ko-ma-real-face': 'mes002',
  'microdog-east-side': 'mes003',
  'vvvedenskaya-attempts': 'mes004',
  'morakh-limes': 'mes005',
  'anderdog-andrey-leto': 'mes006',
  'kokokei-mimoza': 'mes007',
  'anderdog-kelgoma': 'mes008',
  'cherta-nova': 'mes009',
  'doroga-v-nebo': 'mes010',
  xazy: 'mes011',
  'grounded-rectangle': 'mes012',
  'sun-instead-of-head': 'mes013',
  'fields-of-domodevskaya': 'mes014',
  'kokokei-mandarin': 'mes015',
  'dog-eat-dog': 'mes016',
  'ya-bil-sputnicom-solnca': 'mes017',
  'bosporus-acident': 'mes018',
  'dog-remix-dog': 'mes019',
  helix: 'mes020',
  'shinra-banshou': 'mes021',
  'new-life': 'mes022',
  quietud: 'mes023',
  'ko-ma-kokokei-doroga-v-nebo': 'mes024',
  veter: 'mes025',
  imagine: 'mes026',
  dryoma: 'mes027',
  'imagined-awakenings': 'mes028',
  'slow-crunch': 'mes029',
  'lovely-grinch': 'mes029s',
  'the-way-of-the-dog': 'mes030',
  'relikt-1': 'mes031',
  'ratio-et-caritas': 'mes032',
  'slow-crunch-remixes': 'mes033',
  'relikt-0': 'mes034',
  'undisclosed-circuit': 'mes035',
  evkalipt: 'mes036',
  'himeri-proraba': 'mes037',
  poludryoma: 'mes038',
  absurdance: 'mes039',
  'pazly-vremeni': 'mes040',
  // Relief
  xx22: 'rlfcd001',
}

const dirToSlug = Object.fromEntries(Object.entries(pageStreams).map(([slug, dir]) => [dir, slug]))

export const isReliefDir = dir => dir.startsWith('rlf')
export const pageSlugOf = dir => dirToSlug[dir] || null

export function createCatalog(baseUrl) {
  const base = baseUrl.replace(/\/$/, '')
  const url = path => `${base}/${path.split('/').map(encodeURIComponent).join('/')}`
  let manifest = null

  function load() {
    if (!manifest) {
      // no-store: the bucket answers with Access-Control-Allow-Origin for the
      // requesting site but without Vary: Origin, so a copy cached while on
      // mestnostrecords.com would be refused on relief.mestnostrecords.com
      manifest = fetch(`${base}/manifest.json`, { cache: 'no-store' })
        .then(r => {
          if (!r.ok) throw new Error(`manifest ${r.status}`)
          return r.json()
        })
        .catch(err => {
          manifest = null
          throw err
        })
    }
    return manifest
  }

  // Player tracks of one release
  function toTracks(release) {
    const cover = release.cover ? url(release.cover) : null
    return release.tracks.map(t => ({
      src: url(t.file),
      n: t.n,
      title: t.title,
      artist: t.artist || release.artist,
      album: release.album,
      cover,
      duration: t.duration,
      releaseId: release.dir,
    }))
  }

  async function getRelease(dir) {
    const list = await load()
    const release = list.find(r => r.dir === dir)
    return release ? { ...release, coverUrl: release.cover ? url(release.cover) : null, tracks: toTracks(release) } : null
  }

  // Every track of every release in random order (shuffle radio). Singles that
  // are also on an album are kept once.
  async function getShuffled() {
    const seen = new Set()
    const tracks = (await load()).flatMap(toTracks).filter(t => {
      const key = `${t.artist}|${t.title}`.toLowerCase()
      return !seen.has(key) && seen.add(key)
    })
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[tracks[i], tracks[j]] = [tracks[j], tracks[i]]
    }
    return tracks
  }

  return { load, getRelease, getShuffled, toTracks, url }
}

export function formatTime(sec) {
  if (!isFinite(sec) || sec < 0) sec = 0
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = String(Math.floor(sec % 60)).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}
