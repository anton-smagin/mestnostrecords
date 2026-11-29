// Yandex Metrika (https://metrika.yandex.ru) counter for mestnostrecords.com and
// relief.mestnostrecords.com. The counter id comes from runtimeConfig.public.
// Skipped in `nuxt dev` so local work does not show up in the stats.
export default defineNuxtPlugin((nuxtApp) => {
  const id = Number(useRuntimeConfig().public.yandexMetrikaId)
  if (!id || import.meta.dev) return

  // Official loader snippet from the Metrika counter settings
  ;(function (m, e, t, r, i, k, a) {
    m[i] =
      m[i] ||
      function () {
        ;(m[i].a = m[i].a || []).push(arguments)
      }
    m[i].l = 1 * new Date()
    for (let j = 0; j < document.scripts.length; j++) {
      if (document.scripts[j].src === r) return
    }
    k = e.createElement(t)
    a = e.getElementsByTagName(t)[0]
    k.async = 1
    k.src = r
    a.parentNode.insertBefore(k, a)
  })(window, document, 'script', `https://mc.yandex.ru/metrika/tag.js?id=${id}`, 'ym')

  window.ym(id, 'init', {
    ssr: true,
    webvisor: true,
    clickmap: true,
    accurateTrackBounce: true,
    trackLinks: true,
  })

  // The site is a single-page app after the first load, so report each
  // client-side page change as a separate hit
  let prevUrl = window.location.href
  nuxtApp.hook('page:finish', () => {
    setTimeout(() => {
      const url = window.location.href
      if (url === prevUrl) return
      window.ym(id, 'hit', url, { title: document.title, referer: prevUrl })
      prevUrl = url
    }, 0)
  })
})
