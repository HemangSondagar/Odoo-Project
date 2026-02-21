# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request
import json


class DashboardController(http.Controller):

    @http.route('/fleetflow/dashboard/kpis', type='json', auth='user')
    def get_dashboard_kpis(self):
        """API endpoint for Command Center dashboard KPIs"""
        try:
            Vehicle = request.env['fleetflow.vehicle']
            Trip = request.env['fleetflow.trip']

            active_fleet = Vehicle.search_count([('status', '=', 'on_trip')])
            maintenance_alerts = Vehicle.search_count([('status', '=', 'in_shop')])

            total_vehicles = Vehicle.search_count([('status', '!=', 'out_of_service')])
            assigned_vehicles = Vehicle.search_count([('status', 'in', ['on_trip', 'in_shop'])])
            utilization_rate = (assigned_vehicles / total_vehicles * 100) if total_vehicles > 0 else 0

            pending_cargo = Trip.search_count([('state', '=', 'draft')])

            return {
                'active_fleet': active_fleet,
                'maintenance_alerts': maintenance_alerts,
                'utilization_rate': round(utilization_rate, 2),
                'pending_cargo': pending_cargo,
            }
        except Exception as e:
            return {
                'error': 'An error occurred while fetching dashboard KPIs.',
                'details': str(e)
            }
