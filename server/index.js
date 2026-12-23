import 'dotenv/config'
import dns from 'node:dns'
import http from 'node:http'
import crypto from 'node:crypto'
import mongoose from 'mongoose'

try {
  dns.setServers(['8.8.8.8', '1.1.1.1'])
} catch {
  // ignore if restricted
}
import {
  AdminModel,
  SessionModel,
  ServiceModel,
  GalleryModel,
  OrderModel,
  MessageModel
} from './models.js'
import { db as sqliteDb, initDatabase as initSqlite, hashPassword } from './db.js'
import { SERVICES, GALLERY_ITEMS } from '../src/data/siteData.js'

const PORT = Number(process.env.API_PORT || 4000)
const MONGODB_URI = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/brooklin'

let dbEngine = 'sqlite-fallback'

async function seedMongoIfEmpty() {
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
  if ((await OrderModel.countDocuments()) === 0) {
    await OrderModel.insertMany([
      {
        id: 'EMP-104218',
        created: '12/22/2026, 10:15 AM',
        timestamp: Date.now() - 86400000,
        name: 'David Cohen',
        phone: '929-555-0142',
        email: 'david.c@example.com',
        address: '1420 Ocean Pkwy, Midwood, Brooklyn, NY 11230',
        property: 'House',
        urgency: 'Within 48 hours',
        date: '2026-12-24',
        time: 'Morning',
        details: '200A panel upgrade and 8 recessed LED lights in living room.',
        items: [
          { service: 'Electrical Panel & Circuit Upgrades', qty: 1, notes: '200A main' },
          { service: 'Interior & Exterior Lighting', qty: 2, notes: 'Living room LEDs' }
        ],
        services: 'Electrical Panel & Circuit Upgrades (x1), Interior & Exterior Lighting (x2)',
        status: 'Confirmed',
        slip: 'EMPIRE ELECTRIC & RENOVATION INC. — ORDER SLIP\nOrder ID: EMP-104218\nCustomer: David Cohen (929-555-0142)\nAddress: 1420 Ocean Pkwy, Midwood, Brooklyn, NY 11230\nServices: Electrical Panel & Circuit Upgrades (x1), Interior & Exterior Lighting (x2)\nUrgency: Within 48 hours'
      },
      {
        id: 'EMP-104309',
        created: '12/23/2026, 9:30 AM',
        timestamp: Date.now() - 18000000,
        name: 'Sarah Morales',
        phone: '347-555-0188',
        email: 'sarah.m@example.com',
        address: '812 Cortelyou Rd, Kensington, Brooklyn, NY',
        property: 'Store / Restaurant',
        urgency: 'Normal',
        date: '2026-12-26',
        time: 'Afternoon',
        details: '4 exterior 4K cameras + Cat6A drop to office router.',
        items: [
          { service: 'CCTV Camera Systems', qty: 4, notes: 'Storefront + alley' },
          { service: 'Structured Cabling & Wi-Fi', qty: 1, notes: 'Back office' }
        ],
        services: 'CCTV Camera Systems (x4), Structured Cabling & Wi-Fi (x1)',
        status: 'New',
        slip: 'EMPIRE ELECTRIC & RENOVATION INC. — ORDER SLIP\nOrder ID: EMP-104309\nCustomer: Sarah Morales (347-555-0188)\nAddress: 812 Cortelyou Rd, Kensington, Brooklyn, NY\nServices: CCTV Camera Systems (x4), Structured Cabling & Wi-Fi (x1)\nUrgency: Normal'
      }
    ])
  }
}

async function connectDatabase() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 10000 })
    await seedMongoIfEmpty()
    dbEngine = 'mongodb'
    console.log(`Connected to MongoDB (${MONGODB_URI})`)
  } catch (err) {
    initSqlite()
    dbEngine = 'sqlite-fallback'
    console.log(
      `MongoDB unreachable (${err.message}). Running with persistent local fallback DB until MongoDB is started.`
    )
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  })
  res.end(JSON.stringify(data))
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 2_000_000) reject(new Error('Payload too large'))
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Invalid JSON body'))
      }
    })
    req.on('error', reject)
  })
}

