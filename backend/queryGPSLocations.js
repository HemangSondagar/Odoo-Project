import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const locations = await prisma.gpsLocation.findMany({
      where: { vehicleId: 'cmlvtcamk0004wp0gc5pkufn8' },
      orderBy: { timestamp: 'desc' },
    });
    console.log('GPS locations for vehicle "cmlvtcamk0004wp0gc5pkufn8":', JSON.stringify(locations, null, 2));
  } catch (error) {
    console.error('Error querying GPS locations:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();