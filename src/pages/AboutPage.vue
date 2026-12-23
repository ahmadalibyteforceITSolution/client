<script setup>
import { RouterLink } from 'vue-router'
import { Zap, Camera, Wifi, Hammer, Award, Clock, ShieldCheck, FileText, MapPin, Phone, ArrowRight } from 'lucide-vue-next'
import { SITE, ABOUT, WHY_CHOOSE_US, SERVICE_AREAS } from '../data/siteData'

const iconMap = { award: Award, clock: Clock, shield: ShieldCheck, fileText: FileText }
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container">
        <span class="tecture-tag">{{ ABOUT.sub }}</span>
        <h1 class="page-h1">{{ ABOUT.heading }}</h1>
        <p class="page-lead">{{ SITE.tagline }}</p>
      </div>
    </section>

    <section class="section-pad">
      <div class="container">
        <div class="about-grid">
          <div class="about-photo-frame">
            <img
              src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85"
              alt="Empire Electric & Renovation Inc. Brooklyn"
              class="about-photo"
            />
          </div>
          <div>
            <span class="tecture-tag">BROOKLYN, NEW YORK</span>
            <h2 class="section-title">{{ SITE.brandFull }}</h2>
            <p v-for="para in ABOUT.paragraphs" :key="para" class="about-para">{{ para }}</p>

            <div class="mini-grid">
              <div class="mini-card"><Zap :size="18" class="ic" /><div><h4>Electrical</h4><p>Residential &amp; commercial wiring, panels &amp; lighting.</p></div></div>
              <div class="mini-card"><Camera :size="18" class="ic" /><div><h4>CCTV &amp; Security</h4><p>Indoor/outdoor surveillance and intercoms.</p></div></div>
              <div class="mini-card"><Wifi :size="18" class="ic" /><div><h4>Networking</h4><p>Structured Cat6A cabling &amp; Wi-Fi access points.</p></div></div>
              <div class="mini-card"><Hammer :size="18" class="ic" /><div><h4>Renovation</h4><p>Interior updates and ongoing maintenance.</p></div></div>
            </div>

            <div class="btn-row">
              <RouterLink to="/services" class="btn-pill btn-primary">
                <span>Explore Services</span>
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

    <section class="section-pad section-band">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">OUR STANDARD</span>
            <h2 class="section-title">{{ WHY_CHOOSE_US.heading }}</h2>
            <p class="section-sub">{{ WHY_CHOOSE_US.sub }}</p>
          </div>
        </div>
        <div class="why-grid">
          <article v-for="card in WHY_CHOOSE_US.cards" :key="card.title" class="tecture-card why-card">
            <div class="why-top">
              <span class="why-icon-box"><component :is="iconMap[card.icon]" :size="20" /></span>
              <span class="why-step">{{ card.step }}</span>
            </div>
            <h3>{{ card.title }}</h3>
            <p class="why-desc">{{ card.description }}</p>
          </article>
        </div>
      </div>
    </section>

    <section class="section-pad">
      <div class="container">
        <div class="section-header-bar">
          <div>
            <span class="tecture-tag">SERVICE AREAS</span>
            <h2 class="section-title">{{ SERVICE_AREAS.heading }}</h2>
            <p class="section-sub">{{ SERVICE_AREAS.sub }}</p>
          </div>
        </div>
        <div class="areas-grid">
          <div v-for="hood in SERVICE_AREAS.neighborhoods" :key="hood" class="area-chip">
            <MapPin :size="15" class="ic" />
            <span>{{ hood }}</span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 4.9rem; }
.page-hero-band { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 4.25rem 0 3.5rem; }
.page-h1 { font-size: clamp(2.2rem, 4.4vw, 3.6rem); color: #ffffff; margin-top: 0.7rem; }
.page-lead { font-family: var(--font-script); font-size: 1.75rem; color: #93c5fd; margin-top: 0.65rem; }
.about-grid { display: grid; grid-template-columns: 1fr; gap: 3rem; align-items: center; }
@media (min-width: 1024px) { .about-grid { grid-template-columns: 1fr 1fr; } }
.about-photo-frame { border-radius: 1.4rem; overflow: hidden; border: 1px solid var(--border-line); height: 420px; box-shadow: var(--shadow-elevated); }
.about-photo { width: 100%; height: 100%; object-fit: cover; }
.about-para { color: var(--text-muted); margin-top: 1rem; line-height: 1.75; }
.mini-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 0.85rem; margin-top: 1.75rem; }
.mini-card { display: flex; gap: 0.75rem; padding: 1rem; border-radius: 0.85rem; background: var(--bg-paper); border: 1px solid var(--border-line); }
.mini-card h4 { font-family: var(--font-sans); font-size: 0.82rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; }
.mini-card p { font-size: 0.82rem; color: var(--text-muted); margin-top: 0.2rem; }
.ic { color: var(--blue-primary); flex-shrink: 0; margin-top: 0.1rem; }
.btn-row { display: flex; flex-wrap: wrap; gap: 0.85rem; margin-top: 1.85rem; }
.why-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.25rem; }
.why-card { padding: 1.75rem; }
.why-top { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.2rem; }
.why-icon-box { width: 2.9rem; height: 2.9rem; border-radius: 0.8rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; }
.why-step { font-family: var(--font-mono); font-size: 0.8rem; color: var(--text-faint); }
.why-desc { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.55rem; }
.areas-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(185px, 1fr)); gap: 0.85rem; }
.area-chip { display: flex; align-items: center; gap: 0.6rem; padding: 0.95rem 1.15rem; border-radius: 0.8rem; background: var(--bg-paper); border: 1px solid var(--border-line); font-weight: 500; }
</style>
