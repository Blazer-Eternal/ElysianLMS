import { Request, Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { BookmarkServices } from "../../services";
import { parseId } from "../../utils";

const bookmarkServices = new BookmarkServices();

export class BookmarkController {
  // GET /bookmark — the signed-in user's saved lessons, newest first
  static async getBookmarks(req: CustomRequestInterface, res: Response) {
    const bookmarks = await bookmarkServices.getBookmarks(req.user);
    return res.status(200).json({ success: true, data: bookmarks });
  }

  // POST /bookmark { lessonId } — idempotent; double-click returns created: false
  static async addBookmark(req: CustomRequestInterface, res: Response) {
    const { lessonId } = req.body;
    const result = await bookmarkServices.addBookmark(req.user, lessonId);
    return res.status(result.created ? 201 : 200).json({ success: true, data: result });
  }

  // DELETE /bookmark/:lessonId — 404 when it was never bookmarked
  static async removeBookmark(req: CustomRequestInterface, res: Response) {
    const lessonId = parseId(req.params.lessonId);
    if (!lessonId) return res.status(400).json({ success: false, message: "Invalid lesson id" });

    await bookmarkServices.removeBookmark(req.user, lessonId);
    return res.status(200).json({ success: true, message: "Bookmark removed" });
  }
}
