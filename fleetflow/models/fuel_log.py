# -*- coding: utf-8 -*-

from odoo import models, fields, api


class FleetFuelLog(models.Model):
    _name = 'fleetflow.fuel_log'
    _description = 'Fuel Logging'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(string='Fuel Log Reference', required=True, default=lambda self: self.env['ir.sequence'].next_by_code('fleetflow.fuel_log'))
    vehicle_id = fields.Many2one('fleetflow.vehicle', string='Vehicle', required=True, tracking=True)
    trip_id = fields.Many2one('fleetflow.trip', string='Related Trip')
    liters = fields.Float(string='Liters', required=True, tracking=True)
    cost = fields.Float(string='Cost', required=True, tracking=True)
    date = fields.Date(string='Date', required=True, default=fields.Date.today, tracking=True)
    odometer = fields.Float(string='Odometer Reading', tracking=True)
    fuel_station = fields.Char(string='Fuel Station')
    price_per_liter = fields.Float(string='Price per Liter', compute='_compute_price_per_liter', store=True)
    
    @api.depends('liters', 'cost')
    def _compute_price_per_liter(self):
        for record in self:
            if record.liters > 0:
                record.price_per_liter = record.cost / record.liters
            else:
                record.price_per_liter = 0.0
