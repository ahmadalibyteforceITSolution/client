<script setup>
import { computed, ref, onMounted, onUnmounted, nextTick } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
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
  Plus,
  Minus,
  ShoppingCart,
  ArrowRight,
  Phone,
  MapPin,
  MessageCircle
} from 'lucide-vue-next'
import HeroSection from '../components/HeroSection.vue'
import { SITE, ABOUT, WHY_CHOOSE_US, SERVICE_AREAS, SERVICE_CATEGORY_IMAGES } from '../data/siteData'
import { useAppStore } from '../stores/appStore'

gsap.registerPlugin(ScrollTrigger)

const router = useRouter()
const { state, activeServices, addToCart, incrementCartItem, decrementCartItem, openCartDrawer, setPrefill } = useAppStore()

function getCartIndex(title) {
  return state.cart.findIndex((i) => i.service === title)
}

function getServiceBg(svc) {
  return svc.image || SERVICE_CATEGORY_IMAGES[svc.category] || SERVICE_CATEGORY_IMAGES.Electrical
}
const pageRef = ref(null)
let ctx = null

const featuredServices = computed(() => activeServices.value.slice(0, 6))
const featuredGallery = computed(() => state.gallery.slice(0, 3))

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

function handleQuickEstimate(payload) {
  if (payload.service) addToCart(payload.service, 1, false)
  setPrefill(payload)
  router.push('/cart')
}

onMounted(async () => {
  await nextTick()
  ctx = gsap.context(() => {
    const reveal = (sel, trig, stagger = 0.08) => {
      const els = gsap.utils.toArray(sel)
      if (!els.length) return
      gsap.from(els, {
        y: 30,
        opacity: 0,
        duration: 0.72,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: trig || els[0], start: 'top 86%', once: true }
      })
    }
    reveal('.about-media-wrap, .about-copy', '#about-home', 0.14)
    reveal('.why-card', '#why-home', 0.09)
    reveal('.service-card', '#services-home', 0.08)
    reveal('.portfolio-card', '#gallery-home', 0.1)
    reveal('.area-chip', '#areas-home', 0.04)
  }, pageRef.value)
})

onUnmounted(() => {
  if (ctx) ctx.revert()
})
</script>

