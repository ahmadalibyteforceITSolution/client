<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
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
  Award,
  Clock,
  FileText,
  Check,
  Search,
  Plus,
  ArrowRight,
  Phone,
  MessageCircle,
  X
} from 'lucide-vue-next'
import SiteHeader from './components/SiteHeader.vue'
import HeroSection from './components/HeroSection.vue'
import OrderGeneratorSection from './components/OrderGeneratorSection.vue'
import ContactAndLegalSection from './components/ContactAndLegalSection.vue'
import BlueBulbCursor from './components/BlueBulbCursor.vue'
import {
  SITE,
  ABOUT,
  WHY_CHOOSE_US,
  SERVICE_CATEGORIES,
  SERVICES,
  GALLERY_ITEMS
} from './data/siteData'

const theme = ref('light')
const cart = ref([])
const orders = ref([])
const prefill = ref(null)

// Services search & filter
const serviceSearch = ref('')
const activeCategory = ref('All')

// Gallery lightbox
const activePhoto = ref(null)

// Toast notification
const toastMsg = ref('')
let toastTimer = null

function showToast(msg) {
  toastMsg.value = msg
  if (toastTimer) clearTimeout(toastTimer)
  toastTimer = setTimeout(() => {
    toastMsg.value = ''
  }, 3200)
}

function applyTheme(next) {
  theme.value = next
  document.documentElement.setAttribute('data-theme', next)
  localStorage.setItem('empire_theme', next)
}

function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
}

function persistCart() {
  localStorage.setItem('empire_cart', JSON.stringify(cart.value))
}

function persistOrders() {
  localStorage.setItem('empire_orders', JSON.stringify(orders.value))
}

function addServiceToCart(serviceTitle) {
  const existing = cart.value.find((item) => item.service === serviceTitle)
  if (existing) {
    existing.qty += 1
  } else {
    cart.value.push({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      service: serviceTitle,
      qty: 1,
      notes: ''
    })
  }
  persistCart()
  showToast(`Added "${serviceTitle}" to your order.`)
}

function removeCartItem(index) {
  cart.value.splice(index, 1)
  persistCart()
}

function clearCart() {
  cart.value = []
  persistCart()
  showToast('Cleared all services from your order.')
}

function updateCartItem(index, patch) {
  cart.value[index] = { ...cart.value[index], ...patch }
  persistCart()
}

function saveOrder(order) {
  orders.value.unshift(order)
  persistOrders()
}

function deleteOrder(id) {
  orders.value = orders.value.filter((o) => o.id !== id)
  persistOrders()
  showToast(`Deleted order ${id}.`)
}

function handleQuickEstimate(payload) {
  if (payload.service) {
    addServiceToCart(payload.service)
  }
  prefill.value = { ...payload, _ts: Date.now() }
  const orderEl = document.getElementById('order')
  if (orderEl) orderEl.scrollIntoView({ behavior: 'smooth' })
}

