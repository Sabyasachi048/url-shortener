import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { Link } from './types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath =
	process.env.DATABASE_PATH ??
	path.join(__dirname, '..', 'data', 'links.sqlite');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT UNIQUE NOT NULL,
    original_url TEXT NOT NULL,
    session_id TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migration: add session_id column if it doesn't exist (for existing databases)
try {
	db.exec(
		`ALTER TABLE links ADD COLUMN session_id TEXT NOT NULL DEFAULT 'legacy';`
	);
} catch {
	// Column already exists
}

const insertLink = db.prepare<
	[string, string, string],
	{
		id: number;
		code: string;
		original_url: string;
		session_id: string;
		created_at: string;
	}
>(
	'INSERT INTO links (code, original_url, session_id) VALUES (?, ?, ?) RETURNING id, code, original_url, session_id, created_at'
);

const selectByCode = db.prepare<
	[string],
	{
		id: number;
		code: string;
		original_url: string;
		session_id: string;
		created_at: string;
	}
>(
	'SELECT id, code, original_url, session_id, created_at FROM links WHERE code = ?'
);

const selectByUrlAndSession = db.prepare<
	[string, string],
	{
		id: number;
		code: string;
		original_url: string;
		session_id: string;
		created_at: string;
	}
>(
	'SELECT id, code, original_url, session_id, created_at FROM links WHERE original_url = ? AND session_id = ?'
);

const selectBySession = db.prepare<
	[string],
	{
		id: number;
		code: string;
		original_url: string;
		session_id: string;
		created_at: string;
	}
>(
	'SELECT id, code, original_url, session_id, created_at FROM links WHERE session_id = ? ORDER BY created_at DESC'
);

function rowToLink(row: {
	id: number;
	code: string;
	original_url: string;
	session_id: string;
	created_at: string;
}): Link {
	return {
		id: row.id,
		code: row.code,
		originalUrl: row.original_url,
		createdAt: row.created_at
	};
}

export function createLink(
	code: string,
	originalUrl: string,
	sessionId: string
): Link {
	const row = insertLink.get(code, originalUrl, sessionId);
	if (!row) {
		throw new Error('Failed to create link');
	}
	return rowToLink(row);
}

export function getLinkByCode(code: string): Link | undefined {
	const row = selectByCode.get(code);
	return row ? rowToLink(row) : undefined;
}

export function getLinkByUrlAndSession(
	originalUrl: string,
	sessionId: string
): Link | undefined {
	const row = selectByUrlAndSession.get(originalUrl, sessionId);
	return row ? rowToLink(row) : undefined;
}

export function listLinks(sessionId: string): Link[] {
	return selectBySession.all(sessionId).map(rowToLink);
}

export function closeDatabase(): void {
	db.close();
}

export function clearLinks(): void {
	db.prepare('DELETE FROM links').run();
}
