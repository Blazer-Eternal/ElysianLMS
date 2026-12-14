import * as Sequelize from "sequelize";

export interface InputNoteInterface {
  userId: number;
  lessonId: number;
  content: string;
}

export interface NoteInterface extends InputNoteInterface {
  id: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteModelInterface
  extends Sequelize.Model<NoteInterface, InputNoteInterface>,
    NoteInterface {}
