import { z } from "zod";
import { RoleEnum } from "../enums/roleEnum";

export const assignRoleValidator = z.object({
  role: z.enum(RoleEnum),
});

// PATCH /user/me — all fields optional, but at least one must be present.
export const updateProfileValidator = z
  .object({
    name: z.string().trim().min(2).max(80),
    headline: z.string().trim().max(120).nullable().optional(),
    bio: z.string().trim().max(2000).nullable().optional(),
    avatarUrl: z.url().nullable().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });