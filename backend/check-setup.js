// Quick setup checker
import { existsSync } from 'fs';
import { readFileSync } from 'fs';

console.log('🔍 Checking FleetFlow setup...\n');

// Check .env file
if (!existsSync('.env')) {
  console.error('❌ .env file not found!');
  console.log('   Create .env file with DATABASE_URL, JWT_SECRET, PORT');
  process.exit(1);
} else {
  console.log('✅ .env file exists');
  
  try {
    const envContent = readFileSync('.env', 'utf-8');
    if (!envContent.includes('DATABASE_URL')) {
      console.error('❌ DATABASE_URL not found in .env');
      process.exit(1);
    }
    console.log('✅ DATABASE_URL configured');
  } catch (e) {
    console.error('❌ Error reading .env:', e.message);
    process.exit(1);
  }
}

// Check node_modules
if (!existsSync('node_modules')) {
  console.error('❌ node_modules not found!');
  console.log('   Run: npm install');
  process.exit(1);
} else {
  console.log('✅ node_modules exists');
}

// Check Prisma client
if (!existsSync('node_modules/@prisma/client')) {
  console.error('❌ Prisma client not generated!');
  console.log('   Run: npx prisma generate');
  process.exit(1);
} else {
  console.log('✅ Prisma client generated');
}

console.log('\n✅ All checks passed!');
console.log('   Run: npm run dev');
