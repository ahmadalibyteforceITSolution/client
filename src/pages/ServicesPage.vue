<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Zap,
  Lightbulb,
  Plug,
  Camera,
  Lock,
  Wifi,
  Hammer,
  Wrench,
  ShieldCheck,
  Check,
  Search,
  Plus,
  Minus,
  ShoppingCart
} from 'lucide-vue-next'
import { SERVICE_CATEGORIES, SERVICE_CATEGORY_IMAGES } from '../data/siteData'
import { useAppStore } from '../stores/appStore'

const {
  state,
  activeServices,
  totalCartCount,
  addToCart,
  incrementCartItem,
  decrementCartItem,
  openCartDrawer
} = useAppStore()

function getCartIndex(title) {
  return state.cart.findIndex((i) => i.service === title)
}

function getServiceBg(svc) {
  return svc.image || SERVICE_CATEGORY_IMAGES[svc.category] || SERVICE_CATEGORY_IMAGES.Electrical
}

const searchQuery = ref('')
const activeCategory = ref('All')
const qtyMap = ref({})

const iconMap = {
  zap: Zap,
  lightbulb: Lightbulb,
  plug: Plug,
  camera: Camera,
  lock: Lock,
  wifi: Wifi,
  hammer: Hammer,
  wrench: Wrench,
  shieldCheck: ShieldCheck
}

function getQty(id) {
  return qtyMap.value[id] || 1
}

function setQty(id, val) {
  qtyMap.value[id] = Math.max(1, Number(val) || 1)
}

const filteredServices = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return activeServices.value.filter((svc) => {
    const matchCat = activeCategory.value === 'All' || svc.category === activeCategory.value
    if (!matchCat) return false
    if (!q) return true
    return (
      svc.title.toLowerCase().includes(q) ||
      svc.description.toLowerCase().includes(q) ||
      svc.category.toLowerCase().includes(q)
    )
  })
})
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container hero-bar">
        <div>
          <span class="tecture-tag">LIVE DATABASE CATALOG</span>
          <h1 class="page-h1">We Install &amp; Repair</h1>
          <p class="page-sub">Search or filter, set quantity, and add services directly to your cart.</p>
        </div>
        <button type="button" class="btn-pill btn-ice" @click="openCartDrawer">
          <ShoppingCart :size="15" />
          <span>View Cart ({{ totalCartCount }})</span>
        </button>
      </div>
    </section>

    <section class="section-pad">
      <div class="container">
        <div class="controls-bar">
          <div class="filter-pills">
            <button
              v-for="cat in SERVICE_CATEGORIES"
              :key="cat"
              type="button"
              class="filter-pill"
              :class="{ active: activeCategory === cat }"
              @click="activeCategory = cat"
            >
              {{ cat }}
            </button>
          </div>

          <div class="search-wrap">
            <Search :size="16" class="search-ic" />
            <input
              v-model="searchQuery"
              type="search"
              placeholder="Search services…"
              class="field-input search-in"
            />
          </div>
        </div>

        <div class="services-grid">
          <article v-for="svc in filteredServices" :key="svc.id" class="tecture-card service-card">
            <div class="svc-hover-bg" :style="{ backgroundImage: `url(${getServiceBg(svc)})` }" aria-hidden="true"></div>
            <div class="svc-hover-scrim" aria-hidden="true"></div>
            <div class="svc-inner">
            <div class="svc-top">
              <span class="svc-cat">{{ svc.category }}</span>
              <span class="svc-ic"><component :is="iconMap[svc.icon] || Zap" :size="20" /></span>
            </div>
            <h2 class="svc-title">{{ svc.title }}</h2>
            <p class="svc-desc">{{ svc.description }}</p>

            <ul class="svc-features">
              <li v-for="feat in svc.features" :key="feat">
                <Check :size="14" class="feat-ic" />
                <span>{{ feat }}</span>
              </li>
            </ul>

            <div v-if="getCartIndex(svc.title) !== -1" class="card-in-cart-row">
              <div class="inline-stepper">
                <button type="button" aria-label="Decrease" @click="decrementCartItem(getCartIndex(svc.title))">
                  <Minus :size="14" />
                </button>
                <span>{{ state.cart[getCartIndex(svc.title)].qty }} in Cart</span>
                <button type="button" aria-label="Increase" @click="incrementCartItem(getCartIndex(svc.title))">
                  <Plus :size="14" />
                </button>
              </div>
              <button type="button" class="btn-pill btn-outline view-cart-mini" @click="openCartDrawer">
                <ShoppingCart :size="14" />
                <span>Cart</span>
              </button>
            </div>
            <div v-else class="card-cart-row">
              <input
                type="number"
                min="1"
                max="99"
                :value="getQty(svc.id)"
                class="field-input qty-in"
                aria-label="Quantity"
                @input="setQty(svc.id, $event.target.value)"
              />
              <button
                type="button"
                class="btn-pill btn-primary add-btn"
                @click="addToCart(svc.title, getQty(svc.id), true)"
              >
                <Plus :size="14" />
                <span>Add to Cart</span>
              </button>
            </div>
            </div>
          </article>
        </div>

        <div v-if="!filteredServices.length" class="empty-state">
          <p>No services match your search. Try another filter or go straight to the Order Generator.</p>
          <RouterLink to="/cart" class="btn-pill btn-primary">Go to Order Generator</RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 4.9rem; }
