<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import gsap from 'gsap'

const dotRef = ref(null)
const ringRef = ref(null)
const glowRef = ref(null)

const visible = ref(false)
const hovered = ref(false)
const pressed = ref(false)

let enabled = false
let xDot, yDot, xRing, yRing, xGlow, yGlow

const INTERACTIVE_SELECTOR =
  'a, button, input, select, textarea, [role="button"], .portfolio-card, .tecture-card, .filter-pill, .slide-tab'

function onMove(e) {
  if (!enabled) return
  if (!visible.value) visible.value = true
  xDot(e.clientX)
  yDot(e.clientY)
  xRing(e.clientX)
  yRing(e.clientY)
  xGlow(e.clientX)
  yGlow(e.clientY)

  const target = e.target
  hovered.value = Boolean(target && target.closest && target.closest(INTERACTIVE_SELECTOR))
}

function onDown() {
  pressed.value = true
}

function onUp() {
  pressed.value = false
}

function onLeave() {
  visible.value = false
}

onMounted(() => {
  const finePointer = window.matchMedia('(pointer: fine)').matches
  if (!finePointer) return
  enabled = true

  gsap.set([dotRef.value, ringRef.value, glowRef.value], {
    xPercent: -50,
    yPercent: -50
  })

  xDot = gsap.quickTo(dotRef.value, 'x', { duration: 0.08, ease: 'power3.out' })
  yDot = gsap.quickTo(dotRef.value, 'y', { duration: 0.08, ease: 'power3.out' })
  xRing = gsap.quickTo(ringRef.value, 'x', { duration: 0.28, ease: 'power3.out' })
  yRing = gsap.quickTo(ringRef.value, 'y', { duration: 0.28, ease: 'power3.out' })
  xGlow = gsap.quickTo(glowRef.value, 'x', { duration: 0.45, ease: 'power2.out' })
  yGlow = gsap.quickTo(glowRef.value, 'y', { duration: 0.45, ease: 'power2.out' })

  window.addEventListener('mousemove', onMove, { passive: true })
  window.addEventListener('mousedown', onDown)
  window.addEventListener('mouseup', onUp)
  document.documentElement.addEventListener('mouseleave', onLeave)
})

onUnmounted(() => {
  window.removeEventListener('mousemove', onMove)
  window.removeEventListener('mousedown', onDown)
  window.removeEventListener('mouseup', onUp)
  document.documentElement.removeEventListener('mouseleave', onLeave)
})
</script>

<template>
  <div class="bulb-cursor-layer" aria-hidden="true">
    <!-- Soft Blue Electric Bulb Ambient Glow -->
    <div
      ref="glowRef"
      class="cursor-bulb-glow"
      :class="{ visible, hovered, pressed }"
    ></div>

    <!-- Trailing HQ Design Ring -->
    <div
      ref="ringRef"
      class="cursor-ring"
      :class="{ visible, hovered, pressed }"
    ></div>

    <!-- Center Electric Bulb Core Dot -->
    <div
      ref="dotRef"
      class="cursor-dot"
      :class="{ visible, hovered, pressed }"
    ></div>
  </div>
</template>

<style scoped>
.bulb-cursor-layer {
  position: fixed;
  inset: 0;
  z-index: 9999;
  pointer-events: none;
  overflow: hidden;
}

@media (pointer: coarse) {
  .bulb-cursor-layer {
    display: none;
  }
}

.cursor-bulb-glow,
.cursor-ring,
.cursor-dot {
  position: fixed;
  top: 0;
  left: 0;
  border-radius: 999px;
  opacity: 0;
  will-change: transform, width, height, opacity;
}

.cursor-bulb-glow {
  width: 150px;
  height: 150px;
  background: radial-gradient(
    circle,
    rgba(59, 130, 246, 0.24) 0%,
    rgba(96, 165, 250, 0.1) 42%,
    rgba(29, 99, 237, 0) 72%
  );
  transition: opacity 0.25s ease, width 0.3s ease, height 0.3s ease;
}

.cursor-bulb-glow.visible {
  opacity: 1;
}

.cursor-bulb-glow.hovered {
  width: 210px;
  height: 210px;
  background: radial-gradient(
    circle,
    rgba(96, 165, 250, 0.34) 0%,
    rgba(37, 99, 235, 0.14) 45%,
    rgba(29, 99, 237, 0) 74%
  );
}

.cursor-ring {
  width: 28px;
  height: 28px;
  border: 1.5px solid rgba(29, 99, 237, 0.78);
  background: rgba(96, 165, 250, 0.08);
  box-shadow: 0 0 14px rgba(59, 130, 246, 0.28);
  transition: opacity 0.2s ease, width 0.22s ease, height 0.22s ease, border-color 0.22s ease,
    background-color 0.22s ease;
}

[data-theme='dark'] .cursor-ring {
  border-color: rgba(147, 197, 253, 0.85);
  background: rgba(96, 165, 250, 0.12);
  box-shadow: 0 0 18px rgba(96, 165, 250, 0.4);
}

.cursor-ring.visible {
  opacity: 1;
}

.cursor-ring.hovered {
  width: 46px;
  height: 46px;
  border-color: #3b82f6;
  background: rgba(59, 130, 246, 0.14);
  box-shadow: 0 0 24px rgba(59, 130, 246, 0.45);
}

.cursor-ring.pressed {
  width: 22px;
  height: 22px;
}

.cursor-dot {
  width: 7px;
  height: 7px;
  background: #1d63ed;
  box-shadow: 0 0 10px #60a5fa, 0 0 18px rgba(59, 130, 246, 0.75);
  transition: opacity 0.15s ease, width 0.18s ease, height 0.18s ease;
}

[data-theme='dark'] .cursor-dot {
  background: #93c5fd;
  box-shadow: 0 0 12px #60a5fa, 0 0 22px rgba(96, 165, 250, 0.9);
}

.cursor-dot.visible {
  opacity: 1;
}

.cursor-dot.hovered {
  width: 9px;
  height: 9px;
}

.cursor-dot.pressed {
  width: 11px;
  height: 11px;
}
</style>
