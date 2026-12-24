import { reactive, computed } from 'vue'

const state = reactive({
  items: []
})

// Load from localStorage on client
if (process.client) {
  try {
    const saved = localStorage.getItem('mestnost-cart')
    if (saved) {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed)) {
        state.items = parsed
      }
    }
  } catch (e) {
    // ignore malformed data
  }
}

function persist() {
  if (process.client) {
    localStorage.setItem('mestnost-cart', JSON.stringify(state.items))
  }
}

export function useCart() {
  const cassetteCount = computed(() => state.items.length)

  const priceOf = item => item.price || 1500

  const subtotal = computed(() => state.items.reduce((sum, item) => sum + priceOf(item), 0))

  // 3 items for 3000 ₽: every item (cassette or CD) in a full group of three
  // costs 1000 ₽. The most expensive items go into the groups first.
  const BUNDLE_SIZE = 3
  const BUNDLE_ITEM_PRICE = 1000
  const total = computed(() => {
    const prices = state.items.map(priceOf).sort((a, b) => b - a)
    const bundled = Math.floor(prices.length / BUNDLE_SIZE) * BUNDLE_SIZE
    return prices.reduce(
      (sum, price, i) => sum + (i < bundled ? Math.min(price, BUNDLE_ITEM_PRICE) : price),
      0
    )
  })

  const discount = computed(() => subtotal.value - total.value)

  function addItem({ id, title, artist, cassetteId, price = 1500 }) {
    if (state.items.some(item => item.cassetteId === cassetteId)) return
    state.items.push({ id, title, artist, cassetteId, price })
    persist()
  }

  function removeItem(cassetteId) {
    const idx = state.items.findIndex(item => item.cassetteId === cassetteId)
    if (idx !== -1) {
      state.items.splice(idx, 1)
      persist()
    }
  }

  function clearCart() {
    state.items.splice(0, state.items.length)
    persist()
  }

  function isInCart(cassetteId) {
    return state.items.some(item => item.cassetteId === cassetteId)
  }

  return {
    items: state.items,
    addItem,
    removeItem,
    clearCart,
    isInCart,
    cassetteCount,
    total,
    discount,
    subtotal
  }
}
