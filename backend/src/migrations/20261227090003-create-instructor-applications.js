'use strict';

// Instructor applications: a student applies with their qualifications and
// expertise, an admin approves or rejects, and approval promotes the
// applicant's account to teacher. One open (pending) application per user,
// enforced by a partial unique index. Rejections are kept for the record
// and allow a fresh application afterwards.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`
      CREATE TYPE application_status AS ENUM ('pending', 'approved', 'rejected');
    `);

    await q(`
      CREATE TABLE instructor_applications (
        id             INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        headline       VARCHAR(120) NOT NULL CHECK (length(headline) >= 3),
        expertise      VARCHAR(255) NOT NULL,
        qualifications TEXT NOT NULL,
        note           TEXT NULL,
        status         application_status NOT NULL DEFAULT 'pending',
        review_note    TEXT NULL,
        reviewed_at    TIMESTAMPTZ NULL,
        reviewed_by    INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
        created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
        updated_at     TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    await q(`CREATE INDEX instructor_applications_status_idx ON instructor_applications (status);`);
    await q(`
      CREATE UNIQUE INDEX instructor_applications_open_user_key
        ON instructor_applications (user_id) WHERE status = 'pending';
    `);

    await q(`
      CREATE TRIGGER trg_instructor_applications_updated_at
      BEFORE UPDATE ON instructor_applications
      FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    `);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    // dropping the table also drops its indexes and trigger
    await q(`DROP TABLE IF EXISTS instructor_applications;`);
    await q(`DROP TYPE IF EXISTS application_status;`);
  },
};
