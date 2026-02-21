# -*- coding: utf-8 -*-

from odoo import models, fields, api


class FleetExpense(models.Model):
    _name = 'fleetflow.expense'
    _description = 'Expense Logging'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(string='Expense Reference', required=True, default=lambda self: self.env['ir.sequence'].next_by_code('fleetflow.expense'))
    vehicle_id = fields.Many2one('fleetflow.vehicle', string='Vehicle', required=True, tracking=True)
    trip_id = fields.Many2one('fleetflow.trip', string='Related Trip')
    expense_type = fields.Selection([
        ('maintenance', 'Maintenance'),
        ('repair', 'Repair'),
        ('parts', 'Parts'),
        ('tires', 'Tires'),
        ('other', 'Other'),
    ], string='Expense Type', required=True)
    description = fields.Text(string='Description')
    amount = fields.Float(string='Amount', required=True, tracking=True)
    date = fields.Date(string='Date', required=True, default=fields.Date.today, tracking=True)
    vendor = fields.Char(string='Vendor')