async function getSession(req) {
  const auth = req.headers.authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : ''
  if (!token) return null
  if (dbEngine === 'mongodb') {
    const s = await SessionModel.findOne({ token, expiresAt: { $gt: new Date() } }).lean()
    return s ? { token: s.token, username: s.username, role: s.role } : null
  }
  return sqliteDb.prepare('SELECT token, username FROM sessions WHERE token = ?').get(token) || null
}

async function requireAdmin(req, res) {
  const session = await getSession(req)
  if (!session) {
    sendJson(res, 401, { error: 'Unauthorized. Please sign in as admin.' })
    return null
  }
  return session
}

function mapSqliteService(row) {
  return {
    id: row.id,
    category: row.category,
    title: row.title,
    description: row.description,
    features: JSON.parse(row.features_json || '[]'),
    icon: row.icon,
    active: Boolean(row.active)
  }
}

function mapSqliteOrder(row) {
  return {
    id: row.id,
    created: row.created,
    timestamp: row.timestamp,
    name: row.name,
    phone: row.phone,
    email: row.email,
    address: row.address,
    property: row.property,
    urgency: row.urgency,
    date: row.preferred_date,
    time: row.preferred_time,
    details: row.details,
    items: JSON.parse(row.services_json || '[]'),
    services: row.services_summary,
    status: row.status,
    slip: row.slip
  }
}

