import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { buildApp } from './app.js';
import { clearLinks, closeDatabase } from './db.js';

const app = buildApp();
const sessionId = 'test-session-123456';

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
			.send({ originalUrl: 'https://example.com', sessionId })
			.expect(201);

		expect(res.body.code).toHaveLength(6);
		expect(res.body.originalUrl).toBe('https://example.com');
		expect(res.body.shortUrl).toContain(res.body.code);
	});

	it('rejects invalid URLs', async () => {
		await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'not-a-url', sessionId })
			.expect(400);
	});

	it('rejects missing or invalid sessionId', async () => {
		await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://example.com' })
			.expect(400);

		await request(app)
			.get('/api/urls')
			.expect(400);
	});

	it('lists only links for the given session', async () => {
		await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://github.com', sessionId });

		await request(app)
			.post('/api/urls')
			.send({
				originalUrl: 'https://vitest.dev',
				sessionId: 'other-session-123456'
			});

		const res = await request(app)
			.get('/api/urls')
			.query({ sessionId })
			.expect(200);

		expect(res.body).toHaveLength(1);
		expect(res.body[0].originalUrl).toBe('https://github.com');
	});

	it('deduplicates URLs within the same session', async () => {
		const first = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://example.com', sessionId })
			.expect(201);

		const second = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://example.com', sessionId })
			.expect(200);

		expect(second.body.code).toBe(first.body.code);

		const list = await request(app)
			.get('/api/urls')
			.query({ sessionId })
			.expect(200);
		expect(list.body).toHaveLength(1);
	});

	it('allows the same URL in different sessions', async () => {
		const first = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://example.com', sessionId })
			.expect(201);

		const second = await request(app)
			.post('/api/urls')
			.send({
				originalUrl: 'https://example.com',
				sessionId: 'other-session-123456'
			})
			.expect(201);

		expect(second.body.code).not.toBe(first.body.code);
	});

	it('redirects a short code to the original URL', async () => {
		const createRes = await request(app)
			.post('/api/urls')
			.send({ originalUrl: 'https://vitest.dev', sessionId })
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
