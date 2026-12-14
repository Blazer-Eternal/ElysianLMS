'use strict';

// Completion certificates. `code` is the public, unguessable verification
// string (ELY-XXXX-XXXX-XXXX); unique (user_id, course_id) makes issuance
// idempotent — at most one certificate per student per course.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`
      CREATE TABLE certificates (
        id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        course_id  INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
        code       VARCHAR(64) NOT NULL UNIQUE,
        issued_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT certificates_user_course_unique UNIQUE (user_id, course_id)
      );
    `);

    await q(`CREATE INDEX certificates_user_id_idx ON certificates (user_id);`);
    await q(`CREATE INDEX certificates_course_id_idx ON certificates (course_id);`);
  },

  async down(queryInterface) {
    await queryInterface.sequelize.query(`DROP TABLE IF EXISTS certificates;`);
  },
};
