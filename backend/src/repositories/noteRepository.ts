import { InputNoteInterface, NoteInterface } from "../interfaces";
import Models from "../models";

export class NoteRepository {
  public async findAllByUserAndLesson(userId: number, lessonId: number): Promise<NoteInterface[]> {
    return Models.LessonNotes.findAll({
      where: { userId, lessonId },
      order: [["createdAt", "DESC"]],
    });
  }

  public async findById(id: number): Promise<NoteInterface | null> {
    return Models.LessonNotes.findByPk(id);
  }

  public async create(data: InputNoteInterface): Promise<NoteInterface> {
    return Models.LessonNotes.create(data);
  }

  public async update(id: number, data: Partial<InputNoteInterface>): Promise<void> {
    await Models.LessonNotes.update(data, { where: { id } });
  }

  public async delete(id: number): Promise<boolean> {
    return (await Models.LessonNotes.destroy({ where: { id } })) > 0;
  }
}
