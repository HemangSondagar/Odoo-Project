# -*- coding: utf-8 -*-
{
    'name': 'FleetFlow',
    'version': '1.0.0',
    'category': 'Fleet/Logistics',
    'summary': 'Modular Fleet & Logistics Management System',
    'description': """
        FleetFlow: Modular Fleet & Logistics Management System
        ========================================================
        
        Objective: To replace inefficient, manual logbooks with a centralized, 
        rule-based digital hub that optimizes the lifecycle of a delivery fleet, 
        monitors driver safety, and tracks financial performance.
        
        Features:
        - Vehicle Registry & Asset Management
        - Trip Dispatcher & Management
        - Maintenance & Service Logs
        - Expense & Fuel Logging
        - Driver Performance & Safety Profiles
        - Operational Analytics & Financial Reports
        - Command Center Dashboard
    """,
    'author': 'Your Company',
    'website': 'https://www.yourcompany.com',
    'depends': ['base', 'web'],
    'data': [
        'security/ir.model.access.csv',
        'security/fleetflow_security.xml',
        'data/fleetflow_data.xml',
        'views/dashboard_views.xml',
        'views/vehicle_views.xml',
        'views/driver_views.xml',
        'views/trip_views.xml',
        'views/maintenance_views.xml',
        'views/expense_views.xml',
        'views/menu_views.xml',
        'reports/trip_report.xml',
        'reports/financial_report.xml',
    ],
    'assets': {
        'web.assets_backend': [
            'fleetflow/static/src/css/fleetflow.css',
            'fleetflow/static/src/js/dashboard.js',
        ],
    },
    'installable': True,
    'application': True,
    'auto_install': False,
    'license': 'LGPL-3',
}
