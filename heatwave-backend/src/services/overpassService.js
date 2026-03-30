const axios = require('axios')

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter'

const TYPE_RULES = [
  {
    type: 'medical',
    color: '#dc2626',
    queries: [
      'node["amenity"="hospital"]',
      'node["amenity"="clinic"]',
      'node["amenity"="doctors"]',
      'way["amenity"="hospital"]',
    ],
  },
  {
    type: 'water_point',
    color: '#2563eb',
    queries: [
      'node["amenity"="drinking_water"]',
      'node["amenity"="water_point"]',
      'node["man_made"="water_tap"]',
    ],
  },
  {
    type: 'shade',
    color: '#d97706',
    queries: [
      'node["leisure"="park"]',
      'way["leisure"="park"]',
      'node["natural"="tree_row"]',
      'way["landuse"="forest"]',
    ],
  },
  {
    type: 'ac_shelter',
    color: '#16a34a',
    queries: [
      'node["amenity"="community_centre"]',
      'node["amenity"="public_building"]',
      'node["building"="government"]',
      'node["amenity"="railway_station"]',
      'node["railway"="station"]',
      'node["amenity"="bus_station"]',
      'node["shop"="mall"]',
      'node["shop"="supermarket"]',
    ],
  },
]

const TYPE_LABELS = {
  medical:    'Medical',
  water_point:'Water Point',
  shade:      'Tree Shade / Park',
  ac_shelter: 'AC Shelter',
}

/**
 * Builds an Overpass QL query that searches within `radiusMeters`
 * of the given coordinates for all our spot types.
 */
function buildOverpassQuery(lat, lng, radiusMeters = 5000) {
  const allQueries = OVERPASS_RULES
    .flatMap(rule => rule.queries.map(q => `  ${q}(around:${radiusMeters},${lat},${lng});`))
    .join('\n')

  return `[out:json][timeout:15];\n(\n${allQueries}\n);\nout center 50;`
}

// Flatten all queries with their type for mapping later
const OVERPASS_RULES = TYPE_RULES

function classifyOsmElement(element) {
  const tags = element.tags || {}

  if (tags.amenity === 'hospital' || tags.amenity === 'clinic' || tags.amenity === 'doctors')
    return 'medical'

  if (tags.amenity === 'drinking_water' || tags.amenity === 'water_point' || tags.man_made === 'water_tap')
    return 'water_point'

  if (tags.leisure === 'park' || tags.natural === 'tree_row' || tags.landuse === 'forest')
    return 'shade'

  if (
    tags.amenity === 'community_centre' ||
    tags.amenity === 'public_building' ||
    tags.building === 'government' ||
    tags.amenity === 'railway_station' ||
    tags.railway === 'station' ||
    tags.amenity === 'bus_station' ||
    tags.shop === 'mall' ||
    tags.shop === 'supermarket'
  ) return 'ac_shelter'

  return null
}

function extractCoords(element) {
  if (element.type === 'node') return { lat: element.lat, lng: element.lon }
  if (element.center) return { lat: element.center.lat, lng: element.center.lon }
  return null
}

function extractName(tags, type) {
  return tags.name ||
    tags['name:en'] ||
    tags['name:ta'] ||  // Tamil name
    TYPE_LABELS[type] ||
    'Unnamed spot'
}

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R    = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a    =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2
  return Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10
}

/**
 * Main function — fetch real spots from OSM for any lat/lng
 *
 * @param {number} lat
 * @param {number} lng
 * @param {number} radiusKm  search radius in km (default 5)
 * @param {number} maxResults cap results (default 20)
 * @returns {Promise<Array>} spots sorted by distance
 */
async function fetchNearbySpotsFromOSM(lat, lng, radiusKm = 5, maxResults = 20) {
  const radiusMeters = radiusKm * 1000
  const query        = buildOverpassQuery(lat, lng, radiusMeters)

  try {
    const response = await axios.post(OVERPASS_URL, query, {
      headers: { 'Content-Type': 'text/plain' },
      timeout: 15000,
    })

    const elements = response.data?.elements || []

    const spots = elements
      .map(el => {
        const type   = classifyOsmElement(el)
        if (!type) return null
        const coords = extractCoords(el)
        if (!coords) return null
        const tags   = el.tags || {}
        const name   = extractName(tags, type)

        return {
          id:           `osm-${el.type}-${el.id}`,
          name,
          type,
          lat:          coords.lat,
          lng:          coords.lng,
          address:      [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') || null,
          distance_km:  haversineDistance(lat, lng, coords.lat, coords.lng),
          source:       'osm',
        }
      })
      .filter(Boolean)
      // Remove duplicates by name + type
      .filter((spot, i, arr) =>
        arr.findIndex(s => s.name === spot.name && s.type === spot.type) === i
      )
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, maxResults)

    console.log(`[OSM] Found ${spots.length} spots near (${lat}, ${lng}) within ${radiusKm}km`)
    return spots

  } catch (err) {
    console.warn('[OSM] Overpass API error:', err.message)
    return []
  }
}

module.exports = { fetchNearbySpotsFromOSM, haversineDistance }