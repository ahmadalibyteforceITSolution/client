<script setup>
import { ref } from 'vue'
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Smartphone,
  Copy,
  Check,
  ChevronDown,
  ArrowUp,
  Zap,
  ShieldAlert
} from 'lucide-vue-next'
import {
  SITE,
  SERVICE_AREAS,
  FAQS,
  PRIVACY_ITEMS,
  TERMS_ITEMS,
  NAV_LINKS
} from '../data/siteData'

const emit = defineEmits(['notify'])

const openFaq = ref(0)
const openLegal = ref('privacy')
const copiedContacts = ref(false)

const msgForm = ref({
  n: '',
  c: '',
  m: ''
})

function toggleFaq(idx) {
  openFaq.value = openFaq.value === idx ? -1 : idx
}

async function copyContacts() {
  const text = `${SITE.brandFull}\nPhone 1: ${SITE.phones[0].display}\nPhone 2: ${SITE.phones[1].display}\nEmail: ${SITE.email}\nLocation: ${SITE.location}`
  try {
    await navigator.clipboard.writeText(text)
    copiedContacts.value = true
    emit('notify', 'Contact details copied to clipboard.')
    setTimeout(() => {
      copiedContacts.value = false
    }, 2000)
  } catch {
    emit('notify', 'Could not access clipboard.')
  }
}

