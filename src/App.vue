<script setup>
import { onMounted, computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { Phone, MessageCircle } from 'lucide-vue-next'
import SiteHeader from './components/SiteHeader.vue'
import SiteFooter from './components/SiteFooter.vue'
import CartDrawer from './components/CartDrawer.vue'
import BlueBulbCursor from './components/BlueBulbCursor.vue'
import { SITE } from './data/siteData'
import { useAppStore } from './stores/appStore'

const route = useRoute()
const isAdminRoute = computed(() => route.path.startsWith('/admin'))
const { state, applyTheme, hydrateFromApi } = useAppStore()

onMounted(() => {
  applyTheme(state.theme || 'light')
  hydrateFromApi()
})
</script>

<template>
  <div class="app-shell">
    <BlueBulbCursor />
    <SiteHeader v-if="!isAdminRoute" />

    <main>
      <RouterView />
    </main>

    <SiteFooter v-if="!isAdminRoute" />
    <CartDrawer v-if="!isAdminRoute" />

    <!-- Desktop Floating Quick Actions (bottom-left like HQ Design) -->
    <div v-if="!isAdminRoute" class="floating-fabs">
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

    <!-- Live Toast Notification -->
    <div v-if="state.toast" class="toast-banner" role="status">
      {{ state.toast }}
    </div>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

main {
  flex: 1;
}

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
