require('dotenv').config()

const express    = require('express')
const http       = require('http')
const { Server } = require('socket.io')
const cors       = require('cors')

const weatherRoutes  = require('./routes/weather')
const userRoutes     = require('./routes/users')
const riskRoutes     = require('./routes/riskEvents')
const exposureRoutes = require('./routes/exposure')
const coolSpotRoutes = require('./routes/coolSpots')
const regionRoutes   = require('./routes/regions')
const { errorHandler, notFound } = require('./middleware/errorHandler')
const { startPolling, handleSocketConnection } = require('./services/weatherService')

const app    = express()
const server = http.createServer(app)
const io     = new Server(server, {
  cors: {
    origin:  process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
})

const PORT = process.env.PORT || 3001

// ─── MIDDLEWARE ───────────────────────────────────────────────────────────────
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
app.use(express.json())

// ─── REST ROUTES ──────────────────────────────────────────────────────────────
app.use('/api/weather',     weatherRoutes)
app.use('/api/users',       userRoutes)
app.use('/api/risk-events', riskRoutes)
app.use('/api/exposure',    exposureRoutes)
app.use('/api/cool-spots',  coolSpotRoutes)
app.use('/api/regions',     regionRoutes)   // ← NEW

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use(notFound)
app.use(errorHandler)

// ─── SOCKET.IO ────────────────────────────────────────────────────────────────
// All connection logic is now in weatherService — server.js stays clean
io.on('connection', (socket) => handleSocketConnection(socket))

// ─── START ────────────────────────────────────────────────────────────────────
server.listen(PORT, async () => {
  console.log(`\n🌡  Heatwave Backend running on http://localhost:${PORT}`)
  console.log(`📡  WebSocket ready — using Socket.io rooms`)
  console.log(`🗄  Routes: /api/weather  /api/users  /api/risk-events  /api/exposure  /api/cool-spots  /api/regions\n`)
  await startPolling(io)
})

module.exports = { app, server }