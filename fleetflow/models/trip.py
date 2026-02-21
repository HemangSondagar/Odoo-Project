# -*- coding: utf-8 -*-

from odoo import models, fields, api
from odoo.exceptions import ValidationError


class FleetTrip(models.Model):
    _name = 'fleetflow.trip'
    _description = 'Trip Dispatcher & Management'
    _inherit = ['mail.thread', 'mail.activity.mixin']
    _order = 'create_date desc'

    name = fields.Char(string='Trip Reference', required=True, default=lambda self: self.env['ir.sequence'].next_by_code('fleetflow.trip'))
    vehicle_id = fields.Many2one('fleetflow.vehicle', string='Vehicle', required=True, tracking=True)
    driver_id = fields.Many2one('fleetflow.driver', string='Driver', required=True, tracking=True)
    cargo_weight = fields.Float(string='Cargo Weight (kg)', required=True, tracking=True)
    origin = fields.Char(string='Origin', required=True)
    destination = fields.Char(string='Destination', required=True)
    state = fields.Selection([
        ('draft', 'Draft'),
        ('dispatched', 'Dispatched'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ], string='Status', default='draft', required=True, tracking=True)
    
    # Dates
    dispatch_date = fields.Datetime(string='Dispatch Date')
    completion_date = fields.Datetime(string='Completion Date')
    start_odometer = fields.Float(string='Start Odometer')
    end_odometer = fields.Float(string='End Odometer')
    distance_km = fields.Float(string='Distance (km)', compute='_compute_distance', store=True)
    
    # Financial
    revenue = fields.Float(string='Trip Revenue')
    fuel_cost = fields.Float(string='Fuel Cost', compute='_compute_fuel_cost')
    
    # Validation
    validation_passed = fields.Boolean(string='Validation Passed', compute='_compute_validation')
    
    @api.depends('cargo_weight', 'vehicle_id.max_load_capacity')
    def _compute_validation(self):
        for record in self:
            if record.vehicle_id:
                record.validation_passed = record.cargo_weight <= record.vehicle_id.max_load_capacity
            else:
                record.validation_passed = False
    
    @api.depends('end_odometer', 'start_odometer')
    def _compute_distance(self):
        for record in self:
            if record.end_odometer and record.start_odometer:
                record.distance_km = record.end_odometer - record.start_odometer
            else:
                record.distance_km = 0.0
    
    def _compute_fuel_cost(self):
        # Calculate fuel cost based on trip distance and vehicle fuel logs
        for record in self:
            if record.distance_km > 0 and record.vehicle_id.fuel_log_ids:
                # Simplified calculation
                record.fuel_cost = sum(record.vehicle_id.fuel_log_ids.mapped('cost'))
            else:
                record.fuel_cost = 0.0
    
    @api.constrains('cargo_weight', 'vehicle_id')
    def _check_cargo_capacity(self):
        for record in self:
            if record.vehicle_id and record.cargo_weight > record.vehicle_id.max_load_capacity:
                raise ValidationError(
                    f'Cargo weight ({record.cargo_weight} kg) exceeds vehicle capacity '
                    f'({record.vehicle_id.max_load_capacity} kg)!'
                )
    
    @api.constrains('driver_id', 'vehicle_id')
    def _check_driver_license(self):
        for record in self:
            if record.driver_id and record.vehicle_id:
                driver_category = record.driver_id.license_category
                vehicle_type = record.vehicle_id.vehicle_type
                if driver_category != 'all' and driver_category != vehicle_type:
                    raise ValidationError(
                        f'Driver license category ({driver_category}) does not match vehicle type ({vehicle_type})!'
                    )
                if not record.driver_id.license_valid:
                    raise ValidationError('Driver license has expired!')
    
    def action_dispatch(self):
        if not self.validation_passed:
            raise ValidationError('Validation failed: Cargo weight exceeds vehicle capacity!')
        self.state = 'dispatched'
        self.dispatch_date = fields.Datetime.now()
        self.vehicle_id.status = 'on_trip'
        self.driver_id.status = 'on_trip'
        self.start_odometer = self.vehicle_id.odometer
    
    def action_complete(self):
        self.state = 'completed'
        self.completion_date = fields.Datetime.now()
        if self.end_odometer:
            self.vehicle_id.odometer = self.end_odometer
        self.vehicle_id.status = 'available'
        self.driver_id.status = 'on_duty'
    
    def action_cancel(self):
        self.state = 'cancelled'
        if self.vehicle_id.status == 'on_trip':
            self.vehicle_id.status = 'available'
        if self.driver_id.status == 'on_trip':
            self.driver_id.status = 'on_duty'
