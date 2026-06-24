export interface Link {
	id: number;
	code: string;
	originalUrl: string;
	createdAt: string;
}

export interface CreateLinkResponse extends Link {
	shortUrl: string;
}
