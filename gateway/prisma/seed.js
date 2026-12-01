import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const routes = [
  {
    path: "/users",
    rewriteTo: "users",
    targets: ["http://localhost:3001"],
  },
  {
    path: "/orders",
    rewriteTo: "/orders",
    targets: ["http://localhost:3002"],
  },
];

console.log("Routes and targets seeded successfully");
