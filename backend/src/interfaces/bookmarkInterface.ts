import * as Sequelize from "sequelize";

export interface InputBookmarkInterface {
  userId: number;
  lessonId: number;
}

export interface BookmarkInterface extends InputBookmarkInterface {
  id: number;
  createdAt: Date;
}

export interface BookmarkModelInterface
  extends Sequelize.Model<BookmarkInterface, InputBookmarkInterface>,
    BookmarkInterface {}
