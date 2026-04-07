'use strict';

/**
 * Migration: Add composite index on menu_item_categories junction table.
 *
 * WHY THIS EXISTS:
 * Every PATCH /menu-items/:id and DELETE /menu-items/:id does an INNER JOIN
 * through this table to verify restaurant ownership. Without an index, Postgres
 * does a full sequential scan of the junction table on every single mutation.
 *
 * The composite index on (menu_item_id, menu_id) covers:
 *  1. "Find all categories for a given item"  → menu_item_id lookup
 *  2. "Find all items in a given menu"        → menu_id lookup (covered by index scan)
 *  3. The ownership JOIN pattern used in PATCH/DELETE
 *
 * Run:  npx sequelize-cli db:migrate
 * Down: npx sequelize-cli db:migrate:undo
 */

module.exports = {
    async up(queryInterface, Sequelize) {
        // Composite index — covers both directions of the join
        await queryInterface.addIndex('menu_item_categories', ['menu_item_id', 'menu_id'], {
            name: 'idx_mic_item_menu',
            unique: false // junction rows are unique by PK already; this is for lookup speed
        });

        // Reverse index — for "get all items in a menu" queries
        await queryInterface.addIndex('menu_item_categories', ['menu_id', 'menu_item_id'], {
            name: 'idx_mic_menu_item',
            unique: false
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeIndex('menu_item_categories', 'idx_mic_item_menu');
        await queryInterface.removeIndex('menu_item_categories', 'idx_mic_menu_item');
    }
};