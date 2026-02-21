# How to Switch Between Different Roles

## Method 1: Using the UI (Easiest) ✅

1. **Login** as admin: `admin@fleetflow.com` / `admin123`
2. Click **"Users"** in the navigation menu
3. You'll see all users with their current roles
4. **Select a different role** from the dropdown next to any user
5. Click **OK** when asked
6. **Logout and login again** for the change to take effect

---

## Method 2: Login as Different Users

You can login with different accounts that have different roles:

### Default Users (all password: `admin123`):

- **Fleet Manager:** `admin@fleetflow.com`
- **Dispatcher:** `dispatcher@fleetflow.com`
- **Safety Officer:** `safety@fleetflow.com`
- **Financial Analyst:** `finance@fleetflow.com`

**Steps:**
1. Click **Logout**
2. Login with a different email
3. You'll see different features based on the role

---

## Method 3: Change Role via SQL (Quick)

1. Open **pgAdmin**
2. Right-click on `fleetflow` database → **Query Tool**
3. Run this SQL:

```sql
-- View all users
SELECT email, name, role FROM "User";

-- Change admin to dispatcher
UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';

-- Change to safety officer
UPDATE "User" SET role = 'safety_officer' WHERE email = 'admin@fleetflow.com';

-- Change to financial analyst
UPDATE "User" SET role = 'financial_analyst' WHERE email = 'admin@fleetflow.com';

-- Change back to fleet manager
UPDATE "User" SET role = 'fleet_manager' WHERE email = 'admin@fleetflow.com';
```

4. **Logout and login again** in the browser

---

## Available Roles

| Role | What They Can Do |
|------|------------------|
| **fleet_manager** | Full access - can do everything |
| **dispatcher** | Create trips, assign vehicles/drivers |
| **safety_officer** | Monitor drivers, check licenses, safety scores |
| **financial_analyst** | View reports, expenses, financial data |

---

## Quick Test: Switch Admin to Dispatcher

### Using UI:
1. Login as `admin@fleetflow.com`
2. Go to **Users** page
3. Change admin's role to "Dispatcher"
4. Logout and login again
5. You'll now see dispatcher features

### Using SQL:
```sql
UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';
```
Then logout and login again.

---

## Important Notes

⚠️ **After changing a role:**
- User **must logout and login again**
- The JWT token contains the role, so it needs to be refreshed
- Changes take effect immediately after re-login

---

## Troubleshooting

**"Users" menu not showing?**
- Make sure you're logged in as `fleet_manager` (admin)
- Other roles don't see the Users menu

**Role changed but features same?**
- You need to **logout and login again**
- The token needs to be refreshed

**Can't change role?**
- Make sure backend is running
- Check browser console (F12) for errors
- Verify you're logged in as admin
