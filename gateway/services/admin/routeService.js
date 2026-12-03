import { prisma } from "../../lib/prisma.js";

export const createRoute = async (data) => {
  return await prisma.route.create({
    data: {
      path: data.path,
      rewriteTo: data.rewriteTo,
    },
    select: {
      id: true,
      path: true,
      rewriteTo: true,
      isActive: true,
      createdAt: true,
    },
  });
};

export const getRoutes = async (page, limit) => {
  const allRoutes = await prisma.route.findMany();

  const skip = (page - 1) * limit;

  const [routes, total] = await prisma.$transaction([
    prisma.route.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.route.count(),
  ]);

  return {
    routes,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getRouteById = async (id) => {
  return await prisma.route.findUnique({
    where: { id },
    select: {
      id: true,
      path: true,
      rewriteTo: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      targets: {
        select: {
          id: true,
          url: true,
          isActive: true,
          createdAt: true,
        },
      },
    },
  });
};

export const updateRoute = async (id, data) => {
  return await prisma.route.update({
    where: { id },
    data,
    select: {
      id: true,
      path: true,
      rewriteTo: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const deleteRoute = async (id) => {
  return await prisma.route.delete({
    where: { id },
    select: {
      id: true,
      path: true,
      rewriteTo: true,
    },
  });
};
