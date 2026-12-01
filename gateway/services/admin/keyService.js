import { prisma } from "../../lib/prisma.js";

export const getApiKeys = async (page, limit) => {
  const skip = (page - 1) * limit;

  const [keys, total] = await prisma.$transaction([
    prisma.apiKey.findMany({
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        customerId: true,
        keyPrefix: true,
        allowedPaths: true,
        isActive: true,
        rateLimitPerMinute: true,
        createdAt: true,
        expiresAt: true,
        lastUsedAt: true,
      },
    }),

    prisma.apiKey.count(),
  ]);

  return {
    keys,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getApiKeyById = async (id) => {
  return await prisma.apiKey.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      customerId: true,
      keyPrefix: true,
      allowedPaths: true,
      isActive: true,
      rateLimitPerMinute: true,
      createdAt: true,
      expiresAt: true,
      lastUsedAt: true,
    },
  });
};

export const updateApiKey = async (id, data) => {
  return await prisma.apiKey.update({
    where: {
      id,
    },
    data,
    select: {
      id: true,
      customerId: true,
      keyPrefix: true,
      allowedPaths: true,
      isActive: true,
      rateLimitPerMinute: true,
      createdAt: true,
      expiresAt: true,
      lastUsedAt: true,
    },
  });
};

export const revokeApiKey = async (id) => {
  return await prisma.apiKey.update({
    where: {
      id,
    },
    data: {
      isActive: false,
    },
    select: {
      id: true,
      customerId: true,
      keyPrefix: true,
      isActive: true,
      updatedAt: true,
    },
  });
};
