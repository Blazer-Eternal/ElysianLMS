import { Request, Response } from "express";
import { CustomRequestInterface } from "../../interfaces";
import { NoteServices } from "../../services";
import { parseId } from "../../utils";

const noteServices = new NoteServices();

export class NoteController {
  // GET /lesson/:lessonId/notes — my notes on that lesson, newest first
  static async getNotes(req: CustomRequestInterface, res: Response) {
    const lessonId = parseId(req.params.lessonId);
    if (!lessonId) return res.status(400).json({ success: false, message: "Invalid lesson id" });

    const notes = await noteServices.getNotes(req.user, lessonId);
    return res.status(200).json({ success: true, data: notes });
  }

  // POST /lesson/:lessonId/notes { content } — viewer of the lesson may write
  static async createNote(req: CustomRequestInterface, res: Response) {
    const lessonId = parseId(req.params.lessonId);
    if (!lessonId) return res.status(400).json({ success: false, message: "Invalid lesson id" });

    const note = await noteServices.createNote(req.user, lessonId, req.body.content);
    return res.status(201).json({ success: true, message: "Note created", data: note });
  }

  // PATCH /note/:id { content } — owner only; someone else's note is a 404
  static async updateNote(req: CustomRequestInterface, res: Response) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid note id" });

    const note = await noteServices.updateNote(req.user, id, req.body.content);
    return res.status(200).json({ success: true, message: "Note updated", data: note });
  }

  // DELETE /note/:id — owner only
  static async deleteNote(req: CustomRequestInterface, res: Response) {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json({ success: false, message: "Invalid note id" });

    await noteServices.deleteNote(req.user, id);
    return res.status(200).json({ success: true, message: "Note deleted" });
  }
}
