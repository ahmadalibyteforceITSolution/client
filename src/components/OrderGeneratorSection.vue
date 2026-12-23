<script setup>
import { ref, computed, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useAppStore } from '../stores/appStore'
import {
  Plus,
  Trash2,
  FileText,
  MessageCircle,
  Mail,
  Smartphone,
  Copy,
  Check,
  Download,
  ArrowUpDown,
  Search
} from 'lucide-vue-next'
import {
  SITE,
  SERVICES,
  PROPERTY_TYPES,
  URGENCY_OPTIONS,
  TIME_OPTIONS
} from '../data/siteData'

const props = defineProps({
  cart: { type: Array, required: true },
  orders: { type: Array, required: true },
  prefill: { type: Object, default: null }
})

const emit = defineEmits([
  'add-service',
  'remove-cart-item',
  'clear-cart',
  'update-cart-item',
  'save-order',
  'delete-order',
  'notify'
])

const { activeServices } = useAppStore()
const selectedPick = ref(SERVICES[0].title)
const copiedSlip = ref(false)

const form = ref({
  name: '',
  phone: '',
  email: '',
  address: '',
  property: PROPERTY_TYPES[0],
  urgency: URGENCY_OPTIONS[0],
  date: '',
  time: TIME_OPTIONS[0],
  details: ''
})

// Apply prefill whenever quick desk submits
watch(
  () => props.prefill,
  (val) => {
    if (!val) return
    if (val.name) form.value.name = val.name
    if (val.phone) form.value.phone = val.phone
    if (val.neighborhood && !form.value.address) {
      form.value.address = `${val.neighborhood}, Brooklyn, NY`
    }
  },
  { deep: true }
)

const generatedOrderText = ref(
  'Add at least one service, fill the form and press "Generate Order".'
)
const hasGeneratedOrder = ref(false)

function addPickedService() {
  if (!selectedPick.value) return
  emit('add-service', selectedPick.value)
}

function generateOrder() {
  if (props.cart.length === 0) {
    emit('notify', 'Please add at least one service to your order first.')
    return
  }

  const orderId = `EMP-${Date.now().toString().slice(-6)}`
  const created = new Date().toLocaleString()
  const servicesLines = props.cart.map(
    (item, i) =>
      `${i + 1}. ${item.service} (Qty: ${item.qty})${item.notes ? ` — Notes: ${item.notes}` : ''}`
  )

  const slip = [
    `EMPIRE ELECTRIC & RENOVATION INC. — ORDER SLIP`,
    `Order ID: ${orderId}`,
    `Created: ${created}`,
    `----------------------------------------`,
    `SERVICES:`,
    ...servicesLines,
    `----------------------------------------`,
    `CUSTOMER DETAILS:`,
    `Full Name: ${form.value.name}`,
    `Phone: ${form.value.phone}`,
    `Email: ${form.value.email || 'N/A'}`,
    `Property Address: ${form.value.address}`,
    `Property Type: ${form.value.property}`,
    `Urgency: ${form.value.urgency}`,
    `Preferred Date: ${form.value.date || 'Flexible'}`,
    `Preferred Time: ${form.value.time}`,
    `Job Description: ${form.value.details || 'N/A'}`
  ].join('\n')

  generatedOrderText.value = slip
  hasGeneratedOrder.value = true

  emit('save-order', {
    id: orderId,
    created,
    timestamp: Date.now(),
    name: form.value.name,
    phone: form.value.phone,
    email: form.value.email,
    address: form.value.address,
    property: form.value.property,
    urgency: form.value.urgency,
    date: form.value.date,
    time: form.value.time,
    details: form.value.details,
    items: props.cart.map((c) => ({ service: c.service, qty: c.qty, notes: c.notes })),
    services: props.cart.map((c) => `${c.service} (x${c.qty})`).join(', '),
    status: 'New',
    slip
  })
  emit('notify', `Order ${orderId} generated! Send via WhatsApp, Email, or SMS.`)
}

const waOrderHref = computed(() => {
  const encoded = encodeURIComponent(generatedOrderText.value)
  return `https://wa.me/${SITE.phones[0].wa}?text=${encoded}`
})

