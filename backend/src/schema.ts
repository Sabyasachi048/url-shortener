import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const links = sqliteTable('links', {
	id: integer('id', { mode: 'number' }).primaryKey({ autoIncrement: true }),
	code: text('code').notNull().unique(),
	originalUrl: text('original_url').notNull(),
	sessionId: text('session_id').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.defaultNow()
});

export type Link = typeof links.$inferSelect;
