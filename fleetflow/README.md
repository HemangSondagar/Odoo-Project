# FleetFlow: Modular Fleet & Logistics Management System

## Overview

FleetFlow is an Odoo module designed to replace inefficient, manual logbooks with a centralized, rule-based digital hub that optimizes the lifecycle of a delivery fleet, monitors driver safety, and tracks financial performance.

## Target Users

- **Fleet Managers**: Oversee vehicle health, asset lifecycle, and scheduling
- **Dispatchers**: Create trips, assign drivers, and validate cargo loads
- **Safety Officers**: Monitor driver compliance, license expirations, and safety scores
- **Financial Analysts**: Audit fuel spend, maintenance ROI, and operational costs

## Core Features

### 1. Command Center (Main Dashboard)
- Active Fleet count
- Maintenance Alerts
- Utilization Rate
- Pending Cargo tracking
- Filters by Vehicle Type, Status, and Region

### 2. Vehicle Registry
- CRUD operations for physical assets
- Vehicle details: Name/Model, License Plate, Max Load Capacity, Odometer
- Status management: Available, On Trip, In Shop, Out of Service
- Vehicle analytics: ROI, Fuel Efficiency, Utilization Rate

### 3. Trip Dispatcher & Management
- Trip creation with vehicle and driver assignment
- Cargo weight validation (prevents overload)
- Trip lifecycle: Draft → Dispatched → Completed → Cancelled
- Automatic status updates for vehicles and drivers

### 4. Maintenance & Service Logs
- Preventive and reactive maintenance tracking
- Automatic vehicle status update to "In Shop" when service is logged
- Service history and cost tracking

### 5. Expense & Fuel Logging
- Record fuel consumption (liters, cost, date)
- Track various expense types
- Automated total operational cost calculation per vehicle

### 6. Driver Performance & Safety Profiles
- License expiry tracking (blocks assignment if expired)
- Trip completion rates
- Safety scores
- Status management: On Duty, Off Duty, On Trip, Suspended

### 7. Operational Analytics & Financial Reports
- Fuel Efficiency (km/L)
- Vehicle ROI calculation
- CSV/PDF export for reports
- Monthly payroll and health audits

## Installation

1. Copy the `fleetflow` folder to your Odoo addons directory
2. Update the apps list in Odoo
3. Install the FleetFlow module

## Module Structure

```
fleetflow/
├── __init__.py
├── __manifest__.py
├── models/
│   ├── __init__.py
│   ├── vehicle.py
│   ├── driver.py
│   ├── trip.py
│   ├── maintenance.py
│   ├── expense.py
│   ├── fuel_log.py
│   └── dashboard.py
├── views/
│   ├── dashboard_views.xml
│   ├── vehicle_views.xml
│   ├── driver_views.xml
│   ├── trip_views.xml
│   ├── maintenance_views.xml
│   ├── expense_views.xml
│   └── menu_views.xml
├── controllers/
│   ├── __init__.py
│   ├── dashboard_controller.py
│   └── auth_controller.py
├── wizard/
│   ├── __init__.py
│   ├── trip_creation_wizard.py
│   └── report_wizard.py
├── security/
│   ├── ir.model.access.csv
│   └── fleetflow_security.xml
├── data/
│   └── fleetflow_data.xml
├── reports/
│   ├── trip_report.xml
│   └── financial_report.xml
└── static/
    └── src/
        ├── css/
        │   └── fleetflow.css
        ├── js/
        │   └── dashboard.js
        └── img/
```

## Key Workflows

1. **Vehicle Intake**: Add vehicle → Status: Available
2. **Compliance**: Add Driver → System verifies license validity
3. **Dispatching**: Assign Driver to Vehicle → Check cargo weight → Status: On Trip
4. **Completion**: Mark trip done → Enter odometer → Status: Available
5. **Maintenance**: Log service → Auto-status: In Shop → Complete service → Status: Available
6. **Analytics**: System calculates cost-per-km, ROI, and efficiency metrics

## Technical Requirements

- **Frontend**: Modular UI with scannable data tables and status pills
- **Backend**: Real-time state management for vehicle/driver availability
- **Database**: Relational structure linking Expenses/Trips to Vehicle ID

## License

LGPL-3
