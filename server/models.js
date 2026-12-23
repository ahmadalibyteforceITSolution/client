import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, default: 'owner' }
  },
  { timestamps: true }
)

const sessionSchema = new mongoose.Schema(
  {
    token: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    role: { type: String, default: 'owner' },
    expiresAt: { type: Date, required: true, index: { expires: 0 } }
  },
  { timestamps: true }
)

const serviceSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    category: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    features: { type: [String], default: [] },
    icon: { type: String, default: 'zap' },
    image: { type: String, default: '' },
    active: { type: Boolean, default: true }
  },
  { timestamps: true }
)

const gallerySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, default: 'Electrical' },
    location: { type: String, default: 'Brooklyn, NY' },
    image: { type: String, required: true },
    caption: { type: String, default: '' }
  },
  { timestamps: true }
)

const orderSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    created: { type: String, required: true },
    timestamp: { type: Number, required: true },
    name: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    address: { type: String, required: true },
    property: { type: String, default: 'House' },
    urgency: { type: String, default: 'Normal' },
    date: { type: String, default: '' },
    time: { type: String, default: 'Any time' },
    details: { type: String, default: '' },
    items: { type: Array, default: [] },
    services: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'],
      default: 'New'
    },
    slip: { type: String, default: '' }
  },
  { timestamps: true }
)

const messageSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    created: { type: String, required: true },
    timestamp: { type: Number, required: true },
    name: { type: String, required: true },
    contact: { type: String, required: true },
    message: { type: String, required: true },
    read: { type: Boolean, default: false }
  },
  { timestamps: true }
)

export const AdminModel = mongoose.models.Admin || mongoose.model('Admin', adminSchema)
export const SessionModel = mongoose.models.Session || mongoose.model('Session', sessionSchema)
export const ServiceModel = mongoose.models.Service || mongoose.model('Service', serviceSchema)
export const GalleryModel = mongoose.models.Gallery || mongoose.model('Gallery', gallerySchema)
export const OrderModel = mongoose.models.Order || mongoose.model('Order', orderSchema)
export const MessageModel = mongoose.models.Message || mongoose.model('Message', messageSchema)