await connectDatabase()

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    })
    return res.end()
  }

  const url = new URL(req.url, `http://127.0.0.1:${PORT}`)
  const pathname = url.pathname

  try {
    // Health
    if (req.method === 'GET' && pathname === '/api/health') {
      return sendJson(res, 200, { ok: true, database: dbEngine, timestamp: Date.now() })
    }

    // Admin Login / Session / Password Change
    if (req.method === 'POST' && pathname === '/api/admin/login') {
      const { username = '', password = '' } = await readBody(req)
      const hashed = hashPassword(password)
      let admin = null

      if (dbEngine === 'mongodb') {
        admin = await AdminModel.findOne({ username: username.trim().toLowerCase() }).lean()
        if (!admin || admin.passwordHash !== hashed) {
          return sendJson(res, 401, { error: 'Invalid admin username or password.' })
        }
        const token = crypto.randomBytes(24).toString('hex')
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        await SessionModel.create({ token, username: admin.username, role: admin.role, expiresAt })
        return sendJson(res, 200, { token, username: admin.username, role: admin.role, database: dbEngine })
      } else {
        admin = sqliteDb
          .prepare('SELECT username, password_hash, role FROM admins WHERE lower(username) = lower(?)')
          .get(username.trim())
        if (!admin || admin.password_hash !== hashed) {
          return sendJson(res, 401, { error: 'Invalid admin username or password.' })
        }
        const token = crypto.randomBytes(24).toString('hex')
        sqliteDb
          .prepare('INSERT INTO sessions (token, username, created_at) VALUES (?, ?, ?)')
          .run(token, admin.username, Date.now())
        return sendJson(res, 200, { token, username: admin.username, role: admin.role, database: dbEngine })
      }
    }

    if (req.method === 'GET' && pathname === '/api/admin/me') {
      const session = await requireAdmin(req, res)
      if (!session) return
      return sendJson(res, 200, { authenticated: true, username: session.username, database: dbEngine })
    }

    if (req.method === 'POST' && pathname === '/api/admin/change-password') {
      const session = await requireAdmin(req, res)
      if (!session) return
      const { currentPassword = '', newPassword = '' } = await readBody(req)
      if (newPassword.length < 6) {
        return sendJson(res, 400, { error: 'New password must be at least 6 characters.' })
      }
      if (dbEngine === 'mongodb') {
        const admin = await AdminModel.findOne({ username: session.username })
        if (!admin || admin.passwordHash !== hashPassword(currentPassword)) {
          return sendJson(res, 401, { error: 'Current password is incorrect.' })
        }
        admin.passwordHash = hashPassword(newPassword)
        await admin.save()
      } else {
        const admin = sqliteDb
          .prepare('SELECT password_hash FROM admins WHERE username = ?')
          .get(session.username)
        if (!admin || admin.password_hash !== hashPassword(currentPassword)) {
          return sendJson(res, 401, { error: 'Current password is incorrect.' })
        }
        sqliteDb
          .prepare('UPDATE admins SET password_hash = ? WHERE username = ?')
          .run(hashPassword(newPassword), session.username)
      }
      return sendJson(res, 200, { ok: true })
    }

    if (req.method === 'POST' && pathname === '/api/admin/logout') {
      const session = await getSession(req)
      if (session) {
        if (dbEngine === 'mongodb') {
          await SessionModel.deleteOne({ token: session.token })
        } else {
          sqliteDb.prepare('DELETE FROM sessions WHERE token = ?').run(session.token)
        }
      }
      return sendJson(res, 200, { ok: true })
    }

    // SERVICES CRUD
    if (req.method === 'GET' && pathname === '/api/services') {
      if (dbEngine === 'mongodb') {
        const list = await ServiceModel.find().sort({ createdAt: -1 }).lean()
        return sendJson(res, 200, list)
      }
      const rows = sqliteDb.prepare('SELECT * FROM services ORDER BY created_at DESC').all()
      return sendJson(res, 200, rows.map(mapSqliteService))
    }

    if (req.method === 'POST' && pathname === '/api/services') {
      if (!(await requireAdmin(req, res))) return
      const body = await readBody(req)
      if (!body.title || !body.category) {
        return sendJson(res, 400, { error: 'Title and category are required.' })
      }
      const id = `svc-${Date.now()}`
      const features = Array.isArray(body.features) ? body.features : []
      if (dbEngine === 'mongodb') {
        const created = await ServiceModel.create({
          id,
          category: body.category,
          title: body.title,
          description: body.description || '',
          features,
          icon: body.icon || 'zap',
          active: true
        })
        return sendJson(res, 201, created.toObject())
      }
      sqliteDb
        .prepare(
          'INSERT INTO services (id, category, title, description, features_json, icon, active, created_at) VALUES (?, ?, ?, ?, ?, ?, 1, ?)'
        )
        .run(id, body.category, body.title, body.description || '', JSON.stringify(features), body.icon || 'zap', Date.now())
      return sendJson(res, 201, mapSqliteService(sqliteDb.prepare('SELECT * FROM services WHERE id = ?').get(id)))
    }

    if (req.method === 'PUT' && pathname.startsWith('/api/services/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      const body = await readBody(req)
      if (dbEngine === 'mongodb') {
        const updated = await ServiceModel.findOneAndUpdate({ id }, { $set: body }, { new: true }).lean()
        if (!updated) return sendJson(res, 404, { error: 'Service not found.' })
        return sendJson(res, 200, updated)
      }
      const existing = sqliteDb.prepare('SELECT * FROM services WHERE id = ?').get(id)
      if (!existing) return sendJson(res, 404, { error: 'Service not found.' })
      sqliteDb
        .prepare('UPDATE services SET category = ?, title = ?, description = ?, features_json = ?, icon = ?, active = ? WHERE id = ?')
        .run(
          body.category ?? existing.category,
          body.title ?? existing.title,
          body.description ?? existing.description,
          body.features ? JSON.stringify(body.features) : existing.features_json,
          body.icon ?? existing.icon,
          body.active === undefined ? existing.active : body.active ? 1 : 0,
          id
        )
      return sendJson(res, 200, mapSqliteService(sqliteDb.prepare('SELECT * FROM services WHERE id = ?').get(id)))
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/services/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      if (dbEngine === 'mongodb') {
        await ServiceModel.deleteOne({ id })
      } else {
        sqliteDb.prepare('DELETE FROM services WHERE id = ?').run(id)
      }
      return sendJson(res, 200, { ok: true })
    }

    // GALLERY CRUD
    if (req.method === 'GET' && pathname === '/api/gallery') {
      if (dbEngine === 'mongodb') {
        const list = await GalleryModel.find().sort({ createdAt: -1 }).lean()
        return sendJson(res, 200, list)
      }
      return sendJson(res, 200, sqliteDb.prepare('SELECT * FROM gallery ORDER BY created_at DESC').all())
    }

    if (req.method === 'POST' && pathname === '/api/gallery') {
      if (!(await requireAdmin(req, res))) return
      const body = await readBody(req)
      if (!body.title || !body.image) {
        return sendJson(res, 400, { error: 'Title and image URL are required.' })
      }
      const id = `gal-${Date.now()}`
      if (dbEngine === 'mongodb') {
        const created = await GalleryModel.create({
          id,
          title: body.title,
          category: body.category || 'Electrical',
          location: body.location || 'Brooklyn, NY',
          image: body.image,
          caption: body.caption || ''
        })
        return sendJson(res, 201, created.toObject())
      }
      sqliteDb
        .prepare('INSERT INTO gallery (id, title, category, location, image, caption, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(id, body.title, body.category || 'Electrical', body.location || 'Brooklyn, NY', body.image, body.caption || '', Date.now())
      return sendJson(res, 201, sqliteDb.prepare('SELECT * FROM gallery WHERE id = ?').get(id))
    }

    if (req.method === 'PUT' && pathname.startsWith('/api/gallery/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      const body = await readBody(req)
      if (dbEngine === 'mongodb') {
        const updated = await GalleryModel.findOneAndUpdate({ id }, { $set: body }, { new: true }).lean()
        if (!updated) return sendJson(res, 404, { error: 'Gallery item not found.' })
        return sendJson(res, 200, updated)
      }
      const existing = sqliteDb.prepare('SELECT * FROM gallery WHERE id = ?').get(id)
      if (!existing) return sendJson(res, 404, { error: 'Gallery item not found.' })
      sqliteDb
        .prepare('UPDATE gallery SET title = ?, category = ?, location = ?, image = ?, caption = ? WHERE id = ?')
        .run(
          body.title ?? existing.title,
          body.category ?? existing.category,
          body.location ?? existing.location,
          body.image ?? existing.image,
          body.caption ?? existing.caption,
          id
        )
      return sendJson(res, 200, sqliteDb.prepare('SELECT * FROM gallery WHERE id = ?').get(id))
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/gallery/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      if (dbEngine === 'mongodb') {
        await GalleryModel.deleteOne({ id })
      } else {
        sqliteDb.prepare('DELETE FROM gallery WHERE id = ?').run(id)
      }
      return sendJson(res, 200, { ok: true })
    }

    // ORDERS CRUD
    if (req.method === 'GET' && pathname === '/api/orders') {
      if (dbEngine === 'mongodb') {
        const list = await OrderModel.find().sort({ timestamp: -1 }).lean()
        return sendJson(res, 200, list)
      }
      return sendJson(res, 200, sqliteDb.prepare('SELECT * FROM orders ORDER BY timestamp DESC').all().map(mapSqliteOrder))
    }

    if (req.method === 'POST' && pathname === '/api/orders') {
      const body = await readBody(req)
      if (!body.name || !body.phone || !body.address) {
        return sendJson(res, 400, { error: 'Name, phone, and address are required.' })
      }
      const id = body.id || `EMP-${Date.now().toString().slice(-6)}`
      const timestamp = body.timestamp || Date.now()
      const created = body.created || new Date(timestamp).toLocaleString()
      const doc = {
        id,
        created,
        timestamp,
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
      }
      if (dbEngine === 'mongodb') {
        const saved = await OrderModel.create(doc)
        return sendJson(res, 201, saved.toObject())
      }
      sqliteDb
        .prepare(
          `INSERT INTO orders (id, created, timestamp, name, phone, email, address, property, urgency, preferred_date, preferred_time, details, services_json, services_summary, status, slip)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          doc.id, doc.created, doc.timestamp, doc.name, doc.phone, doc.email, doc.address,
          doc.property, doc.urgency, doc.date, doc.time, doc.details, JSON.stringify(doc.items),
          doc.services, doc.status, doc.slip
        )
      return sendJson(res, 201, mapSqliteOrder(sqliteDb.prepare('SELECT * FROM orders WHERE id = ?').get(id)))
    }

    if ((req.method === 'PATCH' || req.method === 'PUT') && pathname.startsWith('/api/orders/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      const body = await readBody(req)
      if (dbEngine === 'mongodb') {
        const allowed = {}
        for (const k of ['name', 'phone', 'email', 'address', 'property', 'urgency', 'status', 'services', 'details', 'slip']) {
          if (body[k] !== undefined) allowed[k] = body[k]
        }
        const updated = await OrderModel.findOneAndUpdate({ id }, { $set: allowed }, { new: true }).lean()
        if (!updated) return sendJson(res, 404, { error: 'Order not found.' })
        return sendJson(res, 200, updated)
      }
      const existing = sqliteDb.prepare('SELECT * FROM orders WHERE id = ?').get(id)
      if (!existing) return sendJson(res, 404, { error: 'Order not found.' })
      sqliteDb
        .prepare('UPDATE orders SET name = ?, phone = ?, email = ?, address = ?, urgency = ?, status = ?, services_summary = ?, details = ? WHERE id = ?')
        .run(
          body.name ?? existing.name,
          body.phone ?? existing.phone,
          body.email ?? existing.email,
          body.address ?? existing.address,
          body.urgency ?? existing.urgency,
          body.status ?? existing.status,
          body.services ?? existing.services_summary,
          body.details ?? existing.details,
          id
        )
      return sendJson(res, 200, mapSqliteOrder(sqliteDb.prepare('SELECT * FROM orders WHERE id = ?').get(id)))
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/orders/')) {
      const id = decodeURIComponent(pathname.split('/').pop())
      if (dbEngine === 'mongodb') {
        await OrderModel.deleteOne({ id })
      } else {
        sqliteDb.prepare('DELETE FROM orders WHERE id = ?').run(id)
      }
      return sendJson(res, 200, { ok: true })
    }

    // MESSAGES CRUD
    if (req.method === 'GET' && pathname === '/api/messages') {
      if (!(await requireAdmin(req, res))) return
      if (dbEngine === 'mongodb') {
        const list = await MessageModel.find().sort({ timestamp: -1 }).lean()
        return sendJson(res, 200, list)
      }
      const rows = sqliteDb.prepare('SELECT * FROM messages ORDER BY timestamp DESC').all()
      return sendJson(res, 200, rows.map((r) => ({ ...r, read: Boolean(r.read) })))
    }

    if (req.method === 'POST' && pathname === '/api/messages') {
      const body = await readBody(req)
      if (!body.name || !body.contact || !body.message) {
        return sendJson(res, 400, { error: 'Name, contact, and message are required.' })
      }
      const id = `MSG-${Date.now().toString().slice(-5)}`
      const timestamp = Date.now()
      const created = new Date(timestamp).toLocaleString()
      if (dbEngine === 'mongodb') {
        const saved = await MessageModel.create({
          id,
          created,
          timestamp,
          name: body.name,
          contact: body.contact,
          message: body.message,
          read: false
        })
        return sendJson(res, 201, saved.toObject())
      }
      sqliteDb
        .prepare('INSERT INTO messages (id, created, name, contact, message, read, timestamp) VALUES (?, ?, ?, ?, ?, 0, ?)')
        .run(id, created, body.name, body.contact, body.message, timestamp)
      return sendJson(res, 201, { id, created, name: body.name, contact: body.contact, message: body.message, read: false })
    }

    if (req.method === 'PATCH' && pathname.endsWith('/read') && pathname.startsWith('/api/messages/')) {
      if (!(await requireAdmin(req, res))) return
      const parts = pathname.split('/')
      const id = decodeURIComponent(parts[parts.length - 2])
      if (dbEngine === 'mongodb') {
        await MessageModel.updateOne({ id }, { $set: { read: true } })
      } else {
        sqliteDb.prepare('UPDATE messages SET read = 1 WHERE id = ?').run(id)
      }
      return sendJson(res, 200, { ok: true })
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/messages/')) {
      if (!(await requireAdmin(req, res))) return
      const id = decodeURIComponent(pathname.split('/').pop())
      if (dbEngine === 'mongodb') {
        await MessageModel.deleteOne({ id })
      } else {
        sqliteDb.prepare('DELETE FROM messages WHERE id = ?').run(id)
      }
      return sendJson(res, 200, { ok: true })
    }

    return sendJson(res, 404, { error: 'API route not found.' })
  } catch (err) {
    console.error('[API Error]', err)
    return sendJson(res, 500, { error: err.message || 'Internal server error' })
  }
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Empire Electric API (${dbEngine}) running on http://127.0.0.1:${PORT}`)
})
