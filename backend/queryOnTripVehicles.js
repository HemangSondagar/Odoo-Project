import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { status: 'on_trip' },
    });
    console.log('Vehicles with status "on_trip":', JSON.stringify(vehicles, null, 2));
  } catch (error) {
    console.error('Error querying vehicles:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();