import type { CreateLinkRequest, CreateLinkResponse, Link } from './types.js';

const API_BASE = import.meta.env.VITE_API_URL ?? '';
const SESSION_KEY = 'url-shortener-session-id';

function sessionId(): string {
	let id = localStorage.getItem(SESSION_KEY);
	if (!id) {
		id = crypto.randomUUID();
		localStorage.setItem(SESSION_KEY, id);
	}
	return id;
}

export async function listLinks(): Promise<Link[]> {
	const res = await fetch(
		`${API_BASE}/api/urls?sessionId=${encodeURIComponent(sessionId())}`
	);
	if (!res.ok) {
		throw new Error(`Failed to fetch links: ${res.statusText}`);
	}
	return res.json();
}

export async function createLink(
	originalUrl: string
): Promise<CreateLinkResponse> {
	const res = await fetch(`${API_BASE}/api/urls`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			originalUrl,
			sessionId: sessionId()
		} satisfies CreateLinkRequest)
	});

	if (!res.ok) {
		const body = await res.json().catch(() => ({ error: 'Unknown error' }));
		throw new Error(
			body.error ?? `Failed to create link: ${res.statusText}`
		);
	}

	return res.json();
}