<template>
  <div ref="pageRef">
    <HeroSection @quick-estimate="handleQuickEstimate" />

    <!-- About Us Split -->
    <section id="about-home" class="section-pad">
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
            <p v-for="para in ABOUT.paragraphs" :key="para" class="about-para">{{ para }}</p>

            <div class="about-ctas">
              <RouterLink to="/about" class="btn-pill btn-primary">
                <span>Read More About Us</span>
                <ArrowRight :size="14" />
              </RouterLink>
              <a :href="SITE.phones[0].href" class="btn-pill btn-outline">
                <Phone :size="14" />
                <span>Call {{ SITE.phones[0].display }}</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Why Choose Us Band -->
    <section id="why-home" class="section-pad section-band">
      <div class="container">
        <div class="centered-head">
          <span class="tecture-tag">OUR STANDARD</span>
          <h2 class="section-title">{{ WHY_CHOOSE_US.heading }}</h2>
          <p class="section-sub">{{ WHY_CHOOSE_US.sub }}</p>
        </div>

        <div class="why-grid">
          <article v-for="card in WHY_CHOOSE_US.cards" :key="card.title" class="tecture-card why-card">
            <div class="why-top">
              <span class="why-icon-box"><component :is="iconMap[card.icon]" :size="20" /></span>
              <span class="why-step">{{ card.step }}</span>
            </div>
            <h3 class="why-title">{{ card.title }}</h3>
            <p class="why-desc">{{ card.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- Live DB Featured Services with Add to Cart -->
    <section id="services-home" class="section-pad">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">LIVE CATALOG</span>
            <h2 class="section-title">We Install &amp; Repair</h2>
            <p class="section-sub">Add services directly to your cart and generate a free estimate order.</p>
          </div>
          <RouterLink to="/services" class="btn-pill btn-outline">
            <span>View All Services ({{ activeServices.length }})</span>
            <ArrowRight :size="14" />
          </RouterLink>
        </div>

        <div class="services-grid">
          <article v-for="svc in featuredServices" :key="svc.id" class="tecture-card service-card">
            <div class="svc-hover-bg" :style="{ backgroundImage: `url(${getServiceBg(svc)})` }" aria-hidden="true"></div>
            <div class="svc-hover-scrim" aria-hidden="true"></div>
            <div class="svc-inner">
            <div class="svc-card-top">
              <span class="svc-cat-label">{{ svc.category }}</span>
              <span class="svc-icon-badge"><component :is="iconMap[svc.icon] || Zap" :size="20" /></span>
            </div>
            <h3 class="svc-title">{{ svc.title }}</h3>
            <p class="svc-desc">{{ svc.description }}</p>
            <ul class="svc-features">
              <li v-for="feat in svc.features" :key="feat">
                <Check :size="14" class="feat-check" />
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
            <button
              v-else
              type="button"
              class="btn-pill btn-primary svc-add-btn"
              @click="addToCart(svc.title, 1, true)"
            >
              <Plus :size="14" />
              <span>Add to Cart</span>
            </button>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- Live DB Gallery Preview -->
    <section id="gallery-home" class="section-pad section-band">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">PORTFOLIO SHOWCASE</span>
            <h2 class="section-title">Our Work Areas</h2>
            <p class="section-sub">Recent electrical, CCTV, networking, and renovation installations.</p>
          </div>
          <RouterLink to="/gallery" class="btn-pill btn-outline">
            <span>Open Full Gallery</span>
            <ArrowRight :size="14" />
          </RouterLink>
        </div>

        <div class="portfolio-grid">
          <RouterLink
            v-for="item in featuredGallery"
            :key="item.id"
            to="/gallery"
            class="portfolio-card"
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
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Service Areas -->
    <section id="areas-home" class="section-pad">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">BROOKLYN COVERAGE</span>
            <h2 class="section-title">{{ SERVICE_AREAS.heading }}</h2>
            <p class="section-sub">{{ SERVICE_AREAS.sub }}</p>
          </div>
          <a :href="SITE.phones[0].href" class="btn-pill btn-outline">
            <Phone :size="14" />
            <span>{{ SITE.phones[0].display }}</span>
          </a>
        </div>
        <div class="areas-grid">
          <div v-for="hood in SERVICE_AREAS.neighborhoods" :key="hood" class="area-chip">
            <MapPin :size="15" class="area-icon" />
            <span>{{ hood }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Dark Navy Banner -->
    <section class="banner-wrap">
      <div class="container">
        <div class="navy-banner">
          <span class="banner-eyebrow">FREE ESTIMATES · BROOKLYN, NY 11230</span>
          <h2 class="banner-title">Ready to Power &amp; Upgrade Your Property?</h2>
          <p class="banner-sub">
            Select services into your cart or call us directly for residential and commercial work.
          </p>
          <div class="banner-ctas">
            <RouterLink to="/cart" class="btn-pill btn-ice">
              <Zap :size="15" />
              <span>Open Order Generator</span>
            </RouterLink>
            <a
              :href="`https://wa.me/${SITE.phones[0].wa}`"
              target="_blank"
              rel="noopener"
              class="btn-pill btn-outline-light"
            >
              <MessageCircle :size="15" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.about-grid { display: grid; grid-template-columns: 1fr; gap: 2.75rem; align-items: center; }
@media (min-width: 1024px) { .about-grid { grid-template-columns: 1fr 1fr; gap: 4rem; } }
.about-media-wrap { position: relative; }
.about-photo-frame { border-radius: 1.5rem; overflow: hidden; border: 1px solid var(--border-line); height: 280px; box-shadow: var(--shadow-elevated); }
@media (min-width: 640px) { .about-photo-frame { height: 420px; } }
.about-photo { width: 100%; height: 100%; object-fit: cover; transition: transform 0.7s ease; }
.about-photo-frame:hover .about-photo { transform: scale(1.04); }
.about-float-badge { position: absolute; right: 0.85rem; bottom: 0.85rem; background: var(--bg-paper); border: 1px solid var(--border-line); border-radius: 1rem; padding: 0.85rem 1.15rem; box-shadow: var(--shadow-elevated); display: flex; flex-direction: column; }
@media (min-width: 640px) { .about-float-badge { right: 1.25rem; bottom: -1.25rem; padding: 1rem 1.35rem; } }
.badge-num { font-family: var(--font-display); font-size: 1.65rem; color: var(--blue-primary); line-height: 1.1; }
.badge-label { font-size: 0.65rem; font-weight: 700; letter-spacing: 0.16em; color: var(--text-muted); margin-top: 0.25rem; }
.about-para { color: var(--text-muted); font-size: 1rem; margin-top: 1.1rem; line-height: 1.75; }
.about-ctas { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-top: 2rem; }
.centered-head { text-align: center; max-width: 42rem; margin: 0 auto 2.75rem; }
.centered-head .section-sub { margin-left: auto; margin-right: auto; }
.why-grid { display: grid; grid-template-columns: 1fr; gap: 1.25rem; }
@media (min-width: 640px) { .why-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .why-grid { grid-template-columns: repeat(4, 1fr); } }
.why-card { padding: 1.75rem; }
.why-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.35rem; }
.why-icon-box { width: 3rem; height: 3rem; border-radius: 0.85rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; transition: all 0.25s ease; }
.why-card:hover .why-icon-box { background: var(--blue-primary); color: #ffffff; }
.why-step { font-family: var(--font-mono); font-size: 0.78rem; color: var(--text-faint); }
.why-title { font-size: 1.3rem; color: var(--text-ink); }
.why-desc { font-size: 0.9rem; color: var(--text-muted); margin-top: 0.6rem; }
.services-grid { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
@media (min-width: 768px) { .services-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1120px) { .services-grid { grid-template-columns: repeat(3, 1fr); } }
.service-card { position: relative; overflow: hidden; padding: 1.85rem; display: flex; flex-direction: column; }
.svc-hover-bg { position: absolute; inset: 0; background-size: cover; background-position: center; opacity: 0; transform: scale(1.02); transition: opacity 0.45s ease, transform 0.7s cubic-bezier(0.22, 1, 0.36, 1); z-index: 0; }
.svc-hover-scrim { position: absolute; inset: 0; background: linear-gradient(155deg, rgba(6, 17, 36, 0.86) 0%, rgba(13, 42, 87, 0.76) 100%); opacity: 0; transition: opacity 0.45s ease; z-index: 1; }
.svc-inner { position: relative; z-index: 2; display: flex; flex-direction: column; flex: 1; }
.service-card:hover .svc-hover-bg { opacity: 1; transform: scale(1.08); }
.service-card:hover .svc-hover-scrim { opacity: 1; }
.service-card:hover .svc-cat-label { color: #93c5fd; }
.service-card:hover .svc-icon-badge { background: rgba(96, 165, 250, 0.22); color: #ffffff; border: 1px solid rgba(147, 197, 253, 0.35); }
.service-card:hover .svc-title { color: #ffffff; }
.service-card:hover .svc-desc { color: #dbeafe; }
.service-card:hover .svc-features { color: #f0f6ff; }
.service-card:hover .feat-check { color: #60a5fa; }
.service-card:hover .inline-stepper { background: rgba(13, 42, 87, 0.75); border-color: #93c5fd; }
.service-card:hover .inline-stepper span,
.service-card:hover .inline-stepper button { color: #ffffff; }
.service-card:hover .view-cart-mini { border-color: rgba(147, 197, 253, 0.55); color: #ffffff; background: rgba(255, 255, 255, 0.1); }
.svc-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1.15rem; }
.svc-cat-label { font-size: 0.68rem; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: var(--blue-primary); }
.svc-icon-badge { width: 2.9rem; height: 2.9rem; border-radius: 0.85rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; }
.svc-title { font-size: 1.4rem; color: var(--text-ink); }
.svc-desc { font-size: 0.9rem; color: var(--text-muted); margin-top: 0.65rem; }
.svc-features { list-style: none; padding: 0; margin: 1.25rem 0 1.6rem; display: grid; gap: 0.5rem; font-size: 0.84rem; color: var(--text-ink); }
.svc-features li { display: flex; align-items: center; gap: 0.5rem; }
.feat-check { color: var(--blue-primary); flex-shrink: 0; }
.svc-add-btn { margin-top: auto; width: 100%; }
.card-in-cart-row { margin-top: auto; display: flex; gap: 0.6rem; align-items: center; }
.inline-stepper { flex: 1; display: flex; align-items: center; justify-content: space-between; border: 1.5px solid var(--blue-primary); border-radius: 999px; background: var(--blue-tint); overflow: hidden; height: 2.65rem; }
.inline-stepper button { width: 2.4rem; height: 100%; border: none; background: transparent; color: var(--blue-primary); display: grid; place-items: center; cursor: pointer; }
.inline-stepper button:hover { background: var(--blue-primary); color: #ffffff; }
.inline-stepper span { font-size: 0.76rem; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--blue-primary); }
.view-cart-mini { padding: 0.62rem 1rem; }
.portfolio-grid { display: grid; grid-template-columns: 1fr; gap: 2.5rem 1.75rem; }
@media (min-width: 640px) { .portfolio-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .portfolio-grid { grid-template-columns: repeat(3, 1fr); } }
.portfolio-img-wrap { aspect-ratio: 4 / 5; border-radius: 0.6rem; overflow: hidden; background: var(--bg-subtle); border: 1px solid var(--border-line); }
.portfolio-img { width: 100%; height: 100%; object-fit: cover; transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1); }
.portfolio-card:hover .portfolio-img { transform: scale(1.05); }
.portfolio-meta { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-top: 1rem; }
.portfolio-title { font-size: 1.2rem; color: var(--text-ink); }
.portfolio-cat { display: block; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--blue-primary); margin-top: 0.25rem; }
.portfolio-loc { font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; }
.areas-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 0.85rem; }
.area-chip { display: flex; align-items: center; gap: 0.6rem; padding: 0.95rem 1.15rem; border-radius: 0.8rem; background: var(--bg-paper); border: 1px solid var(--border-line); font-weight: 500; font-size: 0.92rem; }
.area-icon { color: var(--blue-primary); }
.banner-wrap { padding: 1rem 0 4.5rem; }
.navy-banner { background: linear-gradient(135deg, #0d2a57 0%, #07152c 100%); border: 1px solid rgba(147, 197, 253, 0.22); border-radius: 1.5rem; padding: 3.5rem 1.75rem; text-align: center; color: #f0f6ff; box-shadow: var(--shadow-elevated); }
.banner-eyebrow { font-size: 0.72rem; font-weight: 600; letter-spacing: 0.22em; color: #93c5fd; text-transform: uppercase; }
.banner-title { font-size: clamp(1.9rem, 3.8vw, 3.1rem); color: #ffffff; margin-top: 0.85rem; }
.banner-sub { max-width: 40rem; margin: 1rem auto 0; color: #c4d7f2; }
.banner-ctas { display: flex; flex-wrap: wrap; justify-content: center; gap: 0.9rem; margin-top: 2rem; }
</style>
