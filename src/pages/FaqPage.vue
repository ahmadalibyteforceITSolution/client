<script setup>
import { ref } from 'vue'
import { ChevronDown, ShieldAlert } from 'lucide-vue-next'
import { SITE, FAQS, PRIVACY_ITEMS, TERMS_ITEMS } from '../data/siteData'

const openFaq = ref(0)
const openLegal = ref('privacy')

function toggleFaq(idx) {
  openFaq.value = openFaq.value === idx ? -1 : idx
}
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container">
        <span class="tecture-tag">QUICK ANSWERS</span>
        <h1 class="page-h1">Questions &amp; Policies</h1>
        <p class="page-sub">Everything you need to know about estimates, safety, licensing, privacy, and terms.</p>
      </div>
    </section>

    <section class="section-pad">
      <div class="container faq-layout">
        <div>
          <span class="tecture-tag">FAQ</span>
          <h2 class="section-title">Questions</h2>
          <p class="section-sub">Quick answers from Empire Electric &amp; Renovation Inc.</p>

          <div class="safety-box">
            <ShieldAlert :size="20" class="ic" />
            <div>
              <strong>Electrical Emergency?</strong>
              <p>
                If you smell burning or see sparks, leave the area and call 911. Do not touch the
                outlet or panel. Call us after the danger is over.
              </p>
            </div>
          </div>
        </div>

        <div class="faq-list">
          <div
            v-for="(item, idx) in FAQS"
            :key="item.q"
            class="tecture-card faq-item"
            :class="{ open: openFaq === idx }"
          >
            <button type="button" class="faq-trigger" @click="toggleFaq(idx)">
              <span class="faq-q">{{ item.q }}</span>
              <ChevronDown :size="18" class="faq-chevron" />
            </button>
            <div v-if="openFaq === idx" class="faq-answer">
              <p>{{ item.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="legal" class="section-pad section-band">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">LEGAL</span>
            <h2 class="section-title">Privacy &amp; Terms</h2>
            <p class="section-sub">{{ SITE.effectiveDate }}</p>
          </div>
          <div class="legal-tabs">
            <button
              type="button"
              class="btn-pill"
              :class="openLegal === 'privacy' ? 'btn-primary' : 'btn-outline'"
              @click="openLegal = 'privacy'"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              class="btn-pill"
              :class="openLegal === 'terms' ? 'btn-primary' : 'btn-outline'"
              @click="openLegal = 'terms'"
            >
              Terms &amp; Conditions
            </button>
          </div>
        </div>

        <div v-show="openLegal === 'privacy'" class="tecture-card legal-card">
          <h3>Privacy Policy</h3>
          <ul class="legal-list">
            <li v-for="item in PRIVACY_ITEMS" :key="item.lead">
              <strong>{{ item.lead }}</strong> {{ item.text }}
            </li>
          </ul>
        </div>

        <div v-show="openLegal === 'terms'" class="tecture-card legal-card">
          <h3>Terms &amp; Conditions</h3>
          <ul class="legal-list">
            <li v-for="item in TERMS_ITEMS" :key="item.lead">
              <strong>{{ item.lead }}</strong> {{ item.text }}
            </li>
          </ul>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 4.9rem; }
.page-hero-band { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 4rem 0 3.25rem; }
.page-h1 { font-size: clamp(2.1rem, 4.2vw, 3.4rem); color: #ffffff; margin-top: 0.65rem; }
.page-sub { color: #c4d7f2; margin-top: 0.5rem; }
.faq-layout { display: grid; grid-template-columns: 1fr; gap: 2.5rem; }
@media (min-width: 1024px) { .faq-layout { grid-template-columns: 5fr 7fr; } }
.safety-box { margin-top: 1.5rem; display: flex; gap: 0.85rem; padding: 1.25rem; border-radius: 0.9rem; background: var(--blue-tint); border: 1px solid var(--border-strong); font-size: 0.88rem; }
.safety-box p { color: var(--text-muted); margin-top: 0.25rem; }
.ic { color: var(--blue-primary); flex-shrink: 0; }
.faq-list { display: grid; gap: 0.85rem; align-content: start; }
.faq-trigger { width: 100%; padding: 1.25rem 1.4rem; background: transparent; border: none; display: flex; align-items: center; justify-content: space-between; cursor: pointer; text-align: left; color: var(--text-ink); }
.faq-q { font-family: var(--font-display); font-size: 1.15rem; }
.faq-chevron { color: var(--blue-primary); transition: transform 0.25s ease; }
.faq-item.open .faq-chevron { transform: rotate(180deg); }
.faq-answer { padding: 1rem 1.4rem 1.3rem; color: var(--text-muted); border-top: 1px solid var(--border-line); }
.legal-tabs { display: flex; gap: 0.6rem; flex-wrap: wrap; }
.legal-card { padding: 2rem; }
.legal-card h3 { font-size: 1.55rem; margin-bottom: 1rem; }
.legal-list { margin: 0; padding-left: 1.2rem; display: grid; gap: 0.85rem; color: var(--text-muted); }
.legal-list strong { color: var(--text-ink); }
</style>
