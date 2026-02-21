# -*- coding: utf-8 -*-

from odoo import models, fields, api
from odoo.exceptions import UserError
from datetime import datetime, timedelta


class FleetDriver(models.Model):
    _name = 'fleetflow.driver'
    _description = 'Driver Performance & Safety Profiles'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(string='Driver Name', required=True, tracking=True)
    employee_id = fields.Char(string='Employee ID', required=True, unique=True, tracking=True)
    email = fields.Char(string='Email')
    phone = fields.Char(string='Phone')
    license_number = fields.Char(string='License Number', required=True, tracking=True)
    license_category = fields.Selection([
        ('truck', 'Truck'),
        ('van', 'Van'),
        ('bike', 'Bike'),
        ('all', 'All Categories'),
    ], string='License Category', required=True, tracking=True)
    license_expiry_date = fields.Date(string='License Expiry Date', required=True, tracking=True)
    status = fields.Selection([
        ('on_duty', 'On Duty'),
        ('off_duty', 'Off Duty'),
        ('on_trip', 'On Trip'),
        ('suspended', 'Suspended'),
    ], string='Status', default='off_duty', required=True, tracking=True)
    safety_score = fields.Float(string='Safety Score', default=100.0, tracking=True)
    
    # Related fields
    trip_ids = fields.One2many('fleetflow.trip', 'driver_id', string='Trips')
    
    # Computed fields
    license_valid = fields.Boolean(string='License Valid', compute='_compute_license_valid', store=True)
    trip_completion_rate = fields.Float(string='Trip Completion Rate (%)', compute='_compute_completion_rate')
    total_trips = fields.Integer(string='Total Trips', compute='_compute_trip_stats')
    completed_trips = fields.Integer(string='Completed Trips', compute='_compute_trip_stats')
    
    @api.depends('license_expiry_date')
    def _compute_license_valid(self):
        for record in self:
            record.license_valid = record.license_expiry_date > fields.Date.today()
    
    def _compute_completion_rate(self):
        for record in self:
            total = len(record.trip_ids)
            completed = len(record.trip_ids.filtered(lambda t: t.state == 'completed'))
            record.trip_completion_rate = (completed / total * 100) if total > 0 else 0.0
    
    def _compute_trip_stats(self):
        for record in self:
            record.total_trips = len(record.trip_ids)
            record.completed_trips = len(record.trip_ids.filtered(lambda t: t.state == 'completed'))
    
    def action_set_on_duty(self):
        if not self.license_valid:
            raise UserError('Cannot set driver on duty: License has expired!')
        self.status = 'on_duty'
    
    def action_set_off_duty(self):
        self.status = 'off_duty'
    
    def action_suspend(self):
        self.status = 'suspended'
    
    @api.constrains('license_expiry_date')
    def _check_license_expiry(self):
        for record in self:
            if record.license_expiry_date < fields.Date.today():
                # License expired - can still exist but cannot be assigned
                pass
