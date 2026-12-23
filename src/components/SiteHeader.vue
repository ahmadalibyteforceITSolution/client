<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Sun,
  Moon,
  Phone,
  Menu,
  X,
  ShoppingCart,
  MessageCircle,
  FileText
} from 'lucide-vue-next'
import { SITE } from '../data/siteData'
import { useAppStore } from '../stores/appStore'

const { state, totalCartCount, toggleTheme, openCartDrawer } = useAppStore()
const mobileOpen = ref(false)

const PAGE_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Services', to: '/services' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Order', to: '/cart' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' }
]

function closeMobile() {
  mobileOpen.value = false
}
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand-lockup" @click="closeMobile">
        <span class="brand-logo-wrap">
          <img src="/images/logo.png" alt="Empire Electric & Renovation Inc. logo" class="brand-logo-img" />
        </span>
        <span class="brand-divider" aria-hidden="true"></span>
        <span class="brand-text">
          <span class="brand-title">
            <span class="brand-mobile-name">Empire <span class="brand-amp">Electric</span></span>
            <span class="brand-desktop-name">Empire <span class="brand-amp">&amp;</span> Renovation</span>
          </span>
          <span class="brand-sub">{{ SITE.brandSub }}</span>
        </span>
      </RouterLink>

      <nav class="desktop-nav" aria-label="Main navigation">
        <RouterLink
          v-for="item in PAGE_LINKS"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          active-class="active-route"
          :exact="item.to === '/'"
        >
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="cart-icon-btn"
          aria-label="Open service cart"
          @click="openCartDrawer"
        >
          <ShoppingCart :size="16" />
          <span class="order-badge">{{ totalCartCount }}</span>
        </button>

        <button
          type="button"
          class="icon-circle"
          :aria-label="state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="toggleTheme"
        >
          <Sun v-if="state.theme === 'dark'" :size="16" />
          <Moon v-else :size="16" />
        </button>

        <a :href="SITE.phones[0].href" class="btn-pill btn-primary call-cta">
          <Phone :size="14" />
          <span>Call Now</span>
        </a>

        <button
          type="button"
          class="mobile-toggle"
          :aria-expanded="mobileOpen"
          aria-label="Menu"
          @click="mobileOpen = !mobileOpen"
        >
          <X v-if="mobileOpen" :size="19" />
          <Menu v-else :size="19" />
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="mobile-backdrop" @click="closeMobile"></div>
    <div v-if="mobileOpen" class="mobile-drawer">
      <div class="container mobile-drawer-inner">
        <RouterLink
          v-for="item in PAGE_LINKS"
          :key="item.to"
          :to="item.to"
          class="mobile-nav-link"
          active-class="active-route"
          :exact="item.to === '/'"
          @click="closeMobile"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.to === '/cart'" class="order-badge">{{ totalCartCount }}</span>
        </RouterLink>
        <div class="mobile-drawer-ctas">
          <a :href="SITE.phones[0].href" class="btn-pill btn-primary" style="width: 100%" @click="closeMobile">
            <Phone :size="14" />
            Call {{ SITE.phones[0].display }}
          </a>
          <RouterLink to="/cart" class="btn-pill btn-outline" style="width: 100%" @click="closeMobile">
            <FileText :size="14" />
            Get a Free Estimate
          </RouterLink>
        </div>
      </div>
    </div>
  </header>

  <div class="mobile-bottom-bar" aria-label="Quick contact bar">
    <a :href="SITE.phones[0].href" class="mbb-item">
      <Phone :size="15" />
      <span>Call</span>
    </a>
    <a
      :href="`https://wa.me/${SITE.phones[0].wa}`"
      target="_blank"
      rel="noopener"
      class="mbb-item mbb-primary"
    >
      <MessageCircle :size="15" />
      <span>WhatsApp</span>
    </a>
    <button type="button" class="mbb-item mbb-btn" @click="openCartDrawer">
      <ShoppingCart :size="15" />
      <span>Cart ({{ totalCartCount }})</span>
    </button>
  </div>
</template>

<style scoped>
.site-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  background: var(--header-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border-line);
}