function submitQuickMessage(channel) {
  if (!msgForm.value.n || !msgForm.value.c || !msgForm.value.m) {
    emit('notify', 'Please fill in your name, contact info, and message.')
    return
  }
  const text = `Hello ${SITE.brandFull},\n\nName: ${msgForm.value.n}\nContact: ${msgForm.value.c}\nMessage: ${msgForm.value.m}`
  if (channel === 'wa') {
    window.open(
      `https://wa.me/${SITE.phones[0].wa}?text=${encodeURIComponent(text)}`,
      '_blank',
      'noopener'
    )
  } else {
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(
      `Website Inquiry from ${msgForm.value.n}`
    )}&body=${encodeURIComponent(text)}`
  }
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<template>
  <!-- Service Areas Section -->
  <section id="areas" class="section-pad">
    <div class="container">
      <div class="section-header-bar">
        <div>
          <span class="tecture-tag">BROOKLYN COVERAGE</span>
          <h2 class="section-title">{{ SERVICE_AREAS.heading }}</h2>
          <p class="section-sub">{{ SERVICE_AREAS.sub }}</p>
        </div>
        <p class="areas-callout">
          {{ SERVICE_AREAS.footerNote }}
          <a :href="SITE.phones[0].href" class="inline-link">Call us.</a>
        </p>
      </div>

      <div class="areas-grid">
        <div v-for="hood in SERVICE_AREAS.neighborhoods" :key="hood" class="area-chip">
          <MapPin :size="15" class="area-icon" />
          <span>{{ hood }}</span>
        </div>
      </div>
    </div>
  </section>

  <!-- HQ Design-style Dark Navy Full-Width Conversion Banner -->
  <section class="banner-wrap">
    <div class="container">
      <div class="navy-banner">
        <span class="banner-eyebrow">FREE ESTIMATES · BROOKLYN, NY 11230</span>
        <h2 class="banner-title">Ready to Power &amp; Upgrade Your Property?</h2>
        <p class="banner-sub">
          From electrical installations and CCTV cameras to networking and interior renovations —
          tell us about your project before you commit.
        </p>
        <div class="banner-ctas">
          <a href="#order" class="btn-pill btn-ice">
            <Zap :size="15" />
            <span>Get a Free Estimate</span>
          </a>
          <a
            :href="`https://wa.me/${SITE.phones[0].wa}`"
            target="_blank"
            rel="noopener"
            class="btn-pill btn-outline-light"
          >
            <MessageCircle :size="15" />
            <span>Chat Directly on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  </section>

  <!-- FAQ Section -->
  <section id="faq" class="section-pad">
    <div class="container">
      <div class="faq-layout">
        <div class="faq-intro">
          <span class="tecture-tag">QUICK ANSWERS</span>
          <h2 class="section-title">Questions</h2>
          <p class="section-sub">
            Clear answers about estimates, residential and commercial work, licensing, and electrical safety.
          </p>
          <div class="safety-box">
            <ShieldAlert :size="20" class="safety-icon" />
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
    </div>
  </section>

  <!-- Contact Us Section -->
  <section id="contact" class="section-pad section-band">
    <div class="container">
      <div class="section-header-bar">
        <div>
          <span class="tecture-tag">GET IN TOUCH</span>
          <h2 class="section-title">Contact Us</h2>
          <p class="section-sub">Free estimates — call, text or email.</p>
        </div>
      </div>

      <div class="contact-grid">
        <!-- Left Contact Details & Map -->
        <div class="tecture-card contact-info-card">
          <div class="contact-links">
            <a :href="SITE.phones[0].href" class="contact-big-row">
              <span class="contact-icon-box"><Phone :size="18" /></span>
              <div>
                <small>Primary Phone</small>
                <strong>{{ SITE.phones[0].display }}</strong>
              </div>
            </a>

            <a :href="SITE.phones[1].href" class="contact-big-row">
              <span class="contact-icon-box"><Phone :size="18" /></span>
              <div>
                <small>Secondary Phone</small>
                <strong>{{ SITE.phones[1].display }}</strong>
              </div>
            </a>

            <a :href="`mailto:${SITE.email}`" class="contact-big-row contact-span-full">
              <span class="contact-icon-box"><Mail :size="18" /></span>
              <div>
                <small>Email Address</small>
                <strong>{{ SITE.email }}</strong>
              </div>
            </a>

            <div class="contact-big-row contact-span-full">
              <span class="contact-icon-box"><MapPin :size="18" /></span>
              <div>
                <small>Service Base</small>
                <strong>{{ SITE.location }}</strong>
              </div>
            </div>
          </div>

          <div class="contact-btn-row">
            <a
              id="walink"
              :href="`https://wa.me/${SITE.phones[0].wa}`"
              target="_blank"
              rel="noopener"
              class="btn-pill btn-primary"
            >
              <MessageCircle :size="14" />
              <span>WhatsApp</span>
            </a>
            <a id="smslink" :href="`sms:${SITE.phones[0].sms}`" class="btn-pill btn-outline">
              <Smartphone :size="14" />
              <span>Text us</span>
            </a>
            <button id="copyc" type="button" class="btn-pill btn-outline" @click="copyContacts">
              <Check v-if="copiedContacts" :size="14" />
              <Copy v-else :size="14" />
              <span>{{ copiedContacts ? 'Copied' : 'Copy contacts' }}</span>
            </button>
          </div>

          <div class="map-frame">
            <iframe
              title="Map of Brooklyn 11230"
              loading="lazy"
              :src="SITE.mapEmbedUrl"
              referrerpolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>

        <!-- Right Quick Message Form -->
        <div class="tecture-card contact-form-card">
          <span class="tecture-tag">DIRECT MESSAGE</span>
          <h3 class="contact-form-title">Send Us a Quick Message</h3>
          <p class="contact-form-sub">
            Prefer to reach out directly? Fill in your message and send via Email or WhatsApp.
          </p>

          <form id="msg" class="msg-form" @submit.prevent="submitQuickMessage('mail')">
            <div>
              <label class="field-label" for="msg-n">Your name</label>
              <input id="msg-n" v-model="msgForm.n" name="n" required class="field-input" />
            </div>
            <div>
              <label class="field-label" for="msg-c">Phone or email</label>
              <input id="msg-c" v-model="msgForm.c" name="c" required class="field-input" />
            </div>
            <div>
              <label class="field-label" for="msg-m">Message</label>
              <textarea
                id="msg-m"
                v-model="msgForm.m"
                name="m"
                rows="5"
                required
                class="field-input"
              ></textarea>
            </div>

            <div class="msg-actions">
              <button type="submit" value="mail" class="btn-pill btn-primary">
                <Mail :size="14" />
                <span>Send Email</span>
              </button>
              <button
                type="button"
                value="wa"
                class="btn-pill btn-outline"
                @click="submitQuickMessage('wa')"
              >
                <MessageCircle :size="14" />
                <span>WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>

  <!-- Privacy & Terms Section -->
  <section id="legal" class="section-pad">
    <div class="container">
      <div class="section-header-bar">
        <div>
          <span class="tecture-tag">LEGAL &amp; POLICIES</span>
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

      <div id="privacy" v-show="openLegal === 'privacy'" class="tecture-card legal-card">
        <h3>Privacy Policy</h3>
        <ul class="legal-list">
          <li v-for="item in PRIVACY_ITEMS" :key="item.lead">
            <strong>{{ item.lead }}</strong> {{ item.text }}
          </li>
        </ul>
      </div>

      <div id="terms" v-show="openLegal === 'terms'" class="tecture-card legal-card">
        <h3>Terms &amp; Conditions</h3>
        <ul class="legal-list">
          <li v-for="item in TERMS_ITEMS" :key="item.lead">
            <strong>{{ item.lead }}</strong> {{ item.text }}
          </li>
        </ul>
      </div>
    </div>
  </section>

  <!-- HQ Design Editorial Footer with Giant Watermark -->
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
          <p class="footer-bio">
            {{ SITE.heroBody }}
          </p>
        </div>

        <div>
          <h4 class="footer-col-title">EXPLORE</h4>
          <ul class="footer-links">
            <li v-for="link in NAV_LINKS.slice(0, 5)" :key="link.href">
              <a :href="link.href">{{ link.label }}</a>
            </li>
          </ul>
        </div>

        <div>
          <h4 class="footer-col-title">TOOLS &amp; LEGAL</h4>
          <ul class="footer-links">
            <li><a href="#order">Order Generator</a></li>
            <li><a href="#history">My Orders</a></li>
            <li><a href="#faq">Questions (FAQ)</a></li>
            <li><a href="#legal" @click="openLegal = 'privacy'">Privacy Policy</a></li>
            <li><a href="#legal" @click="openLegal = 'terms'">Terms &amp; Conditions</a></li>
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

      <!-- Areas We Serve Strip -->
      <div class="footer-areas-strip">
        <span class="footer-areas-label">AREAS WE SERVE</span>
        <div class="footer-areas-list">
          <span v-for="hood in SERVICE_AREAS.neighborhoods" :key="hood">{{ hood }}</span>
        </div>
      </div>

      <!-- HQ Design Signature Giant Editorial Watermark -->
      <div class="footer-watermark" aria-hidden="true">Empire Electric</div>

      <!-- Bottom Bar -->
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
.areas-callout {
  font-size: 0.92rem;
  color: var(--text-muted);
}

.inline-link {
  color: var(--blue-primary);
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.areas-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(185px, 1fr));
  gap: 0.85rem;
}

