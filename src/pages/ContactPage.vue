<script setup>
import { ref } from 'vue'
import { Phone, Mail, MapPin, MessageCircle, Smartphone, Copy, Check, Send } from 'lucide-vue-next'
import { SITE } from '../data/siteData'
import { useAppStore } from '../stores/appStore'

const { saveMessage, notify } = useAppStore()
const copied = ref(false)
const form = ref({ n: '', c: '', m: '' })

async function copyContacts() {
  const text = `${SITE.brandFull}\nPhone 1: ${SITE.phones[0].display}\nPhone 2: ${SITE.phones[1].display}\nEmail: ${SITE.email}\nLocation: ${SITE.location}`
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    notify('Contact details copied to clipboard.')
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    notify('Could not access clipboard.')
  }
}

async function submitMessage(channel) {
  if (!form.value.n || !form.value.c || !form.value.m) {
    notify('Please complete your name, contact info, and message.')
    return
  }
  await saveMessage({
    name: form.value.n,
    contact: form.value.c,
    message: form.value.m
  })
  notify('Message saved to database! Opening selected channel…')

  const text = `Hello ${SITE.brandFull},\n\nName: ${form.value.n}\nContact: ${form.value.c}\nMessage: ${form.value.m}`
  if (channel === 'wa') {
    window.open(`https://wa.me/${SITE.phones[0].wa}?text=${encodeURIComponent(text)}`, '_blank', 'noopener')
  } else if (channel === 'mail') {
    window.location.href = `mailto:${SITE.email}?subject=${encodeURIComponent(
      `Website Inquiry from ${form.value.n}`
    )}&body=${encodeURIComponent(text)}`
  }
  form.value = { n: '', c: '', m: '' }
}
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container">
        <span class="tecture-tag">GET IN TOUCH</span>
        <h1 class="page-h1">Contact Us</h1>
        <p class="page-sub">Free estimates — call, text, email, or submit a message directly to our inbox.</p>
      </div>
    </section>

    <section class="section-pad">
      <div class="container contact-grid">
        <div class="tecture-card info-card">
          <div class="contact-links">
            <a :href="SITE.phones[0].href" class="contact-row">
              <span class="ic-box"><Phone :size="18" /></span>
              <div><small>Primary Phone</small><strong>{{ SITE.phones[0].display }}</strong></div>
            </a>
            <a :href="SITE.phones[1].href" class="contact-row">
              <span class="ic-box"><Phone :size="18" /></span>
              <div><small>Secondary Phone</small><strong>{{ SITE.phones[1].display }}</strong></div>
            </a>
            <a :href="`mailto:${SITE.email}`" class="contact-row span-full">
              <span class="ic-box"><Mail :size="18" /></span>
              <div><small>Email Address</small><strong>{{ SITE.email }}</strong></div>
            </a>
            <div class="contact-row span-full">
              <span class="ic-box"><MapPin :size="18" /></span>
              <div><small>Service Base</small><strong>{{ SITE.location }}</strong></div>
            </div>
          </div>

          <div class="btn-row">
            <a :href="`https://wa.me/${SITE.phones[0].wa}`" target="_blank" rel="noopener" class="btn-pill btn-primary">
              <MessageCircle :size="14" /><span>WhatsApp</span>
            </a>
            <a :href="`sms:${SITE.phones[0].sms}`" class="btn-pill btn-outline">
              <Smartphone :size="14" /><span>Text us</span>
            </a>
            <button type="button" class="btn-pill btn-outline" @click="copyContacts">
              <Check v-if="copied" :size="14" /><Copy v-else :size="14" />
              <span>{{ copied ? 'Copied' : 'Copy contacts' }}</span>
            </button>
          </div>

          <div class="map-frame">
            <iframe title="Map of Brooklyn 11230" loading="lazy" :src="SITE.mapEmbedUrl"></iframe>
          </div>
        </div>

        <div class="tecture-card form-card">
          <span class="tecture-tag">DIRECT MESSAGE</span>
          <h2 class="form-h2">Send Us a Message</h2>
          <p class="form-sub">Messages are stored in our database and also ready to send via Email or WhatsApp.</p>

          <form class="msg-form" @submit.prevent="submitMessage('save')">
            <div>
              <label class="field-label" for="c-name">Your name</label>
              <input id="c-name" v-model="form.n" required class="field-input" />
            </div>
            <div>
              <label class="field-label" for="c-contact">Phone or email</label>
              <input id="c-contact" v-model="form.c" required class="field-input" />
            </div>
            <div>
              <label class="field-label" for="c-msg">Message</label>
              <textarea id="c-msg" v-model="form.m" rows="5" required class="field-input"></textarea>
            </div>
            <div class="btn-row">
              <button type="submit" class="btn-pill btn-primary">
                <Send :size="14" /><span>Save &amp; Send</span>
              </button>
              <button type="button" class="btn-pill btn-outline" @click="submitMessage('mail')">
                <Mail :size="14" /><span>Send Email</span>
              </button>
              <button type="button" class="btn-pill btn-outline" @click="submitMessage('wa')">
                <MessageCircle :size="14" /><span>WhatsApp</span>
              </button>
            </div>
          </form>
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
.contact-grid { display: grid; grid-template-columns: 1fr; gap: 2rem; }
@media (min-width: 1024px) { .contact-grid { grid-template-columns: 1fr 1fr; } }
.info-card, .form-card { padding: 2rem; }
.contact-links { display: grid; grid-template-columns: 1fr; gap: 0.85rem; }
@media (min-width: 560px) { .contact-links { grid-template-columns: 1fr 1fr; } .span-full { grid-column: 1 / -1; } }
.contact-row { display: flex; align-items: center; gap: 0.85rem; padding: 0.85rem; border-radius: 0.8rem; background: var(--bg-subtle); border: 1px solid var(--border-line); }
.ic-box { width: 2.5rem; height: 2.5rem; border-radius: 0.65rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; flex-shrink: 0; }
.contact-row small { display: block; font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.1em; color: var(--text-muted); }
.contact-row strong { font-size: 0.92rem; overflow-wrap: anywhere; }
.btn-row { display: flex; flex-wrap: wrap; gap: 0.65rem; margin-top: 1.25rem; }
.map-frame { margin-top: 1.35rem; border-radius: 0.9rem; overflow: hidden; border: 1px solid var(--border-line); height: 240px; }
.map-frame iframe { width: 100%; height: 100%; border: 0; }
.form-h2 { font-size: 1.75rem; margin-top: 0.55rem; }
.form-sub { color: var(--text-muted); font-size: 0.9rem; margin-top: 0.4rem; }
.msg-form { display: grid; gap: 1rem; margin-top: 1.5rem; }
</style>
