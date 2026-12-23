<script setup>
import { ref } from 'vue'
import { Sun, Moon, Phone, Menu, X, Zap, MessageCircle, FileText } from 'lucide-vue-next'
import { SITE, NAV_LINKS } from '../data/siteData'

defineProps({
  theme: { type: String, required: true },
  cartCount: { type: Number, default: 0 }
})

const emit = defineEmits(['toggle-theme'])
const mobileOpen = ref(false)

function closeMobile() {
  mobileOpen.value = false
}
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <!-- Brand Lockup matching HQ Design: Square emblem + hairline divider + Serif title + tracked subtitle -->
      <a href="#home" class="brand-lockup" @click="closeMobile">
        <span class="brand-logo-wrap">
          <img src="/images/logo.png" alt="Empire Electric & Renovation Inc. logo" class="brand-logo-img" />
        </span>
        <span class="brand-divider" aria-hidden="true"></span>
        <span class="brand-text">
          <span class="brand-title">
            Empire <span class="brand-amp">&amp;</span> Renovation
          </span>
          <span class="brand-sub">{{ SITE.brandSub }}</span>
        </span>
      </a>

      <!-- Center Navigation -->
      <nav class="desktop-nav" aria-label="Main navigation">
        <a
          v-for="item in NAV_LINKS"
          :key="item.href"
          :href="item.href"
          class="nav-link"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.isOrder" class="order-badge">{{ cartCount }}</span>
        </a>
      </nav>

      <!-- Right Actions -->
      <div class="header-actions">
        <button
          type="button"
          class="icon-circle"
          :aria-label="theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'"
          @click="emit('toggle-theme')"
        >
          <Sun v-if="theme === 'dark'" :size="17" />
          <Moon v-else :size="17" />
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
          <X v-if="mobileOpen" :size="20" />
          <Menu v-else :size="20" />
        </button>
      </div>
    </div>

    <!-- Mobile Navigation Drawer -->
    <div v-if="mobileOpen" class="mobile-drawer">
      <div class="container mobile-drawer-inner">
        <a
          v-for="item in NAV_LINKS"
          :key="item.href"
          :href="item.href"
          class="mobile-nav-link"
          @click="closeMobile"
        >
          <span>{{ item.label }}</span>
          <span v-if="item.isOrder" class="order-badge">{{ cartCount }}</span>
        </a>
        <div class="mobile-drawer-ctas">
          <a :href="SITE.phones[0].href" class="btn-pill btn-primary" style="width: 100%" @click="closeMobile">
            <Phone :size="14" />
            Call {{ SITE.phones[0].display }}
          </a>
          <a href="#order" class="btn-pill btn-outline" style="width: 100%" @click="closeMobile">
            <FileText :size="14" />
            Get a Free Estimate
          </a>
        </div>
      </div>
    </div>
  </header>

  <!-- HQ Design-style Mobile Sticky Bottom Utility Bar -->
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
    <a href="#order" class="mbb-item">
      <Zap :size="15" />
      <span>Estimate</span>
    </a>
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
  transition: background-color 0.25s ease, border-color 0.25s ease;
}

.header-inner {
  height: 4.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  flex-shrink: 0;
}

.brand-logo-wrap {
  width: 2.85rem;
  height: 2.85rem;
  border-radius: 0.7rem;
  overflow: hidden;
  background: #060f1e;
  border: 1.5px solid rgba(59, 130, 246, 0.45);
  box-shadow: 0 8px 22px -8px var(--blue-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.2rem;
  flex-shrink: 0;
  transition: transform 0.25s ease, border-color 0.25s ease;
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
  width: 1px;
  height: 2rem;
  background: var(--border-strong);
}

.brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-title {
  font-family: var(--font-display);
  font-size: 1.05rem;
  color: var(--text-ink);
  letter-spacing: 0.01em;
}

.brand-amp {
  color: var(--blue-primary);
}

[data-theme='dark'] .brand-amp {
  color: var(--blue-sky);
}

.brand-sub {
  font-family: var(--font-sans);
  font-size: 0.56rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-top: 0.18rem;
}

.desktop-nav {
  display: none;
  align-items: center;
  gap: 1.35rem;
}

@media (min-width: 1180px) {
  .desktop-nav {
    display: flex;
  }
}

.nav-link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: var(--text-ink);
  padding: 0.4rem 0;
  transition: color 0.2s ease;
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

[data-theme='dark'] .nav-link::after {
  background: var(--blue-sky);
}

.nav-link:hover {
  color: var(--blue-primary);
}

[data-theme='dark'] .nav-link:hover {
  color: var(--blue-sky);
}

.nav-link:hover::after {
  width: 100%;
}

.order-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.25rem;
  height: 1.25rem;
  padding: 0 0.35rem;
  border-radius: 999px;
  background: var(--blue-primary);
  color: #ffffff;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.icon-circle {
  width: 2.45rem;
  height: 2.45rem;
  border-radius: 999px;
  border: 1px solid var(--border-line);
  background: var(--bg-paper);
  color: var(--text-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-circle:hover {
  border-color: var(--blue-primary);
  color: var(--blue-primary);
}

.call-cta {
  display: none;
  padding: 0.68rem 1.3rem;
}

@media (min-width: 640px) {
  .call-cta {
    display: inline-flex;
  }
}

.mobile-toggle {
  width: 2.55rem;
  height: 2.55rem;
  border-radius: 0.65rem;
  border: 1px solid var(--blue-primary);
  background: var(--blue-primary);
  color: #ffffff;
  display: grid;
  place-items: center;
  cursor: pointer;
}

@media (min-width: 1180px) {
  .mobile-toggle {
    display: none;
  }
}

.mobile-drawer {
  background: var(--bg-paper);
  border-bottom: 1px solid var(--border-line);
  box-shadow: var(--shadow-elevated);
}

.mobile-drawer-inner {
  padding-top: 1rem;
  padding-bottom: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.mobile-nav-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.78rem 0.4rem;
  border-bottom: 1px solid var(--border-line);
  font-size: 0.82rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-ink);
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
  box-shadow: 0 -10px 30px -15px rgba(7, 17, 33, 0.35);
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

.mbb-primary {
  background: var(--blue-primary);
  color: #ffffff;
}
</style>
