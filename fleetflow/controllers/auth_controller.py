# -*- coding: utf-8 -*-

from odoo import http
from odoo.http import request


class AuthController(http.Controller):

    @http.route('/fleetflow/login', type='http', auth='public', website=True)
    def login_page(self, redirect=None, **kw):
        """Custom login page for FleetFlow"""
        return request.render('fleetflow.login_template', {
            'redirect': redirect,
        })
