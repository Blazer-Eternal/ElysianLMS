'use strict';

// Per-user, per-lesson personal notes. Cascade on both FKs: deleting the
// account or the lesson takes its notes with it.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`
      CREATE TABLE lesson_notes (
        id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        lesson_id  INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
        content    TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    await q(`CREATE INDEX lesson_notes_user_lesson_idx ON lesson_notes (user_id, lesson_id);`);

    await q(`
      CREATE TRIGGER trg_lesson_notes_updated_at
      BEFORE UPDATE ON lesson_notes
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    `);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`DROP TABLE IF EXISTS lesson_notes;`);
  },
};
