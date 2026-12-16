// DJ mixes from the label's residency on HKCR (Hong Kong Community Radio),
// newest first. Audio: <bucket>/mixes/<slug>.mp3, cover: /static/mixes/<slug>.jpg.
export const mixes = [
  { slug: 'ahulijing', artist: 'Ahulijing', duration: 4402 },
  { slug: 'kisser', artist: 'Kisser', duration: 3663 },
  { slug: 'vseslav', artist: 'ВСЕСЛАВЪ', duration: 3604 },
  { slug: 'dj-slon', artist: 'DJ Slon', duration: 3647 },
  { slug: 'anderdog', artist: 'Anderdog', duration: 3600 },
  { slug: 'dubree', artist: 'Dubree', duration: 3620 },
  { slug: 'andrey-rasputin', artist: 'Andrey Rasputin', duration: 3392 },
  { slug: 'kikok', artist: 'KIKOK', duration: 3600 },
  { slug: 'glupyshka', artist: 'Glupyshka', duration: 3628 },
  { slug: 'anderdog-dessin-bizarre', artist: 'Anderdog, Dessin Bizarre', duration: 3440 },
  { slug: 'sasha-kurinsky', artist: 'Sasha Kurinsky', duration: 3466 },
  { slug: 'ne-tvoy-drug', artist: 'Ne Tvoy Drug', duration: 3604 },
  { slug: 'morphtables', artist: 'Morphtables', duration: 3716 },
  { slug: 'ilya-orange', artist: 'Ilya Orange', duration: 3456 },
  { slug: 'dj-headsick', artist: 'DJ HeadSick', duration: 3638 },
  { slug: 'mi-croevkhas', artist: 'Mi Croevkhas', duration: 3697 },
  { slug: 'morakh', artist: 'Morakh', duration: 3200 },
].map(mix => ({ ...mix, cover: `/static/mixes/${mix.slug}.jpg` }))

// The mixes as player tracks. `url` builds a bucket URL (player/catalog.js)
export const mixTracks = url =>
  mixes.map(mix => ({
    src: url(`mixes/${mix.slug}.mp3`),
    title: `Mestnost Records w/ ${mix.artist}`,
    artist: mix.artist,
    album: 'HKCR',
    cover: mix.cover,
    duration: mix.duration,
    releaseId: `mixes/${mix.slug}`,
  }))
