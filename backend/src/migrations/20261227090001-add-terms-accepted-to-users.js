'use strict';

// Signup must be able to prove the acceptance moment: the two consent
// checkboxes on the final step are required, and this column records when
// they were ticked. Nullable for accounts created before consent tracking.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users ADD COLUMN terms_accepted_at TIMESTAMPTZ NULL;`);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users DROP COLUMN IF EXISTS terms_accepted_at;`);
  },
};