const filteredServices = computed(() => {
  const q = serviceSearch.value.trim().toLowerCase()
  return SERVICES.filter((svc) => {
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

const totalCartCount = computed(() => cart.value.reduce((sum, item) => sum + item.qty, 0))

const iconMap = {
  zap: Zap,
  lightbulb: Lightbulb,
  plug: Plug,
  camera: Camera,
  lock: Lock,
  wifi: Wifi,
  hammer: Hammer,
  wrench: Wrench,
  shieldCheck: ShieldCheck,
  award: Award,
  clock: Clock,
  shield: ShieldCheck,
  fileText: FileText
}

gsap.registerPlugin(ScrollTrigger)

const appRoot = ref(null)
let scrollCtx = null

onMounted(async () => {
  const savedTheme = localStorage.getItem('empire_theme')
  applyTheme(savedTheme === 'dark' ? 'dark' : 'light')

  try {
    const savedCart = JSON.parse(localStorage.getItem('empire_cart') || '[]')
    if (Array.isArray(savedCart)) cart.value = savedCart
  } catch {
    cart.value = []
  }

  try {
    const savedOrders = JSON.parse(localStorage.getItem('empire_orders') || '[]')
    if (Array.isArray(savedOrders)) orders.value = savedOrders
  } catch {
    orders.value = []
  }

  await nextTick()
  scrollCtx = gsap.context(() => {
    const revealGroup = (selector, triggerSelector, stagger = 0.09, y = 32) => {
      const els = gsap.utils.toArray(selector)
      if (!els.length) return
      gsap.from(els, {
        y,
        opacity: 0,
        duration: 0.75,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: triggerSelector || els[0],
          start: 'top 86%',
          once: true
        }
      })
    }

    revealGroup('.overlap-bar', '.overlap-bar', 0, 26)
    revealGroup('.about-media-wrap, .about-copy', '#about', 0.14, 34)
    revealGroup('.why-card', '#why', 0.1, 30)
    revealGroup('.service-card', '#services', 0.08, 30)
    revealGroup('.portfolio-card', '#gallery', 0.1, 34)
    revealGroup('.suite-card', '#order', 0, 30)
    revealGroup('.area-chip', '#areas', 0.05, 22)
    revealGroup('.navy-banner', '.navy-banner', 0, 32)
    revealGroup('.faq-item', '#faq', 0.08, 24)
    revealGroup('.contact-info-card, .contact-form-card', '#contact', 0.12, 30)
  }, appRoot.value)
})

onUnmounted(() => {
  if (scrollCtx) scrollCtx.revert()
})
</script>

<template>
  <div ref="appRoot" class="app-shell">
    <BlueBulbCursor />
    <SiteHeader
      :theme="theme"
      :cart-count="totalCartCount"
      @toggle-theme="toggleTheme"
    />

    <main>
      <!-- Hero + Floating Overlap Bar + Editorial Marquee -->
      <HeroSection @quick-estimate="handleQuickEstimate" />

      <!-- About Us Split Section (HQ Design Studio Split Layout) -->
      <section id="about" class="section-pad">
        <div class="container">
          <div class="about-grid">
            <div class="about-media-wrap">
              <div class="about-photo-frame">
                <img
                  src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
                  alt="Empire Electric & Renovation Inc. Brooklyn craftsmanship"
                  class="about-photo"
                />
              </div>
              <div class="about-float-badge">
                <span class="badge-num">NY 11230</span>
                <span class="badge-label">BROOKLYN LICENSED &amp; INSURED</span>
              </div>
            </div>

            <div class="about-copy">
              <span class="tecture-tag">{{ ABOUT.sub }}</span>
              <h2 class="section-title">{{ ABOUT.heading }}</h2>

              <p v-for="para in ABOUT.paragraphs" :key="para" class="about-para">
                {{ para }}
              </p>

              <div class="about-mini-grid">
                <div class="about-mini-card">
                  <Zap :size="18" class="mini-icon" />
                  <div>
                    <h4>Electrical &amp; Lighting</h4>
                    <p>Safe residential &amp; commercial installations.</p>
                  </div>
                </div>
                <div class="about-mini-card">
                  <Camera :size="18" class="mini-icon" />
                  <div>
                    <h4>CCTV &amp; Security</h4>
                    <p>Clean camera and intercom protection.</p>
                  </div>
                </div>
                <div class="about-mini-card">
                  <Wifi :size="18" class="mini-icon" />
                  <div>
                    <h4>Networking</h4>
                    <p>Reliable structured cabling &amp; Wi-Fi.</p>
                  </div>
                </div>
                <div class="about-mini-card">
                  <Hammer :size="18" class="mini-icon" />
                  <div>
                    <h4>Renovation</h4>
                    <p>Careful remodeling &amp; property maintenance.</p>
                  </div>
                </div>
              </div>

              <div class="about-ctas">
                <a href="#order" class="btn-pill btn-primary">
                  <span>Get a Free Estimate</span>
                  <ArrowRight :size="14" />
                </a>
                <a :href="SITE.phones[0].href" class="btn-pill btn-outline">
                  <Phone :size="14" />
                  <span>Call {{ SITE.phones[0].display }}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Why Choose Us — HQ Design 4-Column Workflow Band -->
      <section id="why" class="section-pad section-band">
        <div class="container">
          <div class="centered-head">
            <span class="tecture-tag">OUR STANDARD</span>
            <h2 class="section-title">{{ WHY_CHOOSE_US.heading }}</h2>
            <p class="section-sub">{{ WHY_CHOOSE_US.sub }}</p>
          </div>

          <div class="why-grid">
            <article v-for="card in WHY_CHOOSE_US.cards" :key="card.title" class="tecture-card why-card">
              <div class="why-top">
                <span class="why-icon-box">
                  <component :is="iconMap[card.icon]" :size="20" />
                </span>
                <span class="why-step">{{ card.step }}</span>
              </div>
              <h3 class="why-title">{{ card.title }}</h3>
              <p class="why-desc">{{ card.description }}</p>
            </article>
          </div>
        </div>
      </section>

      <!-- Services Section ("We Install & Repair") — HQ Design 3-Col .tecture-card Grid -->
      <section id="services" class="section-pad">
        <div class="container">
          <div class="section-header-bar">
            <div>
              <span class="tecture-tag">SPECIALIZED SERVICES</span>
              <h2 class="section-title">We Install &amp; Repair</h2>
              <p class="section-sub">Search or filter, then add services to your order.</p>
            </div>

            <div class="services-search-wrap">
              <Search :size="16" class="svc-search-icon" />
              <input
                id="search"
                v-model="serviceSearch"
                type="search"
                placeholder="Search services…"
                aria-label="Search services"
                class="field-input svc-search-input"
              />
            </div>
          </div>

          <!-- Category Filter Pills -->
          <div id="filters" class="filter-pills">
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

          <!-- 3-Column Editorial Service Cards -->
          <div id="cards" class="services-grid">
            <article
              v-for="svc in filteredServices"
              :key="svc.id"
              class="tecture-card service-card"
            >
              <div class="svc-card-top">
                <span class="svc-cat-label">{{ svc.category }}</span>
                <span class="svc-icon-badge">
                  <component :is="iconMap[svc.icon]" :size="20" />
                </span>
              </div>

              <h3 class="svc-title">{{ svc.title }}</h3>
              <p class="svc-desc">{{ svc.description }}</p>

              <ul class="svc-features">
                <li v-for="feat in svc.features" :key="feat">
                  <Check :size="14" class="feat-check" />
                  <span>{{ feat }}</span>
                </li>
              </ul>

              <button
                type="button"
                class="btn-pill btn-outline svc-add-btn"
                @click="addServiceToCart(svc.title)"
              >
                <Plus :size="14" />
                <span>Add to Order</span>
              </button>
            </article>
          </div>
        </div>
      </section>

      <!-- Gallery ("Our Work Areas") — HQ Design Clean 4:5 Portfolio Showcase -->
      <section id="gallery" class="section-pad section-band">
        <div class="container">
          <div class="section-header-bar">
            <div>
              <span class="tecture-tag">PORTFOLIO SHOWCASE</span>
              <h2 class="section-title">Our Work Areas</h2>
              <p class="section-sub">Tap a photo to enlarge.</p>
            </div>
            <a href="#order" class="btn-pill btn-primary">
              <span>Request Similar Project</span>
              <ArrowRight :size="14" />
            </a>
          </div>

          <div id="gal" class="portfolio-grid">
            <article
              v-for="item in GALLERY_ITEMS"
              :key="item.id"
              class="portfolio-card"
              tabindex="0"
              role="button"
              @click="activePhoto = item"
              @keydown.enter="activePhoto = item"
            >
              <div class="portfolio-img-wrap">
                <img :src="item.image" :alt="item.title" class="portfolio-img" loading="lazy" />
              </div>
              <div class="portfolio-meta">
                <div>
                  <h3 class="portfolio-title">{{ item.title }}</h3>
                  <span class="portfolio-cat">{{ item.category }}</span>
                </div>
                <span class="portfolio-loc">{{ item.location }}</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- Order Generator & My Orders -->
      <OrderGeneratorSection
        :cart="cart"
        :orders="orders"
        :prefill="prefill"
        @add-service="addServiceToCart"
        @remove-cart-item="removeCartItem"
        @clear-cart="clearCart"
        @update-cart-item="updateCartItem"
        @save-order="saveOrder"
        @delete-order="deleteOrder"
        @notify="showToast"
      />

      <!-- Service Areas, Dark Navy Banner, FAQ, Contact, Privacy & Terms, Footer -->
      <ContactAndLegalSection @notify="showToast" />
    </main>

    <!-- Desktop Floating Quick Actions (Matching Empire Electric & HQ Design) -->
    <div class="floating-fabs">
      <a
        id="wafloat"
        :href="`https://wa.me/${SITE.phones[0].wa}`"
        target="_blank"
        rel="noopener"
        class="fab-btn fab-wa"
        aria-label="WhatsApp"
        title="Chat on WhatsApp"
      >
        <MessageCircle :size="20" />
      </a>
      <a
        :href="SITE.phones[0].href"
        class="fab-btn fab-call"
        aria-label="Call"
        title="Call 929-410-0388"
      >
        <Phone :size="20" />
      </a>
    </div>

    <!-- Gallery Lightbox Modal -->
    <div v-if="activePhoto" class="lightbox-backdrop" @click.self="activePhoto = null">
      <div class="lightbox-dialog" role="dialog" aria-modal="true">
        <button
          type="button"
          class="lightbox-close"
          aria-label="Close photo"
          @click="activePhoto = null"
        >
          <X :size="20" />
        </button>
        <img :src="activePhoto.image" :alt="activePhoto.title" class="lightbox-img" />
        <div class="lightbox-caption">
          <div>
            <h3>{{ activePhoto.title }}</h3>
            <p>{{ activePhoto.caption }}</p>
          </div>
          <span class="lightbox-loc">{{ activePhoto.location }}</span>
        </div>
      </div>
    </div>

    <!-- Live Toast Notification -->
    <div v-if="toastMsg" class="toast-banner" role="status">
      {{ toastMsg }}
    </div>
  </div>
</template>

<style scoped>
/* About Us Split Layout */
.about-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.75rem;
  align-items: center;
}

@media (min-width: 1024px) {
  .about-grid {
    grid-template-columns: 1fr 1fr;
    gap: 4rem;
  }
}

.about-media-wrap {
  position: relative;
}

.about-photo-frame {
  border-radius: 1.5rem;
  overflow: hidden;
  border: 1px solid var(--border-line);
  height: 430px;
  box-shadow: var(--shadow-elevated);
}

.about-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.7s ease;
}

.about-photo-frame:hover .about-photo {
  transform: scale(1.04);
}

.about-float-badge {
  position: absolute;
  right: 1.25rem;
  bottom: -1.25rem;
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
  border-radius: 1rem;
  padding: 1rem 1.35rem;
  box-shadow: var(--shadow-elevated);
  display: flex;
  flex-direction: column;
}

.badge-num {
  font-family: var(--font-display);
  font-size: 1.65rem;
  color: var(--blue-primary);
  line-height: 1.1;
}

.badge-label {
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.about-para {
  color: var(--text-muted);
  font-size: 1rem;
  margin-top: 1.1rem;
  line-height: 1.75;
}

.about-mini-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
  margin-top: 1.75rem;
}

@media (min-width: 540px) {
  .about-mini-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.about-mini-card {
  display: flex;
  gap: 0.75rem;
  padding: 1rem;
  border-radius: 0.85rem;
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
}

.mini-icon {
  color: var(--blue-primary);
  flex-shrink: 0;
  margin-top: 0.15rem;
}

.about-mini-card h4 {
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-ink);
}

.about-mini-card p {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-top: 0.2rem;
}

.about-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 2rem;
}