.area-chip {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.95rem 1.15rem;
  border-radius: 0.8rem;
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
  font-weight: 500;
  font-size: 0.92rem;
  color: var(--text-ink);
  transition: all 0.22s ease;
}

.area-chip:hover {
  border-color: var(--blue-primary);
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
}

.area-icon {
  color: var(--blue-primary);
  flex-shrink: 0;
}

/* Dark Navy Banner */
.banner-wrap {
  padding: 1rem 0 2rem;
}

.navy-banner {
  background: linear-gradient(135deg, #0d2a57 0%, #07152c 100%);
  border: 1px solid rgba(147, 197, 253, 0.22);
  border-radius: 1.5rem;
  padding: 3.5rem 1.75rem;
  text-align: center;
  color: #f0f6ff;
  box-shadow: var(--shadow-elevated);
}

@media (min-width: 768px) {
  .navy-banner {
    padding: 4.5rem 3rem;
  }
}

.banner-eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.22em;
  color: #93c5fd;
  text-transform: uppercase;
}

.banner-title {
  font-size: clamp(1.9rem, 3.8vw, 3.1rem);
  color: #ffffff;
  margin-top: 0.85rem;
}

.banner-sub {
  max-width: 40rem;
  margin: 1rem auto 0;
  color: #c4d7f2;
  font-size: 1rem;
}

