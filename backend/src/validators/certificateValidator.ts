import { z } from "zod";

export const createCertificateValidator = z.object({
  courseId: z.number().int().positive(),
});
