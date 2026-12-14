import { z } from "zod";

export const bookmarkValidator = z.object({
  lessonId: z.number().int().positive(),
});
