<script setup>
import { useRouter } from 'vue-router'
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-vue-next'
import { useAppStore } from '../stores/appStore'

const router = useRouter()
const {
  state,
  totalCartCount,
  closeCartDrawer,
  incrementCartItem,
  decrementCartItem,
  updateCartItem,
  removeCartItem,
  clearCart
} = useAppStore()

function proceedToCheckout() {
  closeCartDrawer()
  router.push('/cart')
}

function browseServices() {
  closeCartDrawer()
  router.push('/services')
}
</script>

<template>
  <div v-if="state.cartDrawerOpen" class="drawer-backdrop" @click.self="closeCartDrawer">
    <aside class="cart-drawer" role="dialog" aria-modal="true" aria-label="Service Cart">
      <div class="drawer-head">
        <div class="drawer-title-row">
          <span class="drawer-icon"><ShoppingBag :size="18" /></span>
          <div>
            <h3>Service Cart</h3>
            <small>{{ totalCartCount }} item{{ totalCartCount === 1 ? '' : 's' }} selected</small>
          </div>
        </div>
        <button type="button" class="drawer-close" aria-label="Close cart" @click="closeCartDrawer">
          <X :size="18" />
        </button>
      </div>

      <div class="drawer-body">
        <div v-if="!state.cart.length" class="drawer-empty">
          <ShoppingBag :size="36" class="empty-icon" />
          <p>Your service cart is empty.</p>
          <button type="button" class="btn-pill btn-primary" @click="browseServices">
            Explore Services
          </button>
        </div>

        <div v-else class="drawer-items">
          <div v-for="(item, idx) in state.cart" :key="item.id" class="drawer-item">
            <div class="item-top">
              <strong>{{ item.service }}</strong>
              <button
                type="button"
                class="item-remove"
                aria-label="Remove item"
                @click="removeCartItem(idx)"
              >
                <Trash2 :size="14" />
              </button>
            </div>

            <div class="item-controls">
              <div class="qty-stepper">
                <button type="button" aria-label="Decrease quantity" @click="decrementCartItem(idx)">
                  <Minus :size="13" />
                </button>
                <span>{{ item.qty }}</span>
                <button type="button" aria-label="Increase quantity" @click="incrementCartItem(idx)">
                  <Plus :size="13" />
                </button>
              </div>
              <input
                type="text"
                :value="item.notes"
                placeholder="Add room / note…"
                class="field-input item-note-input"
                @input="updateCartItem(idx, { notes: $event.target.value })"
              />
            </div>
          </div>
        </div>
      </div>

      <div v-if="state.cart.length" class="drawer-foot">
        <button type="button" class="btn-pill btn-primary" style="width: 100%" @click="proceedToCheckout">
          <span>Proceed to Order Generator</span>
          <ArrowRight :size="15" />
        </button>
        <button type="button" class="btn-pill btn-outline" style="width: 100%" @click="clearCart">
          Clear Cart
        </button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(5, 13, 28, 0.65);
  backdrop-filter: blur(6px);
  display: flex;
  justify-content: flex-end;
}

.cart-drawer {
  width: 100%;
  max-width: 430px;
  height: 100%;
  background: var(--bg-paper);
  border-left: 1px solid var(--border-line);
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-elevated);
}

.drawer-head {
  padding: 1.25rem 1.4rem;
  border-bottom: 1px solid var(--border-line);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.drawer-title-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.drawer-icon {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.7rem;
  background: var(--blue-tint);
  color: var(--blue-primary);
  display: grid;
  place-items: center;
}

.drawer-head h3 {
  font-size: 1.35rem;
  color: var(--text-ink);
}

.drawer-head small {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.drawer-close {
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  border: 1px solid var(--border-line);
  background: var(--bg-subtle);
  color: var(--text-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.25rem 1.4rem;
}

.drawer-empty {
  text-align: center;
  padding: 3rem 1rem;
  color: var(--text-muted);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}

.empty-icon {
  color: var(--blue-primary);
  opacity: 0.65;
}

.drawer-items {
  display: grid;
  gap: 0.9rem;
}

.drawer-item {
  padding: 1rem;
  border-radius: 0.85rem;
  background: var(--bg-subtle);
  border: 1px solid var(--border-line);
  display: grid;
  gap: 0.75rem;
}

.item-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 0.92rem;
  color: var(--text-ink);
}

.item-remove {
  background: transparent;
  border: none;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.2rem;
}

.item-remove:hover {
  color: #ef4444;
}

.item-controls {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.qty-stepper {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--border-line);
  border-radius: 0.55rem;
  background: var(--bg-paper);
  overflow: hidden;
  flex-shrink: 0;
}

.qty-stepper button {
  width: 1.9rem;
  height: 1.9rem;
  border: none;
  background: transparent;
  color: var(--text-ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}

.qty-stepper button:hover {
  background: var(--blue-tint);
  color: var(--blue-primary);
}

.qty-stepper span {
  min-width: 1.7rem;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 600;
}

.item-note-input {
  padding: 0.42rem 0.65rem;
  font-size: 0.8rem;
}

.drawer-foot {
  padding: 1.25rem 1.4rem;
  border-top: 1px solid var(--border-line);
  display: grid;
  gap: 0.65rem;
}
</style>
