<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { RouterLink } from 'vue-router'
import gsap from 'gsap'
import { useAppStore } from '../stores/appStore'
import {
  Zap,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Settings,
  Clock,
  Building2,
  Phone,
  MessageCircle,
  MapPin
} from 'lucide-vue-next'
import {
  SITE,
  HERO_SLIDES,
  TRUST_BAR,
  MARQUEE_ITEMS,
  SERVICE_AREAS,
  SERVICES,
  PROPERTY_TYPES
} from '../data/siteData'

const emit = defineEmits(['quick-estimate'])
const { activeServices } = useAppStore()

const activeIndex = ref(0)
let slideTimer = null

const quickForm = ref({
  name: '',
  phone: '',
  service: SERVICES[0].title,
  property: PROPERTY_TYPES[0],
  neighborhood: SERVICE_AREAS.neighborhoods[0]
})

function nextSlide() {
  activeIndex.value = (activeIndex.value + 1) % HERO_SLIDES.length
}

function prevSlide() {
  activeIndex.value = (activeIndex.value - 1 + HERO_SLIDES.length) % HERO_SLIDES.length
}

function setSlide(idx) {
  activeIndex.value = idx
}

function submitQuickDesk() {
  emit('quick-estimate', { ...quickForm.value })
}

const heroRoot = ref(null)
let gsapCtx = null

onMounted(() => {
  slideTimer = setInterval(nextSlide, 6500)
  gsapCtx = gsap.context(() => {
    const tl = gsap.timeline({ defaults: { ease: 'power3.out', duration: 0.85 } })
    tl.from('.hero-top-strip', { y: -18, opacity: 0, duration: 0.65 })
      .from('.hero-title', { y: 34, opacity: 0 }, '-=0.35')
      .from('.hero-script', { y: 20, opacity: 0, duration: 0.65 }, '-=0.5')
      .from('.hero-lead, .hero-body', { y: 22, opacity: 0, stagger: 0.1 }, '-=0.45')
      .from('.hero-ctas > *', { y: 18, opacity: 0, stagger: 0.1, clearProps: 'transform' }, '-=0.45')
      .from('.trust-chip', { y: 14, opacity: 0, stagger: 0.07, duration: 0.55 }, '-=0.4')
      .from('.hero-desk-card', { y: 30, opacity: 0, scale: 0.97, duration: 0.9, clearProps: 'transform' }, '-=0.85')
      .from('.hero-bottom-strip', { y: 18, opacity: 0, duration: 0.65 }, '-=0.45')
  }, heroRoot.value)
})

onUnmounted(() => {
  if (slideTimer) clearInterval(slideTimer)
  if (gsapCtx) gsapCtx.revert()
})
</script>

