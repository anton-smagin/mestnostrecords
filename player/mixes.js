// DJ mixes from the label's residency on HKCR (Hong Kong Community Radio),
// newest first. `title` is the name on the card. Styles are the hashtags from the show info. Audio: <bucket>/mixes/<slug>.mp3, cover: /static/mixes/<slug>.jpg.
export const mixes = [
  { slug: 'ambidextrous', artist: 'Ambidextrous', title: 'Ambidextrous @ HKCR', duration: 3593 },
  { slug: 'ahulijing', artist: 'Ahulijing', title: 'Ahulijing @ HKCR', duration: 4401 },
  { slug: 'kisser', artist: 'Kisser', title: 'Kisser @ HKCR', styles: 'rap', duration: 3662 },
  { slug: 'vseslav', artist: 'ВСЕСЛАВЪ', title: 'ВСЕСЛАВЪ @ HKCR', styles: 'ambient, new age', duration: 3603 },
  { slug: 'dj-slon', artist: 'DJ Slon', title: 'DJ Slon @ HKCR', styles: 'techno, IDM', duration: 3647 },
  { slug: 'anderdog', artist: 'Anderdog', title: 'Anderdog @ HKCR', styles: 'breakbeat, IDM, beats', duration: 3599 },
  { slug: 'dubree', artist: 'Dubree', title: 'Dubree @ HKCR', styles: 'dub, electronic, ambient', duration: 3620 },
  { slug: 'andrey-rasputin', artist: 'Andrey Rasputin', title: 'Andrey Rasputin @ HKCR', styles: 'IDM, industrial', duration: 3391 },
  { slug: 'kikok', artist: 'KIKOK', title: 'KIKOK @ HKCR', styles: 'breakbeat', duration: 3600 },
  { slug: 'glupyshka', artist: 'Glupyshka', title: 'Glupyshka @ HKCR', styles: 'ambient, new age', duration: 3627 },
  { slug: 'anderdog-dessin-bizarre', artist: 'Anderdog, Dessin Bizarre', title: 'Anderdog, Dessin Bizarre @ HKCR', duration: 3439 },
  { slug: 'sasha-kurinsky', artist: 'Sasha Kurinsky', title: 'Sasha Kurinsky @ HKCR', duration: 3465 },
  { slug: 'ne-tvoy-drug', artist: 'Ne Tvoy Drug', title: 'Ne Tvoy Drug @ HKCR', styles: 'house, lo-fi house, breakbeat', duration: 3604 },
  { slug: 'morphtables', artist: 'Morphtables', title: 'Morphtables @ HKCR', styles: 'IDM, acid, braindance', duration: 3715 },
  { slug: 'ilya-orange', artist: 'Ilya Orange', title: 'Ilya Orange @ HKCR', styles: 'house, lo-fi house, breakbeat', duration: 3456 },
  { slug: 'dj-headsick', artist: 'DJ HeadSick', title: 'DJ HeadSick @ HKCR', styles: 'downtempo, experimental, electro', duration: 3637 },
  { slug: 'mi-croevkhas', artist: 'Mi Croevkhas', title: 'Mi Croevkhas @ HKCR', styles: 'dub, ambient, dancehall', duration: 3697 },
  { slug: 'morakh', artist: 'Morakh', title: 'Morakh @ HKCR', styles: 'breakbeat, techno', duration: 3200 },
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
