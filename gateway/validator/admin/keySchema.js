import { z } from "zod";

export const updateApiKeySchema = z.object({
  params: z.object({
    id: z.coerce.number().int().positive(),
  }),

  body: z
    .object({
      allowedPaths: z
        .array(z.string().trim().min(2).startsWith("/"))
        .min(1)
        .optional(),

      rateLimitPerMinute: z.number().int().min(1).max(10000).optional(),

      expiresAt: z.iso.datetime().nullable().optional(),
    })
    .refine(
      (data) => Object.keys(data).length > 0,
      "At least one field is required",
    ),
});
