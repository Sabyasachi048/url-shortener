export interface Link {
	id: number;
	code: string;
	originalUrl: string;
	createdAt: string;
}

export interface CreateLinkRequest {
	originalUrl: string;
	sessionId: string;
}

export interface CreateLinkResponse {
	id: number;
	code: string;
	originalUrl: string;
	shortUrl: string;
	createdAt: string;
}