const mailOrderHref = computed(() => {
  const subject = encodeURIComponent(`Service Order Request — ${SITE.brandFull}`)
  const body = encodeURIComponent(generatedOrderText.value)
  return `mailto:${SITE.email}?subject=${subject}&body=${body}`
})

const smsOrderHref = computed(() => {
  const body = encodeURIComponent(generatedOrderText.value)
  return `sms:${SITE.phones[0].sms}?&body=${body}`
})

async function copyOrderSlip() {
  try {
    await navigator.clipboard.writeText(generatedOrderText.value)
    copiedSlip.value = true
    emit('notify', 'Order slip copied to clipboard.')
    setTimeout(() => {
      copiedSlip.value = false
    }, 2000)
  } catch {
    emit('notify', 'Unable to copy automatically — please select and copy the text.')
  }
}

// My Orders Search & Sort
const historySearch = ref('')
const sortKey = ref('timestamp')
const sortDir = ref('desc')

function toggleSort(key) {
  if (sortKey.value === key) {
    sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortKey.value = key
    sortDir.value = 'asc'
  }
}

const filteredOrders = computed(() => {
  const q = historySearch.value.trim().toLowerCase()
  const list = props.orders.filter((o) => {
    if (!q) return true
    return (
      o.id.toLowerCase().includes(q) ||
      o.name.toLowerCase().includes(q) ||
      o.services.toLowerCase().includes(q) ||
      o.urgency.toLowerCase().includes(q)
    )
  })
  return [...list].sort((a, b) => {
    const valA = String(a[sortKey.value] ?? '').toLowerCase()
    const valB = String(b[sortKey.value] ?? '').toLowerCase()
    if (valA < valB) return sortDir.value === 'asc' ? -1 : 1
    if (valA > valB) return sortDir.value === 'asc' ? 1 : -1
    return 0
  })
})

