import { defineConfig } from '@prisma/cli';

export default defineConfig({
  datasource: {
    db: {
      adapter: 'postgresql',
      url: process.env.DATABASE_URL,
    },
  },
});