<template>
  <div ref="heroRoot">
  <!-- Full-bleed Dark Editorial Hero matching HQ Design Services -->
  <section id="home" class="hero-section">
    <!-- Ken Burns Background Slides -->
    <div class="hero-media">
      <div
        v-for="(slide, idx) in HERO_SLIDES"
        :key="slide.id"
        class="hero-slide"
        :class="{ active: idx === activeIndex }"
      >
        <img :src="slide.image" :alt="slide.alt" class="hero-img" />
      </div>
      <div class="hero-scrim-h"></div>
      <div class="hero-scrim-v"></div>
    </div>

    <div class="container hero-content">
      <!-- Top Status Strip matching HQ Design -->
      <div class="hero-top-strip">
        <div class="hero-pills">
          <span class="status-pill">
            <span class="pulse-dot"></span>
            {{ HERO_SLIDES[activeIndex].badge }}
          </span>
          <span class="cred-pill">
            <MapPin :size="13" />
            {{ SITE.location }} · Licensed &amp; Insured
          </span>
        </div>
        <span class="slide-counter">{{ HERO_SLIDES[activeIndex].id }} / 04</span>
      </div>

      <!-- 12-Col Main Split Grid -->
      <div class="hero-grid">
        <!-- Left Column (7 cols) -->
        <div class="hero-left">
          <h1 class="hero-title">
            Empire
            <span class="text-gradient-blue hero-title-line2">Electric &amp; Renovation Inc.</span>
          </h1>

          <p class="hero-script">{{ SITE.tagline }}</p>

          <p class="hero-lead">{{ SITE.heroSubheadline }}</p>
          <p class="hero-body">{{ SITE.heroBody }}</p>

          <div class="hero-ctas">
            <RouterLink to="/cart" class="btn-pill btn-ice hero-cta-main">
              <Zap :size="15" />
              <span>Get a Free Estimate</span>
            </RouterLink>
            <RouterLink to="/services" class="btn-pill btn-outline-light">
              <span>Explore Our Services</span>
              <ArrowRight :size="15" />
            </RouterLink>
          </div>

          <!-- 4 Exact Trust Bar Badges -->
          <div class="hero-trust-strip">
            <div v-for="item in TRUST_BAR" :key="item.title" class="trust-chip">
              <ShieldCheck v-if="item.icon === 'shield'" :size="15" class="trust-icon" />
              <Settings v-else-if="item.icon === 'settings'" :size="15" class="trust-icon" />
              <Clock v-else-if="item.icon === 'clock'" :size="15" class="trust-icon" />
              <Building2 v-else :size="15" class="trust-icon" />
              <span>{{ item.title }}</span>
            </div>
          </div>
        </div>

        <!-- Right Column (5 cols): HQ Design Glassmorphic Direct Estimate Desk -->
        <div class="hero-desk-card">
          <div class="desk-top">
            <span class="desk-badge">
              <span class="pulse-dot"></span>
              DIRECT ESTIMATE DESK
            </span>
            <a
              :href="`https://wa.me/${SITE.phones[0].wa}`"
              target="_blank"
              rel="noopener"
              class="desk-wa-pill"
            >
              <MessageCircle :size="14" />
              WhatsApp Desk
            </a>
          </div>

          <h2 class="desk-heading">Request a Free Brooklyn Estimate</h2>
          <p class="desk-sub">
            Call <strong>{{ SITE.phones[0].display }}</strong> or pre-fill your service request below.
          </p>

          <form class="desk-form" @submit.prevent="submitQuickDesk">
            <div class="desk-row-2">
              <input
                v-model="quickForm.name"
                type="text"
                placeholder="Your Full Name *"
                required
                class="desk-input"
              />
              <input
                v-model="quickForm.phone"
                type="tel"
                placeholder="Phone Number *"
                required
                class="desk-input"
              />
            </div>

            <div class="desk-row-2">
              <select v-model="quickForm.service" class="desk-select" aria-label="Select service">
                <option v-for="svc in activeServices" :key="svc.id" :value="svc.title">
                  {{ svc.title }}
                </option>
              </select>
              <select v-model="quickForm.neighborhood" class="desk-select" aria-label="Neighborhood">
                <option v-for="area in SERVICE_AREAS.neighborhoods" :key="area" :value="area">
                  {{ area }}, Brooklyn
                </option>
              </select>
            </div>

            <button type="submit" class="btn-pill btn-ice desk-submit">
              <span>Start Free Estimate Order</span>
              <ArrowRight :size="15" />
            </button>
          </form>

          <div class="desk-footer">
            <span>Free Estimates</span>
            <span>·</span>
            <span>Residential &amp; Commercial</span>
            <span>·</span>
            <span>Brooklyn NY 11230</span>
          </div>
        </div>
      </div>

      <!-- Bottom Hero Discipline Switcher matching HQ Design -->
      <div class="hero-bottom-strip">
        <div class="slide-tabs">
          <button
            v-for="(slide, idx) in HERO_SLIDES"
            :key="slide.id"
            type="button"
            class="slide-tab"
            :class="{ active: idx === activeIndex }"
            @click="setSlide(idx)"
          >
            <span class="slide-tab-num">{{ slide.id }}</span>
            <span>{{ slide.label }}</span>
          </button>
        </div>

        <div class="slide-arrows">
          <button type="button" class="arrow-btn" aria-label="Previous slide" @click="prevSlide">
            <ChevronLeft :size="18" />
          </button>
          <button type="button" class="arrow-btn" aria-label="Next slide" @click="nextSlide">
            <ChevronRight :size="18" />
          </button>
        </div>
      </div>
    </div>
  </section>

  <!-- HQ Design Floating Overlap Bar (-mt-8 z-20) -->
  <div class="container overlap-bar-wrap">
    <div class="overlap-bar">
      <div class="overlap-info">
        <span class="tecture-tag">BROOKLYN, NY 11230</span>
        <h2 class="overlap-title">Direct Line for Electrical, CCTV, Networking &amp; Renovation</h2>
      </div>
      <div class="overlap-actions">
        <a :href="SITE.phones[0].href" class="overlap-phone-card">
          <Phone :size="16" class="overlap-icon" />
          <div>
            <small>Primary Line</small>
            <strong>{{ SITE.phones[0].display }}</strong>
          </div>
        </a>
        <a :href="SITE.phones[1].href" class="overlap-phone-card">
          <Phone :size="16" class="overlap-icon" />
          <div>
            <small>Secondary Line</small>
            <strong>{{ SITE.phones[1].display }}</strong>
          </div>
        </a>
        <RouterLink to="/cart" class="btn-pill btn-primary">
          <span>Order Generator</span>
          <ArrowRight :size="14" />
        </RouterLink>
      </div>
    </div>
  </div>

  <!-- HQ Design Full-Width Infinite Editorial Marquee -->
  <div class="marquee-band" aria-hidden="true">
    <div class="marquee-track">
      <template v-for="repeat in 2" :key="repeat">
        <span v-for="item in MARQUEE_ITEMS" :key="`${repeat}-${item}`" class="marquee-item">
          <span>{{ item }}</span>
          <span class="marquee-dash">—</span>
        </span>
      </template>
    </div>
  </div>
  </div>
