<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  Shield,
  LogOut,
  RefreshCw,
  ArrowLeft,
  ClipboardList,
  Wrench,
  Image as ImageIcon,
  Mail,
  KeyRound,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Check,
  Database,
  MessageCircle
} from 'lucide-vue-next'
import { SERVICE_CATEGORIES } from '../data/siteData'
import { useAppStore } from '../stores/appStore'

const {
  state,
  isAdminLoggedIn,
  hydrateFromApi,
  loginAdmin,
  logoutAdmin,
  changeAdminPassword,
  updateOrderStatus,
  updateOrderItem,
  deleteOrder,
  addServiceItem,
  updateServiceItem,
  deleteServiceItem,
  addGalleryItem,
  updateGalleryItem,
  deleteGalleryItem,
  markMessageRead,
  deleteMessage
} = useAppStore()

// Login state
const loginForm = ref({ username: 'admin', password: '' })
const loginError = ref('')
const loggingIn = ref(false)

async function handleLogin() {
  loginError.value = ''
  loggingIn.value = true
  const res = await loginAdmin(loginForm.value.username, loginForm.value.password)
  loggingIn.value = false
  if (!res.ok) {
    loginError.value = res.error || 'Invalid credentials.'
  } else {
    loginForm.value.password = ''
  }
}

// Active dashboard tab
const activeTab = ref('orders')

// KPIs
const kpis = computed(() => ({
  totalOrders: state.orders.length,
  newOrders: state.orders.filter((o) => o.status === 'New').length,
  activeServices: state.services.filter((s) => s.active !== false).length,
  galleryCount: state.gallery.length,
  unreadMsgs: state.messages.filter((m) => !m.read).length
}))

// Orders Tab
const orderFilter = ref('All')
const orderSearch = ref('')
const viewingSlip = ref(null)
const editingOrder = ref(null)

const filteredOrders = computed(() => {
  const q = orderSearch.value.trim().toLowerCase()
  return state.orders.filter((o) => {
    const matchStatus = orderFilter.value === 'All' || o.status === orderFilter.value
    if (!matchStatus) return false
    if (!q) return true
    return (
      o.id.toLowerCase().includes(q) ||
      o.name.toLowerCase().includes(q) ||
      o.phone.toLowerCase().includes(q) ||
      o.services.toLowerCase().includes(q)
    )
  })
})

function openEditOrder(order) {
  editingOrder.value = { ...order }
}

async function saveEditedOrder() {
  if (!editingOrder.value) return
  const o = editingOrder.value
  await updateOrderItem(o.id, {
    name: o.name,
    phone: o.phone,
    email: o.email,
    address: o.address,
    urgency: o.urgency,
    status: o.status,
    services: o.services,
    details: o.details
  })
  editingOrder.value = null
}

// Services Tab (Add & Edit)
const svcForm = ref({
  id: null,
  category: 'Electrical',
  title: '',
  description: '',
  featuresText: '',
  icon: 'zap'
})

function startEditService(svc) {
  svcForm.value = {
    id: svc.id,
    category: svc.category,
    title: svc.title,
    description: svc.description,
    featuresText: (svc.features || []).join('\n'),
    icon: svc.icon || 'zap'
  }
}

function resetSvcForm() {
  svcForm.value = {
    id: null,
    category: 'Electrical',
    title: '',
    description: '',
    featuresText: '',
    icon: 'zap'
  }
}

async function submitServiceForm() {
  const payload = {
    category: svcForm.value.category,
    title: svcForm.value.title.trim(),
    description: svcForm.value.description.trim(),
    features: svcForm.value.featuresText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean),
    icon: svcForm.value.icon
  }
  if (!payload.title) return
  if (svcForm.value.id) {
    await updateServiceItem(svcForm.value.id, payload)
  } else {
    await addServiceItem(payload)
  }
  resetSvcForm()
}

