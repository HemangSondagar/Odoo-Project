# FleetFlow – Folder & File Hierarchy

This file documents the exact structure. All of this **does exist** under `d:\Oddo`. If you don’t see it in your IDE or Explorer, try the steps at the bottom.

## Root: `d:\Oddo`

```
d:\Oddo\
├── README.md
├── PROJECT-STRUCTURE.md          (this file)
│
├── backend\                      ← Node.js + Express API
│   ├── package.json
│   ├── prisma\
│   │   ├── schema.prisma
│   │   └── seed.js
│   └── src\
│       ├── server.js
│       ├── middleware\
│       │   └── auth.js
│       └── routes\
│           ├── auth.js
│           ├── dashboard.js
│           ├── drivers.js
│           ├── expenses.js
│           ├── fuelLogs.js
│           ├── maintenance.js
│           ├── reports.js
│           ├── trips.js
│           └── vehicles.js
│
├── frontend\                     ← React (Vite) app
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src\
│       ├── App.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── components\
│       │   ├── Layout.jsx
│       │   └── Layout.css
│       ├── context\
│       │   └── AuthContext.jsx
│       └── pages\
│           ├── Login.jsx
│           ├── Login.css
│           ├── Dashboard.jsx
│           ├── Dashboard.css
│           ├── Vehicles.jsx
│           ├── Drivers.jsx
│           ├── Trips.jsx
│           ├── Maintenance.jsx
│           ├── Expenses.jsx
│           ├── Reports.jsx
│           └── TablePages.css
│
└── fleetflow\                    ← Odoo module (from PDF)
    ├── __init__.py
    ├── __manifest__.py
    ├── README.md
    ├── controllers\
    │   ├── __init__.py
    │   ├── auth_controller.py
    │   └── dashboard_controller.py
    ├── data\
    │   └── fleetflow_data.xml
    ├── models\
    │   ├── __init__.py
    │   ├── dashboard.py
    │   ├── driver.py
    │   ├── expense.py
    │   ├── fuel_log.py
    │   ├── maintenance.py
    │   ├── trip.py
    │   └── vehicle.py
    ├── reports\
    │   ├── financial_report.xml
    │   └── trip_report.xml
    ├── security\
    │   ├── fleetflow_security.xml
    │   └── ir.model.access.csv
    ├── static\src\
    │   ├── css\fleetflow.css
    │   ├── js\dashboard.js
    │   └── img\.gitkeep
    ├── views\
    │   ├── dashboard_views.xml
    │   ├── driver_views.xml
    │   ├── expense_views.xml
    │   ├── maintenance_views.xml
    │   ├── menu_views.xml
    │   ├── trip_views.xml
    │   └── vehicle_views.xml
    └── wizard\
        ├── __init__.py
        ├── report_wizard.py
        └── trip_creation_wizard.py
```

---

## If you don’t see the folders

1. **Open the correct folder in Cursor**
   - File → Open Folder → choose `d:\Oddo` (the drive and folder where the project lives).

2. **Refresh the file tree**
   - In the sidebar, right‑click the root and choose “Refresh” (or collapse/expand the root).

3. **Confirm in File Explorer**
   - Open `d:\Oddo` in Windows File Explorer and check for `backend`, `frontend`, and `fleetflow`.

4. **Check workspace path**
   - Your workspace path should be `d:\Oddo`. If you opened a subfolder (e.g. `d:\Oddo\frontend`), you’ll only see that part of the tree.

The hierarchy is created when the files are written (e.g. writing `backend\src\server.js` creates `backend` and `backend\src`). No separate “create folders” step is required; everything above is already on disk.
