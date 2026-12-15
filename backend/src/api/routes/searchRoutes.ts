import { Router } from "express";
import { SearchController } from "../controllers/searchControllers";
import { exceptionHandler } from "../../middleware";

const searchRoutes = Router();

// Anonymous: global search across courses, instructors and categories.
// An absent/empty q returns three empty arrays rather than a 400, so the
// search UI can render its "start typing" state.
searchRoutes.get("/search", exceptionHandler(SearchController.search));

export default searchRoutes;