// Gallery Tab (Add & Edit)
const galForm = ref({
  id: null,
  title: '',
  category: 'Electrical & Exterior',
  location: 'Brooklyn, NY 11230',
  image: '',
  caption: ''
})

function startEditGallery(item) {
  galForm.value = { ...item }
}

function resetGalForm() {
  galForm.value = {
    id: null,
    title: '',
    category: 'Electrical & Exterior',
    location: 'Brooklyn, NY 11230',
    image: '',
    caption: ''
  }
}

async function submitGalleryForm() {
  const payload = {
    title: galForm.value.title.trim(),
    category: galForm.value.category.trim(),
    location: galForm.value.location.trim(),
    image: galForm.value.image.trim(),
    caption: galForm.value.caption.trim()
  }
  if (!payload.title || !payload.image) return
  if (galForm.value.id) {
    await updateGalleryItem(galForm.value.id, payload)
  } else {
    await addGalleryItem(payload)
  }
  resetGalForm()
}

// Password Change Tab
const pwForm = ref({ current: '', next: '', confirm: '' })
const pwError = ref('')

async function handlePasswordChange() {
  pwError.value = ''
  if (pwForm.value.next !== pwForm.value.confirm) {
    pwError.value = 'New passwords do not match.'
    return
  }
  const res = await changeAdminPassword(pwForm.value.current, pwForm.value.next)
  if (!res.ok) {
    pwError.value = res.error || 'Could not update password.'
  } else {
    pwForm.value = { current: '', next: '', confirm: '' }
  }
}
</script>