</template>

<style scoped>
.hero-section {
  position: relative;
  min-height: 640px;
  padding-top: 5.5rem;
  padding-bottom: 4rem;
  background: var(--blue-midnight);
  color: #f0f6ff;
  overflow: hidden;
  display: flex;
  align-items: center;
}

@media (min-width: 768px) {
  .hero-section {
    min-height: 760px;
    padding-top: 6.5rem;
    padding-bottom: 5rem;
  }
}

.hero-media {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.hero-slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity 0.9s ease;
}

.hero-slide.active {
  opacity: 1;
}

.hero-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  animation: heroKen 14s ease-out infinite alternate;
}

.hero-scrim-h {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    rgba(6, 17, 36, 0.92) 0%,
    rgba(9, 25, 52, 0.72) 52%,
    rgba(7, 19, 40, 0.56) 100%
  );
}

.hero-scrim-v {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    rgba(6, 17, 36, 0.55) 0%,
    rgba(6, 17, 36, 0.15) 45%,
    rgba(6, 17, 36, 0.92) 100%
  );
}

.hero-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .hero-content {
    gap: 2.25rem;
  }
}

.hero-top-strip {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.hero-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.status-pill,
.cred-pill,
.slide-counter {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.34rem 0.7rem;
  border-radius: 999px;
  font-size: 0.62rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  background: rgba(12, 35, 71, 0.68);
  border: 1px solid rgba(147, 197, 253, 0.28);
  color: #dbeafe;
  backdrop-filter: blur(8px);
  white-space: nowrap;
}

@media (min-width: 640px) {
  .status-pill,
  .cred-pill,
  .slide-counter {
    padding: 0.42rem 0.9rem;
    font-size: 0.68rem;
    letter-spacing: 0.16em;
  }
}

.cred-pill {
  display: none;
}

@media (min-width: 640px) {
  .cred-pill {
    display: inline-flex;
  }
}

.slide-counter {
  font-family: var(--font-mono);
  letter-spacing: 0.1em;
}

.pulse-dot {
  width: 0.48rem;
  height: 0.48rem;
  border-radius: 999px;
  background: #60a5fa;
  box-shadow: 0 0 12px #60a5fa;
  animation: pulseDot 2s infinite;
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.25rem;
  align-items: center;
}

@media (min-width: 1024px) {
  .hero-grid {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    gap: 3rem;
  }
}

.hero-left {
  min-width: 0;
}

.hero-title {
  font-size: clamp(1.95rem, 7.2vw, 4.1rem);
  line-height: 1.12;
  color: #f4f8ff;
  text-shadow: 0 12px 32px rgba(4, 11, 23, 0.55);
}

.hero-title-line2 {
  display: block;
  margin-top: 0.15rem;
}

.hero-script {
  font-family: var(--font-script);
  font-size: clamp(1.35rem, 4.5vw, 2rem);
  color: #93c5fd;
  margin-top: 0.65rem;
}

.hero-lead {
  font-size: 0.98rem;
  font-weight: 600;
  color: #eef5ff;
  margin-top: 0.85rem;
  max-width: 38rem;
}

@media (min-width: 640px) {
  .hero-lead {
    font-size: 1.08rem;
  }
}

.hero-body {
  font-size: 0.9rem;
  color: #cbd9ee;
  margin-top: 0.55rem;
  max-width: 38rem;
  line-height: 1.68;
}

@media (min-width: 640px) {
  .hero-body {
    font-size: 0.96rem;
  }
}

.hero-ctas {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.hero-ctas > * {
  width: 100%;
}

@media (min-width: 520px) {
  .hero-ctas {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 0.9rem;
    margin-top: 1.85rem;
  }
  .hero-ctas > * {
    width: auto;
  }
}

.hero-cta-main {
  padding: 0.88rem 1.75rem;
}

.hero-trust-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.55rem;
  margin-top: 1.5rem;
}

@media (min-width: 640px) {
  .hero-trust-strip {
    display: flex;
    flex-wrap: wrap;
    gap: 0.7rem;
    margin-top: 2rem;
  }
}

.trust-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.45rem 0.7rem;
  border-radius: 0.75rem;
  background: rgba(11, 29, 58, 0.62);
  border: 1px solid rgba(147, 197, 253, 0.22);
  font-size: 0.72rem;
  font-weight: 500;
  color: #e2eeff;
}

