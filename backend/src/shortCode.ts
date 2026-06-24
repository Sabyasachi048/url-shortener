import { randomBytes } from 'crypto';

const BASE62_ALPHABET =
	'0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function generateShortCode(length = 6): string {
	const bytes = randomBytes(length);
	let code = '';
	for (let i = 0; i < length; i++) {
		code += BASE62_ALPHABET[bytes[i] % BASE62_ALPHABET.length];
	}
	return code;
}
