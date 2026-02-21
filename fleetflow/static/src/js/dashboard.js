/** @odoo-module **/

import { registry } from "@web/core/registry";
import { Component } from "@odoo/owl";

export class FleetFlowDashboard extends Component {
    setup() {
        this.loadKPIs();
    }
    
    async loadKPIs() {
        const kpis = await this.env.services.rpc("/fleetflow/dashboard/kpis", {});
        // Update dashboard with KPIs
        console.log("Dashboard KPIs:", kpis);
    }
}

FleetFlowDashboard.template = "fleetflow.Dashboard";

registry.category("actions").add("fleetflow.dashboard", FleetFlowDashboard);