<template>
  <div class="page-top-offset">
    <!-- ADMIN LOGIN GATE -->
    <section v-if="!isAdminLoggedIn" class="login-section">
      <div class="container login-wrap">
        <div class="tecture-card login-card">
          <div class="login-head">
            <span class="login-icon"><Shield :size="24" /></span>
            <span class="tecture-tag">PROTECTED PORTAL</span>
            <h1>Admin Sign In</h1>
            <p>Sign in to manage orders, services, gallery photos, and customer messages in the database.</p>
          </div>

          <form class="login-form" @submit.prevent="handleLogin">
            <div>
              <label class="field-label" for="adm-user">Username</label>
              <input id="adm-user" v-model="loginForm.username" required class="field-input" autocomplete="username" />
            </div>
            <div>
              <label class="field-label" for="adm-pass">Password</label>
              <input
                id="adm-pass"
                v-model="loginForm.password"
                type="password"
                required
                class="field-input"
                autocomplete="current-password"
                placeholder="Enter admin password"
              />
            </div>

            <p v-if="loginError" class="error-msg">{{ loginError }}</p>

            <button type="submit" class="btn-pill btn-primary" style="width: 100%" :disabled="loggingIn">
              <span>{{ loggingIn ? 'Authenticating…' : 'Sign In to Admin Panel' }}</span>
            </button>
          </form>

          <div class="demo-creds">
            <span>Default Admin Login:</span>
            <code>admin</code> / <code>empire2026</code>
          </div>
          <div style="text-align: center; margin-top: 1rem">
            <RouterLink to="/" class="btn-pill btn-outline">
              <ArrowLeft :size="14" /><span>Back to Website</span>
            </RouterLink>
          </div>
        </div>
      </div>
    </section>

    <!-- AUTHENTICATED ADMIN DASHBOARD -->
    <section v-else class="admin-dashboard">
      <div class="admin-banner">
        <div class="container admin-banner-inner">
          <div>
            <div class="db-pill">
              <Database :size="13" />
              <span>
                API: {{ state.apiOnline ? 'Connected' : 'Offline' }} · DB:
                {{ state.dbEngine === 'mongodb' ? 'MongoDB (brooklin)' : 'Local DB (set MONGODB_URI for Atlas)' }}
              </span>
            </div>
            <h1>Empire Electric Admin Panel</h1>
            <p>Signed in as <strong>{{ state.adminUser || 'admin' }}</strong> — all edits save directly to the database &amp; update the live frontend.</p>
          </div>
          <div class="admin-top-btns">
            <RouterLink to="/" class="btn-pill btn-outline-light">
              <ArrowLeft :size="14" /><span>View Site</span>
            </RouterLink>
            <button type="button" class="btn-pill btn-outline-light" @click="hydrateFromApi">
              <RefreshCw :size="14" /><span>Sync DB</span>
            </button>
            <button type="button" class="btn-pill btn-ice" @click="logoutAdmin">
              <LogOut :size="14" /><span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      <div class="container admin-body">
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <div class="tecture-card kpi-card">
            <small>Total Orders</small>
            <strong>{{ kpis.totalOrders }}</strong>
          </div>
          <div class="tecture-card kpi-card">
            <small>New / Pending</small>
            <strong class="accent">{{ kpis.newOrders }}</strong>
          </div>
          <div class="tecture-card kpi-card">
            <small>Active Services</small>
            <strong>{{ kpis.activeServices }}</strong>
          </div>
          <div class="tecture-card kpi-card">
            <small>Gallery Photos</small>
            <strong>{{ kpis.galleryCount }}</strong>
          </div>
          <div class="tecture-card kpi-card">
            <small>Unread Messages</small>
            <strong class="accent">{{ kpis.unreadMsgs }}</strong>
          </div>
        </div>

        <!-- Tabs -->
        <div class="admin-tabs">
          <button type="button" class="tab-btn" :class="{ active: activeTab === 'orders' }" @click="activeTab = 'orders'">
            <ClipboardList :size="15" /><span>Orders ({{ state.orders.length }})</span>
          </button>
          <button type="button" class="tab-btn" :class="{ active: activeTab === 'services' }" @click="activeTab = 'services'">
            <Wrench :size="15" /><span>Services ({{ state.services.length }})</span>
          </button>
          <button type="button" class="tab-btn" :class="{ active: activeTab === 'gallery' }" @click="activeTab = 'gallery'">
            <ImageIcon :size="15" /><span>Gallery ({{ state.gallery.length }})</span>
          </button>
          <button type="button" class="tab-btn" :class="{ active: activeTab === 'messages' }" @click="activeTab = 'messages'">
            <Mail :size="15" /><span>Messages ({{ state.messages.length }})</span>
          </button>
          <button type="button" class="tab-btn" :class="{ active: activeTab === 'security' }" @click="activeTab = 'security'">
            <KeyRound :size="15" /><span>Security</span>
          </button>
        </div>

        <!-- TAB 1: ORDERS -->
        <div v-if="activeTab === 'orders'" class="tecture-card panel-box">
          <div class="panel-toolbar">
            <div class="filter-row">
              <button
                v-for="st in ['All', 'New', 'Confirmed', 'In Progress', 'Completed', 'Cancelled']"
                :key="st"
                type="button"
                class="mini-pill"
                :class="{ active: orderFilter === st }"
                @click="orderFilter = st"
              >
                {{ st }}
              </button>
            </div>
            <input v-model="orderSearch" type="search" placeholder="Search orders…" class="field-input toolbar-search" />
          </div>

          <div class="table-wrap">
            <table class="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Services</th>
                  <th>Urgency</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="!filteredOrders.length">
                  <td colspan="6" class="empty-td">No orders found.</td>
                </tr>
                <tr v-for="o in filteredOrders" :key="o.id">
                  <td class="mono">{{ o.id }}<br /><small>{{ o.created }}</small></td>
                  <td>
                    <strong>{{ o.name }}</strong><br />
                    <small>{{ o.phone }} · {{ o.address }}</small>
                  </td>
                  <td>{{ o.services }}</td>
                  <td>{{ o.urgency }}</td>
                  <td>
                    <select
                      :value="o.status"
                      class="field-input status-select"
                      @change="updateOrderStatus(o.id, $event.target.value)"
                    >
                      <option value="New">New</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>
                    <div class="act-row">
                      <button type="button" class="act-btn" title="View slip" @click="viewingSlip = o"><Eye :size="14" /></button>
                      <button type="button" class="act-btn" title="Edit order" @click="openEditOrder(o)"><Pencil :size="14" /></button>
                      <a
                        :href="`https://wa.me/${o.phone.replace(/\D/g, '')}`"
                        target="_blank"
                        rel="noopener"
                        class="act-btn"
                        title="WhatsApp customer"
                      >
                        <MessageCircle :size="14" />
                      </a>
                      <button type="button" class="act-btn danger" title="Delete" @click="deleteOrder(o.id)"><Trash2 :size="14" /></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- TAB 2: SERVICES CRUD -->
        <div v-if="activeTab === 'services'" class="crud-split">
          <div class="tecture-card panel-box">
            <h3>{{ svcForm.id ? 'Edit Service' : 'Add New Service' }}</h3>
            <form class="crud-form" @submit.prevent="submitServiceForm">
              <div>
                <label class="field-label">Category</label>
                <select v-model="svcForm.category" class="field-input">
                  <option v-for="cat in SERVICE_CATEGORIES.filter((c) => c !== 'All')" :key="cat" :value="cat">
                    {{ cat }}
                  </option>
                </select>
              </div>
              <div>
                <label class="field-label">Service Title *</label>
                <input v-model="svcForm.title" required class="field-input" placeholder="e.g., Smart EV Charger Installation" />
              </div>
              <div>
                <label class="field-label">Description</label>
                <textarea v-model="svcForm.description" rows="3" class="field-input"></textarea>
              </div>
              <div>
                <label class="field-label">Bullet Features (one per line)</label>
                <textarea v-model="svcForm.featuresText" rows="3" class="field-input" placeholder="Feature 1&#10;Feature 2"></textarea>
              </div>
              <div class="crud-btns">
                <button type="submit" class="btn-pill btn-primary">
                  <Plus :size="14" />
                  <span>{{ svcForm.id ? 'Update Service' : 'Save Service' }}</span>
                </button>
                <button v-if="svcForm.id" type="button" class="btn-pill btn-outline" @click="resetSvcForm">Cancel</button>
              </div>
            </form>
          </div>

          <div class="tecture-card panel-box">
            <h3>Live Services Catalog ({{ state.services.length }})</h3>
            <div class="crud-list">
              <div v-for="svc in state.services" :key="svc.id" class="crud-row">
                <div>
                  <span class="cat-badge">{{ svc.category }}</span>
                  <strong>{{ svc.title }}</strong>
                  <p>{{ svc.description }}</p>
                </div>
                <div class="act-row">
                  <button
                    type="button"
                    class="mini-pill"
                    :class="{ active: svc.active !== false }"
                    @click="updateServiceItem(svc.id, { active: svc.active === false })"
                  >
                    {{ svc.active === false ? 'Hidden' : 'Live' }}
                  </button>
                  <button type="button" class="act-btn" title="Edit" @click="startEditService(svc)"><Pencil :size="14" /></button>
                  <button type="button" class="act-btn danger" title="Delete" @click="deleteServiceItem(svc.id)"><Trash2 :size="14" /></button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 3: GALLERY CRUD -->
        <div v-if="activeTab === 'gallery'" class="crud-split">
          <div class="tecture-card panel-box">
            <h3>{{ galForm.id ? 'Edit Gallery Photo' : 'Add Gallery Photo' }}</h3>
            <form class="crud-form" @submit.prevent="submitGalleryForm">
              <div>
                <label class="field-label">Project Title *</label>
                <input v-model="galForm.title" required class="field-input" />
              </div>
              <div>
                <label class="field-label">Category</label>
                <input v-model="galForm.category" class="field-input" />
              </div>
              <div>
                <label class="field-label">Location</label>
                <input v-model="galForm.location" class="field-input" />
              </div>
              <div>
                <label class="field-label">Image URL *</label>
                <input v-model="galForm.image" required class="field-input" placeholder="https://..." />
              </div>
              <div>
                <label class="field-label">Caption</label>
                <textarea v-model="galForm.caption" rows="2" class="field-input"></textarea>
              </div>
              <div class="crud-btns">
                <button type="submit" class="btn-pill btn-primary">
                  <Plus :size="14" />
                  <span>{{ galForm.id ? 'Update Photo' : 'Save Photo' }}</span>
                </button>
                <button v-if="galForm.id" type="button" class="btn-pill btn-outline" @click="resetGalForm">Cancel</button>
              </div>
            </form>
          </div>

          <div class="tecture-card panel-box">
            <h3>Live Gallery ({{ state.gallery.length }})</h3>
            <div class="crud-list">
              <div v-for="item in state.gallery" :key="item.id" class="crud-row">
                <div class="gal-thumb-row">
                  <img :src="item.image" :alt="item.title" class="gal-thumb" />
                  <div>
                    <span class="cat-badge">{{ item.category }} · {{ item.location }}</span>
                    <strong>{{ item.title }}</strong>
                    <p>{{ item.caption }}</p>
                  </div>
                </div>
                <div class="act-row">
                  <button type="button" class="act-btn" title="Edit" @click="startEditGallery(item)"><Pencil :size="14" /></button>
                  <button type="button" class="act-btn danger" title="Delete" @click="deleteGalleryItem(item.id)"><Trash2 :size="14" /></button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 4: MESSAGES -->
        <div v-if="activeTab === 'messages'" class="tecture-card panel-box">
          <h3>Contact Form Inbox ({{ state.messages.length }})</h3>
          <div v-if="!state.messages.length" class="empty-td">No messages submitted yet.</div>
          <div v-else class="crud-list">
            <div v-for="m in state.messages" :key="m.id" class="crud-row">
              <div>
                <span class="cat-badge">{{ m.read ? 'Read' : 'New Message' }} · {{ m.created }}</span>
                <strong>{{ m.name }} ({{ m.contact }})</strong>
                <p>{{ m.message }}</p>
              </div>
              <div class="act-row">
                <button v-if="!m.read" type="button" class="act-btn" title="Mark read" @click="markMessageRead(m.id)">
                  <Check :size="14" />
                </button>
                <button type="button" class="act-btn danger" title="Delete" @click="deleteMessage(m.id)">
                  <Trash2 :size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- TAB 5: SECURITY / PASSWORD CHANGE -->
        <div v-if="activeTab === 'security'" class="tecture-card panel-box" style="max-width: 520px">
          <h3>Change Admin Password</h3>
          <form class="crud-form" @submit.prevent="handlePasswordChange">
            <div>
              <label class="field-label">Current Password</label>
              <input v-model="pwForm.current" type="password" required class="field-input" />
            </div>
            <div>
              <label class="field-label">New Password (min 6 chars)</label>
              <input v-model="pwForm.next" type="password" required minlength="6" class="field-input" />
            </div>
            <div>
              <label class="field-label">Confirm New Password</label>
              <input v-model="pwForm.confirm" type="password" required minlength="6" class="field-input" />
            </div>
            <p v-if="pwError" class="error-msg">{{ pwError }}</p>
            <button type="submit" class="btn-pill btn-primary">Update Password</button>
          </form>
        </div>
      </div>
    </section>

    <!-- View Order Slip Modal -->
    <div v-if="viewingSlip" class="modal-backdrop" @click.self="viewingSlip = null">
      <div class="tecture-card modal-box">
        <div class="modal-head">
          <h3>Order Slip — {{ viewingSlip.id }}</h3>
          <button type="button" class="act-btn" @click="viewingSlip = null"><X :size="16" /></button>
        </div>
        <pre class="modal-pre">{{ viewingSlip.slip }}</pre>
      </div>
    </div>

    <!-- Edit Order Modal -->
    <div v-if="editingOrder" class="modal-backdrop" @click.self="editingOrder = null">
      <div class="tecture-card modal-box">
        <div class="modal-head">
          <h3>Edit Order — {{ editingOrder.id }}</h3>
          <button type="button" class="act-btn" @click="editingOrder = null"><X :size="16" /></button>
        </div>
        <form class="crud-form" @submit.prevent="saveEditedOrder">
          <div class="form-2">
            <div><label class="field-label">Customer Name</label><input v-model="editingOrder.name" required class="field-input" /></div>
            <div><label class="field-label">Phone</label><input v-model="editingOrder.phone" required class="field-input" /></div>
          </div>
          <div><label class="field-label">Property Address</label><input v-model="editingOrder.address" required class="field-input" /></div>
          <div><label class="field-label">Services Summary</label><input v-model="editingOrder.services" required class="field-input" /></div>
          <div class="form-2">
            <div>
              <label class="field-label">Urgency</label>
              <select v-model="editingOrder.urgency" class="field-input">
                <option>Normal</option><option>Within 48 hours</option><option>Emergency</option>
              </select>
            </div>
            <div>
              <label class="field-label">Status</label>
              <select v-model="editingOrder.status" class="field-input">
                <option>New</option><option>Confirmed</option><option>In Progress</option><option>Completed</option><option>Cancelled</option>
              </select>
            </div>
          </div>
          <div class="crud-btns">
            <button type="submit" class="btn-pill btn-primary">Save Changes to Database</button>
            <button type="button" class="btn-pill btn-outline" @click="editingOrder = null">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.page-top-offset { padding-top: 0; }