/* Why Choose Us 4-Column Band */
.centered-head {
  text-align: center;
  max-width: 42rem;
  margin: 0 auto 2.75rem;
}

.centered-head .section-sub {
  margin-left: auto;
  margin-right: auto;
}

.why-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.25rem;
}

@media (min-width: 640px) {
  .why-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .why-grid {
    grid-template-columns: repeat(4, 1fr);
  }
}

.why-card {
  padding: 1.75rem;
}

.why-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.35rem;
}

.why-icon-box {
  width: 3rem;
  height: 3rem;
  border-radius: 0.85rem;
  background: var(--blue-tint);
  color: var(--blue-primary);
  display: grid;
  place-items: center;
  transition: all 0.25s ease;
}

.why-card:hover .why-icon-box {
  background: var(--blue-primary);
  color: #ffffff;
}

.why-step {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-faint);
}

.why-title {
  font-size: 1.3rem;
  color: var(--text-ink);
}

.why-desc {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-top: 0.6rem;
}

/* Services Grid */
.services-search-wrap {
  position: relative;
  min-width: 260px;
}

.svc-search-icon {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.svc-search-input {
  padding-left: 2.4rem;
}

.filter-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-bottom: 2rem;
}

.filter-pill {
  padding: 0.55rem 1.15rem;
  border-radius: 999px;
  border: 1px solid var(--border-line);
  background: var(--bg-paper);
  color: var(--text-ink);
  font-size: 0.76rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-pill.active,
.filter-pill:hover {
  background: var(--blue-primary);
  border-color: var(--blue-primary);
  color: #ffffff;
}

.services-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .services-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1120px) {
  .services-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.service-card {
  padding: 1.85rem;
  display: flex;
  flex-direction: column;
}

.svc-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.15rem;
}

