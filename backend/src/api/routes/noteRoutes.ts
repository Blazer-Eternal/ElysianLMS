import { Router } from "express";
import { NoteController } from "../controllers/noteControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { createNoteValidator, updateNoteValidator } from "../../validators";

const noteRoutes = Router();

// Read gate (enrolled / preview / staff) is enforced in the service, same
// as lesson viewing. Notes are always scoped to the requesting user.
noteRoutes.get(
  "/lesson/:lessonId/notes",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(NoteController.getNotes)
);

noteRoutes.post(
  "/lesson/:lessonId/notes",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(createNoteValidator)),
  exceptionHandler(NoteController.createNote)
);

// Owner-only; someone else's note is a 404, not a 403
noteRoutes.patch(
  "/note/:id",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(updateNoteValidator)),
  exceptionHandler(NoteController.updateNote)
);

noteRoutes.delete(
  "/note/:id",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(NoteController.deleteNote)
);

export default noteRoutes;
