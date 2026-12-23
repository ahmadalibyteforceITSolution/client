import { createRouter, createWebHistory } from 'vue-router'
import HomePage from '../pages/HomePage.vue'
import AboutPage from '../pages/AboutPage.vue'
import ServicesPage from '../pages/ServicesPage.vue'
import GalleryPage from '../pages/GalleryPage.vue'
import CartOrderPage from '../pages/CartOrderPage.vue'
import FaqPage from '../pages/FaqPage.vue'
import ContactPage from '../pages/ContactPage.vue'
import AdminPage from '../pages/AdminPage.vue'

const routes = [
  { path: '/', name: 'home', component: HomePage, meta: { title: 'Empire Electric & Renovation Inc. | Brooklyn, NY' } },
  { path: '/about', name: 'about', component: AboutPage, meta: { title: 'About Us | Empire Electric & Renovation Inc.' } },
  { path: '/services', name: 'services', component: ServicesPage, meta: { title: 'Services | Empire Electric & Renovation Inc.' } },
  { path: '/gallery', name: 'gallery', component: GalleryPage, meta: { title: 'Our Work Areas | Empire Electric & Renovation Inc.' } },
  { path: '/cart', name: 'cart', component: CartOrderPage, meta: { title: 'Cart & Order Generator | Empire Electric & Renovation Inc.' } },
  { path: '/faq', name: 'faq', component: FaqPage, meta: { title: 'Questions & Policies | Empire Electric & Renovation Inc.' } },
  { path: '/contact', name: 'contact', component: ContactPage, meta: { title: 'Contact Us | Empire Electric & Renovation Inc.' } },
  { path: '/admin', name: 'admin', component: AdminPage, meta: { title: 'Admin Panel | Empire Electric & Renovation Inc.' } },
  { path: '/:pathMatch(.*)*', redirect: '/' }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0, behavior: 'smooth' }
  }
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title
  }
})

export default router
