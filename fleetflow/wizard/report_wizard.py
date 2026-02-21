# -*- coding: utf-8 -*-

from odoo import models, fields, api
from datetime import datetime, timedelta


class ReportWizard(models.TransientModel):
    _name = 'fleetflow.report.wizard'
    _description = 'Report Generation Wizard'

    report_type = fields.Selection([
        ('financial', 'Financial Report'),
        ('payroll', 'Monthly Payroll'),
        ('health_audit', 'Health Audit'),
        ('fuel_efficiency', 'Fuel Efficiency Report'),
    ], string='Report Type', required=True)
    date_from = fields.Date(string='From Date', required=True, default=lambda self: fields.Date.today().replace(day=1))
    date_to = fields.Date(string='To Date', required=True, default=fields.Date.today)
    vehicle_ids = fields.Many2many('fleetflow.vehicle', string='Vehicles')
    export_format = fields.Selection([
        ('pdf', 'PDF'),
        ('csv', 'CSV'),
        ('xlsx', 'Excel'),
    ], string='Export Format', default='pdf', required=True)
    
    def action_generate_report(self):
        self.ensure_one()
        # Report generation logic would go here
        return {
            'type': 'ir.actions.report',
            'report_name': f'fleetflow.{self.report_type}_report',
            'report_type': self.export_format,
        }
