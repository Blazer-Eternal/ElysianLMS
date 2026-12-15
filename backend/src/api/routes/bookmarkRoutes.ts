import { Router } from "express";
import { BookmarkController } from "../controllers/bookmarkControllers";
import { exceptionHandler, Guard, Validator } from "../../middleware";
import { bookmarkValidator } from "../../validators";

const bookmarkRoutes = Router();

// Signed-in users only; rows are scoped by user_id in the repository.
bookmarkRoutes.get(
  "/bookmark",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(BookmarkController.getBookmarks)
);

// Idempotent: bookmarking twice returns 200 with created: false
bookmarkRoutes.post(
  "/bookmark",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(Validator.check(bookmarkValidator)),
  exceptionHandler(BookmarkController.addBookmark)
);

bookmarkRoutes.delete(
  "/bookmark/:lessonId",
  exceptionHandler(Guard.grantAccess),
  exceptionHandler(BookmarkController.removeBookmark)
);

export default bookmarkRoutes;
