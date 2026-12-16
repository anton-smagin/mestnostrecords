import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'

// Generate CamelCase → kebab-case redirect rules from release page files
function generateReleaseRedirects() {
  const dir = resolve(__dirname, 'pages/releases')
  const files = readdirSync(dir).filter(f =>
    f.endsWith('.vue') && f !== 'index.vue' && f !== '[slug].vue'
  )
  const rules = {}
  for (const file of files) {
    const kebab = file.replace('.vue', '')
    const camel = kebab.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('')
    if (camel !== kebab) {
      rules[`/releases/${camel}`] = { redirect: `/releases/${kebab}` }
    }
  }
  return rules
}

// RELIEF_SITE=1 builds relief.mestnostrecords.com: only the Relief pages, served
// from the root (pages/relief/about → /about). Without it, Relief pages stay
// under /relief and are left out of production builds until Relief is public.
const reliefSite = process.env.RELIEF_SITE === '1'

// Bucket with the streamed albums (manifest.json + mp3s). Kept out of git:
// STREAM_BASE_URL comes from .env locally and from the STREAM_BASE_URL
// Actions variable in CI (.github/workflows/deploy.yml).
const streamBaseUrl = process.env.STREAM_BASE_URL || ''

function setupReliefPages(pages, isDev) {
  const isRelief = page => page.path === '/relief' || page.path.startsWith('/relief/')
  let kept = pages
  if (reliefSite) {
    kept = pages
      .filter(isRelief)
      .map(page => ({ ...page, path: page.path.replace(/^\/relief/, '') || '/' }))
  } else if (!isDev) {
    kept = pages.filter(page => !isRelief(page))
  }
  pages.splice(0, pages.length, ...kept)
}

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  // Separate build dir so the Relief dev server (RELIEF_SITE=1) can run next to
  // the main one without overwriting its .nuxt
  buildDir: reliefSite ? '.nuxt-relief' : '.nuxt',

  // Enable SSR for proper meta tag rendering during static generation
  ssr: true,

  // Global page headers: https://nuxt.com/docs/api/configuration/nuxt-config#head
  app: {
    head: {
      title: 'Mestnost Records',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          hid: 'description',
          name: 'description',
          content: 'Московский лейбл «Местность»',
        },
        { name: 'format-detection', content: 'telephone=no' },
        // Default Open Graph meta tags (fallback for pages without specific OG tags)
        { property: 'og:site_name', content: 'Mestnost Records' },
        { property: 'og:type', content: 'website' },
        { property: 'og:image', content: 'https://mestnostrecords.com/static/mestnost_og_default.jpg' },
        { property: 'og:locale', content: 'ru_RU' },
        // Twitter Card defaults
        { name: 'twitter:card', content: 'summary_large_image' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
    baseURL: '/', // Set the base URL for the application
  },

  // Global CSS: https://nuxt.com/docs/api/configuration/nuxt-config#css
  css: [
    'bootstrap/dist/css/bootstrap.min.css',
    'vuetify/styles',
    '@mdi/font/css/materialdesignicons.css',
    '~/assets/fonts/Acrom-Medium.otf',
    '~/assets/fonts/Acrom-Regular.otf',
    '~/assets/fonts/Cocomat-Bold.ttf',
    '~/assets/fonts/Cocomat-UltraLight.ttf',
    '~/assets/fonts/Cocomat.ttf',
    '~/assets/css/styles.css',
  ],

  // Plugins to run before rendering page: https://nuxt.com/docs/api/configuration/nuxt-config#plugins
  plugins: [
    { src: '~/plugins/bootstrap.js', mode: 'client' },
    { src: '~/plugins/font_awesome_icons.js', mode: 'client' },
    { src: '~/plugins/vuetify.js', mode: 'client' },
    { src: '~/plugins/yandex-metrika.client.js', mode: 'client' },
  ],

  // Auto import components: https://nuxt.com/docs/api/configuration/nuxt-config#components
  components: true,

  // Modules for dev and build (recommended): https://nuxt.com/docs/api/configuration/nuxt-config#modules
  modules: ['@nuxt/image'],

  // Image optimization configuration
  image: {
    quality: 80,
    formats: ['webp', 'jpeg'],
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    densities: [1, 2],
  },

  // Build Configuration: https://nuxt.com/docs/api/configuration/nuxt-config#build
  build: {},

  // CamelCase → kebab-case redirects generated from release page files
  // /about moved to the home page
  routeRules: reliefSite
    ? {}
    : { ...generateReleaseRedirects(), '/about': { redirect: '/', prerender: true } },

  hooks: {
    'pages:extend'(pages) {
      setupReliefPages(pages, process.env.NODE_ENV !== 'production')
    },
  },

  // Nitro configuration for static generation
  nitro: {
    prerender: {
      crawlLinks: true,
      routes: ['/'],
    },
  },

  // Dev only: stream through the dev server, so the player also works when the
  // site is opened from a phone on the local network (the bucket's CORS only
  // allows the real domains and localhost)
  $development: {
    nitro: {
      devProxy: {
        '/_stream': {
          target: streamBaseUrl,
          changeOrigin: true,
        },
      },
    },
    runtimeConfig: {
      public: { streamBaseUrl: '/_stream' },
    },
  },

  // Runtime config for environment variables
  runtimeConfig: {
    public: {
      // Same counter for the main site and Relief; to split, use e.g.
      // reliefSite ? '<relief counter id>' : '73630327'
      yandexMetrikaId: '73630327',
      siteUrl: 'https://mestnostrecords.com',
      reliefSite,
      streamBaseUrl,
    },
  },
})
