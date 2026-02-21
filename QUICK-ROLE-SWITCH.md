# 🔄 Quick Guide: Switch Between Roles to Test Access

## How to Switch Roles

### Simple Steps:

1. **Click "Logout"** (top right corner)
2. **Login with different email** (see table below)
3. **See different menu items** based on role
4. **Test what you can/cannot access**

---

## 📧 Login Credentials

| Role | Email | Password | What You'll See |
|------|-------|----------|-----------------|
| **Fleet Manager** | `admin@fleetflow.com` | `admin123` | ✅ All menus - Full access |
| **Dispatcher** | `dispatcher@fleetflow.com` | `admin123` | ✅ Dashboard, Vehicles, Drivers, Trips |
| **Safety Officer** | `safety@fleetflow.com` | `admin123` | ✅ Dashboard, Vehicles, Drivers |
| **Financial Analyst** | `finance@fleetflow.com` | `admin123` | ✅ Dashboard, Vehicles, Expenses, Reports |

---

## 🎯 What Each Role Sees

### Fleet Manager (Admin)
**Menu Shows:**
- Command Center
- Vehicles (can add/edit)
- Drivers
- Trips (can create)
- Maintenance
- Expenses
- Reports
- Users

**Can Do:** Everything ✅

---

### Dispatcher
**Menu Shows:**
- Command Center
- Vehicles (view only - no "Add Vehicle" button)
- Drivers (view only)
- Trips (can create trips)

**Cannot See:**
- ❌ Maintenance menu
- ❌ Expenses menu
- ❌ Reports menu
- ❌ Users menu

**Can Do:** Create trips, assign vehicles/drivers ✅

---

### Safety Officer
**Menu Shows:**
- Command Center
- Vehicles (view only)
- Drivers (full access)

**Cannot See:**
- ❌ Trips menu (no create)
- ❌ Maintenance menu
- ❌ Expenses menu
- ❌ Reports menu (limited)
- ❌ Users menu

**Can Do:** Monitor drivers, check licenses ✅

---

### Financial Analyst
**Menu Shows:**
- Command Center
- Vehicles (view only)
- Expenses (can add)
- Reports (financial)

**Cannot See:**
- ❌ Drivers menu
- ❌ Trips menu (no create)
- ❌ Maintenance menu
- ❌ Users menu

**Can Do:** View expenses, generate financial reports ✅

---

## 🧪 Testing Steps

### Test 1: Dispatcher Role
1. Logout
2. Login: `dispatcher@fleetflow.com` / `admin123`
3. **Check:** You should see only 4 menu items
4. **Try:** Click "Trips" → Can create trip ✅
5. **Try:** Click "Vehicles" → No "Add Vehicle" button ✅

### Test 2: Safety Officer Role
1. Logout
2. Login: `safety@fleetflow.com` / `admin123`
3. **Check:** You should see only 3 menu items
4. **Try:** Click "Drivers" → Can view all driver info ✅
5. **Check:** No "Trips" menu ✅

### Test 3: Financial Analyst Role
1. Logout
2. Login: `finance@fleetflow.com` / `admin123`
3. **Check:** You should see 4 menu items
4. **Try:** Click "Expenses" → Can add expenses ✅
5. **Try:** Click "Reports" → Can generate reports ✅
6. **Check:** No "Drivers" menu ✅

---

## 💡 Pro Tip: Use Multiple Browsers

**Easiest way to test all roles:**

1. **Chrome:** Login as Fleet Manager
2. **Edge:** Login as Dispatcher
3. **Firefox:** Login as Safety Officer
4. **Incognito:** Login as Financial Analyst

This way you can see all roles at once without logging in/out!

---

## 🔍 What to Check

When testing each role, verify:

- ✅ **Menu items** match the role (some hidden)
- ✅ **Buttons** are hidden if role can't perform action
- ✅ **Pages load** correctly for that role
- ✅ **Cannot access** restricted pages (404 or redirect)

---

## 📝 Summary

**To switch roles:**
1. Logout
2. Login with different email
3. See different menu/access

**All passwords are:** `admin123`

**All emails end with:** `@fleetflow.com`

See `ROLE-ACCESS-GUIDE.md` for detailed access permissions!
