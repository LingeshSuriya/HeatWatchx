# HeatShield – Project Technical Breakdown

## 1. High-Level Architecture
HeatShield is a decoupled full-stack application designed for real-time heat safety monitoring.
- **Frontend**: React 18 + Vite (SPA)
- **Backend / APIs**: Node.js + Express
- **Authentication**: Firebase Authentication (v9 Modular SDK)
- **Primary Database**: Firebase Firestore (NoSQL for user profiles/roles)
- **Secondary Database**: PostgreSQL (Relational DB for telemetry, fallback map markers)

---

## 2. Frontend Infrastructure (`heatwave-frontend`)

### Routing & Shell ([src/App.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/App.jsx), [src/components/Layout.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/components/Layout.jsx))
- Uses `react-router-dom` (`createBrowserRouter`).
- Private routes are shielded by a custom `<ProtectedRoute>` component that checks the global authentication state.
- [Layout.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/components/Layout.jsx) creates the app shell (Sidebar + Topbar), dynamically pulling the active user's name and `photoURL` directly from standard Context.

### State & Authentication ([src/context/AuthContext.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/context/AuthContext.jsx))
- Uses React Context API (`AuthContext`) to provide a global session state.
- Tracks `user` (Firebase Auth Object), `dbUser` (Firestore Profile Object), `role` (Worker/Supervisor), and `loading` states.
- Implements `signInWithPopup(GoogleAuthProvider)` and `createUserWithEmailAndPassword`.
- **Profile Injection**: Whenever a new user registers (Email or Google), a corresponding profile document is automatically created in Firestore under the `users/{uid}` collection capturing their `name`, `email`, `role`, and `photoURL`.

### Page Components (`src/pages/`)
- **[Login.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/pages/Login.jsx) / [Register.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/pages/Register.jsx)**: Handles authentication forms, including a native Google Sign-In button. Redirects users based on their assigned role (`individual` -> `/`, `supervisor` -> `/supervisor`).
- **`WorkerDashboard.jsx`**: Renders the individual dashboard detailing immediate heat risk, safety checklist, and localized temperature specs.
- **`SupervisorDashboard.jsx`**: Renders telemetry tables, pulling multiple users' risk values to determine fleet safety at a glance.
- **[Map.jsx](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/pages/Map.jsx)**: Built using `react-leaflet`. Connects to geolocation to find user coordinates. It displays nearby cooling assets and handles click-to-route navigation logic using the public OSRM (Open Source Routing Machine) API to draw polylines.

---

## 3. Backend Infrastructure (`heatwave-backend`)

### API Gateway (`src/server.js`)
- Express app bound with CORS handling.
- Maps internal routes (e.g., `/api/cool-spots`, `/api/weather`, `/api/exposure`).

### Cooling Spots Service ([src/routes/coolSpots.js](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-backend/src/routes/coolSpots.js) & [src/services/overpassService.js](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-backend/src/services/overpassService.js))
- Receives user coordinates ([lat](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-frontend/src/pages/Map.jsx#71-81), `lng`) and a `radius`.
- Prompts [overpassService.js](file:///c:/Users/vijay/OneDrive/Desktop/hack%20final/Env_report_hacextreme/heatwave-backend/src/services/overpassService.js) to build a complex query using **Overpass QL**.
- Queries OpenStreetMap dynamically for specific infrastructure tags (e.g., `amenity="drinking_water"`, `leisure="park"`, `shop="mall"`).
- Uses the Haversine formula to locally compute distances securely.
- If the live OSM fetch times out or returns a 500 error, it gracefully falls back to querying the PostgreSQL fallback database for seeded cooling locations.

---

## 4. Key Design Patterns & Constraints
- **Styling**: Vanilla CSS. High-end dark theme (black, dark slate) accented with heat-themed colors (gradients of orange and red). Glassmorphism elements.
- **Role-Based Access Control (RBAC)**: All user sessions are fiercely gated by the string array in their Firestore document (`"individual"` vs `"supervisor"`).
- **Asynchronous Flow**: Uses modern `async/await` paired with global `setLoading` UI spinners to prevent race conditions during Firebase connections or API fetches.
