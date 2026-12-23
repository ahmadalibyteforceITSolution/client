import crypto from 'node:crypto'
import mongoose from 'mongoose'
import {
  AdminModel,
  SessionModel,
  ServiceModel,
  GalleryModel,
  OrderModel,
  MessageModel
} from '../server/models.js'
import { SERVICES, GALLERY_ITEMS } from '../src/data/siteData.js'

const MONGODB_URI =
  process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/brooklin'

function hashPassword(password, salt = 'empire-electric-brooklyn-salt') {
  return crypto.scryptSync(password, salt, 32).toString('hex')
}

let cachedConn = null
async function ensureMongo() {
  if (cachedConn && mongoose.connection.readyState === 1) return cachedConn
  cachedConn = await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  if ((await AdminModel.countDocuments()) === 0) {
    await AdminModel.create({
      username: 'admin',
      passwordHash: hashPassword('empire2026'),
      role: 'owner'
    })
  }
  if ((await ServiceModel.countDocuments()) === 0) {
    await ServiceModel.insertMany(SERVICES.map((s) => ({ ...s, active: true })))
  }
  if ((await GalleryModel.countDocuments()) === 0) {
    await GalleryModel.insertMany(GALLERY_ITEMS)
  }
  return cachedConn
}

async function getSession(req) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token) return null
  return SessionModel.findOne({ token, expiresAt: { $gt: new Date() } }).lean()
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') return res.status(204).end()

  try {
    await ensureMongo()
    const url = new URL(req.url, 'http://localhost')
    const pathname = url.pathname
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}

    if (req.method === 'GET' && pathname === '/api/health') {
      return res.status(200).json({ ok: true, database: 'mongodb', timestamp: Date.now() })
    }

    if (req.method === 'POST' && pathname === '/api/admin/login') {
      const { username = '', password = '' } = body
      const admin = await AdminModel.findOne({ username: username.trim().toLowerCase() }).lean()
      if (!admin || admin.passwordHash !== hashPassword(password)) {
        return res.status(401).json({ error: 'Invalid admin username or password.' })
      }
      const token = crypto.randomBytes(24).toString('hex')
      await SessionModel.create({
        token,
        username: admin.username,
        role: admin.role,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      })
      return res.status(200).json({ token, username: admin.username, role: admin.role, database: 'mongodb' })
    }

    if (req.method === 'POST' && pathname === '/api/admin/logout') {
      const s = await getSession(req)
      if (s) await SessionModel.deleteOne({ token: s.token })
      return res.status(200).json({ ok: true })
    }

    if (req.method === 'POST' && pathname === '/api/admin/change-password') {
      const s = await getSession(req)
      if (!s) return res.status(401).json({ error: 'Unauthorized.' })
      const { currentPassword = '', newPassword = '' } = body
      if (newPassword.length < 6) return res.status(400).json({ error: 'New password must be at least 6 characters.' })
      const admin = await AdminModel.findOne({ username: s.username })
      if (!admin || admin.passwordHash !== hashPassword(currentPassword)) {
        return res.status(401).json({ error: 'Current password is incorrect.' })
      }
      admin.passwordHash = hashPassword(newPassword)
      await admin.save()
      return res.status(200).json({ ok: true })
    }

    // SERVICES
    if (req.method === 'GET' && pathname === '/api/services') {
      return res.status(200).json(await ServiceModel.find().sort({ createdAt: -1 }).lean())
    }
    if (req.method === 'POST' && pathname === '/api/services') {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const created = await ServiceModel.create({
        id: `svc-${Date.now()}`,
        category: body.category,
        title: body.title,
        description: body.description || '',
        features: Array.isArray(body.features) ? body.features : [],
        icon: body.icon || 'zap',
        active: true
      })
      return res.status(201).json(created.toObject())
    }
    if (req.method === 'PUT' && pathname.startsWith('/api/services/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      const updated = await ServiceModel.findOneAndUpdate({ id }, { $set: body }, { new: true }).lean()
      return updated ? res.status(200).json(updated) : res.status(404).json({ error: 'Not found.' })
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/services/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      await ServiceModel.deleteOne({ id })
      return res.status(200).json({ ok: true })
    }

    // GALLERY
    if (req.method === 'GET' && pathname === '/api/gallery') {
      return res.status(200).json(await GalleryModel.find().sort({ createdAt: -1 }).lean())
    }
    if (req.method === 'POST' && pathname === '/api/gallery') {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const created = await GalleryModel.create({
        id: `gal-${Date.now()}`,
        title: body.title,
        category: body.category || 'Electrical',
        location: body.location || 'Brooklyn, NY',
        image: body.image,
        caption: body.caption || ''
      })
      return res.status(201).json(created.toObject())
    }
    if (req.method === 'PUT' && pathname.startsWith('/api/gallery/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      const updated = await GalleryModel.findOneAndUpdate({ id }, { $set: body }, { new: true }).lean()
      return updated ? res.status(200).json(updated) : res.status(404).json({ error: 'Not found.' })
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/gallery/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      await GalleryModel.deleteOne({ id })
      return res.status(200).json({ ok: true })
    }

    // ORDERS
    if (req.method === 'GET' && pathname === '/api/orders') {
      return res.status(200).json(await OrderModel.find().sort({ timestamp: -1 }).lean())
    }
    if (req.method === 'POST' && pathname === '/api/orders') {
      const saved = await OrderModel.create({
        id: body.id || `EMP-${Date.now().toString().slice(-6)}`,
        created: body.created || new Date().toLocaleString(),
        timestamp: body.timestamp || Date.now(),
        name: body.name,
        phone: body.phone,
        email: body.email || '',
        address: body.address,
        property: body.property || 'House',
        urgency: body.urgency || 'Normal',
        date: body.date || '',
        time: body.time || 'Any time',
        details: body.details || '',
        items: body.items || [],
        services: body.services || '',
        status: body.status || 'New',
        slip: body.slip || ''
      })
      return res.status(201).json(saved.toObject())
    }
    if ((req.method === 'PATCH' || req.method === 'PUT') && pathname.startsWith('/api/orders/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      const updated = await OrderModel.findOneAndUpdate({ id }, { $set: body }, { new: true }).lean()
      return updated ? res.status(200).json(updated) : res.status(404).json({ error: 'Not found.' })
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/orders/')) {
      const id = decodeURIComponent(pathname.split('/').pop())
      await OrderModel.deleteOne({ id })
      return res.status(200).json({ ok: true })
    }

    // MESSAGES
    if (req.method === 'GET' && pathname === '/api/messages') {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      return res.status(200).json(await MessageModel.find().sort({ timestamp: -1 }).lean())
    }
    if (req.method === 'POST' && pathname === '/api/messages') {
      const saved = await MessageModel.create({
        id: `MSG-${Date.now().toString().slice(-5)}`,
        created: new Date().toLocaleString(),
        timestamp: Date.now(),
        name: body.name,
        contact: body.contact,
        message: body.message,
        read: false
      })
      return res.status(201).json(saved.toObject())
    }
    if (req.method === 'PATCH' && pathname.endsWith('/read')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const parts = pathname.split('/')
      const id = decodeURIComponent(parts[parts.length - 2])
      await MessageModel.updateOne({ id }, { $set: { read: true } })
      return res.status(200).json({ ok: true })
    }
    if (req.method === 'DELETE' && pathname.startsWith('/api/messages/')) {
      if (!(await getSession(req))) return res.status(401).json({ error: 'Unauthorized.' })
      const id = decodeURIComponent(pathname.split('/').pop())
      await MessageModel.deleteOne({ id })
      return res.status(200).json({ ok: true })
    }

    return res.status(404).json({ error: 'API route not found.' })
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Server error' })
  }
}
