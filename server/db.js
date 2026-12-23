import { DatabaseSync } from 'node:sqlite'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SERVICES, GALLERY_ITEMS } from '../src/data/siteData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'empire.db')

export const db = new DatabaseSync(DB_PATH)

export function hashPassword(password, salt = 'empire-electric-brooklyn-salt') {
  return crypto.scryptSync(password, salt, 32).toString('hex')
}

export function initDatabase() {
  db.exec(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'owner',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      features_json TEXT NOT NULL,
      icon TEXT NOT NULL DEFAULT 'zap',
      active INTEGER NOT NULL DEFAULT 1,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS gallery (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      location TEXT NOT NULL,
      image TEXT NOT NULL,
      caption TEXT NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      created TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT DEFAULT '',
      address TEXT NOT NULL,
      property TEXT DEFAULT 'House',
      urgency TEXT DEFAULT 'Normal',
      preferred_date TEXT DEFAULT '',
      preferred_time TEXT DEFAULT 'Any time',
      details TEXT DEFAULT '',
      services_json TEXT DEFAULT '[]',
      services_summary TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'New',
      slip TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      created TEXT NOT NULL,
      name TEXT NOT NULL,
      contact TEXT NOT NULL,
      message TEXT NOT NULL,
      read INTEGER NOT NULL DEFAULT 0,
      timestamp INTEGER NOT NULL
    );
  `)

  // Seed default admin account (admin / empire2026)
  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admins').get().count
  if (adminCount === 0) {
    db.prepare(
      'INSERT INTO admins (username, password_hash, role, created_at) VALUES (?, ?, ?, ?)'
    ).run('admin', hashPassword('empire2026'), 'owner', Date.now())
  }

  // Seed default services if empty
  const svcCount = db.prepare('SELECT COUNT(*) AS count FROM services').get().count
  if (svcCount === 0) {
    const insertSvc = db.prepare(`
      INSERT INTO services (id, category, title, description, features_json, icon, active, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `)
    SERVICES.forEach((s, idx) => {
      insertSvc.run(
        s.id,
        s.category,
        s.title,
        s.description,
        JSON.stringify(s.features || []),
        s.icon || 'zap',
        Date.now() - idx * 1000
      )
    })
  }

  // Seed default gallery if empty
  const galCount = db.prepare('SELECT COUNT(*) AS count FROM gallery').get().count
  if (galCount === 0) {
    const insertGal = db.prepare(`
      INSERT INTO gallery (id, title, category, location, image, caption, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `)
    GALLERY_ITEMS.forEach((g, idx) => {
      insertGal.run(
        g.id,
        g.title,
        g.category,
        g.location,
        g.image,
        g.caption,
        Date.now() - idx * 1000
      )
    })
  }

  // Seed sample Brooklyn orders if empty
  const orderCount = db.prepare('SELECT COUNT(*) AS count FROM orders').get().count
  if (orderCount === 0) {
    const insertOrder = db.prepare(`
      INSERT INTO orders (
        id, created, timestamp, name, phone, email, address, property,
        urgency, preferred_date, preferred_time, details, services_json,
        services_summary, status, slip
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    insertOrder.run(
      'EMP-104218',
      '12/22/2026, 10:15 AM',
      Date.now() - 86400000,
      'David Cohen',
      '929-555-0142',
      'david.c@example.com',
      '1420 Ocean Pkwy, Midwood, Brooklyn, NY 11230',
      'House',
      'Within 48 hours',
      '2026-12-24',
      'Morning',
      '200A panel upgrade and 8 recessed LED lights in living room.',
      JSON.stringify([
        { service: 'Electrical Panel & Circuit Upgrades', qty: 1, notes: '200A main' },
        { service: 'Interior & Exterior Lighting', qty: 2, notes: 'Living room LEDs' }
      ]),
      'Electrical Panel & Circuit Upgrades (x1), Interior & Exterior Lighting (x2)',
      'Confirmed',
      'EMPIRE ELECTRIC & RENOVATION INC. — ORDER SLIP\nOrder ID: EMP-104218\nCustomer: David Cohen (929-555-0142)\nAddress: 1420 Ocean Pkwy, Midwood, Brooklyn, NY 11230\nServices: Electrical Panel & Circuit Upgrades (x1), Interior & Exterior Lighting (x2)\nUrgency: Within 48 hours'
    )

    insertOrder.run(
      'EMP-104309',
      '12/23/2026, 9:30 AM',
      Date.now() - 18000000,
      'Sarah Morales',
      '347-555-0188',
      'sarah.m@example.com',
      '812 Cortelyou Rd, Kensington, Brooklyn, NY',
      'Store / Restaurant',
      'Normal',
      '2026-12-26',
      'Afternoon',
      '4 exterior 4K cameras + Cat6A drop to office router.',
      JSON.stringify([
        { service: 'CCTV Camera Systems', qty: 4, notes: 'Storefront + alley' },
        { service: 'Structured Cabling & Wi-Fi', qty: 1, notes: 'Back office' }
      ]),
      'CCTV Camera Systems (x4), Structured Cabling & Wi-Fi (x1)',
      'New',
      'EMPIRE ELECTRIC & RENOVATION INC. — ORDER SLIP\nOrder ID: EMP-104309\nCustomer: Sarah Morales (347-555-0188)\nAddress: 812 Cortelyou Rd, Kensington, Brooklyn, NY\nServices: CCTV Camera Systems (x4), Structured Cabling & Wi-Fi (x1)\nUrgency: Normal'
    )
  }
}
