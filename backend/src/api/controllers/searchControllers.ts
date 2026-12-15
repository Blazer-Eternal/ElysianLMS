import { Request, Response } from "express";
import { SearchServices } from "../../services";
import { searchQueryValidator } from "../../validators";

const searchServices = new SearchServices();

export class SearchController {
  // GET /search?q=&limit= — courses, instructors and subjects in one call.
  // An absent q is a valid "nothing typed yet" state, not an error.
  static async search(req: Request, res: Response) {
    const { q } = searchQueryValidator.parse({ q: req.query.q });
    const limitRaw = Number(req.query.limit);
    const limit = Number.isFinite(limitRaw) && limitRaw > 0 ? Math.min(limitRaw, 20) : 8;

    const results = await searchServices.search(q, limit);
    return res.status(200).json({ success: true, data: results });
  }
}
