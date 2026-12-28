'use strict';

// Post-registration profile details, collected in profile settings (never
// on the signup form): phone, country and preferred language. All nullable.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users ADD COLUMN phone VARCHAR(30) NULL;`);
    await q(`ALTER TABLE users ADD COLUMN country VARCHAR(80) NULL;`);
    await q(`ALTER TABLE users ADD COLUMN preferred_language VARCHAR(40) NULL;`);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`ALTER TABLE users DROP COLUMN IF EXISTS preferred_language;`);
    await q(`ALTER TABLE users DROP COLUMN IF EXISTS country;`);
    await q(`ALTER TABLE users DROP COLUMN IF EXISTS phone;`);
  },
};
