const SESSION_ID_REGEX = /^[a-zA-Z0-9_-]{16,128}$/;

export function isValidUrl(value: string): boolean {
	if (!value || typeof value !== 'string') {
		return false;
	}
	try {
		const url = new URL(value.trim());
		return url.protocol === 'http:' || url.protocol === 'https:';
	} catch {
		return false;
	}
}

export function isValidSessionId(value: string): boolean {
	return typeof value === 'string' && SESSION_ID_REGEX.test(value);
}
