'use strict';

// In-app notifications, one row per recipient. Broadcasts ("all" audiences)
// are materialized as one row per targeted user at creation time, so every
// row carries a concrete user_id and read-state is per-user. user_id stays
// nullable in the schema for forward compatibility, but nothing inserts NULL.
module.exports = {
  async up(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`
      CREATE TABLE notifications (
        id         INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        user_id    INTEGER NULL REFERENCES users(id) ON DELETE CASCADE,
        type       VARCHAR(50) NOT NULL,
        title      VARCHAR(200) NOT NULL,
        body       TEXT NULL,
        link       VARCHAR(500) NULL,
        read_at    TIMESTAMPTZ NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      );
    `);

    await q(`CREATE INDEX notifications_user_id_idx ON notifications (user_id);`);
    await q(`CREATE INDEX notifications_user_read_idx ON notifications (user_id, read_at);`);
  },

  async down(queryInterface) {
    const q = (sql) => queryInterface.sequelize.query(sql);

    await q(`DROP TABLE IF EXISTS notifications;`);
  },
};
