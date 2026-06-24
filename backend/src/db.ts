import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { eq, and, desc } from 'drizzle-orm';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { links } from './schema.js';
import type { Link as LinkType } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath =
	process.env.DATABASE_PATH ??
	path.join(__dirname, '..', 'data', 'links.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
const db = drizzle(sqlite);

migrate(db, { migrationsFolder: path.join(__dirname, '..', 'drizzle') });

export async function createLink(
	code: string,
	originalUrl: string,
	sessionId: string
): Promise<LinkType> {
	const rows = db
		.insert(links)
		.values({
			code,
			originalUrl,
			sessionId,
			createdAt: new Date()
		})
		.returning()
		.all();

	const row = rows[0];
	if (!row) {
		throw new Error('Failed to create link');
	}
	return {
		id: row.id,
		code: row.code,
		originalUrl: row.originalUrl,
		createdAt: row.createdAt.toISOString()
	};
}

export function getLinkByCode(code: string): LinkType | undefined {
	const row = db.select().from(links).where(eq(links.code, code)).get();
	return row
		? {
				id: row.id,
				code: row.code,
				originalUrl: row.originalUrl,
				createdAt: row.createdAt.toISOString()
			}
		: undefined;
}

export function getLinkByUrlAndSession(
	originalUrl: string,
	sessionId: string
): LinkType | undefined {
	const row = db
		.select()
		.from(links)
		.where(
			and(
				eq(links.originalUrl, originalUrl),
				eq(links.sessionId, sessionId)
			)
		)
		.get();
	return row
		? {
				id: row.id,
				code: row.code,
				originalUrl: row.originalUrl,
				createdAt: row.createdAt.toISOString()
			}
		: undefined;
}

export function listLinks(sessionId: string): LinkType[] {
	return db
		.select()
		.from(links)
		.where(eq(links.sessionId, sessionId))
		.orderBy(desc(links.createdAt))
		.all()
		.map((row) => ({
			id: row.id,
			code: row.code,
			originalUrl: row.originalUrl,
			createdAt: row.createdAt.toISOString()
		}));
}

export function closeDatabase(): void {
	sqlite.close();
}

export function clearLinks(): void {
	sqlite.prepare('DELETE FROM links').run();
}
