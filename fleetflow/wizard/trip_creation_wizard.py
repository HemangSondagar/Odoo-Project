# -*- coding: utf-8 -*-

from odoo import models, fields, api
from odoo.exceptions import ValidationError


class TripCreationWizard(models.TransientModel):
    _name = 'fleetflow.trip.creation.wizard'
    _description = 'Trip Creation Wizard'

    vehicle_id = fields.Many2one('fleetflow.vehicle', string='Vehicle', required=True, domain=[('status', '=', 'available')])
    driver_id = fields.Many2one('fleetflow.driver', string='Driver', required=True, domain=[('status', '=', 'on_duty'), ('license_valid', '=', True)])
    cargo_weight = fields.Float(string='Cargo Weight (kg)', required=True)
    origin = fields.Char(string='Origin', required=True)
    destination = fields.Char(string='Destination', required=True)
    
    @api.constrains('cargo_weight', 'vehicle_id')
    def _check_cargo_capacity(self):
        for record in self:
            if record.vehicle_id and record.cargo_weight > record.vehicle_id.max_load_capacity:
                raise ValidationError(
                    f'Cargo weight ({record.cargo_weight} kg) exceeds vehicle capacity '
                    f'({record.vehicle_id.max_load_capacity} kg)!'
                )
    
    def action_create_trip(self):
        self.ensure_one()
        Trip = self.env['fleetflow.trip']
        trip = Trip.create({
            'vehicle_id': self.vehicle_id.id,
            'driver_id': self.driver_id.id,
            'cargo_weight': self.cargo_weight,
            'origin': self.origin,
            'destination': self.destination,
        })
        return {
            'type': 'ir.actions.act_window',
            'name': 'Trip Created',
            'res_model': 'fleetflow.trip',
            'res_id': trip.id,
            'view_mode': 'form',
            'target': 'current',
        }
