import express, {
	type Request,
	type Response,
	type NextFunction
} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import {
	createLink,
	getLinkByCode,
	getLinkByUrlAndSession,
	listLinks
} from './db.js';
import { generateShortCode } from './shortCode.js';
import { isValidUrl, isValidSessionId } from './validation.js';
import type { CreateLinkRequest, Link } from './types.js';

const CODE_LENGTH = 6;
const MAX_RETRIES = 10;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const publicDir = path.join(__dirname, '..', 'public');

export function buildApp(): express.Application {
	const app = express();

	app.use(helmet());
	app.use(cors());
	app.use(express.json());

	app.get('/api/urls', (req: Request, res: Response) => {
		const sessionId = req.query.sessionId;
		if (!isValidSessionId(sessionId as string)) {
			res.status(400).json({ error: 'Missing or invalid sessionId.' });
			return;
		}
		const links = listLinks(sessionId as string);
		res.json(links);
	});

	app.post('/api/urls', async (req: Request, res: Response) => {
		const { originalUrl, sessionId } = req.body as CreateLinkRequest;

		if (!isValidUrl(originalUrl)) {
			res.status(400).json({
				error: 'Invalid URL. Provide a valid http or https URL.'
			});
			return;
		}

		if (!isValidSessionId(sessionId)) {
			res.status(400).json({ error: 'Missing or invalid sessionId.' });
			return;
		}

		const normalizedUrl = originalUrl.trim();

		const existing = getLinkByUrlAndSession(normalizedUrl, sessionId);
		if (existing) {
			const response: Link = {
				id: existing.id,
				code: existing.code,
				originalUrl: existing.originalUrl,
				createdAt: existing.createdAt
			};
			res.status(200).json(response);
			return;
		}

		let link = null;
		let lastError: unknown = null;

		for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
			const code = generateShortCode(CODE_LENGTH);
			try {
				link = await createLink(code, normalizedUrl, sessionId);
				break;
			} catch (err) {
				lastError = err;
			}
		}

		if (!link) {
			res.status(500).json({
				error: 'Failed to generate a unique short code.',
				details: String(lastError)
			});
			return;
		}

		const response: Link = {
			id: link.id,
			code: link.code,
			originalUrl: link.originalUrl,
			createdAt: link.createdAt
		};

		res.status(201).json(response);
	});

	app.use(express.static(publicDir));

	app.get('/:code([a-zA-Z0-9]{6})', (req: Request, res: Response) => {
		const { code } = req.params;
		const link = getLinkByCode(code);

		if (!link) {
			res.status(404).json({ error: 'Short link not found.' });
			return;
		}

		res.redirect(301, link.originalUrl);
	});

	app.get('*', (_req: Request, res: Response) => {
		res.sendFile(path.join(publicDir, 'index.html'));
	});

	app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
		console.error(err);
		res.status(500).json({ error: 'Internal server error.' });
	});

	return app;
}
