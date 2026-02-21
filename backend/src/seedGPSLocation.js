import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
    await prisma.gPSLocation.createMany({
        data: [
            {
                vehicleId: 'vehicle_1',
                tripId: 'trip_1',
                latitude: 37.7749,
                longitude: -122.4194,
                speed: 60.5,
            },
            {
                vehicleId: 'vehicle_2',
                tripId: 'trip_2',
                latitude: 34.0522,
                longitude: -118.2437,
                speed: 50.0,
            },
        ],
    });

    console.log('GPSLocation data seeded successfully!');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });