# -*- coding: utf-8 -*-

from odoo import models, fields, api


class FleetMaintenance(models.Model):
    _name = 'fleetflow.maintenance'
    _description = 'Maintenance & Service Logs'
    _inherit = ['mail.thread', 'mail.activity.mixin']

    name = fields.Char(string='Service Reference', required=True, default=lambda self: self.env['ir.sequence'].next_by_code('fleetflow.maintenance'))
    vehicle_id = fields.Many2one('fleetflow.vehicle', string='Vehicle', required=True, tracking=True)
    service_type = fields.Selection([
        ('preventive', 'Preventive Maintenance'),
        ('reactive', 'Reactive Repair'),
        ('inspection', 'Inspection'),
        ('other', 'Other'),
    ], string='Service Type', required=True, default='preventive')
    description = fields.Text(string='Description', required=True)
    service_date = fields.Date(string='Service Date', required=True, default=fields.Date.today, tracking=True)
    cost = fields.Float(string='Service Cost', required=True, tracking=True)
    service_provider = fields.Char(string='Service Provider')
    next_service_date = fields.Date(string='Next Service Date')
    odometer_at_service = fields.Float(string='Odometer at Service', tracking=True)
    
    @api.model
    def create(self, vals):
        record = super(FleetMaintenance, self).create(vals)
        # Automatically set vehicle status to "In Shop"
        if record.vehicle_id:
            record.vehicle_id.status = 'in_shop'
        return record
    
    def action_complete_service(self):
        # Set vehicle back to available after service
        for record in self:
            if record.vehicle_id.status == 'in_shop':
                record.vehicle_id.status = 'available'
