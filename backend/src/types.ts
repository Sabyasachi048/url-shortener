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
