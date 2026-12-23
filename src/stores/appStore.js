import { reactive, computed } from 'vue'
import {
  SERVICES as DEFAULT_SERVICES,
  GALLERY_ITEMS as DEFAULT_GALLERY
} from '../data/siteData'

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) ?? fallback
  } catch {
    return fallback
  }
}

function persist(key, val) {
  localStorage.setItem(key, JSON.stringify(val))
}

const state = reactive({
  theme: loadJson('empire_theme_v2', 'light'),
  cart: loadJson('empire_cart', []),
  cartDrawerOpen: false,
  orders: loadJson('empire_orders', []),
  services: loadJson('empire_services_v1', DEFAULT_SERVICES.map((s) => ({ ...s, active: true }))),
  gallery: loadJson('empire_gallery_v1', [...DEFAULT_GALLERY]),
  messages: loadJson('empire_messages_v1', []),
  prefill: null,
  toast: '',
  apiOnline: false,
  dbEngine: 'connecting',
  loading: false,
  adminToken: loadJson('empire_admin_token', ''),
  adminUser: loadJson('empire_admin_user', '')
})

let toastTimer = null

async function apiFetch(path, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  }
  if (state.adminToken) {
    headers.Authorization = `Bearer ${state.adminToken}`
  }
  const res = await fetch(path, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`)
  }
  return data
}

export function useAppStore() {
  function notify(msg) {
    state.toast = msg
    if (toastTimer) clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      state.toast = ''
    }, 3400)
  }

  function applyTheme(next) {
    state.theme = next
    document.documentElement.setAttribute('data-theme', next)
    persist('empire_theme_v2', next)
  }

  function toggleTheme() {
    applyTheme(state.theme === 'dark' ? 'light' : 'dark')
  }

  async function hydrateFromApi() {
    state.loading = true
    try {
      const health = await apiFetch('/api/health')
      state.apiOnline = Boolean(health.ok)
      state.dbEngine = health.database || 'mongodb'
      const [services, gallery, orders] = await Promise.all([
        apiFetch('/api/services'),
        apiFetch('/api/gallery'),
        apiFetch('/api/orders')
      ])
      state.services = services
      state.gallery = gallery
      state.orders = orders
      persist('empire_services_v1', services)
      persist('empire_gallery_v1', gallery)
      persist('empire_orders', orders)

      if (state.adminToken) {
        try {
          const messages = await apiFetch('/api/messages')
          state.messages = messages
          persist('empire_messages_v1', messages)
        } catch {
          // Session expired
          state.adminToken = ''
          state.adminUser = ''
          persist('empire_admin_token', '')
          persist('empire_admin_user', '')
        }
      }
    } catch {
      state.apiOnline = false
    } finally {
      state.loading = false
    }
  }

  // Cart Actions
  function openCartDrawer() {
    state.cartDrawerOpen = true
  }

  function closeCartDrawer() {
    state.cartDrawerOpen = false
  }

  function addToCart(serviceTitle, qty = 1, openDrawer = false) {
    const existing = state.cart.find((item) => item.service === serviceTitle)
    if (existing) {
      existing.qty += qty
    } else {
      state.cart.push({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        service: serviceTitle,
        qty,
        notes: ''
      })
    }
    persist('empire_cart', state.cart)
    notify(`Added "${serviceTitle}" to cart.`)
    if (openDrawer) state.cartDrawerOpen = true
  }

  function incrementCartItem(index) {
    if (!state.cart[index]) return
    state.cart[index].qty += 1
    persist('empire_cart', state.cart)
  }

  function decrementCartItem(index) {
    if (!state.cart[index]) return
    if (state.cart[index].qty > 1) {
      state.cart[index].qty -= 1
    } else {
      state.cart.splice(index, 1)
    }
    persist('empire_cart', state.cart)
  }

  function updateCartItem(index, patch) {
    if (!state.cart[index]) return
    state.cart[index] = { ...state.cart[index], ...patch }
    persist('empire_cart', state.cart)
  }

  function removeCartItem(index) {
    state.cart.splice(index, 1)
    persist('empire_cart', state.cart)
  }

  function clearCart() {
    state.cart = []
    persist('empire_cart', state.cart)
    notify('Cleared all services from cart.')
  }

  // Orders API + Fallback
  async function saveOrder(order) {
    try {
      const saved = await apiFetch('/api/orders', {
        method: 'POST',
        body: JSON.stringify(order)
      })
      state.orders.unshift(saved)
      persist('empire_orders', state.orders)
      state.apiOnline = true
      return saved
    } catch {
      const localOrder = { status: 'New', ...order }
      state.orders.unshift(localOrder)
      persist('empire_orders', state.orders)
      return localOrder
    }
  }

  async function updateOrderItem(id, patch) {
    try {
      const updated = await apiFetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch)
      })
      const idx = state.orders.findIndex((o) => o.id === id)
      if (idx !== -1) state.orders[idx] = updated
      persist('empire_orders', state.orders)
      notify(`Order ${id} updated in database.`)
      return updated
    } catch (err) {
      notify(err.message || 'Could not update order.')
      return null
    }
  }

  async function updateOrderStatus(id, status) {
    try {
      const updated = await apiFetch(`/api/orders/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      })
      const idx = state.orders.findIndex((o) => o.id === id)
      if (idx !== -1) state.orders[idx] = updated
      persist('empire_orders', state.orders)
      notify(`Order ${id} saved as "${status}" in database.`)
    } catch (err) {
      notify(err.message || 'Could not update order status.')
    }
  }

  async function deleteOrder(id) {
    try {
      await apiFetch(`/api/orders/${encodeURIComponent(id)}`, { method: 'DELETE' })
    } catch {
      // fallback local delete
    }
    state.orders = state.orders.filter((o) => o.id !== id)
    persist('empire_orders', state.orders)
    notify(`Deleted order ${id}.`)
  }

  // Services CRUD (Admin -> SQLite -> Live Frontend)
  async function addServiceItem(item) {
    try {
      const created = await apiFetch('/api/services', {
        method: 'POST',
        body: JSON.stringify(item)
      })
      state.services.unshift(created)
      persist('empire_services_v1', state.services)
      notify(`Saved "${created.title}" to database.`)
      return created
    } catch (err) {
      notify(err.message || 'Failed to save service.')
      return null
    }
  }

  async function updateServiceItem(id, patch) {
    try {
      const updated = await apiFetch(`/api/services/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch)
      })
      const idx = state.services.findIndex((s) => s.id === id)
      if (idx !== -1) state.services[idx] = updated
      persist('empire_services_v1', state.services)
      notify(`Updated "${updated.title}" in database.`)
      return updated
    } catch (err) {
      notify(err.message || 'Failed to update service.')
      return null
    }
  }

  async function deleteServiceItem(id) {
    try {
      await apiFetch(`/api/services/${encodeURIComponent(id)}`, { method: 'DELETE' })
      state.services = state.services.filter((s) => s.id !== id)
      persist('empire_services_v1', state.services)
      notify('Service deleted from database.')
    } catch (err) {
      notify(err.message || 'Failed to delete service.')
    }
  }

  // Gallery CRUD (Admin -> SQLite -> Live Frontend)
  async function addGalleryItem(item) {
    try {
      const created = await apiFetch('/api/gallery', {
        method: 'POST',
        body: JSON.stringify(item)
      })
      state.gallery.unshift(created)
      persist('empire_gallery_v1', state.gallery)
      notify(`Saved "${created.title}" to gallery database.`)
      return created
    } catch (err) {
      notify(err.message || 'Failed to add gallery photo.')
      return null
    }
  }

  async function updateGalleryItem(id, patch) {
    try {
      const updated = await apiFetch(`/api/gallery/${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify(patch)
      })
      const idx = state.gallery.findIndex((g) => g.id === id)
      if (idx !== -1) state.gallery[idx] = updated
      persist('empire_gallery_v1', state.gallery)
      notify(`Updated "${updated.title}" in database.`)
      return updated
    } catch (err) {
      notify(err.message || 'Failed to update gallery item.')
      return null
    }
  }

  async function deleteGalleryItem(id) {
    try {
      await apiFetch(`/api/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' })
      state.gallery = state.gallery.filter((g) => g.id !== id)
      persist('empire_gallery_v1', state.gallery)
      notify('Gallery photo deleted from database.')
    } catch (err) {
      notify(err.message || 'Failed to delete photo.')
    }
  }

  // Contact Messages (Frontend -> SQLite -> Admin Inbox)
  async function saveMessage(msg) {
    try {
      const created = await apiFetch('/api/messages', {
        method: 'POST',
        body: JSON.stringify(msg)
      })
      state.messages.unshift(created)
      persist('empire_messages_v1', state.messages)
      return created
    } catch {
      const fallback = {
        id: `MSG-${Date.now().toString().slice(-5)}`,
        created: new Date().toLocaleString(),
        read: false,
        ...msg
      }
      state.messages.unshift(fallback)
      persist('empire_messages_v1', state.messages)
      return fallback
    }
  }

  async function markMessageRead(id) {
    try {
      await apiFetch(`/api/messages/${encodeURIComponent(id)}/read`, { method: 'PATCH' })
      const found = state.messages.find((m) => m.id === id)
      if (found) found.read = true
      persist('empire_messages_v1', state.messages)
    } catch (err) {
      notify(err.message || 'Could not update message.')
    }
  }

  async function deleteMessage(id) {
    try {
      await apiFetch(`/api/messages/${encodeURIComponent(id)}`, { method: 'DELETE' })
      state.messages = state.messages.filter((m) => m.id !== id)
      persist('empire_messages_v1', state.messages)
      notify('Message deleted from database.')
    } catch (err) {
      notify(err.message || 'Could not delete message.')
    }
  }

  function setPrefill(payload) {
    state.prefill = { ...payload, _ts: Date.now() }
  }

  // Admin Auth
  async function loginAdmin(username, password) {
    try {
      const data = await apiFetch('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      })
      state.adminToken = data.token
      state.adminUser = data.username
      persist('empire_admin_token', data.token)
      persist('empire_admin_user', data.username)
      await hydrateFromApi()
      notify('Signed in to Admin Panel (SQLite connected).')
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  async function changeAdminPassword(currentPassword, newPassword) {
    try {
      await apiFetch('/api/admin/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      })
      notify('Admin password updated in database.')
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err.message }
    }
  }

  async function logoutAdmin() {
    try {
      await apiFetch('/api/admin/logout', { method: 'POST' })
    } catch {
      // ignore
    }
    state.adminToken = ''
    state.adminUser = ''
    persist('empire_admin_token', '')
    persist('empire_admin_user', '')
    notify('Signed out of Admin Panel.')
  }

  const totalCartCount = computed(() => state.cart.reduce((sum, item) => sum + item.qty, 0))
  const activeServices = computed(() => state.services.filter((s) => s.active !== false))
  const isAdminLoggedIn = computed(() => Boolean(state.adminToken))

  return {
    state,
    totalCartCount,
    activeServices,
    isAdminLoggedIn,
    notify,
    applyTheme,
    toggleTheme,
    hydrateFromApi,
    openCartDrawer,
    closeCartDrawer,
    addToCart,
    incrementCartItem,
    decrementCartItem,
    updateCartItem,
    removeCartItem,
    clearCart,
    saveOrder,
    updateOrderItem,
    updateOrderStatus,
    deleteOrder,
    addServiceItem,
    updateServiceItem,
    deleteServiceItem,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    saveMessage,
    markMessageRead,
    deleteMessage,
    setPrefill,
    loginAdmin,
    changeAdminPassword,
    logoutAdmin
  }
}
