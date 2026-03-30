# Heatwave Survival System — Backend

Express + Socket.io + PostgreSQL backend for the Heatwave Survival System.

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Set up PostgreSQL
```bash
# Create the database
psql -U postgres -c "CREATE DATABASE heatwave_db;"

# Run the schema + seed data
psql -U postgres -d heatwave_db -f config/schema.sql
```

### 3. Configure environment
```bash
cp .env.example .env
```
Edit `.env` and set:
- `DB_PASSWORD` — your PostgreSQL password
- `WEATHER_API_KEY` — free key from https://openweathermap.org/api

> **No API key?** The server runs in mock mode automatically (Chennai data at 40°C, 72% humidity).

### 4. Run the server
```bash
# Development (auto-restart)
npm run dev

# Production
npm start
```

Server starts on `http://localhost:3001`

---

## API Reference

### Weather
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/weather/current`   | Latest weather + risk level |
| POST | `/api/weather/calculate` | Calculate risk from `{ temperature, humidity }` |
| POST | `/api/weather/refresh`   | Force immediate weather poll |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET   | `/api/users`              | All users (optional `?role=worker`) |
| GET   | `/api/users/:id`          | Single user |
| POST  | `/api/users`              | Create user `{ name, role, phone, lat, lng }` |
| PATCH | `/api/users/:id/location` | Update location `{ lat, lng }` |

### Risk Events
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/risk-events`          | Recent events (optional `?user_id=`) |
| GET  | `/api/risk-events/summary`  | Count per risk level (last 24h) |
| POST | `/api/risk-events`          | Log a risk event |

### Exposure Sessions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/exposure`       | Sessions (optional `?user_id=`) |
| POST | `/api/exposure/start` | Start session `{ user_id }` |
| POST | `/api/exposure/stop`  | Stop session `{ user_id, max_risk_level }` |

### Cooling Spots
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/api/cool-spots`     | All spots (optional `?type=ac_shelter`) |
| POST   | `/api/cool-spots`     | Add spot `{ name, type, lat, lng, address }` |
| DELETE | `/api/cool-spots/:id` | Remove spot |

---

## WebSocket Events

Connect to `http://localhost:3001` using socket.io-client.

### Events emitted by server
| Event | Payload | When |
|-------|---------|------|
| `weather_update` | `{ temperature, humidity, heat_index, risk_level, message, city, timestamp }` | Every poll interval + on connect |
| `risk_alert`     | `{ risk_level, message, heat_index }` | When risk is `high` or `critical` |

### Events emitted by client
| Event | Description |
|-------|-------------|
| `request_refresh` | Force an immediate weather update |

---

## Folder Structure
```
heatwave-backend/
├── config/
│   ├── db.js          PostgreSQL pool
│   └── schema.sql     Tables + seed data
├── src/
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── weather.js
│   │   ├── users.js
│   │   ├── riskEvents.js
│   │   ├── exposure.js
│   │   └── coolSpots.js
│   ├── services/
│   │   ├── heatIndex.js      Steadman formula
│   │   └── weatherService.js OpenWeatherMap polling
│   └── server.js             Entry point
├── .env
├── .env.example
└── package.json
```