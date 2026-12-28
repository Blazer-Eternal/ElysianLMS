import { z } from "zod";

// POST /instructor-application — a signed-in student applies to teach.
// Deliberately open to any authenticated account: teachers, TAs and admins
// are rejected by the service (they already teach), not by the schema.
export const submitApplicationValidator = z.object({
  headline: z
    .string()
    .trim()
    .min(3, "Add a short headline (at least 3 characters)")
    .max(120),
  expertise: z
    .string()
    .trim()
    .min(3, "List your areas of expertise")
    .max(255, "Keep expertise under 255 characters"),
  qualifications: z
    .string()
    .trim()
    .min(20, "Describe your qualifications in at least 20 characters")
    .max(4000, "Keep qualifications under 4000 characters"),
  note: z.string().trim().max(1000).nullable().optional(),
});

// PATCH /instructor-application/:id/(approve|reject) — the admin's decision.
export const reviewApplicationValidator = z.object({
  reviewNote: z.string().trim().max(1000).nullable().optional(),
});

// GET /instructor-application?status=&page= — the admin queue filters.
export const listApplicationsValidator = z.object({
  status: z.enum(["pending", "approved", "rejected"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
