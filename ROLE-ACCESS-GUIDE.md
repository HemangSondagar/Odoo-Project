# Role-Based Access Guide

Based on your PDF requirements, here's what each role can access:

---

## 🔑 How to Switch Between Roles

### Step 1: Logout
Click **"Logout"** button in the top right

### Step 2: Login with Different Account

Use these credentials (all password: `admin123`):

| Role | Email | Password | What They Can Access |
|------|-------|----------|---------------------|
| **Fleet Manager** | `admin@fleetflow.com` | `admin123` | ✅ Everything - Full access |
| **Dispatcher** | `dispatcher@fleetflow.com` | `admin123` | ✅ Create trips, assign vehicles/drivers |
| **Safety Officer** | `safety@fleetflow.com` | `admin123` | ✅ Monitor drivers, licenses, safety |
| **Financial Analyst** | `finance@fleetflow.com` | `admin123` | ✅ View reports, expenses, financial data |

---

## 📋 Access by Role (Per Your PDF)

### 1. Fleet Manager (`fleet_manager`)
**Can Access:**
- ✅ Command Center (Dashboard)
- ✅ Vehicle Registry (Full CRUD)
- ✅ Drivers (Full CRUD)
- ✅ Trip Dispatcher (Create/Manage trips)
- ✅ Maintenance Logs
- ✅ Expenses & Fuel Logs
- ✅ Reports (All)
- ✅ User Management

**Purpose:** Oversee vehicle health, asset lifecycle, and scheduling

---

### 2. Dispatcher (`dispatcher`)
**Can Access:**
- ✅ Command Center (Dashboard - view only)
- ✅ Vehicle Registry (View available vehicles)
- ✅ Drivers (View available drivers)
- ✅ Trip Dispatcher (Create trips, assign vehicles/drivers)
- ❌ Maintenance (Hidden)
- ❌ Expenses (Hidden)
- ❌ Reports (Hidden)
- ❌ User Management (Hidden)

**Purpose:** Create trips, assign drivers, and validate cargo loads

---

### 3. Safety Officer (`safety_officer`)
**Can Access:**
- ✅ Command Center (Dashboard - view only)
- ✅ Drivers (View and monitor)
- ✅ Driver Performance & Safety Profiles
- ❌ Vehicles (Limited - view only)
- ❌ Trips (View only - no create)
- ❌ Maintenance (Hidden)
- ❌ Expenses (Hidden)
- ✅ Reports (Safety-related only)
- ❌ User Management (Hidden)

**Purpose:** Monitor driver compliance, license expirations, and safety scores

---

### 4. Financial Analyst (`financial_analyst`)
**Can Access:**
- ✅ Command Center (Dashboard - view only)
- ✅ Vehicles (View only)
- ❌ Drivers (Hidden)
- ❌ Trips (View only)
- ❌ Maintenance (Hidden)
- ✅ Expenses & Fuel Logs (View and add)
- ✅ Reports (Financial reports, analytics)
- ❌ User Management (Hidden)

**Purpose:** Audit fuel spend, maintenance ROI, and operational costs

---

## 🧪 Testing Different Roles

### Test Dispatcher Role:
1. Logout
2. Login: `dispatcher@fleetflow.com` / `admin123`
3. You should see:
   - ✅ Dashboard
   - ✅ Vehicles (view)
   - ✅ Drivers (view)
   - ✅ Trips (can create)
   - ❌ No Maintenance menu
   - ❌ No Expenses menu
   - ❌ No Reports menu

### Test Safety Officer Role:
1. Logout
2. Login: `safety@fleetflow.com` / `admin123`
3. You should see:
   - ✅ Dashboard
   - ✅ Drivers (full access)
   - ❌ Limited Vehicles
   - ❌ No Trips creation
   - ❌ No Maintenance
   - ❌ No Expenses

### Test Financial Analyst Role:
1. Logout
2. Login: `finance@fleetflow.com` / `admin123`
3. You should see:
   - ✅ Dashboard
   - ✅ Vehicles (view only)
   - ✅ Expenses (can add)
   - ✅ Reports (financial)
   - ❌ No Drivers menu
   - ❌ No Trips creation

---

## 🔄 Quick Role Switch

**Fastest way to test:**
1. Open browser in **Incognito/Private mode**
2. Login with one role → test features
3. Close incognito → open new incognito
4. Login with different role → test features
5. Repeat for all roles

**Or:**
1. Use multiple browsers (Chrome, Edge, Firefox)
2. Login with different role in each

---

## 📝 Default Users Created

When you run `node prisma/seed.js`, these users are created:

```
Email: admin@fleetflow.com
Role: fleet_manager
Password: admin123

Email: dispatcher@fleetflow.com
Role: dispatcher
Password: admin123

Email: safety@fleetflow.com
Role: safety_officer
Password: admin123

Email: finance@fleetflow.com
Role: financial_analyst
Password: admin123
```

---

## 🎯 What Each Role Sees in Menu

### Fleet Manager:
- Command Center
- Vehicles
- Drivers
- Trips
- Maintenance
- Expenses
- Reports
- Users

### Dispatcher:
- Command Center
- Vehicles (view)
- Drivers (view)
- Trips (create)

### Safety Officer:
- Command Center
- Drivers (full)
- Vehicles (limited)

### Financial Analyst:
- Command Center
- Vehicles (view)
- Expenses
- Reports

---

## 💡 Tips

1. **Logout is required** - Each role has different menu items
2. **Check browser console** (F12) if menu items don't match role
3. **Clear cache** if you see wrong menu: Ctrl+Shift+R
4. **Token contains role** - Must logout/login to refresh
