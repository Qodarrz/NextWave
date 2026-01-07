// migrations/20251125043928_add_rating_web.js
export function up(knex) {
  return knex.schema.createTable('ratings', table => {
    table.increments('id').primary();
    table.integer('user_id').notNullable();
    table.float('rating', 2).notNullable();
    table.text('comment');
    table.timestamps(true, true);   
  });
}

export function down(knex) {
  return knex.schema.dropTableIfExists('ratings');
}
