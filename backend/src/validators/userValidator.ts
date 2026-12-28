import { z } from "zod";
import { RoleEnum } from "../enums/roleEnum";

export const assignRoleValidator = z.object({
  role: z.enum(RoleEnum),
});

// PATCH /user/me — all fields optional, but at least one must be present.
// avatarUrl accepts an http(s) URL or a small image data URL: the profile
// picture is resized in the browser before upload, so no file endpoint is
// needed and the column never holds arbitrary blobs (600 KB cap).
export const updateProfileValidator = z
  .object({
    name: z.string().trim().min(2).max(80),
    headline: z.string().trim().max(120).nullable().optional(),
    bio: z.string().trim().max(2000).nullable().optional(),
    avatarUrl: z
      .string()
      .max(600_000)
      .refine(
        (value) => value.startsWith("data:image/") || /^https?:\/\//.test(value),
        { message: "Provide an image URL or an uploaded picture" }
      )
      .nullable()
      .optional(),
    phone: z
      .string()
      .trim()
      .max(30)
      .regex(/^[+0-9][0-9\s().-]{4,29}$/, "Enter a valid phone number")
      .nullable()
      .optional(),
    country: z.string().trim().min(1).max(80).nullable().optional(),
    preferredLanguage: z.string().trim().min(1).max(40).nullable().optional(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });