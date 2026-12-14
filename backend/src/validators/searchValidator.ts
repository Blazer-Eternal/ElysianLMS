import { z } from "zod";

// GET /search — `q` is optional: an absent/empty query intentionally yields
// three empty arrays (no 400), while anything provided is trimmed and capped.
export const searchQueryValidator = z.object({
  q: z.string().trim().max(80).default(""),
});
