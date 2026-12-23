<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { X, ArrowRight } from 'lucide-vue-next'
import { useAppStore } from '../stores/appStore'

const { state } = useAppStore()
const activePhoto = ref(null)
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container hero-bar">
        <div>
          <span class="tecture-tag">PORTFOLIO SHOWCASE</span>
          <h1 class="page-h1">Our Work Areas</h1>
          <p class="page-sub">Tap any photo to enlarge. Managed live from the Admin Panel database.</p>
        </div>
        <RouterLink to="/cart" class="btn-pill btn-ice">
          <span>Request Free Estimate</span>
          <ArrowRight :size="15" />
        </RouterLink>
      </div>
    </section>

    <section class="section-pad">
      <div class="container">
        <div class="portfolio-grid">
          <article
            v-for="item in state.gallery"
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
                <h2 class="portfolio-title">{{ item.title }}</h2>
                <span class="portfolio-cat">{{ item.category }}</span>
              </div>
              <span class="portfolio-loc">{{ item.location }}</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <div v-if="activePhoto" class="lightbox-backdrop" @click.self="activePhoto = null">
      <div class="lightbox-dialog" role="dialog" aria-modal="true">
        <button type="button" class="lightbox-close" aria-label="Close" @click="activePhoto = null">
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
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 4.9rem; }
.page-hero-band { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 4rem 0 3.25rem; }
.hero-bar { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; }
.page-h1 { font-size: clamp(2.1rem, 4.2vw, 3.4rem); color: #ffffff; margin-top: 0.65rem; }
.page-sub { color: #c4d7f2; margin-top: 0.5rem; }
.portfolio-grid { display: grid; grid-template-columns: 1fr; gap: 2.5rem 1.75rem; }
@media (min-width: 640px) { .portfolio-grid { grid-template-columns: repeat(2, 1fr); } }
@media (min-width: 1024px) { .portfolio-grid { grid-template-columns: repeat(3, 1fr); } }
.portfolio-card { cursor: pointer; }
.portfolio-img-wrap { aspect-ratio: 4 / 5; border-radius: 0.65rem; overflow: hidden; border: 1px solid var(--border-line); background: var(--bg-subtle); }
.portfolio-img { width: 100%; height: 100%; object-fit: cover; transition: transform 1s cubic-bezier(0.22, 1, 0.36, 1); }
.portfolio-card:hover .portfolio-img { transform: scale(1.05); }
.portfolio-meta { display: flex; justify-content: space-between; gap: 1rem; margin-top: 1rem; }
.portfolio-title { font-size: 1.2rem; }
.portfolio-cat { display: block; font-size: 0.7rem; font-weight: 600; letter-spacing: 0.16em; text-transform: uppercase; color: var(--blue-primary); margin-top: 0.25rem; }
.portfolio-loc { font-size: 0.78rem; color: var(--text-muted); white-space: nowrap; }
.lightbox-backdrop { position: fixed; inset: 0; z-index: 100; background: rgba(5, 13, 28, 0.86); backdrop-filter: blur(8px); display: grid; place-items: center; padding: 1.5rem; }
.lightbox-dialog { position: relative; max-width: 900px; width: 100%; background: var(--bg-paper); border: 1px solid var(--border-line); border-radius: 1.2rem; overflow: hidden; }
.lightbox-close { position: absolute; top: 0.9rem; right: 0.9rem; width: 2.4rem; height: 2.4rem; border-radius: 999px; border: 1px solid rgba(255, 255, 255, 0.3); background: rgba(7, 17, 33, 0.75); color: #ffffff; display: grid; place-items: center; cursor: pointer; }
.lightbox-img { width: 100%; max-height: 68vh; object-fit: cover; }
.lightbox-caption { padding: 1.25rem 1.5rem; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; }
.lightbox-caption p { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem; }
.lightbox-loc { font-size: 0.8rem; font-weight: 600; color: var(--blue-primary); }
</style>