@media (min-width: 640px) {
  .trust-chip {
    border-radius: 999px;
    padding: 0.48rem 0.85rem;
    font-size: 0.78rem;
  }
}

.trust-icon {
  color: #60a5fa;
  flex-shrink: 0;
}

/* Glassmorphic Direct Estimate Desk (HQ Design Signature Right Card) */
.hero-desk-card {
  min-width: 0;
  width: 100%;
  background: rgba(8, 20, 42, 0.84);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(147, 197, 253, 0.28);
  border-radius: 1.15rem;
  padding: 1.25rem;
  box-shadow: 0 28px 65px -20px rgba(0, 0, 0, 0.65);
}

@media (min-width: 640px) {
  .hero-desk-card {
    border-radius: 1.25rem;
    padding: 1.85rem;
  }
}

.desk-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.desk-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #93c5fd;
}

.desk-wa-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: rgba(59, 130, 246, 0.18);
  border: 1px solid rgba(147, 197, 253, 0.32);
  color: #dbeafe;
  font-size: 0.72rem;
  font-weight: 600;
  transition: background 0.2s ease;
}

.desk-wa-pill:hover {
  background: rgba(59, 130, 246, 0.34);
}

.desk-heading {
  font-size: 1.45rem;
  color: #ffffff;
}

.desk-sub {
  font-size: 0.86rem;
  color: #b7cce8;
  margin-top: 0.4rem;
}

.desk-form {
  display: grid;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.desk-row-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.75rem;
}

@media (min-width: 520px) {
  .desk-row-2 {
    grid-template-columns: 1fr 1fr;
  }
}

.desk-input,
.desk-select {
  width: 100%;
  min-width: 0;
  max-width: 100%;
  padding: 0.72rem 0.85rem;
  border-radius: 0.7rem;
  border: 1px solid rgba(147, 197, 253, 0.24);
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  font-size: 0.86rem;
  outline: none;
}

.desk-select {
  background: #0e203e;
}

.desk-input::placeholder {
  color: #9db6d8;
}

