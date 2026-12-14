'use strict';

// Public profile fields for instructors (and any user): a one-line headline
// and a longer bio shown on marketing pages. Both nullable — most accounts
// never fill them in.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users ADD COLUMN headline VARCHAR(120) NULL;`);
    await q(`ALTER TABLE users ADD COLUMN bio TEXT NULL;`);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users DROP COLUMN IF EXISTS bio;`);
    await q(`ALTER TABLE users DROP COLUMN IF EXISTS headline;`);
  },
};
