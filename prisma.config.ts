// This file is present for reference only. Prisma 5 does not support `prisma.config.ts`.
// Your Prisma schema and datasource URL are configured in prisma/schema.prisma.
//import "dotenv/config";

export default {
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
};