.header-inner {
  height: 4.35rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

@media (min-width: 768px) {
  .header-inner {
    height: 4.9rem;
    gap: 1rem;
  }
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  min-width: 0;
  flex-shrink: 1;
}

@media (min-width: 640px) {
  .brand-lockup {
    gap: 0.75rem;
    flex-shrink: 0;
  }
}

.brand-logo-wrap {
  width: 2.35rem;
  height: 2.35rem;
  border-radius: 0.6rem;
  overflow: hidden;
  background: #060f1e;
  border: 1.5px solid rgba(59, 130, 246, 0.45);
  box-shadow: 0 8px 22px -8px var(--blue-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.18rem;
  flex-shrink: 0;
  transition: transform 0.25s ease, border-color 0.25s ease;
}

@media (min-width: 640px) {
  .brand-logo-wrap {
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 0.7rem;
  }
}

.brand-lockup:hover .brand-logo-wrap {
  transform: scale(1.04);
  border-color: var(--blue-primary);
}

.brand-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.brand-divider {
  display: none;
  width: 1px;
  height: 1.9rem;
  background: var(--border-strong);
  flex-shrink: 0;
}

@media (min-width: 480px) {
  .brand-divider {
    display: block;
  }
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
  min-width: 0;
}

.brand-title {
  font-family: var(--font-display);
  font-size: 0.96rem;
  color: var(--text-ink);
  white-space: nowrap;
}

.brand-desktop-name {
  display: none;
}

@media (min-width: 480px) {
  .brand-mobile-name {
    display: none;
  }
  .brand-desktop-name {
    display: inline;
  }
}

@media (min-width: 640px) {
  .brand-title {
    font-size: 1.05rem;
  }
}

.brand-amp {
  color: var(--blue-primary);
}

[data-theme='dark'] .brand-amp {
  color: var(--blue-sky);
}

.brand-sub {
  display: none;
  font-family: var(--font-sans);
  font-size: 0.54rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-top: 0.18rem;
  white-space: nowrap;
}

@media (min-width: 480px) {
  .brand-sub {
    display: block;
  }
}

/* Responsive Desktop Nav (starts cleanly at 1024px) */
.desktop-nav {
  display: none;
  align-items: center;
  gap: 0.95rem;
}

@media (min-width: 1024px) {
  .desktop-nav {
    display: flex;
  }
}

@media (min-width: 1280px) {
  .desktop-nav {
    gap: 1.45rem;
  }
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-ink);
  padding: 0.4rem 0;
  white-space: nowrap;
  transition: color 0.2s ease;
}

@media (min-width: 1280px) {
  .nav-link {
    font-size: 0.74rem;
    letter-spacing: 0.16em;
  }
}

.nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 0;
  height: 2px;
  background: var(--blue-primary);
  transition: width 0.25s ease;
}

.nav-link:hover,
.nav-link.active-route {
  color: var(--blue-primary);
}

[data-theme='dark'] .nav-link:hover,
[data-theme='dark'] .nav-link.active-route {
  color: var(--blue-sky);
}

.nav-link:hover::after,
.nav-link.active-route::after {
  width: 100%;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  flex-shrink: 0;
}

@media (min-width: 640px) {
  .header-actions {
    gap: 0.6rem;
  }
}

.cart-icon-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  height: 2.25rem;
  padding: 0 0.68rem;
  border-radius: 999px;
  border: 1px solid var(--border-line);
  background: var(--bg-paper);
  color: var(--text-ink);
  cursor: pointer;
  transition: all 0.2s ease;
}

@media (min-width: 640px) {
  .cart-icon-btn {
    height: 2.45rem;
    padding: 0 0.85rem;
  }
}

.cart-icon-btn:hover {
  border-color: var(--blue-primary);
  color: var(--blue-primary);
}

.order-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.2rem;
  height: 1.2rem;
  padding: 0 0.32rem;
  border-radius: 999px;
  background: var(--blue-primary);
  color: #ffffff;
  font-size: 0.66rem;
  font-weight: 700;
}

.icon-circle {
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  border: 1px solid var(--border-line);
  background: var(--bg-paper);
  color: var(--text-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

@media (min-width: 640px) {
  .icon-circle {
    width: 2.45rem;
    height: 2.45rem;
  }
}

.icon-circle:hover {
  border-color: var(--blue-primary);
  color: var(--blue-primary);
}

.call-cta {
  display: none;
  padding: 0.62rem 1.05rem;
}

@media (min-width: 768px) {
  .call-cta {
    display: inline-flex;
  }
}

@media (min-width: 1280px) {
  .call-cta {
    padding: 0.68rem 1.35rem;
  }
}

.mobile-toggle {
  width: 2.3rem;
  height: 2.3rem;
  border-radius: 0.6rem;
  border: 1px solid var(--blue-primary);
  background: var(--blue-primary);
  color: #ffffff;
  display: grid;
  place-items: center;
  cursor: pointer;
}

@media (min-width: 1024px) {
  .mobile-toggle {
    display: none;
  }
}

.mobile-backdrop {
  position: fixed;
  inset: 4.35rem 0 0 0;
  background: rgba(5, 13, 28, 0.48);
  z-index: 58;
}

@media (min-width: 768px) {
  .mobile-backdrop {
    top: 4.9rem;
  }
}

.mobile-drawer {
  position: relative;
  z-index: 59;
  background: var(--bg-paper);
  border-bottom: 1px solid var(--border-line);
  box-shadow: var(--shadow-elevated);
  max-height: calc(100vh - 4.4rem);
  overflow-y: auto;
}

.mobile-drawer-inner {
  padding-top: 0.75rem;
  padding-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.82rem 0.4rem;
  border-bottom: 1px solid var(--border-line);
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-ink);
}

.mobile-nav-link.active-route {
  color: var(--blue-primary);
}

.mobile-drawer-ctas {
  display: grid;
  gap: 0.65rem;
  margin-top: 1rem;
}

.mobile-bottom-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 55;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: var(--bg-paper);
  border-top: 1px solid var(--border-line);
  box-shadow: 0 -8px 24px -14px rgba(7, 17, 33, 0.35);
}

@media (min-width: 768px) {
  .mobile-bottom-bar {
    display: none;
  }
}

.mbb-item {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.85rem 0.5rem;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-ink);
}

.mbb-btn {
  background: transparent;
  border: none;
  cursor: pointer;
}

.mbb-primary {
  background: var(--blue-primary);
  color: #ffffff;
}
</style>