.desk-input:focus,
.desk-select:focus {
  border-color: #60a5fa;
  box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.22);
}

.desk-submit {
  width: 100%;
  padding: 0.9rem 1.4rem;
  margin-top: 0.25rem;
}

.desk-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 0.85rem;
  border-top: 1px solid rgba(147, 197, 253, 0.16);
  font-size: 0.72rem;
  color: #9cb5d8;
}

/* Bottom Hero Discipline Strip */
.hero-bottom-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 1.25rem;
  border-top: 1px solid rgba(147, 197, 253, 0.18);
}

.slide-tabs {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.5rem;
  overflow-x: auto;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
  min-width: 0;
  padding-bottom: 0.15rem;
}

.slide-tabs::-webkit-scrollbar {
  display: none;
}

@media (min-width: 1024px) {
  .slide-tabs {
    flex-wrap: wrap;
    overflow-x: visible;
  }
}

.slide-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.48rem 0.85rem;
  border-radius: 999px;
  border: 1px solid rgba(147, 197, 253, 0.25);
  background: rgba(11, 28, 56, 0.55);
  color: #cbdcf5;
  font-size: 0.72rem;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.25s ease;
}

.slide-tab.active,
.slide-tab:hover {
  background: #2563eb;
  border-color: #60a5fa;
  color: #ffffff;
}

.slide-tab-num {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  opacity: 0.8;
}

.slide-arrows {
  display: flex;
  gap: 0.5rem;
}

.arrow-btn {
  width: 2.4rem;
  height: 2.4rem;
  border-radius: 999px;
  border: 1px solid rgba(147, 197, 253, 0.3);
  background: rgba(11, 28, 56, 0.65);
  color: #e6f0ff;
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.arrow-btn:hover {
  background: #2563eb;
  border-color: #60a5fa;
}

/* Overlapping Floating Bar */
.overlap-bar-wrap {
  position: relative;
  z-index: 20;
  margin-top: -1.6rem;
}

@media (min-width: 768px) {
  .overlap-bar-wrap {
    margin-top: -2.6rem;
  }
}

.overlap-bar {
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
  border-radius: 1.25rem;
  padding: 1.25rem;
  box-shadow: var(--shadow-elevated);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media (min-width: 1024px) {
  .overlap-bar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding: 1.6rem 2.25rem;
    gap: 1.25rem;
  }
}

.overlap-title {
  font-size: 1.15rem;
  margin-top: 0.4rem;
  color: var(--text-ink);
}

@media (min-width: 640px) {
  .overlap-title {
    font-size: 1.3rem;
  }
}

.overlap-actions {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.65rem;
}

@media (min-width: 640px) {
  .overlap-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.85rem;
  }
}

.overlap-phone-card {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.72rem 1rem;
  border-radius: 0.8rem;
  border: 1px solid var(--border-line);
  background: var(--bg-subtle);
  width: 100%;
  transition: border-color 0.2s ease;
}

@media (min-width: 640px) {
  .overlap-phone-card {
    display: inline-flex;
    width: auto;
    padding: 0.6rem 1rem;
  }
}

.overlap-phone-card:hover {
  border-color: var(--blue-primary);
}

.overlap-phone-card small {
  display: block;
  font-size: 0.65rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.overlap-phone-card strong {
  font-size: 0.92rem;
  color: var(--text-ink);
}

.overlap-icon {
  color: var(--blue-primary);
}

/* Marquee Band */
.marquee-band {
  margin-top: 2.75rem;
  background: var(--bg-paper);
  border-top: 1px solid var(--border-line);
  border-bottom: 1px solid var(--border-line);
  padding: 1.15rem 0;
  overflow: hidden;
}

.marquee-track {
  display: flex;
  width: max-content;
  animation: marqueeScroll 32s linear infinite;
}

.marquee-track:hover {
  animation-play-state: paused;
}

.marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 1.6rem;
  padding-right: 1.6rem;
  font-family: var(--font-display);
  font-size: 1.1rem;
  color: var(--text-ink);
  white-space: nowrap;
}

.marquee-dash {
  color: var(--blue-primary);
}
</style>
