# -*- coding: utf-8 -*-

from odoo import models, fields, api


class FleetVehicle(models.Model):
    _name = 'fleetflow.vehicle'
    _description = 'Vehicle Registry'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(string='Vehicle Name/Model', required=True, tracking=True)
    license_plate = fields.Char(string='License Plate', required=True, unique=True, tracking=True)
    vehicle_type = fields.Selection([
        ('truck', 'Truck'),
        ('van', 'Van'),
        ('bike', 'Bike'),
    ], string='Vehicle Type', required=True, tracking=True)
    max_load_capacity = fields.Float(string='Max Load Capacity (kg)', required=True, tracking=True)
    odometer = fields.Float(string='Current Odometer', default=0.0, tracking=True)
    status = fields.Selection([
        ('available', 'Available'),
        ('on_trip', 'On Trip'),
        ('in_shop', 'In Shop'),
        ('out_of_service', 'Out of Service'),
    ], string='Status', default='available', required=True, tracking=True)
    region = fields.Char(string='Region')
    acquisition_cost = fields.Float(string='Acquisition Cost', tracking=True)
    acquisition_date = fields.Date(string='Acquisition Date')
    
    # Related fields
    trip_ids = fields.One2many('fleetflow.trip', 'vehicle_id', string='Trips')
    maintenance_ids = fields.One2many('fleetflow.maintenance', 'vehicle_id', string='Maintenance Logs')
    expense_ids = fields.One2many('fleetflow.expense', 'vehicle_id', string='Expenses')
    fuel_log_ids = fields.One2many('fleetflow.fuel_log', 'vehicle_id', string='Fuel Logs')
    
    # Computed fields
    total_operational_cost = fields.Float(string='Total Operational Cost', compute='_compute_total_cost', store=True)
    fuel_efficiency = fields.Float(string='Fuel Efficiency (km/L)', compute='_compute_fuel_efficiency')
    vehicle_roi = fields.Float(string='Vehicle ROI', compute='_compute_vehicle_roi')
    utilization_rate = fields.Float(string='Utilization Rate (%)', compute='_compute_utilization_rate')
    
    @api.depends('expense_ids.amount', 'fuel_log_ids.cost')
    def _compute_total_cost(self):
        for record in self:
            maintenance_cost = sum(record.expense_ids.mapped('amount'))
            fuel_cost = sum(record.fuel_log_ids.mapped('cost'))
            record.total_operational_cost = maintenance_cost + fuel_cost
    
    def _compute_fuel_efficiency(self):
        # Calculate km/L based on fuel logs and odometer readings
        for record in self:
            if record.fuel_log_ids:
                total_liters = sum(record.fuel_log_ids.mapped('liters'))
                # Simplified calculation - would need trip distance tracking
                record.fuel_efficiency = 0.0  # Placeholder
            else:
                record.fuel_efficiency = 0.0
    
    def _compute_vehicle_roi(self):
        for record in self:
            if record.acquisition_cost > 0:
                revenue = sum(record.trip_ids.filtered(lambda t: t.state == 'completed').mapped('revenue'))
                record.vehicle_roi = (revenue - record.total_operational_cost) / record.acquisition_cost
            else:
                record.vehicle_roi = 0.0
    
    def _compute_utilization_rate(self):
        # Calculate utilization based on trips vs available time
        for record in self:
            total_trips = len(record.trip_ids.filtered(lambda t: t.state == 'completed'))
            record.utilization_rate = min(100.0, (total_trips / 30.0) * 100 if total_trips > 0 else 0.0)
    
    def action_set_out_of_service(self):
        self.status = 'out_of_service'
    
    def action_set_available(self):
        self.status = 'available'
