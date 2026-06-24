import { randomBytes } from 'crypto';

const BASE62 = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';

export function generateShortCode(length = 6): string {
	const bytes = randomBytes(length);
	let code = '';
	for (let i = 0; i < length; i++) {
		code += BASE62[bytes[i] % BASE62.length];
	}
	return code;
}
