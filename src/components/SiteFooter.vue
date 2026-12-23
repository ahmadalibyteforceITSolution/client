<script setup>
import { RouterLink } from 'vue-router'
import { MapPin, Phone, Mail, ArrowUp, Zap } from 'lucide-vue-next'
import { SITE, SERVICE_AREAS } from '../data/siteData'

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand-col">
          <div class="footer-logo-row">
            <span class="footer-logo-wrap">
              <img src="/images/logo.png" alt="Empire Electric & Renovation Inc. logo" class="footer-logo-img" />
            </span>
            <div class="footer-banner-tag">
              <Zap :size="14" />
              <span>{{ SITE.footerBanner }}</span>
            </div>
          </div>
          <h3 class="footer-brand-name">{{ SITE.brandFull }}</h3>
          <p class="footer-bio">{{ SITE.heroBody }}</p>
        </div>

        <div>
          <h4 class="footer-col-title">PAGES</h4>
          <ul class="footer-links">
            <li><RouterLink to="/">Home</RouterLink></li>
            <li><RouterLink to="/about">About Us</RouterLink></li>
            <li><RouterLink to="/services">Services</RouterLink></li>
            <li><RouterLink to="/gallery">Our Work Areas</RouterLink></li>
            <li><RouterLink to="/contact">Contact Us</RouterLink></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-col-title">TOOLS &amp; ADMIN</h4>
          <ul class="footer-links">
            <li><RouterLink to="/cart">Cart &amp; Order Generator</RouterLink></li>
            <li><RouterLink to="/faq">Questions (FAQ)</RouterLink></li>
            <li><RouterLink to="/faq#legal">Privacy Policy &amp; Terms</RouterLink></li>
            <li><RouterLink to="/admin">Admin Panel</RouterLink></li>
          </ul>
        </div>

        <div>
          <h4 class="footer-col-title">BROOKLYN OFFICE</h4>
          <ul class="footer-contact-list">
            <li>
              <MapPin :size="14" class="fc-icon" />
              <span>{{ SITE.location }}</span>
            </li>
            <li>
              <Phone :size="14" class="fc-icon" />
              <a :href="SITE.phones[0].href">{{ SITE.phones[0].display }}</a>
            </li>
            <li>
              <Phone :size="14" class="fc-icon" />
              <a :href="SITE.phones[1].href">{{ SITE.phones[1].display }}</a>
            </li>
            <li>
              <Mail :size="14" class="fc-icon" />
              <a :href="`mailto:${SITE.email}`">{{ SITE.email }}</a>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-areas-strip">
        <span class="footer-areas-label">AREAS WE SERVE</span>
        <div class="footer-areas-list">
          <span v-for="hood in SERVICE_AREAS.neighborhoods" :key="hood">{{ hood }}</span>
        </div>
      </div>

      <div class="footer-watermark" aria-hidden="true">Empire Electric</div>

      <div class="footer-bottom">
        <span>© {{ new Date().getFullYear() }} {{ SITE.brandFull }} — {{ SITE.location }}. All rights reserved.</span>
        <button type="button" class="back-top-btn" @click="scrollToTop">
          <ArrowUp :size="14" />
          <span>Back to top</span>
        </button>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  background: var(--bg-paper);
  border-top: 1px solid var(--border-line);
  padding: 4.5rem 0 2.5rem;
}

@media (max-width: 767px) {
  .site-footer {
    padding-bottom: 5.5rem;
  }
}

.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
}

@media (min-width: 768px) {
  .footer-grid {
    grid-template-columns: 2fr 1fr 1fr 1.3fr;
  }
}

.footer-logo-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
}

.footer-logo-wrap {
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 0.75rem;
  overflow: hidden;
  background: #060f1e;
  border: 1.5px solid rgba(59, 130, 246, 0.45);
  padding: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px -10px var(--blue-glow);
}

.footer-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.footer-banner-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  background: var(--blue-tint);
  color: var(--blue-primary);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.footer-brand-name {
  font-size: 1.65rem;
  margin-top: 0.9rem;
}

.footer-bio {
  color: var(--text-muted);
  font-size: 0.9rem;
  margin-top: 0.75rem;
  max-width: 24rem;
}

.footer-col-title {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  color: var(--text-ink);
  margin-bottom: 1rem;
}

.footer-links,
.footer-contact-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.6rem;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.footer-links a:hover,
.footer-contact-list a:hover {
  color: var(--blue-primary);
}

.footer-contact-list li {
  display: flex;
  align-items: center;
  gap: 0.55rem;
}

.fc-icon {
  color: var(--blue-primary);
  flex-shrink: 0;
}

.footer-areas-strip {
  margin-top: 3rem;
  padding: 1.35rem 0;
  border-top: 1px solid var(--border-line);
  border-bottom: 1px solid var(--border-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem 1.5rem;
}

.footer-areas-label {
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--blue-primary);
}

.footer-areas-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.25rem;
  font-size: 0.86rem;
  color: var(--text-muted);
}

.footer-watermark {
  font-family: var(--font-display);
  font-size: clamp(3rem, 10.5vw, 9rem);
  line-height: 1;
  text-align: center;
  color: var(--text-ink);
  opacity: 0.055;
  padding: 2rem 0 1.25rem;
  user-select: none;
  letter-spacing: -0.02em;
}

.footer-bottom {
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-line);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.84rem;
  color: var(--text-muted);
}

.back-top-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  background: transparent;
  border: 1px solid var(--border-line);
  border-radius: 999px;
  padding: 0.45rem 0.95rem;
  color: var(--text-ink);
  font-size: 0.76rem;
  font-weight: 600;
  cursor: pointer;
}

.back-top-btn:hover {
  border-color: var(--blue-primary);
  color: var(--blue-primary);
}
</style>
