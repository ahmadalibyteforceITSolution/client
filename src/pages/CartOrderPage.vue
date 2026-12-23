<script setup>
import OrderGeneratorSection from '../components/OrderGeneratorSection.vue'
import { useAppStore } from '../stores/appStore'

const {
  state,
  addToCart,
  removeCartItem,
  clearCart,
  updateCartItem,
  saveOrder,
  deleteOrder,
  notify
} = useAppStore()
</script>

<template>
  <div class="page-top-offset">
    <section class="page-hero-band">
      <div class="container">
        <span class="tecture-tag">CART &amp; ESTIMATE CHECKOUT</span>
        <h1 class="page-h1">Cart &amp; Order Generator</h1>
        <p class="page-sub">
          Review selected services, generate your order slip, and send via WhatsApp, Email, or SMS.
          Every generated order is saved directly to the database.
        </p>
      </div>
    </section>

    <OrderGeneratorSection
      :cart="state.cart"
      :orders="state.orders"
      :prefill="state.prefill"
      @add-service="(svc) => addToCart(svc, 1, false)"
      @remove-cart-item="removeCartItem"
      @clear-cart="clearCart"
      @update-cart-item="updateCartItem"
      @save-order="saveOrder"
      @delete-order="deleteOrder"
      @notify="notify"
    />
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 4.9rem; }
.page-hero-band { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 4rem 0 3.25rem; }
.page-h1 { font-size: clamp(2.1rem, 4.2vw, 3.4rem); color: #ffffff; margin-top: 0.65rem; }
.page-sub { color: #c4d7f2; margin-top: 0.55rem; max-width: 44rem; }
</style>
