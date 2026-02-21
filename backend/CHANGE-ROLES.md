# How to Change User Roles

## Method 1: Via API (Recommended)

### Update User Role

**Endpoint:** `PATCH /api/auth/users/:userId/role`

**Example using curl:**
```bash
curl -X PATCH http://localhost:3001/api/auth/users/USER_ID/role \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"role": "dispatcher"}'
```

**Example using JavaScript/Fetch:**
```javascript
const response = await fetch('http://localhost:3001/api/auth/users/USER_ID/role', {
  method: 'PATCH',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({ role: 'dispatcher' })
});
const user = await response.json();
console.log('Updated user:', user);
```

### List All Users

**Endpoint:** `GET /api/auth/users`

```bash
curl http://localhost:3001/api/auth/users \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## Method 2: Via Database (Direct SQL)

1. **Connect to PostgreSQL:**
   ```bash
   psql -U postgres -d fleetflow
   ```

2. **View all users:**
   ```sql
   SELECT id, email, name, role FROM "User";
   ```

3. **Update role:**
   ```sql
   -- Change admin to dispatcher
   UPDATE "User" 
   SET role = 'dispatcher' 
   WHERE email = 'admin@fleetflow.com';
   
   -- Change to safety officer
   UPDATE "User" 
   SET role = 'safety_officer' 
   WHERE email = 'admin@fleetflow.com';
   
   -- Change to financial analyst
   UPDATE "User" 
   SET role = 'financial_analyst' 
   WHERE email = 'admin@fleetflow.com';
   ```

4. **Verify change:**
   ```sql
   SELECT email, name, role FROM "User" WHERE email = 'admin@fleetflow.com';
   ```

---

## Available Roles

| Role | Description | Permissions |
|------|-------------|-------------|
| `fleet_manager` | Fleet Manager | Full access to all features |
| `dispatcher` | Dispatcher | Create trips, assign vehicles/drivers |
| `safety_officer` | Safety Officer | Monitor drivers, licenses, safety scores |
| `financial_analyst` | Financial Analyst | View reports, expenses, financial data |

---

## Example: Change Admin to Employee (Dispatcher)

### Step 1: Get User ID

```bash
# Login first to get token
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@fleetflow.com", "password": "admin123"}'

# Response contains token and user info
```

### Step 2: Update Role

```bash
# Use the user ID from login response
curl -X PATCH http://localhost:3001/api/auth/users/USER_ID_HERE/role \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"role": "dispatcher"}'
```

### Step 3: Logout and Login Again

The user needs to logout and login again for the new role to take effect (JWT token contains the role).

---

## Quick SQL Commands

```sql
-- View all users with roles
SELECT email, name, role, "createdAt" FROM "User" ORDER BY "createdAt" DESC;

-- Change specific user
UPDATE "User" SET role = 'dispatcher' WHERE email = 'admin@fleetflow.com';

-- Change all users to a role (be careful!)
UPDATE "User" SET role = 'fleet_manager';

-- Delete a user
DELETE FROM "User" WHERE email = 'old@email.com';
```

---

## Frontend Integration (Future)

You can add a user management page in React to change roles via UI. The API endpoints are ready:
- `GET /api/auth/users` - List users
- `PATCH /api/auth/users/:id/role` - Update role
