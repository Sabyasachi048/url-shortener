import express, {
	type Request,
	type Response,
	type NextFunction
} from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createLink, getLinkByCode, listLinks } from './db.js';
import { generateShortCode } from './shortCode.js';
import { isValidUrl } from './validation.js';
import type { CreateLinkRequest, CreateLinkResponse } from './types.js';

const CODE_LENGTH = 6;
const MAX_RETRIES = 10;

export function buildApp(): express.Application {
	const app = express();

	app.use(helmet());
	app.use(cors());
	app.use(express.json());

	app.get('/api/urls', (_req: Request, res: Response) => {
		const links = listLinks();
		res.json(links);
	});

	app.post('/api/urls', (req: Request, res: Response) => {
		const { originalUrl } = req.body as CreateLinkRequest;

		if (!isValidUrl(originalUrl)) {
			res.status(400).json({
				error: 'Invalid URL. Provide a valid http or https URL.'
			});
			return;
		}

		const normalizedUrl = originalUrl.trim();
		let link = null;
		let lastError: unknown = null;

		for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
			const code = generateShortCode(CODE_LENGTH);
			try {
				link = createLink(code, normalizedUrl);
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

		const baseUrl =
			process.env.SHORT_BASE_URL ??
			`${req.protocol}://${req.get('host')}`;
		const response: CreateLinkResponse = {
			id: link.id,
			code: link.code,
			originalUrl: link.originalUrl,
			shortUrl: `${baseUrl}/${link.code}`,
			createdAt: link.createdAt
		};

		res.status(201).json(response);
	});

	app.get('/:code', (req: Request, res: Response) => {
		const { code } = req.params;
		const link = getLinkByCode(code);

		if (!link) {
			res.status(404).json({ error: 'Short link not found.' });
			return;
		}

		res.redirect(301, link.originalUrl);
	});

	app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
		console.error(err);
		res.status(500).json({ error: 'Internal server error.' });
	});

	return app;
}