.login-section { padding: 5rem 0; min-height: 75vh; display: grid; place-items: center; }
.login-wrap { max-width: 460px; }
.login-card { padding: 2.25rem; }
.login-head { text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.65rem; }
.login-icon { width: 3.5rem; height: 3.5rem; border-radius: 1rem; background: var(--blue-tint); color: var(--blue-primary); display: grid; place-items: center; }
.login-head h1 { font-size: 2rem; }
.login-head p { color: var(--text-muted); font-size: 0.9rem; }
.login-form { display: grid; gap: 1rem; margin-top: 1.75rem; }
.error-msg { color: #ef4444; font-size: 0.85rem; font-weight: 600; }
.demo-creds { margin-top: 1.25rem; padding-top: 1rem; border-top: 1px solid var(--border-line); text-align: center; font-size: 0.82rem; color: var(--text-muted); }
.demo-creds code { background: var(--bg-subtle); padding: 0.15rem 0.45rem; border-radius: 0.35rem; color: var(--blue-primary); font-family: var(--font-mono); }

.admin-banner { background: linear-gradient(135deg, #0d2a57 0%, #071326 100%); color: #f0f6ff; padding: 3rem 0; }
.admin-banner-inner { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 1.25rem; }
.admin-banner h1 { font-size: clamp(1.9rem, 3.6vw, 2.8rem); color: #ffffff; margin-top: 0.65rem; }
.admin-banner p { color: #bfd4f2; margin-top: 0.4rem; font-size: 0.92rem; }
.db-pill { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.35rem 0.8rem; border-radius: 999px; background: rgba(59, 130, 246, 0.2); border: 1px solid rgba(147, 197, 253, 0.35); color: #dbeafe; font-size: 0.72rem; font-weight: 600; }
.admin-top-btns { display: flex; flex-wrap: wrap; gap: 0.65rem; }

.admin-body { padding-top: 2.25rem; padding-bottom: 4.5rem; }
.kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 1rem; }
.kpi-card { padding: 1.25rem; }
.kpi-card small { display: block; font-size: 0.7rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--text-muted); }
.kpi-card strong { display: block; font-family: var(--font-display); font-size: 2.1rem; margin-top: 0.35rem; color: var(--text-ink); }
.kpi-card strong.accent { color: var(--blue-primary); }

.admin-tabs { display: flex; flex-wrap: wrap; gap: 0.55rem; margin: 1.75rem 0 1.25rem; }
.tab-btn { display: inline-flex; align-items: center; gap: 0.45rem; padding: 0.65rem 1.15rem; border-radius: 999px; border: 1px solid var(--border-line); background: var(--bg-paper); color: var(--text-ink); font-size: 0.76rem; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; cursor: pointer; }
.tab-btn.active, .tab-btn:hover { background: var(--blue-primary); border-color: var(--blue-primary); color: #ffffff; }

.panel-box { padding: 1.5rem; }
.panel-box h3 { font-size: 1.4rem; margin-bottom: 1rem; }
.panel-toolbar { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.85rem; margin-bottom: 1.25rem; }
.filter-row { display: flex; flex-wrap: wrap; gap: 0.45rem; }
.mini-pill { padding: 0.38rem 0.75rem; border-radius: 999px; border: 1px solid var(--border-line); background: var(--bg-subtle); color: var(--text-ink); font-size: 0.72rem; font-weight: 600; cursor: pointer; }
.mini-pill.active { background: var(--blue-primary); border-color: var(--blue-primary); color: #ffffff; }
.toolbar-search { width: 100%; max-width: 260px; }
@media (max-width: 640px) { .toolbar-search { max-width: 100%; } }

.table-wrap { overflow-x: auto; }
.admin-table { width: 100%; border-collapse: collapse; font-size: 0.86rem; }
.admin-table th { text-align: left; padding: 0.75rem; font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.14em; color: var(--text-muted); border-bottom: 1px solid var(--border-line); }
.admin-table td { padding: 0.85rem 0.75rem; border-bottom: 1px solid var(--border-line); vertical-align: middle; }
.mono { font-family: var(--font-mono); color: var(--blue-primary); font-size: 0.8rem; }
.empty-td { text-align: center; padding: 2rem; color: var(--text-muted); }
.status-select { padding: 0.35rem 0.55rem; font-size: 0.8rem; min-width: 120px; }

.act-row { display: flex; align-items: center; gap: 0.4rem; }
.act-btn { width: 2rem; height: 2rem; border-radius: 0.45rem; border: 1px solid var(--border-line); background: var(--bg-subtle); color: var(--text-ink); display: grid; place-items: center; cursor: pointer; }
.act-btn:hover { border-color: var(--blue-primary); color: var(--blue-primary); }
.act-btn.danger:hover { border-color: #ef4444; color: #ef4444; }

.crud-split { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
@media (min-width: 1024px) { .crud-split { grid-template-columns: 5fr 7fr; } }
.crud-form { display: grid; gap: 0.9rem; }
.form-2 { display: grid; grid-template-columns: 1fr; gap: 0.85rem; }
@media (min-width: 560px) { .form-2 { grid-template-columns: 1fr 1fr; } }
.crud-btns { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 0.35rem; }
.crud-list { display: grid; gap: 0.85rem; }
.crud-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-start; gap: 1rem; padding: 0.95rem; border-radius: 0.8rem; background: var(--bg-subtle); border: 1px solid var(--border-line); }
.crud-row strong { display: block; font-size: 0.95rem; margin-top: 0.2rem; }
.crud-row p { font-size: 0.84rem; color: var(--text-muted); margin-top: 0.25rem; }
.cat-badge { font-size: 0.68rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.12em; color: var(--blue-primary); }
.gal-thumb-row { display: flex; gap: 0.85rem; align-items: flex-start; }
.gal-thumb { width: 64px; height: 64px; border-radius: 0.5rem; object-fit: cover; flex-shrink: 0; }

.modal-backdrop { position: fixed; inset: 0; z-index: 100; background: rgba(5, 13, 28, 0.72); backdrop-filter: blur(6px); display: grid; place-items: center; padding: 1.5rem; }
.modal-box { max-width: 620px; width: 100%; padding: 1.5rem; }
.modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
.modal-pre { background: var(--bg-subtle); padding: 1rem; border-radius: 0.75rem; font-family: var(--font-mono); font-size: 0.8rem; white-space: pre-wrap; margin: 0; }
</style>