function loadOrderSlip(order) {
  generatedOrderText.value = order.slip
  hasGeneratedOrder.value = true
  emit('notify', `Loaded ${order.id} into Order Slip.`)
  const el = document.getElementById('slip')
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function exportCsv() {
  if (!props.orders.length) {
    emit('notify', 'No orders saved on this device yet.')
    return
  }
  const headers = ['Order', 'Created', 'Name', 'Services', 'Urgency']
  const rows = props.orders.map((o) =>
    [o.id, o.created, o.name, o.services, o.urgency]
      .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
      .join(',')
  )
  const csv = [headers.join(','), ...rows].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'empire-electric-orders.csv'
  a.click()
  URL.revokeObjectURL(url)
  emit('notify', 'Orders exported to CSV.')
}
</script>

<template>
  <!-- Order Generator Section styled like HQ Design's Interactive Estimator Suite -->
  <section id="order" class="section-pad">
    <div class="container">
      <div class="suite-card">
        <div class="suite-header">
          <div>
            <span class="tecture-tag">FREE ESTIMATE BUILDER</span>
            <h2 class="section-title">Order Generator</h2>
            <p class="section-sub">
              Select services, fill in your details and send the order by WhatsApp, email or text.
            </p>
          </div>
          <RouterLink to="/services" class="btn-pill btn-outline">
            Browse Services Catalog
          </RouterLink>
        </div>

        <!-- Service Picker Row -->
        <div class="picker-bar">
          <select
            id="pick"
            v-model="selectedPick"
            aria-label="Choose a service"
            class="field-input picker-select"
          >
            <option v-for="svc in activeServices" :key="svc.id" :value="svc.title">
              {{ svc.category }} — {{ svc.title }}
            </option>
          </select>
          <button id="add" type="button" class="btn-pill btn-primary" @click="addPickedService">
            <Plus :size="15" />
            <span>Add</span>
          </button>
          <button
            id="clear"
            type="button"
            class="btn-pill btn-outline"
            :disabled="!cart.length"
            @click="emit('clear-cart')"
          >
            Clear all
          </button>
        </div>

        <!-- Selected Services Cart Table -->
        <div class="table-wrap">
          <table id="cart" class="data-table">
            <thead>
              <tr>
                <th style="width: 3rem">#</th>
                <th>Service</th>
                <th style="width: 6.5rem">Qty</th>
                <th>Notes</th>
                <th style="width: 4rem"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-if="!cart.length">
                <td colspan="5" class="empty-cell">
                  No services selected yet. Choose a service above or click "+ Add to Order" on any service card.
                </td>
              </tr>
              <tr v-for="(item, idx) in cart" :key="item.id">
                <td class="mono-num">{{ idx + 1 }}</td>
                <td class="service-cell">{{ item.service }}</td>
                <td>
                  <input
                    type="number"
                    min="1"
                    max="99"
                    :value="item.qty"
                    class="field-input compact-input"
                    aria-label="Quantity"
                    @input="emit('update-cart-item', idx, { qty: Math.max(1, Number($event.target.value) || 1) })"
                  />
                </td>
                <td>
                  <input
                    type="text"
                    :value="item.notes"
                    placeholder="Optional room / details…"
                    class="field-input compact-input"
                    aria-label="Service notes"
                    @input="emit('update-cart-item', idx, { notes: $event.target.value })"
                  />
                </td>
                <td>
                  <button
                    type="button"
                    class="row-del-btn"
                    aria-label="Remove service"
                    @click="emit('remove-cart-item', idx)"
                  >
                    <Trash2 :size="15" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Split Form + Live Order Slip -->
        <div class="order-split">
          <form id="form" class="order-form" @submit.prevent="generateOrder">
            <div class="form-grid-2">
              <div>
                <label class="field-label" for="ord-name">Full name *</label>
                <input
                  id="ord-name"
                  v-model="form.name"
                  name="name"
                  required
                  autocomplete="name"
                  class="field-input"
                />
              </div>
              <div>
                <label class="field-label" for="ord-phone">Phone *</label>
                <input
                  id="ord-phone"
                  v-model="form.phone"
                  name="phone"
                  type="tel"
                  required
                  minlength="7"
                  maxlength="20"
                  autocomplete="tel"
                  class="field-input"
                />
              </div>
            </div>

            <div class="form-grid-2">
              <div>
                <label class="field-label" for="ord-email">Email</label>
                <input
                  id="ord-email"
                  v-model="form.email"
                  name="email"
                  type="email"
                  autocomplete="email"
                  class="field-input"
                />
              </div>
              <div>
                <label class="field-label" for="ord-address">Property address *</label>
                <input
                  id="ord-address"
                  v-model="form.address"
                  name="address"
                  required
                  autocomplete="street-address"
                  placeholder="Brooklyn, NY 11230"
                  class="field-input"
                />
              </div>
            </div>

            <div class="form-grid-2">
              <div>
                <label class="field-label" for="ord-property">Property type</label>
                <select id="ord-property" v-model="form.property" name="property" class="field-input">
                  <option v-for="pt in PROPERTY_TYPES" :key="pt" :value="pt">{{ pt }}</option>
                </select>
              </div>
              <div>
                <label class="field-label" for="ord-urgency">Urgency</label>
                <select id="ord-urgency" v-model="form.urgency" name="urgency" class="field-input">
                  <option v-for="u in URGENCY_OPTIONS" :key="u" :value="u">{{ u }}</option>
                </select>
              </div>
            </div>

            <div class="form-grid-2">
              <div>
                <label class="field-label" for="ord-date">Preferred date</label>
                <input id="ord-date" v-model="form.date" name="date" type="date" class="field-input" />
              </div>
              <div>
                <label class="field-label" for="ord-time">Preferred time</label>
                <select id="ord-time" v-model="form.time" name="time" class="field-input">
                  <option v-for="t in TIME_OPTIONS" :key="t" :value="t">{{ t }}</option>
                </select>
              </div>
            </div>

            <div>
              <label class="field-label" for="ord-details">Job description</label>
              <textarea
                id="ord-details"
                v-model="form.details"
                name="details"
                rows="3"
                placeholder="Tell us about your project, floor/access notes, or questions…"
                class="field-input"
              ></textarea>
            </div>

            <button type="submit" class="btn-pill btn-primary generate-btn">
              <FileText :size="15" />
              <span>Generate Order</span>
            </button>
          </form>

          <!-- Elevated Order Slip Panel (HQ Design Result Card) -->
          <div id="slip" class="slip-panel">
            <div class="slip-head">
              <span class="slip-kicker">LIVE ORDER SUMMARY</span>
              <h3>Your Order Slip</h3>
            </div>

            <pre id="out" class="slip-pre">{{ generatedOrderText }}</pre>

            <div class="slip-actions">
              <a
                :href="waOrderHref"
                target="_blank"
                rel="noopener"
                class="btn-pill btn-ice"
                :class="{ disabled: !hasGeneratedOrder }"
              >
                <MessageCircle :size="14" />
                <span>WhatsApp</span>
              </a>
              <a
                :href="mailOrderHref"
                class="btn-pill btn-outline-light"
                :class="{ disabled: !hasGeneratedOrder }"
              >
                <Mail :size="14" />
                <span>Email</span>
              </a>
              <a
                :href="smsOrderHref"
                class="btn-pill btn-outline-light"
                :class="{ disabled: !hasGeneratedOrder }"
              >
                <Smartphone :size="14" />
                <span>SMS</span>
              </a>
              <button type="button" class="btn-pill btn-outline-light" @click="copyOrderSlip">
                <Check v-if="copiedSlip" :size="14" />
                <Copy v-else :size="14" />
                <span>{{ copiedSlip ? 'Copied' : 'Copy' }}</span>
              </button>
            </div>

            <p class="slip-note">
              The order reaches us only after you press WhatsApp, Email or SMS and send the message.
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- My Orders History Section -->
  <section id="history" class="section-pad section-band">
    <div class="container">
      <div class="section-header-bar">
        <div>
          <span class="tecture-tag">LOCAL ORDER LOG</span>
          <h2 class="section-title">My Orders</h2>
          <p class="section-sub">Orders generated on this device. Click a column title to sort.</p>
        </div>

        <div class="history-controls">
          <div class="search-box">
            <Search :size="15" class="search-icon" />
            <input
              id="hsearch"
              v-model="historySearch"
              type="search"
              placeholder="Search orders…"
              aria-label="Search orders"
              class="field-input search-input"
            />
          </div>
          <button id="csv" type="button" class="btn-pill btn-outline" @click="exportCsv">
            <Download :size="14" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div class="tecture-card table-card">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th class="sortable" @click="toggleSort('id')">
                  <span>Order</span>
                  <ArrowUpDown :size="13" />
                </th>
                <th class="sortable" @click="toggleSort('created')">
                  <span>Created</span>
                  <ArrowUpDown :size="13" />
                </th>
                <th class="sortable" @click="toggleSort('name')">
                  <span>Name</span>
                  <ArrowUpDown :size="13" />
                </th>
                <th class="sortable" @click="toggleSort('services')">
                  <span>Services</span>
                  <ArrowUpDown :size="13" />
                </th>
                <th class="sortable" @click="toggleSort('urgency')">
                  <span>Urgency</span>
                  <ArrowUpDown :size="13" />
                </th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="hist">
              <tr v-if="!filteredOrders.length">
                <td colspan="6" class="empty-cell">
                  No orders saved yet. Generate an order above and it will appear here automatically.
                </td>
              </tr>
              <tr v-for="order in filteredOrders" :key="order.id">
                <td class="mono-num">{{ order.id }}</td>
                <td>{{ order.created }}</td>
                <td><strong>{{ order.name }}</strong></td>
                <td>{{ order.services }}</td>
                <td>
                  <span class="urgency-pill" :data-urgency="order.urgency">{{ order.urgency }}</span>
                </td>
                <td>
                  <div class="row-actions">
                    <button type="button" class="mini-btn" @click="loadOrderSlip(order)">View</button>
                    <button
                      type="button"
                      class="mini-btn danger"
                      @click="emit('delete-order', order.id)"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.suite-card {
  background: var(--bg-paper);
  border: 1px solid var(--border-line);
  border-radius: 1.5rem;
  padding: 1.75rem;
  box-shadow: var(--shadow-elevated);
}

@media (min-width: 768px) {
  .suite-card {
    padding: 2.75rem;
  }
}

.suite-header {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-bottom: 1.75rem;
  border-bottom: 1px solid var(--border-line);
}

@media (min-width: 768px) {
  .suite-header {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.picker-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.picker-select {
  flex: 1 1 220px;
  min-width: 0;
}

.table-wrap {
  width: 100%;
  overflow-x: auto;
  margin-top: 1.25rem;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.88rem;
}

.data-table th {
  text-align: left;
  padding: 0.85rem 0.9rem;
  font-size: 0.7rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--text-muted);
  border-bottom: 1px solid var(--border-line);
  white-space: nowrap;
}

.data-table th.sortable {
  cursor: pointer;
}

.data-table th.sortable span {
  margin-right: 0.35rem;
}

.data-table th.sortable:hover {
  color: var(--blue-primary);
}

.data-table td {
  padding: 0.85rem 0.9rem;
  border-bottom: 1px solid var(--border-line);
  color: var(--text-ink);
  vertical-align: middle;
}

.empty-cell {
  text-align: center;
  color: var(--text-muted) !important;
  padding: 2rem 1rem !important;
}

.mono-num {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  color: var(--blue-primary) !important;
}

.service-cell {
  font-weight: 600;
}

.compact-input {
  padding: 0.45rem 0.65rem;
  font-size: 0.84rem;
}

.row-del-btn {
  background: transparent;
  border: 1px solid var(--border-line);
  color: var(--text-muted);
  width: 2rem;
  height: 2rem;
  border-radius: 0.5rem;
  display: grid;
  place-items: center;
  cursor: pointer;
}

.row-del-btn:hover {
  border-color: #ef4444;
  color: #ef4444;
}

.order-split {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2rem;
  margin-top: 2rem;
}

@media (min-width: 1024px) {
  .order-split {
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
  }
}

.order-form {
  display: grid;
  gap: 1rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr 1fr;
  }
}

.generate-btn {
  justify-self: start;
  padding: 0.9rem 1.85rem;
  margin-top: 0.25rem;
}

/* Dark Navy Elevated Order Slip */
.slip-panel {
  background: linear-gradient(155deg, #0c2347 0%, #071326 100%);
  color: #f0f6ff;
  border: 1px solid rgba(147, 197, 253, 0.25);
  border-radius: 1.2rem;
  padding: 1.65rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.slip-kicker {
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.2em;
  color: #93c5fd;
  text-transform: uppercase;
}

.slip-head h3 {
  font-size: 1.55rem;
  color: #ffffff;
  margin-top: 0.35rem;
}

.slip-pre {
  flex: 1;
  margin: 0;
  padding: 1.1rem;
  border-radius: 0.8rem;
  background: rgba(4, 11, 23, 0.65);
  border: 1px solid rgba(147, 197, 253, 0.18);
  color: #dbeafe;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
  min-height: 14rem;
}

.slip-actions {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.6rem;
}

.slip-actions .disabled {
  opacity: 0.55;
  pointer-events: none;
}

.slip-note {
  font-size: 0.78rem;
  color: #9fb8db;
  line-height: 1.5;
}

.history-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.search-box {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 0.85rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
}

.search-input {
  padding-left: 2.3rem;
  width: 100%;
  min-width: 0;
}

@media (min-width: 640px) {
  .search-input {
    min-width: 220px;
  }
}

.table-card {
  padding: 0.5rem 1.25rem 1.25rem;
}

.urgency-pill {
  display: inline-block;
  padding: 0.22rem 0.65rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  background: var(--blue-tint);
  color: var(--blue-primary);
}

.urgency-pill[data-urgency='Emergency'] {
  background: rgba(239, 68, 68, 0.14);
  color: #dc2626;
}

.row-actions {
  display: flex;
  gap: 0.45rem;
}

.mini-btn {
  padding: 0.3rem 0.65rem;
  border-radius: 0.45rem;
  border: 1px solid var(--border-line);
  background: var(--bg-subtle);
  color: var(--text-ink);
  font-size: 0.74rem;
  font-weight: 600;
  cursor: pointer;
}

.mini-btn:hover {
  border-color: var(--blue-primary);
  color: var(--blue-primary);
}

.mini-btn.danger:hover {
  border-color: #ef4444;
  color: #ef4444;
}
</style>
