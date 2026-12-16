// DJ mixes from the label's residency on HKCR (Hong Kong Community Radio),
// newest first. Styles are the hashtags from the show info. Audio: <bucket>/mixes/<slug>.mp3, cover: /static/mixes/<slug>.jpg.
export const mixes = [
  { slug: 'ahulijing', artist: 'Ahulijing', duration: 4402 },
  { slug: 'kisser', artist: 'Kisser', styles: 'rap', duration: 3663 },
  { slug: 'vseslav', artist: 'ВСЕСЛАВЪ', styles: 'ambient, new age', duration: 3604 },
  { slug: 'dj-slon', artist: 'DJ Slon', styles: 'techno, IDM', duration: 3647 },
  { slug: 'anderdog', artist: 'Anderdog', styles: 'breakbeat, IDM, beats', duration: 3600 },
  { slug: 'dubree', artist: 'Dubree', styles: 'dub, electronic, ambient', duration: 3620 },
  { slug: 'andrey-rasputin', artist: 'Andrey Rasputin', styles: 'IDM, industrial', duration: 3392 },
  { slug: 'kikok', artist: 'KIKOK', styles: 'breakbeat', duration: 3600 },
  { slug: 'glupyshka', artist: 'Glupyshka', styles: 'ambient, new age', duration: 3628 },
  { slug: 'anderdog-dessin-bizarre', artist: 'Anderdog, Dessin Bizarre', duration: 3440 },
  { slug: 'sasha-kurinsky', artist: 'Sasha Kurinsky', duration: 3466 },
  { slug: 'ne-tvoy-drug', artist: 'Ne Tvoy Drug', styles: 'house, lo-fi house, breakbeat', duration: 3604 },
  { slug: 'morphtables', artist: 'Morphtables', styles: 'IDM, acid, braindance', duration: 3716 },
  { slug: 'ilya-orange', artist: 'Ilya Orange', styles: 'house, lo-fi house, breakbeat', duration: 3456 },
  { slug: 'dj-headsick', artist: 'DJ HeadSick', styles: 'downtempo, experimental, electro', duration: 3638 },
  { slug: 'mi-croevkhas', artist: 'Mi Croevkhas', styles: 'dub, ambient, dancehall', duration: 3697 },
  { slug: 'morakh', artist: 'Morakh', styles: 'breakbeat, techno', duration: 3200 },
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