.banner-ctas {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.9rem;
  margin-top: 2rem;
}

/* FAQ */
.faq-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
}

@media (min-width: 1024px) {
  .faq-layout {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
}

.safety-box {
  margin-top: 1.75rem;
  display: flex;
  gap: 0.9rem;
  padding: 1.25rem;
  border-radius: 0.9rem;
  background: var(--blue-tint);
  border: 1px solid var(--border-strong);
  font-size: 0.88rem;
  color: var(--text-ink);
}

.safety-icon {
  color: var(--blue-primary);
  flex-shrink: 0;
  margin-top: 0.15rem;
}

.safety-box p {
  color: var(--text-muted);
  margin-top: 0.25rem;
}

.faq-list {
  display: grid;
  gap: 0.85rem;
  align-content: start;
}

.faq-item {
  overflow: hidden;
}

.faq-trigger {
  width: 100%;
  padding: 1.25rem 1.4rem;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  cursor: pointer;
  text-align: left;
  color: var(--text-ink);
}

.faq-q {
  font-family: var(--font-display);
  font-size: 1.15rem;
}

.faq-chevron {
  color: var(--blue-primary);
  transition: transform 0.25s ease;
  flex-shrink: 0;
}

.faq-item.open .faq-chevron {
  transform: rotate(180deg);
}

.faq-answer {
  padding: 0 1.4rem 1.3rem;
  color: var(--text-muted);
  font-size: 0.94rem;
  border-top: 1px solid var(--border-line);
  padding-top: 1rem;
}

/* Contact Grid */
.contact-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
}

@media (min-width: 1024px) {
  .contact-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.contact-info-card,
.contact-form-card {
  padding: 1.85rem;
}

.contact-links {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.9rem;
}

@media (min-width: 560px) {
  .contact-links {
    grid-template-columns: 1fr 1fr;
  }
  .contact-span-full {
    grid-column: 1 / -1;
  }
}

.contact-big-row {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.85rem;
  border-radius: 0.8rem;
  background: var(--bg-subtle);
  border: 1px solid var(--border-line);
  transition: border-color 0.2s ease;
}

.contact-big-row:hover {
  border-color: var(--blue-primary);
}

.contact-icon-box {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.65rem;
  background: var(--blue-tint);
  color: var(--blue-primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.contact-big-row small {
  display: block;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.contact-big-row strong {
  font-size: 0.92rem;
  color: var(--text-ink);
  overflow-wrap: anywhere;
}

.contact-btn-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.25rem;
}

.map-frame {
  margin-top: 1.35rem;
  border-radius: 0.9rem;
  overflow: hidden;
  border: 1px solid var(--border-line);
  height: 240px;
}

.map-frame iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.contact-form-title {
  font-size: 1.75rem;
  margin-top: 0.6rem;
}

.contact-form-sub {
  color: var(--text-muted);
  font-size: 0.92rem;
  margin-top: 0.45rem;
}

.msg-form {
  display: grid;
  gap: 1rem;
  margin-top: 1.5rem;
}

.msg-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 0.35rem;
}

/* Legal */
.legal-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.legal-card {
  padding: 2rem;
}

.legal-card h3 {
  font-size: 1.55rem;
  margin-bottom: 1.15rem;
}

.legal-list {
  margin: 0;
  padding-left: 1.2rem;
  display: grid;
  gap: 0.85rem;
  color: var(--text-muted);
  font-size: 0.94rem;
}

.legal-list strong {
  color: var(--text-ink);
}

/* Footer */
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
