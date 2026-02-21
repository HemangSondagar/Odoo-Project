# -*- coding: utf-8 -*-

from odoo import models, fields, api


class FleetFlowDashboard(models.Model):
    _name = 'fleetflow.dashboard'
    _description = 'Command Center Dashboard'
    
    name = fields.Char(string='Dashboard', default='Command Center')
    refresh_count = fields.Integer(string='Refresh Count', default=0)
    
    # KPI Fields (computed)
    active_fleet = fields.Integer(string='Active Fleet', compute='_compute_kpis')
    maintenance_alerts = fields.Integer(string='Maintenance Alerts', compute='_compute_kpis')
    utilization_rate = fields.Float(string='Utilization Rate (%)', compute='_compute_kpis')
    pending_cargo = fields.Integer(string='Pending Cargo', compute='_compute_kpis')
    
    # Filters
    filter_vehicle_type = fields.Many2many('fleetflow.vehicle', string='Filter by Vehicle Type', compute='_compute_filters')
    filter_status = fields.Selection([
        ('available', 'Available'),
        ('on_trip', 'On Trip'),
        ('in_shop', 'In Shop'),
    ], string='Filter by Status')
    filter_region = fields.Char(string='Filter by Region')
    
    @api.depends('refresh_count')
    def _compute_kpis(self):
        Vehicle = self.env['fleetflow.vehicle']
        Trip = self.env['fleetflow.trip']
        
        for record in self:
            record.active_fleet = Vehicle.search_count([('status', '=', 'on_trip')])
            record.maintenance_alerts = Vehicle.search_count([('status', '=', 'in_shop')])
            
            total_vehicles = Vehicle.search_count([('status', '!=', 'out_of_service')])
            assigned_vehicles = Vehicle.search_count([('status', 'in', ['on_trip', 'in_shop'])])
            record.utilization_rate = (assigned_vehicles / total_vehicles * 100) if total_vehicles > 0 else 0
            
            record.pending_cargo = Trip.search_count([('state', '=', 'draft')])
    
    def _compute_filters(self):
        # Filter logic would go here
        for record in self:
            record.filter_vehicle_type = False
    
    def action_refresh_dashboard(self):
        self.refresh_count += 1
        self._compute_kpis()
        return True
