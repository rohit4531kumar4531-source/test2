const { PrismaClient } = require("@prisma/client");

// Reuse a single PrismaClient instance across the app to avoid
// exhausting the database connection pool (important on serverless
// platforms and during nodemon restarts in development).
const prisma = new PrismaClient();

module.exports = prisma;
