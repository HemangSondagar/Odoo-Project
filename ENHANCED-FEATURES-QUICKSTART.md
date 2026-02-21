# 🚀 QUICK START - Enhanced FleetFlow

## ⚡ Installation & Setup (2 minutes)

### Step 1: Install Frontend Dependencies
```bash
cd frontend
npm install
```

### Step 2: Update Database Schema
```bash
cd backend
npx prisma migrate dev --name add_new_features
# OR simply:
npx prisma db push
```

### Step 3: Seed New Data
```bash
node prisma/seed.js
```

### Step 4: Start Backend
```bash
npm run dev
# Should show: ✅ FleetFlow API running at http://localhost:3001
```

### Step 5: Start Frontend (in new terminal)
```bash
cd frontend
npm run dev
# Should show: http://localhost:5173
```

---

## 🔐 Login & Test

Use any of these test accounts (all password: `admin123`):

| Email | Role | Access |
|-------|------|--------|
| `admin@fleetflow.com` | Fleet Manager | All features |
| `dispatcher@fleetflow.com` | Dispatcher | Trips, GPS, Vehicles |
| `safety@fleetflow.com` | Safety Officer | Drivers, Performance |
| `finance@fleetflow.com` | Financial Analyst | Fuel, Budget, Reports |

---

## 📍 New Features to Try

### 🏆 Driver Performance
1. Login as **admin** or **safety**
2. Click **🏆 Performance** in menu
3. View leaderboard with animated charts
4. See real-time scoring

### ⛽ Fuel Analytics  
1. Login as **admin** or **finance**
2. Click **⛽ Fuel Analytics** in menu
3. Select a vehicle
4. View cost predictions

### 🗺️ GPS Tracking
1. Login as **admin** or **dispatcher**
2. Click **🗺️ GPS Tracking** in menu
3. See live vehicle locations on map
4. Click auto-refresh toggle

### 💳 Budget Tracking
1. Login as **admin** or **finance**
2. Click **💳 Budget** in menu
3. Select vehicle
4. View budget analysis & charts

### 🔔 Notifications
1. All users can access
2. Click **🔔 Alerts** in menu
3. See alerts, warnings, success messages
4. Filter by type

### 📡 Dashboard (Enhanced)
1. New animated KPI cards
2. Animated number counters
3. Live fuel expense chart
4. Pulsing status indicators

---

## 🔧 If You Get Errors

### "Cannot find module 'leaflet'"
```bash
cd frontend
npm install leaflet react-leaflet --save
npm install
```

### "Prisma migration issues"
```bash
cd backend
rm -rf node_modules prisma/dev.db  # Windows: rmdir /s node_modules
npm install
npx prisma db push
```

### "Port 3001 already in use"
```bash
# Change port in backend/.env
PORT=3002
```

### "Cannot POST /api/driver-performance"
Make sure backend is running on http://localhost:3001

---

## 📊 API Endpoints Reference

### New Feature Endpoints

**Driver Performance:**
- `GET /api/driver-performance/leaderboard`
- `GET /api/driver-performance/:driverId`
- `POST /api/driver-performance/:driverId/update`

**Fuel Analytics:**
- `GET /api/fuel-analytics/analytics/:vehicleId`
- `GET /api/fuel-analytics/summary/fleet`

**Maintenance:**
- `GET /api/maintenance-alerts`
- `POST /api/maintenance-alerts`
- `POST /api/maintenance-alerts/predict/:vehicleId`

**GPS Tracking:**
- `GET /api/gps-tracking/live/all`
- `GET /api/gps-tracking/vehicle/:vehicleId`
- `POST /api/gps-tracking/track`
- `GET /api/gps-tracking/trip/:tripId`

**Notifications:**
- `GET /api/notifications`
- `GET /api/notifications/count/unread`
- `POST /api/notifications`
- `PATCH /api/notifications/:id/read`
- `DELETE /api/notifications/:id`

**Budget:**
- `GET /api/budget-tracking/budget/:vehicleId`
- `POST /api/budget-tracking/budget`
- `GET /api/budget-tracking/analysis/:vehicleId`

---

## 🎨 Customization

### Change Colors
Edit `frontend/src/index.css`:
```css
:root {
  --primary: #3b82f6;      /* Blue */
  --accent: #8b5cf6;       /* Purple */
  --success: #10b981;      /* Green */
  --danger: #ef4444;       /* Red */
}
```

### Disable Auto-Refresh GPS
In `GPSTracking.jsx`, change interval:
```javascript
const interval = setInterval(fetchVehicles, 10000); // 10s instead of 5s
```

### Adjust Animation Speed
In `Dashboard.jsx`, modify transition:
```javascript
transition={{ duration: 1 }} // Slower animations
```

---

## 📈 Monitor Performance

### Check Database
```bash
# In backend folder
npx prisma studio
# Opens http://localhost:5555
```

### View API Logs
The backend logs all requests:
```
✅ FleetFlow API running at http://localhost:3001
GET /api/dashboard/kpis - 200 (45ms)
GET /api/driver-performance/leaderboard - 200 (62ms)
```

---

## 🆘 Support

If you encounter issues:

1. **Check ports** - 3001 (backend) and 5173 (frontend) are free
2. **Check database** - PostgreSQL is running
3. **Clear cache** - `npm cache clean --force`
4. **Reinstall** - Delete `node_modules`, run `npm install`
5. **Check logs** - Look at terminal output for errors

---

## 🎯 Next Steps

1. ✅ Test all new features
2. ✅ Check animations in Dashboard
3. ✅ View Driver Performance leaderboard
4. ✅ Try GPS tracking map
5. ✅ Set up IoT/GPS data feed for real tracking
6. ✅ Configure email alerts for notifications

---

**Happy Fleet Managing! 🚚💨**

For detailed feature documentation, see `ENHANCED-FEATURES.md`
