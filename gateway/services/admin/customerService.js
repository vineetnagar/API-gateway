import { prisma } from "../../lib/prisma.js";

export const createCustomer = async (data) => {
  return await prisma.customer.create({
    data: {
      name: data.name,
      email: data.email,
    },
  });
};

export const getCustomers = async (page, limit) => {
  const skip = (page - 1) * limit;

  const [customers, total] = await prisma.$transaction([
    prisma.customer.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
      },
    }),
    prisma.customer.count(),
  ]);

  return {
    customers,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getCustomerById = async (id) => {
  return await prisma.customer.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      apiKeys: {
        select: {
          id: true,
          keyPrefix: true,
          allowedPaths: true,
          isActive: true,
          rateLimitPerMinute: true,
          lastUsedAt: true,
          expiresAt: true,
        },
      },
    },
  });
};

export const updateCustomer = async (id, data) => {
  return await prisma.customer.update({
    where: { id },
    data,
  });
};

export const deleteCustomer = async () => {
  return await prisma.customer.delete({
    where: { id },
  });
};