.svc-cat-label {
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--blue-primary);
}

.svc-icon-badge {
  width: 2.9rem;
  height: 2.9rem;
  border-radius: 0.85rem;
  background: var(--blue-tint);
  color: var(--blue-primary);
  display: grid;
  place-items: center;
}

.svc-title {
  font-size: 1.4rem;
  color: var(--text-ink);
}

.svc-desc {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-top: 0.65rem;
}

.svc-features {
  list-style: none;
  padding: 0;
  margin: 1.25rem 0 1.6rem;
  display: grid;
  gap: 0.5rem;
  font-size: 0.84rem;
  color: var(--text-ink);
}

.svc-features li {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.feat-check {
  color: var(--blue-primary);
  flex-shrink: 0;
}

.svc-add-btn {
  margin-top: auto;
  width: 100%;
}

/* Portfolio Showcase (HQ Design 4:5 Editorial Cards) */
.portfolio-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem 1.75rem;
}

@media (min-width: 640px) {
  .portfolio-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (min-width: 1024px) {
  .portfolio-grid {
    grid-template-columns: repeat(3, 1fr);
  }
}

.portfolio-card {
  cursor: pointer;
  outline: none;
}

.portfolio-img-wrap {
  aspect-ratio: 4 / 5;
  border-radius: 0.6rem;
  overflow: hidden;
  background: var(--bg-subtle);
  border: 1px solid var(--border-line);
}

.portfolio-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1);
}

