/**
 * weatherService.js  (refactored)
 *
 * Before: one global poll → one broadcast to all clients
 * After:  one poll per active region → broadcast only to that region's Socket.io room
 *
 * Room naming convention:  "region:<regionKey>"
 * e.g.  "region:madurai"   "region:chennai"
 */

require('dotenv').config()
const pool = require('../../config/db')
const { calcHeatIndex, getRiskLevel, RISK_MESSAGES } = require('./heatIndex')
const {
  loadUsersIntoRegions,
  pollAllRegions,
} = require('./regionService')

const INTERVAL = parseInt(process.env.WEATHER_POLL_INTERVAL) || 90000

let ioInstance  = null
let pollTimer   = null

// ─── ROOM NAME HELPER ─────────────────────────────────────────────────────────
function roomName(regionKey) {
  return `region:${regionKey}`
}

// ─── PROCESS + BROADCAST ──────────────────────────────────────────────────────
async function processAndBroadcast() {
  const results = await pollAllRegions()

  for (const { region, payload } of results) {
    if (!ioInstance) continue

    const room = roomName(region.key)

    // Emit weather update only to clients in this region's room
    ioInstance.to(room).emit('weather_update', payload)

    // Emit risk alert for high/critical — still room-scoped
    if (payload.risk_level === 'high' || payload.risk_level === 'critical') {
      ioInstance.to(room).emit('risk_alert', {
        region_key:  region.key,
        region_label: region.label,
        risk_level:  payload.risk_level,
        message:     payload.message,
        heat_index:  payload.heat_index,
      })
    }

    // Persist to DB for all users in this region
    saveRiskEventForRegion(region, payload).catch(err =>
      console.warn(`[DB] Save failed for ${region.label}:`, err.message)
    )
  }
}

// ─── DB PERSISTENCE ───────────────────────────────────────────────────────────
async function saveRiskEventForRegion(region, { temperature, humidity, heat_index, risk_level }) {
  if (region.userIds.size === 0) return
  try {
    const alertSent  = risk_level === 'high' || risk_level === 'critical'
    const userIdList = Array.from(region.userIds)

    // Insert one row per user in this region using unnest
    await pool.query(
      `INSERT INTO risk_events (user_id, risk_level, temperature, humidity, heat_index, alert_sent)
       SELECT unnest($1::uuid[]), $2, $3, $4, $5, $6`,
      [userIdList, risk_level, temperature, humidity, heat_index, alertSent]
    )
  } catch (err) {
    console.warn(`[DB] Could not save risk events for ${region.label}:`, err.message)
  }
}

// ─── SOCKET.IO ROOM MANAGEMENT ────────────────────────────────────────────────
/**
 * Called from server.js when a client connects.
 * Client sends { userId, lat, lng } after connecting.
 * Server resolves region, joins socket to the right room.
 */
function handleSocketConnection(socket) {
  console.log(`[Socket] Client connected: ${socket.id}`)

  // Client emits "join_region" with their location
  socket.on('join_region', async ({ userId, lat, lng }) => {
    if (!lat || !lng) {
      // Fall back to default region if no coords
      const fallback = 'region:madurai'
      socket.join(fallback)
      console.log(`[Socket] ${socket.id} joined ${fallback} (no coords)`)
      socket.emit('region_assigned', { region_key: 'madurai', region_label: 'Madurai', room: fallback })
      return
    }

    const { resolveRegion } = require('./regionService')
    const region = resolveRegion(parseFloat(lat), parseFloat(lng))
    const room   = roomName(region.key)

    // Leave any previous rooms (in case user moved)
    const currentRooms = Array.from(socket.rooms).filter(r => r.startsWith('region:'))
    for (const r of currentRooms) socket.leave(r)

    socket.join(room)
    console.log(`[Socket] ${socket.id} (user ${userId || 'unknown'}) joined ${room}`)

    // Confirm back to client with region info + latest weather
    const { getRegionByKey } = require('./regionService')
    const regionData = getRegionByKey(region.key)

    socket.emit('region_assigned', {
      region_key:   region.key,
      region_label: region.label,
      room,
      current_weather: regionData?.weather || null,
      current_risk:    regionData?.risk    || null,
    })

    // If user has a userId, update their location in DB
    if (userId) {
      try {
        await pool.query(
          'UPDATE users SET lat = $1, lng = $2 WHERE id = $3',
          [parseFloat(lat), parseFloat(lng), userId]
        )
        // Reload region assignments to reflect any user movement
        const { loadUsersIntoRegions } = require('./regionService')
        await loadUsersIntoRegions()
      } catch (err) {
        console.warn('[Socket] Could not update user location:', err.message)
      }
    }
  })

  socket.on('request_refresh', async () => {
    await processAndBroadcast()
  })

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`)
  })
}

// ─── START / STOP ─────────────────────────────────────────────────────────────
async function startPolling(io) {
  ioInstance = io

  // Load users into regions from DB before first poll
  await loadUsersIntoRegions()

  console.log(`[Weather] Polling all regions every ${INTERVAL / 1000}s`)
  await processAndBroadcast()
  pollTimer = setInterval(processAndBroadcast, INTERVAL)
}

function stopPolling() {
  if (pollTimer) clearInterval(pollTimer)
}

// getLatest kept for backward-compat with GET /api/weather/current
function getLatest() {
  const { getAllRegions } = require('./regionService')
  const regions = getAllRegions()
  if (regions.length === 0) return { weather: null, risk: null }
  // Return the highest-risk region as the "global" state
  const ordered = ['critical', 'high', 'caution', 'safe']
  const sorted  = regions
    .filter(r => r.weather)
    .sort((a, b) => ordered.indexOf(a.risk) - ordered.indexOf(b.risk))
  const top = sorted[0]
  if (!top) return { weather: null, risk: null }
  return { weather: top.weather, risk: top.risk }
}

module.exports = { startPolling, stopPolling, getLatest, handleSocketConnection, processAndBroadcast, roomName }