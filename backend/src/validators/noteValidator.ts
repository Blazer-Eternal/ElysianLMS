import { z } from "zod";

const noteContentRule = z.string().trim().min(1).max(5000);

export const createNoteValidator = z.object({
  content: noteContentRule,
});

export const updateNoteValidator = z.object({
  content: noteContentRule,
});
