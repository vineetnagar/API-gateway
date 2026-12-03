import { z } from "zod";

export const createRouteSchema = z.object({
  body: z.object({
    path: z
      .string()
      .trim()
      .min(2)
      .startsWith("/")
      .refine(
        (value) => !value.startsWith("/admin") && !value.startsWith("/portal"),
        "Route cannot use reserved paths",
      ),

    rewriteTo: z.string().trim().min(1).startsWith("/"),
  }),
});

export const listRoutesSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  }),
});

export const getRouteByIdSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
});

export const updateRouteSchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),
  body: z
    .object({
      path: z
        .string()
        .trim()
        .min(2)
        .startsWith("/")
        .refine(
          (value) =>
            !value.startsWith("/admin") && !value.startsWith("/portal"),
          "Route cannot use reserved paths",
        )
        .optional(),

      rewriteTo: z.string().trim().min(1).startsWith("/").optional(),

      isActive: z.boolean().optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field is required",
    ),
});
