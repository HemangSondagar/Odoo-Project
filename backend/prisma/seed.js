import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create Users with different roles
  const passwordHash = await bcrypt.hash('admin123', 10);
  
  const admin = await prisma.user.upsert({
    where: { email: 'admin@fleetflow.com' },
    update: {},
    create: {
      email: 'admin@fleetflow.com',
      password: passwordHash,
      name: 'Admin User',
      role: 'fleet_manager',
    },
  });

  const dispatcher = await prisma.user.upsert({
    where: { email: 'dispatcher@fleetflow.com' },
    update: {},
    create: {
      email: 'dispatcher@fleetflow.com',
      password: passwordHash,
      name: 'John Dispatcher',
      role: 'dispatcher',
    },
  });

  const safetyOfficer = await prisma.user.upsert({
    where: { email: 'safety@fleetflow.com' },
    update: {},
    create: {
      email: 'safety@fleetflow.com',
      password: passwordHash,
      name: 'Sarah Safety',
      role: 'safety_officer',
    },
  });

  const financialAnalyst = await prisma.user.upsert({
    where: { email: 'finance@fleetflow.com' },
    update: {},
    create: {
      email: 'finance@fleetflow.com',
      password: passwordHash,
      name: 'Mike Finance',
      role: 'financial_analyst',
    },
  });

  console.log('✅ Created users:', { admin: admin.email, dispatcher: dispatcher.email, safety: safetyOfficer.email, finance: financialAnalyst.email });

  // Create Vehicles
  const vehicles = [
    { name: 'Van-05', licensePlate: 'VAN-001', vehicleType: 'van', maxLoadCapacity: 500, odometer: 12000, status: 'available', region: 'North', acquisitionCost: 25000, acquisitionDate: new Date('2023-01-15') },
    { name: 'Truck-01', licensePlate: 'TRK-001', vehicleType: 'truck', maxLoadCapacity: 2000, odometer: 45000, status: 'available', region: 'North', acquisitionCost: 75000, acquisitionDate: new Date('2022-06-10') },
    { name: 'Van-12', licensePlate: 'VAN-002', vehicleType: 'van', maxLoadCapacity: 600, odometer: 8500, status: 'available', region: 'South', acquisitionCost: 28000, acquisitionDate: new Date('2023-03-20') },
    { name: 'Bike-03', licensePlate: 'BIK-001', vehicleType: 'bike', maxLoadCapacity: 50, odometer: 3200, status: 'available', region: 'Central', acquisitionCost: 5000, acquisitionDate: new Date('2023-08-05') },
    { name: 'Truck-02', licensePlate: 'TRK-002', vehicleType: 'truck', maxLoadCapacity: 2500, odometer: 28000, status: 'in_shop', region: 'South', acquisitionCost: 85000, acquisitionDate: new Date('2022-11-12') },
    { name: 'Van-08', licensePlate: 'VAN-003', vehicleType: 'van', maxLoadCapacity: 550, odometer: 15000, status: 'on_trip', region: 'North', acquisitionCost: 26000, acquisitionDate: new Date('2023-02-08') },
  ];

  const createdVehicles = [];
  for (const v of vehicles) {
    const vehicle = await prisma.vehicle.upsert({
      where: { licensePlate: v.licensePlate },
      update: {},
      create: v,
    });
    createdVehicles.push(vehicle);
  }
  console.log(`✅ Created ${createdVehicles.length} vehicles`);

  // Create Drivers
  const drivers = [
    {
      name: 'Alex Johnson',
      employeeId: 'EMP001',
      email: 'alex.johnson@fleetflow.com',
      phone: '+1-555-0101',
      licenseNumber: 'LIC-VAN-001',
      licenseCategory: 'van',
      licenseExpiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      status: 'on_duty',
      safetyScore: 95,
    },
    {
      name: 'Maria Garcia',
      employeeId: 'EMP002',
      email: 'maria.garcia@fleetflow.com',
      phone: '+1-555-0102',
      licenseNumber: 'LIC-TRK-001',
      licenseCategory: 'truck',
      licenseExpiryDate: new Date(Date.now() + 200 * 24 * 60 * 60 * 1000),
      status: 'on_duty',
      safetyScore: 98,
    },
    {
      name: 'David Chen',
      employeeId: 'EMP003',
      email: 'david.chen@fleetflow.com',
      phone: '+1-555-0103',
      licenseNumber: 'LIC-ALL-001',
      licenseCategory: 'all',
      licenseExpiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      status: 'on_trip',
      safetyScore: 92,
    },
    {
      name: 'Emma Wilson',
      employeeId: 'EMP004',
      email: 'emma.wilson@fleetflow.com',
      phone: '+1-555-0104',
      licenseNumber: 'LIC-BIK-001',
      licenseCategory: 'bike',
      licenseExpiryDate: new Date(Date.now() + 300 * 24 * 60 * 60 * 1000),
      status: 'on_duty',
      safetyScore: 100,
    },
    {
      name: 'James Brown',
      employeeId: 'EMP005',
      email: 'james.brown@fleetflow.com',
      phone: '+1-555-0105',
      licenseNumber: 'LIC-VAN-002',
      licenseCategory: 'van',
      licenseExpiryDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Expired!
      status: 'suspended',
      safetyScore: 75,
    },
  ];

  const createdDrivers = [];
  for (const d of drivers) {
    const driver = await prisma.driver.upsert({
      where: { employeeId: d.employeeId },
      update: {},
      create: d,
    });
    createdDrivers.push(driver);
  }
  console.log(`✅ Created ${createdDrivers.length} drivers`);

  // Create Trips
  const trips = [
    {
      vehicleId: createdVehicles[0].id,
      driverId: createdDrivers[0].id,
      cargoWeight: 450,
      origin: 'Warehouse A',
      destination: 'Site B',
      state: 'draft',
    },
    {
      vehicleId: createdVehicles[5].id,
      driverId: createdDrivers[2].id,
      cargoWeight: 480,
      origin: 'Distribution Center',
      destination: 'Retail Store #5',
      state: 'dispatched',
      dispatchDate: new Date(Date.now() - 2 * 60 * 60 * 1000),
      startOdometer: 15000,
    },
    {
      vehicleId: createdVehicles[1].id,
      driverId: createdDrivers[1].id,
      cargoWeight: 1800,
      origin: 'Port Terminal',
      destination: 'Warehouse C',
      state: 'completed',
      dispatchDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      completionDate: new Date(Date.now() - 22 * 60 * 60 * 1000),
      startOdometer: 45000,
      endOdometer: 45120,
      revenue: 2500,
    },
    {
      vehicleId: createdVehicles[2].id,
      driverId: createdDrivers[0].id,
      cargoWeight: 520,
      origin: 'Site A',
      destination: 'Site C',
      state: 'completed',
      dispatchDate: new Date(Date.now() - 48 * 60 * 60 * 1000),
      completionDate: new Date(Date.now() - 46 * 60 * 60 * 1000),
      startOdometer: 8500,
      endOdometer: 8630,
      revenue: 1200,
    },
  ];

  const createdTrips = [];
  for (const t of trips) {
    const trip = await prisma.trip.create({ data: t });
    createdTrips.push(trip);
  }
  console.log(`✅ Created ${createdTrips.length} trips`);

  // Create Maintenance Logs
  const maintenanceLogs = [
    {
      vehicleId: createdVehicles[4].id,
      serviceType: 'preventive',
      description: 'Regular oil change and filter replacement',
      serviceDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      cost: 150,
      serviceProvider: 'AutoCare Pro',
      nextServiceDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      odometerAtService: 28000,
    },
    {
      vehicleId: createdVehicles[1].id,
      serviceType: 'reactive',
      description: 'Brake pad replacement',
      serviceDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      cost: 450,
      serviceProvider: 'Fleet Services Inc',
      odometerAtService: 44800,
    },
    {
      vehicleId: createdVehicles[0].id,
      serviceType: 'inspection',
      description: 'Annual safety inspection',
      serviceDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      cost: 80,
      serviceProvider: 'DMV Inspection Center',
      odometerAtService: 11800,
    },
  ];

  for (const m of maintenanceLogs) {
    await prisma.maintenance.create({ data: m });
  }
  console.log(`✅ Created ${maintenanceLogs.length} maintenance logs`);

  // Create Expenses
  const expenses = [
    {
      vehicleId: createdVehicles[1].id,
      tripId: createdTrips[2].id,
      expenseType: 'parts',
      description: 'Replacement tires',
      amount: 800,
      date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
      vendor: 'Tire World',
    },
    {
      vehicleId: createdVehicles[0].id,
      expenseType: 'repair',
      description: 'Windshield replacement',
      amount: 350,
      date: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000),
      vendor: 'Glass Masters',
    },
    {
      vehicleId: createdVehicles[2].id,
      expenseType: 'maintenance',
      description: 'Battery replacement',
      amount: 200,
      date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      vendor: 'Auto Parts Plus',
    },
  ];

  for (const e of expenses) {
    await prisma.expense.create({ data: e });
  }
  console.log(`✅ Created ${expenses.length} expenses`);

  // Create Fuel Logs
  const fuelLogs = [
    {
      vehicleId: createdVehicles[1].id,
      tripId: createdTrips[2].id,
      liters: 85,
      cost: 120,
      date: new Date(Date.now() - 23 * 24 * 60 * 60 * 1000),
      odometer: 45050,
      fuelStation: 'Shell Station #42',
    },
    {
      vehicleId: createdVehicles[2].id,
      tripId: createdTrips[3].id,
      liters: 45,
      cost: 65,
      date: new Date(Date.now() - 47 * 24 * 60 * 60 * 1000),
      odometer: 8600,
      fuelStation: 'BP Express',
    },
    {
      vehicleId: createdVehicles[0].id,
      liters: 30,
      cost: 42,
      date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      odometer: 12100,
      fuelStation: 'Chevron Downtown',
    },
    {
      vehicleId: createdVehicles[5].id,
      liters: 35,
      cost: 50,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      odometer: 15020,
      fuelStation: 'Mobil Highway',
    },
  ];

  for (const f of fuelLogs) {
    await prisma.fuelLog.create({ data: f });
  }
  console.log(`✅ Created ${fuelLogs.length} fuel logs`);

  // Create Driver Performance records
  const driverPerformances = [
    {
      driverId: createdDrivers[0].id,
      safetyScore: 95,
      efficiencyScore: 92,
      totalTrips: 48,
      tripsCompleted: 46,
      accidentsCount: 0,
      avgFuelEconomy: 8.5,
      overtimesCount: 2,
    },
    {
      driverId: createdDrivers[1].id,
      safetyScore: 88,
      efficiencyScore: 85,
      totalTrips: 35,
      tripsCompleted: 34,
      accidentsCount: 1,
      avgFuelEconomy: 7.2,
      overtimesCount: 5,
    },
    {
      driverId: createdDrivers[2].id,
      safetyScore: 92,
      efficiencyScore: 95,
      totalTrips: 52,
      tripsCompleted: 51,
      accidentsCount: 0,
      avgFuelEconomy: 9.1,
      overtimesCount: 1,
    },
    {
      driverId: createdDrivers[3].id,
      safetyScore: 78,
      efficiencyScore: 72,
      totalTrips: 25,
      tripsCompleted: 23,
      accidentsCount: 2,
      avgFuelEconomy: 6.5,
      overtimesCount: 8,
    },
  ];

  for (const dp of driverPerformances) {
    await prisma.driverPerformance.upsert({
      where: { driverId: dp.driverId },
      update: dp,
      create: dp,
    });
  }
  console.log(`✅ Created ${driverPerformances.length} driver performance records`);

  // Create Maintenance Alerts
  const maintenanceAlerts = [
    {
      vehicleId: createdVehicles[1].id,
      alertType: 'engine_oil',
      severity: 'high',
      description: 'Oil change due in 500 km',
      resolved: false,
    },
    {
      vehicleId: createdVehicles[4].id,
      alertType: 'tire_check',
      severity: 'critical',
      description: 'Tires showing significant wear',
      resolved: false,
    },
    {
      vehicleId: createdVehicles[0].id,
      alertType: 'battery',
      severity: 'medium',
      description: 'Battery voltage below normal',
      resolved: false,
    },
  ];

  for (const alert of maintenanceAlerts) {
    await prisma.maintenanceAlert.create({ data: alert });
  }
  console.log(`✅ Created ${maintenanceAlerts.length} maintenance alerts`);

  // Create GPS Locations for tracking
  const locations = [
    { vehicleId: createdVehicles[5].id, latitude: 40.7128, longitude: -74.0060, speed: 45, heading: 180 },
    { vehicleId: createdVehicles[5].id, latitude: 40.7180, longitude: -74.0050, speed: 50, heading: 185 },
    { vehicleId: createdVehicles[0].id, latitude: 34.0522, longitude: -118.2437, speed: 55, heading: 90 },
    { vehicleId: createdVehicles[2].id, latitude: 41.8781, longitude: -87.6298, speed: 60, heading: 0 },
  ];

  for (const loc of locations) {
    try {
      await prisma.gpsLocation.create({ data: loc });
    } catch (e) {
      // GPS location might fail, skip
    }
  }
  console.log(`✅ Created ${locations.length} GPS locations`);

  // Create Notifications
  const notifications = [
    {
      userId: admin.id,
      type: 'alert',
      title: 'Maintenance Alert',
      message: 'Truck-02 requires urgent tire replacement',
      actionUrl: '/maintenance',
    },
    {
      userId: dispatcher.id,
      type: 'info',
      title: 'Trip Completed',
      message: 'Van-08 has completed delivery to Central Region',
      read: true,
    },
    {
      userId: safetyOfficer.id,
      type: 'warning',
      title: 'Safety Concern',
      message: 'Driver EMP004 has 2 incidents in the last month',
      actionUrl: '/driver-performance',
    },
  ];

  for (const notif of notifications) {
    await prisma.notification.create({ data: notif });
  }
  console.log(`✅ Created ${notifications.length} notifications`);

  // Create Expense Budgets
  const currentMonth = new Date().toISOString().slice(0, 7);
  const budgets = [
    { vehicleId: createdVehicles[0].id, month: currentMonth, budget: 2000, category: 'maintenance' },
    { vehicleId: createdVehicles[0].id, month: currentMonth, budget: 800, category: 'fuel' },
    { vehicleId: createdVehicles[1].id, month: currentMonth, budget: 3000, category: 'maintenance' },
    { vehicleId: createdVehicles[1].id, month: currentMonth, budget: 1200, category: 'fuel' },
    { vehicleId: createdVehicles[2].id, month: currentMonth, budget: 1800, category: 'maintenance' },
    { vehicleId: createdVehicles[2].id, month: currentMonth, budget: 600, category: 'fuel' },
  ];

  for (const budget of budgets) {
    try {
      await prisma.expenseBudget.create({ data: budget });
    } catch (e) {
      // Budget might already exist, skip
    }
  }
  console.log(`✅ Created ${budgets.length} expense budgets`);

  console.log('\n🎉 Seeding completed successfully!');
  console.log('\n📋 Login Credentials (all use password: admin123):');
  console.log('  - Admin: admin@fleetflow.com (fleet_manager)');
  console.log('  - Dispatcher: dispatcher@fleetflow.com (dispatcher)');
  console.log('  - Safety Officer: safety@fleetflow.com (safety_officer)');
  console.log('  - Financial Analyst: finance@fleetflow.com (financial_analyst)');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    prisma.$disconnect();
    process.exit(1);
  });
