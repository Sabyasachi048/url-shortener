import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { buildApp } from './app.js';
import { clearLinks, closeDatabase } from './db.js';

const app = buildApp();

describe('URL shortener API', () => {
	beforeEach(() => {
		clearLinks();
	});

	afterAll(() => {
		closeDatabase();
	});

	it('creates a short link for a valid URL', async () => {
		const res = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://example.com' })
			.expect(201);

		expect(res.body.code).toHaveLength(6);
		expect(res.body.originalUrl).toBe('https://example.com');
		expect(res.body.shortUrl).toContain(res.body.code);
	});

	it('rejects invalid URLs', async () => {
		await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'not-a-url' })
			.expect(400);
	});

	it('lists created links', async () => {
		await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://github.com' });

		const res = await request(app).get('/api/urls').expect(200);
		expect(res.body).toHaveLength(1);
		expect(res.body[0].originalUrl).toBe('https://github.com');
	});

	it('redirects a short code to the original URL', async () => {
		const createRes = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://vitest.dev' })
			.expect(201);

		await request(app)
			.get(`/${createRes.body.code}`)
			.expect(301)
			.expect('Location', 'https://vitest.dev');
	});

	it('returns 404 for unknown short codes', async () => {
		await request(app).get('/unknown1').expect(404);
	});
});