.page-hero-band { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 4rem 0 3.25rem; }
.hero-bar { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; }
.page-h1 { font-size: clamp(2.1rem, 4.2vw, 3.4rem); color: #ffffff; margin-top: 0.65rem; }
.page-sub { color: #c4d7f2; margin-top: 0.5rem; }
.controls-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 2.25rem; }
.filter-pills { display: flex; flex-wrap: wrap; gap: 0.55rem; }
.filter-pill { padding: 0.55rem 1.1rem; border-radius: 999px; border: 1px solid var(--border-line); background: var(--bg-paper); color: var(--text-ink); font-size: 0.75rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; }
.filter-pill.active, .filter-pill:hover { background: var(--blue-primary); border-color: var(--blue-primary); color: #ffffff; }
.search-wrap { position: relative; min-width: 260px; }
.search-ic { position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
.search-in { padding-left: 2.35rem; }
.services-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
@media (min-width: 768px) { .services-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1120px) { .services-grid { grid-template-columns: repeat(3, 1fr); } }
.service-card { position: relative; overflow: hidden; padding: 1.85rem; display: flex; flex-direction: column; }
.svc-hover-bg { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; transform: scale(1.02); transition: opacity 0.45s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); z-index: 0; }
.svc-hover-scrim { position: absolute; inset: 0; background: linear-gradient(155deg, rgba(6, 17, 36, 0.86) 0%, rgba(13, 42, 87, 0.76) 100%); opacity: 0; transition: opacity 0.45s ease; z-index: 1; }
.svc-inner { position: relative; z-index: 2; display: flex; flex-direction: column; flex: 1; }
.service-card:hover .svc-hover-bg { opacity: 1; transform: scale(1.08); }
.service-card:hover .svc-hover-scrim { opacity: 1; }
.service-card:hover .svc-cat { color: #93c5fd; }
.service-card:hover .svc-ic { background: rgba(96, 165, 250, 0.22); color: #ffffff; border: 1px solid rgba(147, 197, 253, 0.35); }
.service-card:hover .svc-title { color: #ffffff; }
.service-card:hover .svc-desc { color: #dbeafe; }
.service-card:hover .svc-features { color: #f0f6ff; }
.service-card:hover .feat-ic { color: #60a5fa; }
.service-card:hover .qty-in { background: rgba(255, 255, 255, 0.14); border-color: rgba(147, 197, 253, 0.4); color: #ffffff; }
.service-card:hover .inline-stepper { background: rgba(13, 42, 87, 0.75); border-color: #93c5fd; }
.service-card:hover .inline-stepper span,
.service-card:hover .inline-stepper button { color: #ffffff; }
.service-card:hover .view-cart-mini { border-color: rgba(147, 197, 253, 0.55); color: #ffffff; background: rgba(255, 255, 255, 0.1); }
.svc-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.1rem; }
.svc-cat { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--blue-primary); }
.svc-ic { width: 2.85rem; height: 2.85rem; border-radius: 0.8rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; }
.svc-title { font-size: 1.4rem; }
.svc-desc { font-size: 0.9rem; color: var(--text-muted); margin-top: 0.6rem; }
.svc-features { list-style: none; padding: 0; margin: 1.2rem 0 1.6rem; display: grid; gap: 0.45rem; font-size: 0.84rem; }
.svc-features li { display: flex; align-items: center; gap: 0.5rem; }
.feat-ic { color: var(--blue-primary); flex-shrink: 0; }
.card-cart-row { margin-top: auto; display: flex; gap: 0.6rem; }
.card-in-cart-row { margin-top: auto; display: flex; gap: 0.6rem; align-items: center; }
.inline-stepper { flex: 1; display: flex; align-items: center; justify-content: space-between; border: 1.5px solid var(--blue-primary); border-radius: 999px; background: var(--blue-tint); overflow: hidden; height: 2.65rem; }
.inline-stepper button { width: 2.4rem; height: 100%; border: none; background: transparent; color: var(--blue-primary); display: grid; place-items: center; cursor: pointer; }
.inline-stepper button:hover { background: var(--blue-primary); color: #ffffff; }
.inline-stepper span { font-size: 0.76rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--blue-primary); }
.view-cart-mini { padding: 0.62rem 1rem; }
.qty-in { width: 4.5rem; text-align: center; }
.add-btn { flex: 1; }
.empty-state { text-align: center; padding: 3rem 1rem; color: var(--text-muted); display: grid; gap: 1rem; justify-items: center; }
</style>