.portfolio-card:hover .portfolio-img {
  transform: scale(1.05);
}

.portfolio-meta {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1rem;
}

.portfolio-title {
  font-size: 1.2rem;
  color: var(--text-ink);
}

.portfolio-cat {
  display: block;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--blue-primary);
  margin-top: 0.25rem;
}

.portfolio-loc {
  font-size: 0.78rem;
  color: var(--text-muted);
  white-space: nowrap;
}

/* Floating FABs (Desktop — bottom-left like HQ Design to avoid right-side controls) */
.floating-fabs {
  position: fixed;
  left: 1.5rem;
  bottom: 1.5rem;
  z-index: 50;
  display: none;
  flex-direction: column;
  gap: 0.7rem;
}

@media (min-width: 768px) {
  .floating-fabs {
    display: flex;
  }
}

.fab-btn {
  width: 3.1rem;
  height: 3.1rem;
  border-radius: 999px;
  display: grid;
  place-items: center;
  color: #ffffff;
  box-shadow: 0 14px 32px -10px rgba(7, 17, 33, 0.55);
  transition: transform 0.2s ease;
}

.fab-btn:hover {
  transform: translateY(-2px) scale(1.04);
}

.fab-wa {
  background: var(--blue-primary);
}

.fab-call {
  background: var(--blue-deep);
  border: 1px solid rgba(147, 197, 253, 0.35);
}

/* Lightbox */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 100;
  background: rgba(5, 13, 28, 0.86);
  backdrop-filter: blur(8px);
  display: grid;
  place-items: center;
  padding: 1.5rem;
}

.lightbox-dialog {
  position: relative;
  max-width: 900px;
  width: 100%;
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
  border-radius: 1.2rem;
  overflow: hidden;
  box-shadow: var(--shadow-elevated);
}

.lightbox-close {
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(7, 17, 33, 0.75);
  color: #ffffff;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.lightbox-img {
  width: 100%;
  max-height: 68vh;
  object-fit: cover;
}

.lightbox-caption {
  padding: 1.25rem 1.5rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.lightbox-caption h3 {
  font-size: 1.35rem;
}

.lightbox-caption p {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.lightbox-loc {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--blue-primary);
}

/* Toast */
.toast-banner {
  position: fixed;
  left: 50%;
  bottom: 4.5rem;
  transform: translateX(-50%);
  z-index: 110;
  background: var(--blue-deep);
  color: #ffffff;
  border: 1px solid rgba(147, 197, 253, 0.35);
  padding: 0.75rem 1.35rem;
  border-radius: 999px;
  font-size: 0.85rem;
  font-weight: 500;
  box-shadow: var(--shadow-elevated);
}
</style>
